/**
 * The picture of a dunk, hung on the hoop: one of the compositions, turned so that its ring lies
 * on the real one, with the figure posed twice, at the top of the leap and at the slam.
 */
import { Matrix4, Quaternion, Vector3 } from "three";
import type { FigurePose } from "../render/poses";
import { type Layout, layoutFor, type Picture } from "./compositions";
import { intoFigure, RIG_PER_UNIT, square, stanceOf, vec } from "./staging";

/** The right shoulder in the figure's space, and how far from it the wrist is held. */
const SHOULDER = new Vector3(-19, 45, 1);
const ARM_REACH = 51;
/** From the wrist to where the fingers close on the ring. */
const HAND = 11;
/** How far through the ring the ball is once slammed, in its radii. */
const BALL_THROUGH = 0.45;
/** The ball in the print, resting big over the net: its size in radii of the ring, and where. */
const PRINT_SIZE = 0.58;
const PRINT_OVER = -0.45;

export interface BallPlace {
  at: Vector3;
  radius: number;
}

/** Where everything of the picture stands in the world. */
export interface HeroShot {
  eye: Vector3;
  turn: Quaternion;
  fov: number;
  figure: {
    position: Vector3;
    quaternion: Quaternion;
    /** At the top of the leap, and with the ball slammed in. */
    apex: FigurePose;
    slam: FigurePose;
  };
  hoop: { center: Vector3; quaternion: Quaternion; radius: number };
  ball: { apex: BallPlace; slam: BallPlace; print: BallPlace };
  /** The way a ball from range has flown, from the hand to the ring; empty for a dunk. */
  flight: Vector3[];
  /** The arm that reaches after a ball through a door: its shoulder and its wrist. */
  reach: Vector3[];
  /** How the ball is turned, its axis leaning as the picture wants it. */
  ballTurn: Quaternion;
  sun: Vector3;
  /** How much of the key light is set for the picture. */
  fill: number;
  /** Distance of the figure's middle and of the ring from the eye, along the view. */
  figureAway: number;
  ringAway: number;
}

/** What the picture is hung on. */
export interface HeroPlace {
  hoopCenter: Vector3;
  hoopNormal: Vector3;
  aspect: number;
  /** Which of the compositions, counted round. */
  take?: number;
  /** Which kind of picture it is: a dunk when it does not say. */
  picture?: Picture;
}

/** The point of a ring round `center` nearest the shoulder: where the hand takes it. */
function rimPoint(center: Vector3, l: Layout, shoulder: Vector3): Vector3 {
  const normal = vec(l.ring.normal).normalize();
  const toward = square(shoulder.clone().sub(center), normal, new Vector3(-1, 0, 0));
  return center.clone().addScaledVector(toward, l.ring.radius);
}

/** The ring, the right wrist as the ball goes in, and the way its palm faces. */
interface Slam {
  center: Vector3;
  wrist: Vector3;
  palm: Vector3;
}

function slamOf(l: Layout, stance: Quaternion): Slam {
  const center = vec(l.ring.center);
  if (l.slam.wrist && l.slam.palm) {
    return { center, wrist: vec(l.slam.wrist), palm: vec(l.slam.palm).normalize() };
  }
  const shoulder = SHOULDER.clone().divideScalar(RIG_PER_UNIT).applyQuaternion(stance);
  shoulder.add(vec(l.pelvis));
  // Draw the ring along the arm until the fingers are on it
  for (let i = 0; i < 6; i++) {
    const arm = rimPoint(center, l, shoulder).sub(shoulder);
    center.addScaledVector(arm, (ARM_REACH + HAND) / RIG_PER_UNIT / arm.length() - 1);
  }
  const rim = rimPoint(center, l, shoulder);
  const wrist = shoulder.lerp(rim, ARM_REACH / (ARM_REACH + HAND));
  return { center, wrist, palm: center.clone().sub(rim).normalize() };
}

