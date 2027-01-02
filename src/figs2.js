// 1.11.0: stick figures of the library exercises (bodyweight and free weights). Same format as FIGS in App.jsx, plus:
//  front  seen from the front (or, with topv, from above): shoulders ±9 and hips ±5 around the body line, limbs 0 = left, 1 = right
//  topv   seen from above: no floor line; nolegs = only the upper body, notorso = standing, seen from above
//  elbows / knees  where the joint is, when the limb does not lie in the picture (it points towards you, so it looks short)
//  ik     the hands stay together / on something while they move · fkLeg  the leg is in the air: it turns in the hip and knee
//  lift, bob  the foot that comes forward (liftAll: both) is lifted this much on the way, the body rises a little
//  mid    side view of a body that faces the viewer (side plank, lying on the side): the belly line runs in the middle
//  toes   where the toes are (draws the feet) · pivot = the hips turn around this point (the knees)
//  hold   db | kb | goblet: a weight in the hands (holdI: only this hand) · hipw = a dumbbell on the hips
//  lab    label codes for the poses (figL in the locale): up dn s e h st
const G = 94, no2 = ["farArm", "farLeg"], both = p => [p, p], B1 = [1, 1], BN = [-1, -1];
const SM = { torso: 22, ua: 12.5, fa: 12, th: 17, sh: 17 }; // a smaller body, where the arms go over the head
// a straight body from the feet to the shoulder: hip on the line, torso angle
const line = (foot, sh) => { const a = Math.atan2(sh[1] - foot[1], sh[0] - foot[0]); return { hip: [foot[0] + 40 * Math.cos(a), foot[1] + 40 * Math.sin(a)], torso: (a * 180) / Math.PI }; };
const stand = { hip: [58, 51], torso: -90, hands: both([59, 54]), armBend: B1, legBend: BN, hide: no2 };
const raise = (o1 = {}, o2 = {}) => { // on a step: the toes stand on it, the heel hangs lower than the toes at first
  const st = { fl: SM, torso: -90, armBend: B1, legBend: BN, hide: no2, toes: both([68, 83]), props: [{ t: "box", x: 64, w: 32, y: 86 }] };
  return [{ ...st, hip: [60.5, 55.6], hands: both([61.5, 57]), feet: both([60.5, 89.5]), ...o1 }, { ...st, hip: [62.5, 42.2], hands: both([63.5, 43.6]), feet: both([62.5, 76.1]), ...o2 }];
};
const oneLeg = [{ hide: ["farArm"], feet: [[60.5, 89.5], [47, 78]], toes: [[68, 83], [42, 83]] }, { hide: ["farArm"], feet: [[62.5, 76.1], [49, 64.6]], toes: [[68, 83], [44, 69.6]] }];
const squat = (h1, h2, o = {}) => [
  { hip: [60, 54], torso: -90, hands: both(h1), armBend: B1, feet: both([60, G]), legBend: BN, hide: no2, ...o },
  { hip: [48, 80], torso: -62, hands: both(h2), armBend: B1, feet: both([60, G]), legBend: BN, hide: no2, ...o },
];
const bar = { t: "pullbar", x: 66, y: 9 }, bench = { t: "bench", x: 42, w: 62, y: 76 }, couch = { t: "bench", x: 83, w: 32, y: 70 };
const hang = { fl: SM, hip: [62, 55], torso: -88, head: -90, hands: both([66, 9]), armBend: B1, feet: both([60, 89]), legBend: BN, hide: no2, grip: true, props: [bar] };
const pull = { ...hang, hip: [62, 62], hands: both([66, 16]), feet: both([54, 93]), props: [{ ...bar, y: 16 }] };
const lie = { hip: [50, 71], torso: 0, head: 0, feet: both([32, G]), legBend: B1, supine: true, hide: no2, props: [bench], hold: "db" };
const thrust = (o1 = {}, o2 = {}) => [
  { hip: [62, 85], torso: -32, head: -50, hands: both([92, 68]), armBend: B1, feet: both([42, G]), legBend: B1, supine: true, hide: no2, props: [couch], ...o1 },
  { hip: [59, 68], torso: 0, head: -18, hands: both([98, 67]), armBend: B1, feet: both([42, G]), legBend: B1, supine: true, hide: no2, props: [couch], ...o2 },
];
const top = { front: true, topv: true, hip: [60, 60], torso: -90, fl: { th: 16, sh: 16 }, feet: [[52, 92], [68, 92]], legBend: [1, -1], armBend: [-1, 1] };
const step1 = { hip: [58, 56], torso: -90, hands: [[57, 58], [59, 58]], armBend: B1, feet: [[72, 92], [43, 91]], toes: [[80, 91], [50, G]], legBend: BN };
const step2 = { ...step1, feet: [[43, 91], [72, 92]], toes: [[50, G], [80, 91]] };

