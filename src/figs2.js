// 1.11.0: stick figures of the library exercises (bodyweight and free weights). Same format as FIGS in App.jsx, plus:
//  front  seen from the front (or, with topv, from above): shoulders ±9 and hips ±5 around the body line, limbs 0 = left, 1 = right
//  topv   seen from above: no floor line; nolegs = only the upper body, notorso = standing, seen from above
//  mid    side view of a body that faces the viewer (side plank, lying on the side): the belly line runs in the middle
//  toes   where the toes are (draws the feet) · pivot = the hips turn around this point (the knees)
//  hold   db | kb | goblet: a weight in the hands (holdI: only this hand) · hipw = a dumbbell on the hips
//  lab    label codes for the poses (figL in the locale): up dn s e h st
const G = 94, no2 = ["farArm", "farLeg"], both = p => [p, p], B1 = [1, 1], BN = [-1, -1];
const SM = { torso: 22, ua: 12.5, fa: 12, th: 17, sh: 17 }; // a smaller body, where the arms go over the head
// a straight body from the feet to the shoulder: hip on the line, torso angle
const line = (foot, sh) => { const a = Math.atan2(sh[1] - foot[1], sh[0] - foot[0]); return { hip: [foot[0] + 40 * Math.cos(a), foot[1] + 40 * Math.sin(a)], torso: (a * 180) / Math.PI }; };
const stand = { hip: [58, 51], torso: -90, hands: both([59, 54]), armBend: B1, legBend: BN, hide: no2 };
const raise = (o1 = {}, o2 = {}) => [
  { ...stand, feet: both([58, 91]), toes: both([66, G]), ...o1 },
  { ...stand, hip: [59.5, 45], feet: both([59.5, 85]), toes: both([66, G]), hands: both([60.5, 48]), ...o2 },
];
const oneLeg = [{ feet: [[58, 91], [40, 74]], toes: [[66, G], [34, 78]], hide: ["farArm"] }, { feet: [[59.5, 85], [41.5, 68]], toes: [[66, G], [35.5, 72]], hide: ["farArm"] }];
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
    { hip: [50, 87], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[10, 86], [10, 91.5]], legBend: B1 },
    { hip: [50, 87], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[17.5, 63.7], [10, 91.5]], legBend: B1 },
  ],
  bw_side_lying_adductor_raise: [
    { hip: [50, 88], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[10, 92], [36, 92]], legBend: B1 },
    { hip: [50, 88], torso: 0, head: -8, mid: true, hands: [[63, 92], [100, 92]], elbows: [[70, 80], [88, 92]], feet: [[13, 75], [36, 92]], legBend: B1 },
  ],
  bw_side_plank: [{ ...line([14, 92], [79, 80]), mid: true, hands: [[80, 51], [91, G]], elbows: [[79.5, 65.5], [79, G]], feet: [[14, 91], [13, 93]], legBend: B1, hide: ["farLeg"] }],
  bw_knee_side_plank: [{ hip: [54.3, 86.2], torso: -14, mid: true, hands: [[80, 51], [91, G]], elbows: [[79.5, 65.5], [79, G]], feet: both([15, 92]), legBend: BN, hide: ["farLeg"] }],
  bw_copenhagen_plank: [{ hip: [62, 74], torso: 11, mid: true, hands: [[89, 50], [99, G]], elbows: [[88, 64.5], [87.5, G]], feet: [[22, 70], [23, 82]], legBend: B1, props: [{ t: "chair" }] }],
  bw_short_lever_copenhagen_plank: [{ hip: [54, 75], torso: 9, mid: true, fl: { sh: 9 }, hands: [[80, 50], [91, G]], elbows: [[79.5, 64.5], [79.5, G]], feet: [[26, 70], [26, 82]], legBend: B1, props: [{ t: "chair" }] }],
  bw_plank_shoulder_tap: [
    { hip: [50, 76.4], torso: -26, hands: [[73.4, G], [75.4, G]], armBend: B1, feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
    { hip: [50, 76.4], torso: -26, hands: [[76, 68], [75.4, G]], armBend: [1, 1], feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
  ],
  bw_reverse_crunch: [
    { hip: [50, 89], torso: 0, head: 0, hands: both([47.2, 92.4]), armBend: B1, feet: both([31, 66]), legBend: B1, supine: true, hide: no2 },
    { hip: [54, 79], torso: 22, head: 0, hands: both([48, 92.5]), armBend: B1, feet: both([52, 50]), legBend: B1, supine: true, hide: no2 },
  ],
  bw_prone_back_extension: [
    { hip: [46, 90], torso: 0, head: 4, hands: both([80, 88]), elbows: both([68, 80]), feet: both([6, 92]), legBend: B1, hide: no2 },
    { hip: [46, 90], torso: -24, head: -18, hands: both([77, 72]), elbows: both([64, 68]), feet: both([6, 92]), legBend: B1, hide: no2 },
  ],
  bw_single_leg_romanian_deadlift: [
    { hip: [56, 54], torso: -90, hands: both([57, 57]), armBend: B1, feet: [[54, 94], [57, G]], legBend: [-1, -1], hide: ["farArm"] },
    { hip: [54, 55], torso: -6, head: -10, hands: both([80, 81]), armBend: B1, feet: [[14.5, 49], [57, G]], legBend: [-1, -1], hide: ["farArm"] },
  ],
  bw_single_leg_hip_thrust: thrust({ feet: [[25, 73], [42, G]], hide: ["farArm"] }, { feet: [[19, 65], [42, G]], hide: ["farArm"] }),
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
    { front: true, hip: [57, 58], torso: -90, hands: [[53, 46], [61, 46]], armBend: [-1, 1], feet: [[34, G], [80, G]], legBend: [1, -1] },
    { front: true, hip: [43.5, 69], torso: -90, hands: [[39.5, 57], [47.5, 57]], armBend: [-1, 1], feet: [[34, G], [80, G]], legBend: [1, -1] },
  ],
  bw_pistol_squat_to_box: [
    { hip: [58, 54], torso: -90, hands: both([86, 32]), armBend: B1, feet: [[74, 90], [58, G]], legBend: BN, hide: ["farArm"], props: [{ t: "chair" }] },
    { hip: [36, 69], torso: -68, hands: both([73, 40]), armBend: B1, feet: [[75.5, 74], [54, G]], legBend: BN, hide: ["farArm"], props: [{ t: "chair" }] },
  ],
  bw_wall_push_up: [
    { ...line([36, G], [71, 38]), hands: both([99, 42]), armBend: B1, feet: both([36, G]), legBend: B1, hide: no2, props: [{ t: "wall", x: 102 }] },
    { ...line([36, G], [84, 48.7]), hands: both([99, 42]), armBend: B1, feet: both([36, G]), legBend: B1, hide: no2, props: [{ t: "wall", x: 102 }] },
  ],
  bw_decline_push_up: [
    { hip: [62.1, 67.2], torso: -4, hands: both([88, G]), armBend: B1, feet: both([22, 70]), legBend: B1, hide: no2, props: [{ t: "chair" }] },
    { hip: [61, 79.1], torso: 13.1, hands: both([88, G]), armBend: B1, feet: both([22, 70]), legBend: B1, hide: no2, props: [{ t: "chair" }] },
  ],
  bw_archer_push_up: [ // from above: the arms point down at the start, so they look short
    { ...top, noBelly: true, hands: [[34, 30], [86, 30]], elbows: [[42, 32], [78, 32]] },
    { ...top, fl: { th: 17.3, sh: 17.3 }, noBelly: true, hip: [67, 60], torso: -75, hands: [[34, 30], [86, 30]], elbows: [[50, 31], [96, 41]] },
  ],
  bw_scapular_push_up: [
    { hip: [50, 78], torso: -20, fl: { ua: 12 }, hands: [[74, G], [76, G]], armBend: B1, feet: [[13, G], [15, G]], legBend: B1, hide: ["farLeg"] },
    { hip: [50, 76], torso: -28, fl: { ua: 16.5 }, hands: [[74, G], [76, G]], armBend: B1, feet: [[14, G], [16, G]], legBend: B1, hide: ["farLeg"] },
  ],
  bw_wall_handstand_hold: [{ fl: SM, hip: [63, 48], torso: 98, head: 92, hands: both([57, G]), armBend: B1, feet: both([69, 15]), legBend: B1, supine: true, hide: no2, props: [{ t: "wall", x: 74 }] }],
  bw_chair_dip: [
    { hip: [46, 67], torso: -103, hands: both([37, 70]), armBend: BN, feet: both([80, 90]), legBend: BN, hide: no2, props: [{ t: "chair" }] },
    { hip: [47, 83], torso: -103, hands: both([37, 70]), armBend: BN, feet: both([80, 90]), legBend: BN, hide: no2, props: [{ t: "chair" }] },
  ],
  bw_bodyweight_triceps_extension: [
    { ...line([10, G], [60, 51.5]), hands: both([81, 72]), armBend: B1, feet: both([10, G]), legBend: B1, hide: no2, props: [{ t: "table" }] },
    { ...line([10, G], [74, 77]), hands: both([81, 72]), armBend: B1, feet: both([10, G]), legBend: B1, hide: no2, props: [{ t: "table" }] },
  ],
  bw_inverted_row_table: [
    { ...line([18, 92], [83.5, 84]), hands: both([84, 55]), armBend: B1, feet: both([18, 92]), legBend: B1, supine: true, hide: no2, grip: true, props: [{ t: "tableHi" }] },
    { ...line([18, 92], [79, 66]), hands: both([84, 55]), elbows: both([81, 69]), feet: both([18, 92]), legBend: B1, supine: true, hide: no2, grip: true, props: [{ t: "tableHi" }] },
  ],
  bw_prone_reverse_snow_angel: [
    { ...top, noBelly: true, hands: [[44.4, 5.6], [75.6, 5.6]] },
    { ...top, noBelly: true, hands: [[43.4, 62.2], [76.6, 62.2]] },
  ],
  bw_towel_biceps_curl: [
    { hip: [50, 54], torso: -90, hands: both([64, 53]), elbows: both([52, 43]), feet: [[74, 74], [49, G]], legBend: BN, hide: ["farArm"], props: [{ t: "towel", from: [64, 53], to: [74, 75] }] },
    { hip: [50, 54], torso: -90, hands: both([64, 35]), elbows: both([52, 43]), feet: [[74, 62], [49, G]], legBend: BN, hide: ["farArm"], props: [{ t: "towel", from: [64, 35], to: [74, 63] }] },
  ],
  bw_crunch: [
    { hip: [48, 89], torso: 0, head: 0, hands: both([80, 80]), elbows: both([68, 77]), feet: both([28, G]), legBend: B1, supine: true, hide: no2 },
    { hip: [48, 89], torso: -20, head: -38, hands: both([80, 65]), elbows: both([67, 66]), feet: both([28, G]), legBend: B1, supine: true, hide: no2 },
  ],
  bw_mountain_climber: [
    { hip: [50, 74], torso: -20, hands: [[75, G], [76, G]], armBend: B1, feet: [[48, 88], [15, G]], legBend: [-1, 1], hide: ["farArm"] },
    { hip: [50, 74], torso: -20, hands: [[75, G], [76, G]], armBend: B1, feet: [[15, G], [48, 88]], legBend: [-1, -1], hide: ["farArm"] },
  ],
  bw_russian_twist: [
    { front: true, hip: [60, 82], torso: -90, hands: [[38, 69], [41.5, 64]], armBend: [1, 1], fl: { th: 13, sh: 13 }, feet: [[50, 92], [70, 92]], legBend: [1, -1] },
    { front: true, hip: [60, 82], torso: -90, hands: [[78.5, 64], [82, 69]], armBend: [-1, -1], fl: { th: 13, sh: 13 }, feet: [[50, 92], [70, 92]], legBend: [1, -1] },
  ],
  bw_donkey_kick: [
    { hip: [46, 70], torso: -2.2, fl: { th: 24, ua: 13, fa: 12 }, hands: both([72, G]), armBend: B1, feet: [[26, G], [26, G]], legBend: BN, hide: ["farArm"] },
    { hip: [46, 70], torso: -2.2, fl: { th: 24, ua: 13, fa: 12 }, hands: both([72, G]), armBend: B1, feet: [[25, 48], [26, G]], legBend: BN, hide: ["farArm"] },
  ],
  bw_jump_squat: [
    { fl: SM, hip: [50, 76], torso: -60, hands: both([48, 72]), armBend: B1, feet: both([60, 92]), toes: both([68, G]), legBend: BN, hide: no2 },
    { fl: SM, hip: [58, 46], torso: -90, hands: both([62, 0.5]), armBend: B1, feet: both([58, 79.5]), toes: both([63, 86]), legBend: BN, hide: no2 },
  ],
  bw_burpee: [
    { fl: SM, hip: [72, 50], torso: -90, hands: both([76, 4]), armBend: B1, feet: both([72, 83.5]), toes: both([77, 90]), legBend: BN, hide: no2 },
    { fl: SM, hip: [62, 78], torso: -38, hands: both([84, 88]), armBend: B1, feet: both([72, 92]), toes: both([79, G]), legBend: BN, hide: no2 },
    { fl: SM, hip: [62, 78.3], torso: -23.8, hands: both([82, G]), armBend: B1, feet: both([30.9, 92]), toes: both([33, G]), legBend: B1, hide: no2 },
    { fl: SM, hip: [62, 78], torso: -38, hands: both([84, 88]), armBend: B1, feet: both([72, 92]), toes: both([79, G]), legBend: BN, hide: no2 },
  ],
  // ── free weights, bar, band ──
  fw_pull_up: [pull, { ...pull, hip: [58, 42], torso: -90, feet: both([49, 74]) }],
  fw_chin_up: [{ ...pull, armBend: BN }, { ...pull, armBend: BN, hip: [56, 42], torso: -88, feet: both([47, 74]) }],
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
    { hip: [44, 60], torso: -10, head: -14, hands: [[67, 84], [82, 71]], armBend: [1, 1], feet: [[40, G], [48, G]], legBend: BN, hold: "db", holdI: [0], props: [{ t: "bench", x: 74, w: 40, y: 74 }] },
    { hip: [44, 60], torso: -10, head: -14, hands: [[59, 62], [82, 71]], elbows: [[55, 48], [75, 65]], feet: [[40, G], [48, G]], legBend: BN, hold: "db", holdI: [0], props: [{ t: "bench", x: 74, w: 40, y: 74 }] },
  ],
  fw_dumbbell_reverse_fly: [
    { ...top, noBelly: true, nolegs: true, hands: [[50, 40], [70, 40]], elbows: [[49, 38], [71, 38]], hold: "db" },
    { ...top, noBelly: true, nolegs: true, hands: [[23, 31], [97, 31]], elbows: [[37, 32], [83, 32]], hold: "db" },
  ],
  fw_band_pull_apart: [
    { ...top, hip: [60, 78], noBelly: true, nolegs: true, notorso: true, hands: [[52, 24], [68, 24]], props: [{ t: "band", hands: true }] },
    { ...top, hip: [60, 78], noBelly: true, nolegs: true, notorso: true, hands: [[22.5, 50], [97.5, 50]], props: [{ t: "band", hands: true }] },
  ],
  fw_dumbbell_biceps_curl: [
    { hip: [58, 54], torso: -90, hands: both([61, 57]), elbows: both([59, 43]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { hip: [58, 54], torso: -90, hands: both([69, 33]), elbows: both([59, 43]), feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_goblet_squat: squat([71, 36], [71, 63], { hold: "goblet" }),
  fw_dumbbell_romanian_deadlift: [
    { hip: [58, 54], torso: -90, hands: both([61, 57]), armBend: B1, feet: both([58, G]), legBend: BN, hide: no2, hold: "db" },
    { hip: [44, 57], torso: -18, head: -24, hands: both([66, 78]), armBend: B1, feet: both([57, G]), legBend: BN, hide: no2, hold: "db" },
  ],
  fw_dumbbell_bulgarian_split_squat: [
    { hip: [54, 57], torso: -86, hands: both([56, 60]), armBend: B1, feet: [[69, G], [30, 70]], legBend: BN, hide: ["farArm"], hold: "db", props: [{ t: "chair" }] },
    { hip: [48, 70], torso: -80, hands: both([53, 73]), armBend: B1, feet: [[70, G], [30, 70]], legBend: BN, hide: ["farArm"], hold: "db", props: [{ t: "chair" }] },
  ],
  fw_dumbbell_hip_thrust: thrust({ hipw: true, hands: both([66, 78]) }, { hipw: true, hands: both([62, 63]) }),
  fw_kettlebell_swing: [
    { hip: [42, 62], torso: -34, head: -36, hands: both([44, 68]), armBend: B1, feet: both([57, G]), legBend: BN, hide: no2, hold: "kb" },
    { hip: [58, 54], torso: -92, hands: both([85, 33]), armBend: B1, feet: both([57, G]), legBend: BN, hide: no2, hold: "kb" },
  ],
  fw_single_leg_dumbbell_calf_raise: raise({ ...oneLeg[0], hold: "db" }, { ...oneLeg[1], hold: "db" }),
  fw_farmer_s_carry: [{ ...step1, hide: ["farArm"], hold: "db" }, { ...step2, hide: ["farArm"], hold: "db" }],
  fw_suitcase_carry: [
    { front: true, hip: [60, 54], torso: -90, hands: [[45.3, 56.7], [74.7, 56.7]], armBend: [1, -1], feet: [[54, G], [66, 88]], legBend: [1, -1], hold: "db", holdI: [0] },
    { front: true, hip: [60, 54], torso: -90, hands: [[45.3, 56.7], [74.7, 56.7]], armBend: [1, -1], feet: [[54, 88], [66, G]], legBend: [1, -1], hold: "db", holdI: [0] },
  ],
  fw_band_pallof_press: [
    { ...top, hip: [66, 78], noBelly: true, nolegs: true, notorso: true, hands: [[63, 38], [69, 38]], props: [{ t: "anchor", x: 10, y: 38 }] },
    { ...top, hip: [66, 78], noBelly: true, nolegs: true, notorso: true, hands: [[63, 24], [69, 24]], props: [{ t: "anchor", x: 10, y: 38 }] },
  ],
};
// pose labels: codes for figL in the locale; everything else is [start, end]
export const FIG_LAB = {
  dnup: ["bw_calf_raise", "bw_single_leg_calf_raise", "bw_tibialis_raise", "bw_side_lying_leg_raise", "bw_side_lying_adductor_raise", "bw_reverse_crunch", "bw_prone_back_extension", "bw_single_leg_hip_thrust", "bw_step_up", "bw_inverted_row_table",
    "bw_crunch", "bw_donkey_kick", "bw_jump_squat", "bw_towel_biceps_curl", "bw_scapular_push_up", "fw_pull_up", "fw_chin_up", "fw_hanging_knee_raise", "fw_dumbbell_shoulder_press", "fw_dumbbell_lateral_raise", "fw_one_arm_dumbbell_row", "fw_dumbbell_biceps_curl", "fw_dumbbell_hip_thrust", "fw_kettlebell_swing", "fw_single_leg_dumbbell_calf_raise", "fw_dumbbell_overhead_triceps_extension"],
  updn: ["bw_single_leg_romanian_deadlift", "bw_nordic_hamstring_curl", "bw_bodyweight_squat", "bw_split_squat", "bw_lateral_lunge", "bw_pistol_squat_to_box", "bw_decline_push_up", "bw_chair_dip", "bw_bodyweight_triceps_extension",
    "fw_dumbbell_bench_press", "fw_lying_triceps_extension", "fw_goblet_squat", "fw_dumbbell_romanian_deadlift", "fw_dumbbell_bulgarian_split_squat"],
  step: ["fw_farmer_s_carry", "fw_suitcase_carry"],
};

// ── warm-up (1.11.0): the four moves of the warm-up list. flow = seconds from pose to pose without a stop ──
const w1 = { flow: 0.4, fl: { torso: 22, ua: 12.5, fa: 12 }, hip: [60, 54], torso: -90, armBend: B1, feet: both([60, G]), legBend: BN, hide: no2 };
const w2 = { hip: [56, 53.6], torso: -90, head: -90, hands: [[60, 53], [86, 40]], armBend: [1, 1], legBend: BN, props: [{ t: "wall", x: 88 }] };
const plankW = { ...line([30, G], [89, 65]), hands: both([89, G]) };
export const FIGS_WARM = {
  w1: [[60, 7.6], [84.4, 32], [60, 56.4], [35.6, 32]].map(h => ({ ...w1, hands: both(h) })),
  w2: [{ ...w2, feet: [[82, 84], [56, 93.5]] }, { ...w2, feet: [[28, 82], [56, 93.5]] }],
  w3: [
    { hip: [50, 74], torso: -20, hands: [[78, G], [74, G]], armBend: B1, feet: [[72, G], [13, 89]], toes: [[80, G], [17, G]], legBend: [-1, 1] },
    { hip: [50, 74], torso: -20, hands: [[72, 36.4], [74, G]], armBend: B1, feet: [[72, G], [13, 89]], toes: [[80, G], [17, G]], legBend: [-1, 1] },
  ],
  w4: [
    { hip: [31, 54], torso: -88, hands: both([34, 57]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { hip: [29, 54], torso: 60, head: 72, hands: both([56, G]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { ...plankW, armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
    { hip: [29, 54], torso: 60, head: 72, hands: both([56, G]), armBend: B1, feet: both([30, G]), legBend: BN, hide: no2 },
  ],
};
