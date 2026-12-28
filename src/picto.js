// A sign of every exercise (2.0.0, Michael, Dec 28: "the icons on the weights should be something else"): the outline of the 3D person in the
// moment that shows the exercise best, with the bench, bar or wall a little lighter, like the pictograms at the Olympics. It is only a shape (a
// mask): the page gives it its colour. Made when it is first asked for and kept.
import { FIGS3 } from "./poses3d.js";
import { solve, draw3 } from "./fig3d.js";
import { poseAt3, roomBounds, yawOf, thingsOf } from "./scene3d.js";
// the second moment says more than the first one (which is just standing or hanging)
const SECOND = new Set("n1 n2 superman lunge bw_side_lying_leg_raise bw_reverse_crunch bw_single_leg_romanian_deadlift bw_bodyweight_squat bw_split_squat bw_lateral_lunge bw_pistol_squat_to_box bw_inverted_row_table fw_pull_up fw_chin_up fw_hanging_knee_raise bw_crunch bw_donkey_kick bw_jump_squat mc_captain_s_chair_knee_raise fw_dumbbell_lateral_raise fw_dumbbell_reverse_fly fw_dumbbell_biceps_curl fw_goblet_squat fw_dumbbell_bulgarian_split_squat fw_kettlebell_swing birddog bw_nordic_hamstring_curl fw_dumbbell_shoulder_press fw_dumbbell_romanian_deadlift".split(" "));
const S = 192, OUT = 112, done = new Map(), BLACK = "#000000", RAW = new Set(["sky", "sun", "dir", "shade", "dark"]);
const FLAT = new Proxy({ sky: [0, 0, 0], sun: [0, 0, 0] }, { get: (o, k) => (RAW.has(k) ? o[k] : BLACK) }); // everything in one colour
const paint = (s, cam, props) => { const cv = document.createElement("canvas"); cv.width = cv.height = S; return draw3(cv, s, cam, FLAT, null, props) ? cv : null; };
export function picto(id) {
  if (done.has(id)) return done.get(id); const F = FIGS3[id]; if (!F) return null;
  const n = F.pic ? F.pic[0] : SECOND.has(id) ? 1 : 0, p = poseAt3(id, n, n, 0), s = solve(p), cam = { yaw: yawOf(id), pitch: 6 };
  const B = roomBounds(id, cam), x = (B[0] + B[1]) / 2, y = (B[2] + B[3]) / 2, h = Math.max(B[1] - B[0], B[3] - B[2]) / 2 + 0.05; cam.box = [x - h, x + h, y - h, y + h];
  const man = paint(s, cam, null), all = man && paint(s, cam, thingsOf(id, s, FLAT, p)); if (!all) return null;
  const c = man.getContext("2d"), d = c.getImageData(0, 0, S, S), a = d.data, e = all.getContext("2d").getImageData(0, 0, S, S).data; let x0 = S, x1 = 0, y0 = S, y1 = 0;
  // shadows are half see-through: they are left out; the picture is cut to the person and a little around him
  for (let i = 3; i < a.length; i += 4) { if (a[i] > 150) { const q = (i - 3) / 4, u = q % S, v = (q - u) / S; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } else a[i] = e[i] > 150 ? 105 : 0; }
  c.putImageData(d, 0, 0); const m = Math.max(x1 - x0, y1 - y0) + 5, o = document.createElement("canvas"); o.width = o.height = OUT;
  o.getContext("2d").drawImage(man, (x0 + x1 - m) / 2, (y0 + y1 - m) / 2, m, m, 0, 0, OUT, OUT); const u = o.toDataURL("image/png"); done.set(id, u); return u;
}