export const FIGS2 = {
  // ── bodyweight ──
  bw_calf_raise: raise(),
  bw_single_leg_calf_raise: raise(...oneLeg),
  bw_tibialis_raise: [0, 1].map(k => ({ hip: [40, 57], torso: -92, hands: both([44, 59]), armBend: B1, feet: both([54, 93]), toes: both(k ? [61, 86] : [62, G]), legBend: BN, hide: no2, props: [{ t: "wall", x: 33 }] })),
  bw_side_lying_leg_raise: [
    { hip: [50, 87], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[10, 86], [25, 92]], knees: [null, [38, 91]], legBend: B1 },
    { hip: [50, 87], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[17.5, 63.7], [25, 92]], knees: [null, [38, 91]], legBend: B1 },
  ],
  bw_side_lying_adductor_raise: [
    { hip: [50, 88], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[10, 92], [36, 92]], legBend: B1 },
    { hip: [50, 88], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[12.3, 74], [36, 92]], legBend: B1 },
  ],
  bw_side_plank: [{ ...line([14, 92], [79, 80]), mid: true, hands: [[80, 51], [91, G]], elbows: [[79.5, 65.5], [79, G]], feet: [[13.9, 92], [13.9, 92]], legBend: B1, hide: ["farLeg"] }],
  bw_knee_side_plank: [{ hip: [54.3, 86.2], torso: -14, mid: true, fl: { sh: 9 }, hands: [[80, 51], [91, G]], elbows: [[79.5, 65.5], [79, G]], feet: both([26.5, 93]), legBend: BN, hide: ["farLeg"] }],
  bw_copenhagen_plank: [{ hip: [61.6, 75.4], torso: 7.8, mid: true, hands: [[88.5, 50.5], [99, G]], elbows: [[88, 65], [87.4, G]], feet: [[21.9, 70], [23, 83]], legBend: B1, props: [{ t: "chair" }] }],
  bw_short_lever_copenhagen_plank: [{ hip: [54, 75], torso: 9, mid: true, fl: { sh: 9 }, hands: [[80, 50], [91, G]], elbows: [[79.5, 64.5], [79.5, G]], feet: [[26, 70], [26, 82]], legBend: B1, props: [{ t: "chair" }] }],
  bw_plank_shoulder_tap: [
    { hip: [50, 76.4], torso: -26, hands: [[73.4, G], [75.4, G]], armBend: B1, feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
    { hip: [50, 76.4], torso: -26, hands: [[76, 68], [75.4, G]], armBend: [1, 1], feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
  ],
  bw_reverse_crunch: [
    { hip: [50, 89], torso: 0, head: 0, hands: both([47.2, 92.4]), armBend: B1, feet: both([31, 66]), legBend: B1, supine: true, hide: no2 },
    { hip: [54, 79], torso: 22, head: 0, hands: both([48, 92.5]), armBend: B1, feet: both([52, 50]), legBend: B1, supine: true, hide: no2 },
  ],
  bw_prone_back_extension: [ // the arms lie along the body and come up with the chest
    { hip: [46, 90], torso: 0, head: 4, hands: both([43.5, 87.5]), elbows: both([56, 87]), feet: both([6, 92]), legBend: B1, hide: no2 },
    { hip: [46, 90], torso: -22, head: -16, hands: both([40, 82.5]), elbows: both([54, 78]), feet: both([6, 92]), legBend: B1, hide: no2 },
  ],
  bw_single_leg_romanian_deadlift: [
    { hip: [56, 54], torso: -90, hands: both([57, 57]), armBend: B1, feet: [[54, 94], [57, G]], legBend: [-1, -1], hide: ["farArm"] },
    { hip: [54, 55], torso: -6, head: -10, hands: both([80, 81]), armBend: B1, feet: [[14.5, 49], [57, G]], legBend: [-1, -1], hide: ["farArm"] },
  ],
  bw_single_leg_hip_thrust: thrust({ feet: [[25, 73], [42, G]], hide: ["farArm"], hands: both([79, 65.5]), elbows: both([69.5, 72]) }, { feet: [[19, 65], [42, G]], hide: ["farArm"], hands: both([82, 62.5]), elbows: both([71.5, 62.5]) }),
  bw_nordic_hamstring_curl: [
    { hip: [42, 72], torso: -90, hands: both([56, 58]), armBend: B1, feet: both([22, 92]), legBend: BN, pivot: [42, 92], hide: no2, props: [{ t: "hold", x: 14 }] },
    { hip: [60.5, 84.5], torso: -24, hands: both([97, 88]), armBend: B1, feet: both([22, 92]), legBend: BN, pivot: [42, 92], hide: no2, props: [{ t: "hold", x: 14 }] },
  ],
  bw_bodyweight_squat: squat([88.6, 30], [88, 52]),
  bw_split_squat: [
    { hip: [56, 59], torso: -90, hands: both([57, 61]), armBend: B1, feet: [[74, G], [36, G]], legBend: BN, hide: ["farArm"] },
    { hip: [54, 75], torso: -90, hands: both([55, 77]), armBend: B1, feet: [[74, G], [32, 93]], legBend: BN, hide: ["farArm"] },
  ],
  bw_step_up: [
    { fl: SM, hip: [56, 61], torso: -84, hands: both([58, 63]), armBend: B1, feet: [[78, 80], [52, G]], legBend: BN, hide: ["farArm"], props: [{ t: "box", x: 68, w: 34, y: 82 }] },
    { fl: SM, hip: [78, 46], torso: -90, hands: both([79, 48]), armBend: B1, feet: [[78, 80], [73, 79]], legBend: BN, hide: ["farArm"], props: [{ t: "box", x: 68, w: 34, y: 82 }] },
  ],
  bw_lateral_lunge: [
    { front: true, ik: true, hip: [57, 58], torso: -90, hands: [[55, 45], [59, 45]], elbows: [[44, 44], [70, 44]], feet: [[34, G], [80, G]], legBend: [1, -1] },
    { front: true, ik: true, hip: [43.5, 69], torso: -90, hands: [[41.5, 56], [45.5, 56]], elbows: [[30.5, 55], [56.5, 55]], feet: [[34, G], [80, G]], knees: [[29.5, 75], null], legBend: [1, -1] },
  ],
  bw_pistol_squat_to_box: [
    { hip: [58, 54], torso: -90, hands: both([86.6, 32]), armBend: B1, feet: [[74.4, 90.7], [58, G]], legBend: BN, hide: ["farArm"], props: [{ t: "chair" }] },
    { hip: [36, 69], torso: -68, hands: both([74.7, 43]), armBend: B1, feet: [[76, 73], [54, G]], legBend: BN, hide: ["farArm"], props: [{ t: "chair" }] },
  ],
  bw_wall_push_up: [
    { ...line([36, G], [73.9, 39.9]), hands: both([99, 54]), armBend: B1, feet: both([36, G]), legBend: B1, hide: no2, props: [{ t: "wall", x: 102 }] },
    { ...line([36, G], [83.5, 48.2]), head: -60, hands: both([99, 54]), armBend: B1, feet: both([36, G]), legBend: B1, hide: no2, props: [{ t: "wall", x: 102 }] },
  ],
  bw_decline_push_up: [
    { hip: [61.9, 67.6], torso: -3.4, hands: both([84.5, G]), armBend: B1, feet: both([22, 70]), legBend: B1, hide: no2, props: [{ t: "chair" }] },
    { hip: [61.1, 78.3], torso: 12, hands: both([84.5, G]), armBend: B1, feet: both([22, 70]), legBend: B1, hide: no2, props: [{ t: "chair" }] },
  ],
  bw_archer_push_up: [ // from above: the arms point down at the start, so they look short
    { ...top, noBelly: true, hands: [[34, 30], [86, 30]], elbows: [[42, 32], [78, 32]], feet: [[54, 92], [66, 92]], knees: [[54.5, 76], [65.5, 76]] },
    { ...top, noBelly: true, hip: [66, 60], torso: -78, hands: [[34, 30], [86, 30]], elbows: [[48, 31.6], [95, 41]], feet: [[54, 92], [66, 92]], knees: [[57.5, 75.5], [68.5, 76.5]] },
  ],
  bw_scapular_push_up: [ // the arms stay straight; only the chest sinks and rises between the shoulder blades
    { hip: [51, 78.5], torso: -20.5, hands: [[75, G], [77, G]], elbows: [[75.2, 81.5], [76.4, 81.5]], feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
    { hip: [49.8, 76], torso: -28.5, hands: [[75, G], [77, G]], elbows: [[73.9, 78.7], [75, 78.7]], feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
  ],
  bw_wall_handstand_hold: [{ fl: SM, hip: [66.6, 47.7], torso: 95.7, head: 88, hands: both([62, G]), armBend: B1, feet: both([70, 13.9]), legBend: B1, supine: true, hide: no2, props: [{ t: "wall", x: 74.5 }] }],
  bw_chair_dip: [
    { hip: [46, 67], torso: -103, hands: both([37, 70]), armBend: B1, feet: both([80, 90]), legBend: BN, hide: no2, props: [{ t: "chair" }] },
    { hip: [47, 82], torso: -99, hands: both([37, 70]), armBend: B1, feet: both([80, 90]), legBend: BN, hide: no2, props: [{ t: "chair" }] },
  ],
  bw_bodyweight_triceps_extension: [
    { ...line([10, G], [53.3, 44.2]), hands: both([81, 51]), armBend: B1, feet: both([10, G]), legBend: B1, hide: no2, grip: true, props: [{ t: "tableHi" }] },
    { ...line([10, G], [68.4, 63.3]), hands: both([81, 51]), armBend: B1, feet: both([10, G]), legBend: B1, hide: no2, grip: true, props: [{ t: "tableHi" }] },
  ],
  bw_inverted_row_table: [
    { ...line([22, 92], [87.4, 83.2]), hands: both([84, 55]), armBend: BN, feet: both([22, 92]), legBend: B1, supine: true, hide: no2, grip: true, props: [{ t: "tableHi" }] },
    { ...line([22, 92], [81, 62]), head: 8, hands: both([84, 55]), elbows: both([73.5, 64.8]), feet: both([22, 92]), legBend: B1, supine: true, hide: no2, grip: true, props: [{ t: "tableHi" }] },
  ],
  bw_prone_reverse_snow_angel: [
    { ...top, noBelly: true, hands: [[44.4, 5.6], [75.6, 5.6]] },
    { ...top, noBelly: true, hands: [[43.4, 62.2], [76.6, 62.2]] },
  ],
  bw_towel_biceps_curl: [
    { hip: [50, 54], torso: -90, hands: both([64, 53]), elbows: both([52, 43]), feet: [[74, 74], [49, G]], legBend: BN, hide: ["farArm"], props: [{ t: "towel", hand: 1, from: [64, 53], to: [74, 75] }] },
    { hip: [50, 54], torso: -90, hands: both([64, 35]), elbows: both([52, 43]), feet: [[74, 62], [49, G]], legBend: BN, hide: ["farArm"], props: [{ t: "towel", hand: 1, from: [64, 35], to: [74, 63] }] },
  ],
  bw_crunch: [ // the hands behind the head
    { hip: [48, 89], torso: 0, head: 0, hands: both([83, 86]), elbows: both([77.4, 77]), feet: both([28, G]), legBend: B1, supine: true, hide: no2 },
    { hip: [48, 89], torso: -20, head: -34, hands: both([79.5, 74]), elbows: both([69.5, 67]), feet: both([28, G]), legBend: B1, supine: true, hide: no2 },
  ],
  bw_mountain_climber: [ // the feet swap in the air, the hips rise a little to make room
    { hip: [51, 73], torso: -17.5, hands: [[75, G], [76, G]], armBend: B1, feet: [[52.5, 86], [16.6, G]], legBend: BN, lift: 5, liftAll: true, bob: 5, hide: ["farArm"] },
    { hip: [51, 73], torso: -17.5, hands: [[75, G], [76, G]], armBend: B1, feet: [[16.6, G], [52.5, 86]], legBend: BN, lift: 5, liftAll: true, bob: 5, hide: ["farArm"] },
  ],
  bw_russian_twist: [ // sitting, leaning back: the hands go from the front down next to the hip (and the same on the other side)
    { hip: [48, 90], torso: -117, head: -100, hands: both([59, 73]), armBend: B1, feet: both([80, 92]), legBend: BN, hide: ["farLeg"] },
    { hip: [48, 90], torso: -117, head: -100, hands: both([54, 87.5]), armBend: B1, feet: both([80, 92]), legBend: BN, hide: ["farLeg"] },
  ],
  bw_donkey_kick: [
    { hip: [46, 70], torso: -2.2, fl: { th: 24, ua: 13, fa: 12 }, hands: both([72, G]), armBend: B1, feet: [[26, G], [26, G]], legBend: BN, hide: ["farArm"] },
    { hip: [46, 70], torso: -2.2, fl: { th: 24, ua: 13, fa: 12 }, hands: both([72, G]), armBend: B1, feet: [[25, 48], [26, G]], legBend: BN, hide: ["farArm"] },
  ],
  bw_jump_squat: [
    { fl: SM, hip: [50, 76], torso: -60, hands: both([43.5, 73]), armBend: B1, feet: both([60, 92]), toes: both([68, G]), legBend: BN, hide: no2 },
    { fl: SM, hip: [58, 52], torso: -90, hands: both([66, 7]), armBend: B1, feet: both([58, 85.8]), toes: both([63, 92]), legBend: BN, hide: no2 },
  ],
  bw_burpee: [
    { lift: 6.5, liftAll: true, fl: SM, hip: [72, 50], torso: -90, hands: both([76, 4]), armBend: B1, feet: both([72, 83.8]), toes: both([77, 90]), legBend: BN, hide: no2 },
    { lift: 6.5, liftAll: true, fl: SM, hip: [58, 80], torso: -28, hands: both([82, G]), armBend: B1, feet: both([72, 92]), toes: both([79, G]), legBend: BN, hide: no2 },
    { lift: 6.5, liftAll: true, fl: SM, hip: [62, 78.3], torso: -23.8, hands: both([82, G]), armBend: B1, feet: both([30.9, 92]), toes: both([33, G]), legBend: BN, hide: no2 },
    { lift: 6.5, liftAll: true, fl: SM, hip: [58, 80], torso: -28, hands: both([82, G]), armBend: B1, feet: both([72, 92]), toes: both([79, G]), legBend: BN, hide: no2 },
  ],
  // ── free weights, bar, band ──
  fw_pull_up: [pull, { ...pull, hip: [59, 42], torso: -90, elbows: both([63.5, 28]), feet: both([49, 74]) }],
  fw_chin_up: [pull, { ...pull, hip: [56, 42], torso: -88, feet: both([47, 74]) }],
  fw_negative_chin_up: [{ ...pull, hip: [56, 42], torso: -88, feet: both([47, 74]) }, pull], // from the top down (the way to the first pull-up)
  fw_dead_hang: [hang],
  fw_hanging_knee_raise: [hang, { ...hang, hip: [63, 55], torso: -92, feet: both([72, 66]) }],
  fw_dumbbell_bench_press: [
    { ...lie, hands: both([76, 42]), armBend: B1 },
    { ...lie, hands: both([75, 65]), elbows: both([68.5, 78]) },
  ],
  fw_lying_triceps_extension: [
    { ...lie, hands: both([76, 42]), elbows: both([76, 56]) },
    { ...lie, hands: both([88, 57]), elbows: both([76, 56]) },
  ],
  fw_dumbbell_shoulder_press: [
    { fl: SM, hip: [58, 60], torso: -90, hands: both([66, 37.6]), elbows: both([62, 49]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { fl: SM, hip: [58, 60], torso: -90, hands: both([61, 13]), elbows: both([62, 26]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_dumbbell_overhead_triceps_extension: [
    { fl: SM, hip: [58, 60], torso: -90, hands: both([49, 24]), elbows: both([60, 26]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { fl: SM, hip: [58, 60], torso: -90, hands: both([61, 13]), elbows: both([60, 26]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_dumbbell_lateral_raise: [
    { front: true, hip: [60, 54], torso: -90, hands: [[45.3, 56.7], [74.7, 56.7]], armBend: [1, -1], feet: [[54, G], [66, G]], legBend: [1, -1], hold: "db" },
    { front: true, hip: [60, 54], torso: -90, hands: [[22, 31], [98, 31]], armBend: [1, -1], feet: [[54, G], [66, G]], legBend: [1, -1], hold: "db" },
  ],
  fw_one_arm_dumbbell_row: [
    { hip: [46, 57], torso: -14, head: -14, hands: [[69, 79], [85.5, 75.5]], armBend: B1, feet: [[40, G], [48, G]], legBend: BN, hold: "db", holdI: [0], props: [{ t: "bench", x: 81, w: 36, y: 79 }] },
    { hip: [46, 57], torso: -14, head: -14, hands: [[60.5, 58.5], [85.5, 75.5]], elbows: [[57.4, 45], [78.3, 63.1]], feet: [[40, G], [48, G]], legBend: BN, hold: "db", holdI: [0], props: [{ t: "bench", x: 81, w: 36, y: 79 }] },
  ],
  fw_dumbbell_reverse_fly: [
    { ...top, noBelly: true, nolegs: true, hands: [[50, 40], [70, 40]], elbows: [[49, 38], [71, 38]], hold: "db" },
    { ...top, noBelly: true, nolegs: true, hands: [[23, 31], [97, 31]], elbows: [[37, 32], [83, 32]], hold: "db" },
  ],
  fw_band_pull_apart: [
    { ...top, hip: [60, 78], noBelly: true, nolegs: true, notorso: true, hands: [[52, 23], [68, 23]], props: [{ t: "band", hands: true }] },
    { ...top, hip: [60, 78], noBelly: true, nolegs: true, notorso: true, hands: [[22, 50.6], [98, 50.6]], props: [{ t: "band", hands: true }] },
  ],
  fw_dumbbell_biceps_curl: [
    { hip: [58, 54], torso: -90, hands: both([61, 57]), elbows: both([59, 43]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { hip: [58, 54], torso: -90, hands: both([69, 33]), elbows: both([59, 43]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_goblet_squat: squat([71, 36], [71, 63], { hold: "goblet" }),
  fw_dumbbell_romanian_deadlift: [
    { hip: [57.5, 54.6], torso: -90, hands: both([60.5, 57]), armBend: B1, feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { hip: [45.5, 58], torso: -18, head: -24, hands: both([66, 78]), armBend: B1, feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_dumbbell_bulgarian_split_squat: [
    { hip: [54, 57], torso: -86, hands: both([56, 60]), armBend: B1, feet: [[69, G], [30, 70]], legBend: BN, hide: ["farArm"], hold: "db", props: [{ t: "chair" }] },
    { hip: [48, 70], torso: -80, hands: both([53, 73]), armBend: B1, feet: [[70, G], [30, 70]], legBend: BN, hide: ["farArm"], hold: "db", props: [{ t: "chair" }] },
  ],
  fw_dumbbell_hip_thrust: thrust({ hipw: true, hands: both([64, 79.5]) }, { hipw: true, hands: both([57.5, 61.5]) }),
  fw_kettlebell_swing: [
    { hip: [42, 62], torso: -34, head: -36, hands: both([43.4, 68.6]), armBend: B1, feet: both([57, G]), legBend: BN, hide: no2, hold: "kb" },
    { hip: [58, 54], torso: -92, hands: both([85, 33]), armBend: B1, feet: both([57, G]), legBend: BN, hide: no2, hold: "kb" },
  ],
  fw_single_leg_dumbbell_calf_raise: raise({ ...oneLeg[0], hold: "db" }, { ...oneLeg[1], hold: "db" }),
  fw_farmer_s_carry: [{ ...step1, flow: 0.62, lift: 5, bob: 2.5, hide: ["farArm"], hold: "db" }, { ...step2, lift: 5, bob: 2.5, hide: ["farArm"], hold: "db" }],
  fw_suitcase_carry: [ // from the front: a lifted leg points towards you, so it looks short
    { front: true, hip: [60, 54], torso: -90, hands: [[45.3, 56.7], [74.7, 56.7]], armBend: [1, -1], feet: [[54.5, G], [66, 84]], knees: [[54.7, 74], [66, 70]], legBend: [1, -1], hold: "db", holdI: [0] },
    { front: true, hip: [60, 54], torso: -90, hands: [[45.3, 56.7], [74.7, 56.7]], armBend: [1, -1], feet: [[54, 84], [65.5, G]], knees: [[54, 70], [65.3, 74]], legBend: [1, -1], hold: "db", holdI: [0] },
  ],
  fw_band_pallof_press: [
    { ...top, hip: [66, 78], noBelly: true, nolegs: true, notorso: true, hands: [[63, 38], [69, 38]], props: [{ t: "anchor", x: 10, y: 38 }] },
    { ...top, hip: [66, 78], noBelly: true, nolegs: true, notorso: true, hands: [[63, 24], [69, 24]], props: [{ t: "anchor", x: 10, y: 38 }] },
  ],
};
// pose labels: codes for figL in the locale; everything else is [start, end]
export const FIG_LAB = {
  dnup: ["bw_calf_raise", "bw_single_leg_calf_raise", "bw_tibialis_raise", "bw_side_lying_leg_raise", "bw_side_lying_adductor_raise", "bw_reverse_crunch", "bw_prone_back_extension", "bw_single_leg_hip_thrust", "bw_step_up", "bw_inverted_row_table",
    "bw_crunch", "bw_donkey_kick", "bw_jump_squat", "bw_towel_biceps_curl", "bw_scapular_push_up", "fw_pull_up", "fw_chin_up", "fw_hanging_knee_raise", "fw_dumbbell_shoulder_press", "fw_dumbbell_lateral_raise", "fw_one_arm_dumbbell_row", "fw_dumbbell_biceps_curl", "fw_dumbbell_hip_thrust", "fw_kettlebell_swing", "fw_single_leg_dumbbell_calf_raise", "fw_dumbbell_overhead_triceps_extension",
    "mc_cable_biceps_curl", "mx_rope_hammer_curl", "mc_cable_lateral_raise", "mx_cable_front_raise", "mc_standing_calf_raise_machine", "mc_seated_calf_raise_machine", "mc_hip_thrust_machine", "mx_smith_machine_hip_thrust", "mc_assisted_pull_up_machine", "mc_shoulder_press_machine", "mx_machine_lateral_raise", "mx_t_bar_row", "mx_chest_supported_row", "mx_machine_preacher_curl", "mx_captain_s_chair_knee_raise", "mx_reverse_hyperextension"],
  updn: ["fw_negative_chin_up", "mx_smith_machine_squat", "mx_smith_machine_split_squat", "mx_smith_machine_romanian_deadlift", "mx_smith_machine_bench_press", "mc_hack_squat", "mx_belt_squat", "mx_assisted_dip_machine", "mc_45_back_extension",
    "bw_single_leg_romanian_deadlift", "bw_nordic_hamstring_curl", "bw_bodyweight_squat", "bw_split_squat", "bw_lateral_lunge", "bw_pistol_squat_to_box", "bw_decline_push_up", "bw_chair_dip", "bw_bodyweight_triceps_extension",
    "fw_dumbbell_bench_press", "fw_lying_triceps_extension", "fw_goblet_squat", "fw_dumbbell_romanian_deadlift", "fw_dumbbell_bulgarian_split_squat"],
  step: ["fw_farmer_s_carry", "fw_suitcase_carry"],
};

// ── warm-up (1.11.0): the four moves of the warm-up list. flow = seconds from pose to pose without a stop ──
const w1 = { flow: 0.4, fl: { torso: 22, ua: 12.5, fa: 12 }, hip: [60, 54], torso: -90, armBend: B1, feet: both([60, G]), legBend: BN, hide: no2 };
const w2 = { hip: [56, 53.6], torso: -90, head: -90, hands: [[60, 53], [82.2, 39.4]], armBend: [1, 1], legBend: BN, props: [{ t: "wall", x: 85 }] };
const plankW = { ...line([30, G], [89, 65]), hands: both([89, G]) };
export const FIGS_WARM = {
  w1: [[60, 7.6], [84.4, 32], [60, 56.4], [35.6, 32]].map(h => ({ ...w1, hands: both(h) })),
  w2: [{ ...w2, feet: [[77, 87.6], [56, 93.5]] }, { ...w2, feet: [[28, 82.3], [56, 93.5]] }],
  w3: [
    { hip: [50, 74], torso: -20, hands: [[78, G], [74, G]], armBend: B1, feet: [[72, G], [13, 89]], toes: [[80, G], [17, G]], legBend: [-1, 1] },
    { hip: [50, 74], torso: -20, hands: [[72, 36.4], [74, G]], armBend: B1, feet: [[72, G], [13, 89]], toes: [[80, G], [17, G]], legBend: [-1, 1] },
  ],
  w4: [
    { hip: [31, 54], torso: -88, hands: both([34, 57]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { hip: [29, 54], torso: 40, head: 66, hands: both([64.5, G]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { ...plankW, armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { hip: [29, 54], torso: 40, head: 66, hands: both([64.5, G]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
  ],
};
