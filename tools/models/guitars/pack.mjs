/**
 * Opens a model pack of the site, lets one of its meshes be rebuilt, and writes the pack back.
 * Everything else in the file keeps its bytes. The codec is the one that three's types bring along.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const EXT = "EXT_meshopt_compression";
const NAMES = { position: "POSITION", normal: "NORMAL", color: "COLOR_0", fx: "_FX" };
const TYPES = { position: Int16Array, normal: Int8Array, color: Uint8Array, fx: Uint8Array };

export async function openPack(file) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const bytes = readFileSync(file);
  const length = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + length).toString());
  const bin = bytes.subarray(28 + length);
  /** Compressed bytes of every buffer view, as they came */
  const streams = json.bufferViews.map(({ extensions: { [EXT]: e } }) =>
    bin.subarray(e.byteOffset, e.byteOffset + e.byteLength),
  );

  const unpack = (view, filter) => {
    const { count, byteStride, mode } = json.bufferViews[view].extensions[EXT];
    const out = new Uint8Array(count * byteStride);
    MeshoptDecoder.decodeGltfBuffer(out, count, byteStride, streams[view], mode, filter);
    return out;
  };
  const store = (view, data, count) => {
    const v = json.bufferViews[view],
      e = v.extensions[EXT];
    const raw = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    streams[view] = MeshoptEncoder.encodeGltfBuffer(raw, count, e.byteStride, e.mode);
    v.byteLength = raw.byteLength;
    Object.assign(e, { count, byteLength: streams[view].length });
  };

  /** One model's mesh: its vertices as they are stored, in tuples of four, and where they lie */
  function mesh(model) {
    const node = json.nodes[json.nodes.find((n) => n.extras?.model === model).children[0]];
    const [prim] = json.meshes[node.mesh].primitives;
    const accessors = Object.fromEntries(
      Object.entries(NAMES).map(([k, n]) => [k, json.accessors[prim.attributes[n]]]),
    );
    // Normals stay folded up as the codec keeps them; `normalOf` opens them
    const data = Object.fromEntries(
      Object.entries(accessors).map(([k, a]) => [
        k,
        new TYPES[k](unpack(a.bufferView, "NONE").buffer),
      ]),
    );
    const opened = new Int8Array(unpack(accessors.normal.bufferView, "OCTAHEDRAL").buffer);
    const own = json.accessors[prim.indices];
    const all = new Uint16Array(unpack(own.bufferView).buffer);
    return {
      count: accessors.position.count,
      data,
      index: all.slice(own.byteOffset / 2, own.byteOffset / 2 + own.count),
      at: (i) =>
        [0, 1, 2].map(
          (k) => (data.position[i * 4 + k] / 32767) * node.scale[k] + node.translation[k],
        ),
      normalOf: (i) => [0, 1, 2].map((k) => opened[i * 4 + k] / 127),
      /** Metres into the mesh's own steps */
      stepsOf: (p) =>
        p.map((v, k) => Math.round(((v - node.translation[k]) / node.scale[k]) * 32767)),
      replace(next, index) {
        const count = next.position.length / 4;
        if (count > 65535) throw new Error(`${model}: ${count} vertices do not fit 16 bits`);
        for (const [k, a] of Object.entries(accessors)) {
          store(a.bufferView, next[k], count);
          a.count = count;
        }
        const bounds = [Math.min, Math.max].map((f) =>
          [0, 1, 2].map((k) => {
            let v = next.position[k];
            for (let i = k; i < next.position.length; i += 4) v = f(v, next.position[i]);
            return v;
          }),
        );
        [accessors.position.min, accessors.position.max] = bounds;
        // The whole pack shares one list of indices: close it up again behind this mesh
        const users = json.accessors
          .filter((a) => a.bufferView === own.bufferView)
          .sort((a, b) => a.byteOffset - b.byteOffset);
        const parts = users.map((a) =>
          a === own ? index : all.slice(a.byteOffset / 2, a.byteOffset / 2 + a.count),
        );
        const joined = new Uint16Array(parts.reduce((s, p) => s + p.length, 0));
        let start = 0;
        users.forEach((a, i) => {
          joined.set(parts[i], start);
          Object.assign(a, { byteOffset: start * 2, count: parts[i].length });
          start += parts[i].length;
        });
        store(own.bufferView, joined, joined.length);
      },
    };
  }

  function save(to) {
    const pad = (n) => (4 - (n % 4)) % 4;
    let packed = 0,
      open = 0;
    const chunks = [];
    json.bufferViews.forEach((v, i) => {
      v.byteOffset = open;
      v.extensions[EXT].byteOffset = packed;
      const gap = pad(streams[i].length);
      chunks.push(streams[i], Buffer.alloc(gap));
      packed += streams[i].length + gap;
      open += v.byteLength + pad(v.byteLength);
    });
    json.buffers[0].byteLength = packed;
    json.buffers[1].byteLength = open;
    let text = Buffer.from(JSON.stringify(json));
    text = Buffer.concat([text, Buffer.alloc(pad(text.length), 0x20)]);
    const head = Buffer.alloc(20),
      mid = Buffer.alloc(8);
    head.write("glTF", 0);
    [2, 28 + text.length + packed, text.length, 0x4e4f534a].forEach((v, i) =>
      head.writeUInt32LE(v, 4 + i * 4),
    );
    [packed, 0x004e4942].forEach((v, i) => mid.writeUInt32LE(v, i * 4));
    writeFileSync(to, Buffer.concat([head, text, mid, ...chunks]));
  }

  return { json, mesh, save };
}

/** Unit normals folded up the way the codec keeps them */
export function foldNormals(normals) {
  const four = new Float32Array(normals.length * 4);
  normals.forEach((n, i) => four.set(n, i * 4));
  return new Int8Array(MeshoptEncoder.encodeFilterOct(four, normals.length, 4, 8).buffer);
}

/** The order in which vertices are met, so that they pack and draw well: new place of each */
export function tidy(index, count) {
  const list = new Uint32Array(index);
  const [remap] = MeshoptEncoder.reorderMesh(list, true, true);
  return { index: list, remap, count };
}
