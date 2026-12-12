# Jaron Mohammed

Mechanical Engineering and Physics, University of Miami · PhD applicant, Fall 2027

I measure how people stay on their feet, to build devices that help them. I write Morph, a design tool for robotic arms and soft robots, and I work on knee imaging and wearable sensing.

**Portfolio: [jaronm.com](https://jaronm.com)** · **[For PhD admissions](https://jaronm.com/phd)** · [Robotics demos](https://jaronm.com/robotics) · [Papers](https://jaronm.com/research) · [Code](https://jaronm.com/code)

<a href="https://jaronm.com/work/pipe-crawler"><img src="https://jaronm.com/projects/pipe-crawler/poster.jpg" width="600" alt="Replay of a recorded simulation: the worm robot, three collars on small scissor feet, walking through a clear 150 mm pipe"></a>

*The worm robot for 150 mm pipe, in a recorded simulation replayed on its CAD.*

### Projects

Morph's robots are designed and tested in simulation; nothing from Morph has been built in hardware yet.

- **182 parts in 15.59 s.** [Morph](https://jaronm.com/work/morph), the robot design software I write, generates a whole desk arm: CAD, four MuJoCo tests, wiring, firmware, a priced parts list and a manual. By its own scoreboard, 3 of 63 robot descriptions passed (October 2026).
- **10 of 27** generated arms refused by their own checks. [Robotic arms](https://jaronm.com/work/robotic-arms): Morph's fit audit found 13 pairs of overlapping parts, which I fixed in the generator (13 to 0, not yet merged).
- **24-joint hand, one webcam.** [Robotics demos](https://jaronm.com/robotics): my mapping turns 21 tracked hand landmarks into flexion and spread for 21 of the 24 joints of a Shadow Dexterous Hand model, and my code retargets real motion capture to 11 of a Unitree H1 model's 19 joints. In the browser; no hardware.
- **24/24** simulated routes for a twelve-wheel spring climber. [Pipe robots](https://jaronm.com/work/worm-robots): nine soft and rigid concepts for 90 to 150 mm pipe, generated and simulated in Morph; the soft bodies slip.
- **150 mm pipe, 12 mm a step.** [Worm robot](https://jaronm.com/work/pipe-crawler): a pipe-inspection robot I worked on that walks like an inchworm, two of its three collars always gripping. Four recorded simulations replay on its CAD.
- **0.98 mm** femur error (RMSE) against CT across 100 arthritic knees, leave-one-out, from two routine X-rays in 2.5 s per knee. [Knee imaging](https://jaronm.com/work/bone-vision); second author on a manuscript under review.
- **0.50°** knee error (RMSE) on a synthetic walker when body pose from a camera is fused with an IMU (camera alone: 3.06°). [Movement sensing](https://jaronm.com/work/movement); the code is [biomech-teleop](https://github.com/jim4226/biomech-teleop).
- **−3.85 s** of tandem stance per kcal/min of energy expenditure (p = 0.020, n = 30). [Balance under load](https://jaronm.com/work/musculoskeletal): I designed and built the two-IMU knee instrument and ran the statistical analysis. PLOS ONE 2025, second author.

### Code

- [biomech-teleop](https://github.com/jim4226/biomech-teleop): body pose from a camera and wearable-IMU signals in; filtered joint angles, gait phase and humanoid joint commands out. The Python core has a quaternion EKF, damped-least-squares IK, pose+IMU Kalman fusion and an adaptive oscillator for gait phase. A header-only C++17 core has the EKF, IK and oscillator, and a ROS 2 layer wraps the Python core. 50 Python unit tests run on synthetic input. The code has not driven a physical robot.
- [HumanVector](https://github.com/jim4226/ClaudeScienceHackathon_2026): four ECG age clocks, one per electrical phase of the heartbeat. The prespecified test of whether disagreement among the four clocks predicts mortality was null (HR 1.01, n = 74,715). The browser port on my site (jaronm.com) matches the HumanVector repository's Python on 135 of 135 test ECGs. [Project page](https://jaronm.com/work/humanvector).
- [CSIS](https://github.com/jim4226/CSIS): a multi-agent prototype built in public over nine red-team, fix and regression-test cycles; 99 findings: 96 closed, 3 deferred; 286 tests passing on Linux.
- [Workspace Brain](https://github.com/jim4226/claude-workspace-brain): one Markdown file and two hooks that keep a coding agent's project notes across context resets.
- Also public: [Bench](https://github.com/jim4226/FoundersIncHackathon), a hackathon prototype in which an overhead camera and an EEG headband turn work at a desk into a project history an agent can read, and [HumanVector Atlas](https://github.com/jim4226/jim4226.github.io), the interactive companion to the ECG work.
- Morph's code is private for now. Its development branch has 430 test files with 4,933 test functions.

### Papers

- Two-dimensional to three-dimensional knee reconstruction from radiographs and fluoroscopy: A systematic review of methods and accuracy (1995-2025). *PLOS ONE*, 2026; second author. [doi:10.1371/journal.pone.0356987](https://doi.org/10.1371/journal.pone.0356987)
- The role of obesity in physiological stress, balance, and proprioception during repetitive manual material handling tasks. *PLOS ONE*, 2025; second author. [doi:10.1371/journal.pone.0324996](https://doi.org/10.1371/journal.pone.0324996)
- Also: three posters accepted for ORS 2027 (two as first author), seven presentations since 2024, and two manuscripts under review. [Full record](https://jaronm.com/research).

Contact: jim4226@miami.edu