/** The figure in the space of the camera: where it is, how it is turned, its two poses. */
function figureOf(l: Layout, stance: Quaternion, slam: Slam): HeroShot["figure"] {
  const position = vec(l.pelvis);
  const { point, way } = intoFigure(l.pelvis, stance);
  const pose: FigurePose = {
    pelvis: new Vector3(),
    spine: new Vector3(0.1, 1, 0.1).normalize(),
    twist: l.twist,
    head: way(l.head),
    handL: point(l.handL),
    handR: point(slam.wrist),
    elbowL: way(l.elbowL),
    elbowR: way(l.elbowR),
    footL: point(l.footL),
    footR: point(l.footR),
    kneeL: way(l.kneeL),
    kneeR: way(l.kneeR),
    toeL: way(l.toeL),
    toeR: way(l.toeR),
    palmL: way(l.palmL),
    palmR: way(slam.palm),
    graspL: l.holdsL ? "grip" : "open",
    graspR: l.flight ? "relax" : l.slam.wrist ? "open" : "grip",
    jet: l.flight ? 0.45 : 1.3,
  };
  const wrist = vec(l.apex.wrist);
  const apex: FigurePose = {
    ...pose,
    handR: point(wrist),
    palmR: l.flight ? pose.palmR : way(vec(l.apex.ball).sub(wrist)),
    graspR: l.flight ? "relax" : "open",
  };
  return { position, quaternion: stance, apex, slam: pose };
}

/** The ball in the space of the camera: held high, slammed in, and in the print. */
function ballOf(l: Layout, center: Vector3): HeroShot["ball"] {
  const net = vec(l.ring.normal).normalize();
  const radius = l.slam.size * l.ring.radius;
  const along = (share: number, size: number): Vector3 =>
    center.clone().addScaledVector(net, share * size);
  const slammed = l.slam.ball ? vec(l.slam.ball) : along(BALL_THROUGH, radius);
  const big = PRINT_SIZE * l.ring.radius;
  return {
    apex: { at: vec(l.apex.ball), radius },
    slam: { at: slammed, radius },
    print: l.slam.ball || l.flight ? { at: slammed.clone(), radius } : { at: along(PRINT_OVER, big), radius: big },
  };
}

/** The left shoulder in the space of the camera. */
function reachFrom(l: Layout, stance: Quaternion): Vector3 {
  const shoulder = new Vector3(-SHOULDER.x, SHOULDER.y, SHOULDER.z).divideScalar(RIG_PER_UNIT);
  return shoulder.applyQuaternion(stance).add(vec(l.pelvis));
}

/** Points on the way of a ball from range in the space of the camera. */
function flightOf(l: Layout, center: Vector3, wrist: Vector3): Vector3[] {
  if (!l.flight) return [];
  const bend = vec(l.flight.bend);
  return Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const a = wrist.clone().lerp(bend, t);
    return a.lerp(bend.clone().lerp(center, t), t);
  });
}

/**
 * The picture of a dunk at `place`. `right` is the way to the right of the camera the picture is
 * cut to from: the shorter the swing, the easier the eye follows.
 */
export function heroShot(place: HeroPlace, right: Vector3): HeroShot {
  const l = layoutFor(place.take ?? 0, place.aspect, place.picture);
  const n = place.hoopNormal.clone().normalize();
  const nc = vec(l.ring.normal).normalize();
  // Turn the camera's space so that its ring lies in the real one
  const xc = square(new Vector3(1, 0, 0), nc, new Vector3(0, 0, 1));
  const xw = square(right, n, square(new Vector3(1, 0, 0), n, new Vector3(0, 0, 1)));
  const from = new Matrix4().makeBasis(xc, nc, new Vector3().crossVectors(xc, nc));
  const to = new Matrix4().makeBasis(xw, n, new Vector3().crossVectors(xw, n));
  const turn = new Quaternion().setFromRotationMatrix(to.multiply(from.transpose()));
  const stance = stanceOf(l.up, l.front);
  const slam = slamOf(l, stance);
  const figure = figureOf(l, stance, slam);
  const ball = ballOf(l, slam.center);
  const ringAway = -slam.center.z;
  const eye = place.hoopCenter.clone().sub(slam.center.clone().applyQuaternion(turn));
  const out = (v: Vector3): Vector3 => v.applyQuaternion(turn).add(eye);
  for (const place_ of Object.values(ball)) out(place_.at);
  return {
    eye,
    turn,
    fov: l.fov,
    figure: { ...figure, position: out(figure.position), quaternion: turn.clone().multiply(stance) },
    hoop: {
      center: place.hoopCenter.clone(),
      quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), n),
      radius: l.ring.radius,
    },
    ball,
    flight: flightOf(l, slam.center, l.leftThrows ? vec(l.handL) : slam.wrist).map(out),
    reach: l.leftThrows ? [reachFrom(l, stance), vec(l.handL)].map(out) : [],
    ballTurn: new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      vec(l.lean).normalize().applyQuaternion(turn),
    ),
    sun: out(vec(l.sun).normalize().multiplyScalar(l.sunAway)),
    fill: l.fill,
    figureAway: -l.pelvis[2],
    ringAway,
  };
}
