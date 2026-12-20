# Jaron Mohammed

Mechanical Engineering, University of Miami · PhD applicant, Fall 2027

I measure how people stay on their feet, to build devices that help them. I write Morph, a design tool for robotic arms and soft robots, and I work on knee imaging and wearable sensing.

**[Portfolio: jaronm.com](https://jaronm.com)** · [For PhD admissions](https://jaronm.com/phd) · [Papers](https://jaronm.com/research) · [Robotics demos](https://jaronm.com/robotics) · [Code](https://jaronm.com/code)

<a href="https://jaronm.com"><img src="assets/proposal-film.gif" width="600" alt="Sixteen seconds from my proposal film, seven drawn shots, each labelled with what its evidence is: the question, which parts of a wearable device have to be tuned to one person and which can stay fixed for everyone (plan); the two-sensor brace I built, with which volunteers tried to reproduce a 40-degree knee bend blindfolded (published, PLOS ONE 2025); knees from two X-rays, 0.98 mm, femur vs CT, 100 knees (measured, second author, under review); Morph, the design software I built, closing a casting mold round a soft gripper (design only, not built); the elbow exosuit I built in our lab, where our model predicted 11.7 N, we measured 8.6 N and our tests couldn't separate the likely causes (measured); a pipe crawler that should climb and slid back in every simulated climb (simulated); and the loop I want to build, a model proposing a device for one person, drawn as a dashed sleeve on a leg (plan, not built)"></a>

*Sixteen seconds from my two-minute proposal film: the question I want to answer, five pieces of work, and the loop I want to build. Each shot is labelled with what its evidence is: published, measured, simulated, design only or plan.*

### Research

- **Balance under load (published).** For our study of 30 volunteers (PLOS ONE 2025, second author), I designed and built a two-sensor knee instrument and ran the statistical analysis. Volunteers who burned energy faster balanced heel to toe for less time: 3.85 s less per kcal/min (p = 0.020). [Project page](https://jaronm.com/work/musculoskeletal)
- **A 3D knee from two routine X-rays.** Bone Vision rebuilds the knee's bones in 2.5 s. Across 100 arthritic knees, the femur is within 0.98 mm of CT (root-mean-square error). Second author on the manuscript, under review. [Project page](https://jaronm.com/work/bone-vision)
- **Knee angle from a camera and one wearable sensor.** Combining the two cut the error from 3.06° to 0.50° on a synthetic walker. The code is [biomech-teleop](https://github.com/jim4226/biomech-teleop). [Project page](https://jaronm.com/work/movement)
- **How knees are rebuilt from X-rays.** A systematic review of 30 years of methods and their accuracy (PLOS ONE 2026, second author).

### Robotics

Morph's designs are tested in simulation; none has been built in hardware yet.

- **Morph, the robot design software I write.** From a written description it generates a whole desk arm, 182 parts in 15.59 s: the CAD, simulation tests, wiring, firmware, a priced parts list and a manual. [Project page](https://jaronm.com/work/morph)
- **A 24-joint robot hand you drive with your webcam,** and real human motion capture replayed on a Unitree H1 humanoid model. Both run in the browser on models, with no hardware. [Robotics demos](https://jaronm.com/robotics)
- **Pipe robots.** A worm robot I worked on walks through 150 mm pipe like an inchworm, 12 mm a step, in recorded simulations. A twelve-wheel climber Morph generated completed all 24 of its simulated routes. [Worm robot](https://jaronm.com/work/pipe-crawler) · [Pipe robots](https://jaronm.com/work/worm-robots)
- **Robotic arms that check themselves.** Morph audits each arm it generates, part by part. Its audit found 13 pairs of overlapping parts, and I fixed them in the generator (the fix is not yet merged). [Project page](https://jaronm.com/work/robotic-arms)

### Code

- [biomech-teleop](https://github.com/jim4226/biomech-teleop): body pose from a camera and signals from wearable sensors go in; filtered joint angles, the phase of the gait and commands for a humanoid robot come out. Python, with a C++ core and a ROS 2 layer; 50 tests on synthetic input. It has not yet driven a physical robot.
- [HumanVector](https://github.com/jim4226/ClaudeScienceHackathon_2026): four "age clocks" read from an ECG, one for each phase of the heartbeat, on 74,715 ECGs. Our prespecified test, whether disagreement between the clocks predicts mortality, came out null. Its interactive companion is the [HumanVector Atlas](https://github.com/jim4226/jim4226.github.io). [Project page](https://jaronm.com/work/humanvector)
- Also public: [CSIS](https://github.com/jim4226/CSIS), a multi-agent prototype tested in nine red-team rounds; [Workspace Brain](https://github.com/jim4226/claude-workspace-brain), notes that keep a coding agent's memory across sessions; and [Bench](https://github.com/jim4226/FoundersIncHackathon), a hackathon workbench driven by an EEG headband and a camera.
- Morph's code is private for now.

### Papers

- Two-dimensional to three-dimensional knee reconstruction from radiographs and fluoroscopy: A systematic review of methods and accuracy (1995-2025). *PLOS ONE*, 2026; second author. [doi:10.1371/journal.pone.0356987](https://doi.org/10.1371/journal.pone.0356987)
- The role of obesity in physiological stress, balance, and proprioception during repetitive manual material handling tasks. *PLOS ONE*, 2025; second author. [doi:10.1371/journal.pone.0324996](https://doi.org/10.1371/journal.pone.0324996)
- Also: three posters accepted for ORS 2027 (two as first author), seven presentations since 2024, and two manuscripts under review. [Full record](https://jaronm.com/research)

Contact: jim4226@miami.edu
