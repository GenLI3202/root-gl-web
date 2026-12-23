/** Paints the snow school's rider; the shadow on the snow is one flat blue, however many limbs lie over each other */
import { figurePainter } from "../figure-paint";
import { rider } from "./rider-core.js";

export const paintRider = figurePainter(rider, (shadow) =>
  shadow.replace(/opacity="[^"]*"/, 'opacity="1"').replace(/#1c3f7a/g, "#a9cef7"),
);
