// Frame numbers are zero-based. Regenerate with node checks/contacts.cjs --write.
const MOMENTS = {
  "h1": [
    [0, "A new walk", "The target walk was held out of training."],
    [58, "2.18 m forward", "The counter follows the pelvis in simulation."],
    [134, "4.03 m forward", "The controller is still upright. Try another walker."]
  ],
  "weight-hive": [
    [0, "First 42 edits", "Each edit improved both practice scores."],
    [92, "All 882 edits", "The test uses unseen questions from earlier tasks."],
    [155, "523 lost ground", "22 tied. The remaining 337 gained."]
  ],
  "biomech-teleop": [
    [25, "Camera off", "The tracker relies on the simulated gyro for two seconds."],
    [94, "A 6° offset", "The camera returns with an angle six degrees too high."],
    [115, "After the offset", "Compare the estimate with the white reference trace."]
  ],
  "bench": [
    [15, "Shell B in view", "A vote will depend on which shell is in view."],
    [100, "Target changed", "The first vote stays unresolved after the swap."],
    [145, "Shell A approved", "A fresh reading and a new vote agree on A."]
  ],
  "humanvector": [
    [21, "P wave", "One model reads atrial activation across 12 leads."],
    [100, "QRS complex", "A different model reads ventricular activation."],
    [147, "ST–T interval", "Four windows give four age estimates for the same beat."]
  ],
  "atlas": [
    [0, "The rib cage", "The surface comes from one reference CT, s1045."],
    [44, "Around the arch", "The ribs fade as the camera turns."],
    [103, "Follow the aorta", "Trace the vessel down in front of the spine."]
  ],
  "workspace-brain": [
    [17, "Warehouse note", "The warehouse reports calibration at 13:10."],
    [70, "Office note", "The office reports failure and keeps the line paused."],
    [127, "One conflict", "Together the notes disagree about WH-85."]
  ],
  "csis": [
    [64, "65,535 items", "All sixteen bits are one."],
    [112, "65,536 items", "One more item flips every bit to zero."],
    [154, "65,547 items", "The faulty counter now reports only eleven."]
  ]
};
