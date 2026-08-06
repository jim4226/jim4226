# Jaron Mohammed

**Mechanical Engineering @ University of Miami — robotics, biomechanics, and the software in between.**

I build systems that read human movement and turn it into something a machine can use: markerless motion capture, humanoid teleoperation, state estimation, and the biomechanics research underneath it all. Peer-reviewed work in gait and knee proprioception; founder-side work in medical imaging and computer-vision safety.

---

### 🤖 Featured — robotics

**[biomech-teleop](https://github.com/jim4226/biomech-teleop)** — Biomechanics-grounded humanoid motion transfer.
Markerless pose + wearable IMU → filtered joint states, humanoid joint commands, gait phase, and clinical joint angles. A quaternion **multiplicative EKF** (orientation + online gyro-bias), **damped-least-squares inverse kinematics**, an **adaptive-frequency oscillator** for gait phase, and **pose+IMU Kalman fusion** — a zero-dependency Python core, a header-only C++17 core, and a ROS 2 layer. Every estimator is unit-tested against synthetic ground truth.
`Python` · `C++17` · `ROS 2` · `Kalman filtering` · `inverse kinematics`

### 🧠 AI, agents & research tooling

- **[CSIS](https://github.com/jim4226/CSIS)** — Continuous Self-Improving System: a multi-agent prototype built in public across 9 red-team → fix → regression cycles (246 tests, 99 findings closed).
- **[Bench](https://github.com/jim4226/FoundersIncHackathon)** ([demo](https://foundersinchacknight.netlify.app)) — EEG- and camera-powered workbench that turns physical design interactions into agent-readable project history.
- **[claude-workspace-brain](https://github.com/jim4226/claude-workspace-brain)** — Zero-dependency persistent memory for Claude Code that survives context compaction. One markdown file, two hooks.
- **[HumanVector Atlas](https://jim4226.github.io)** ([code](https://github.com/jim4226/ClaudeScienceHackathon_2026)) — Interactive cross-cohort biomedical evidence atlas (ECG, MRI, CT, genomics) for my *From Clocks to Coordinates* research.

---

### 🔬 Research

- **Lemus, Mohammed, et al.** — *The role of obesity in physiological stress, balance, and proprioception during repetitive manual material handling tasks.* **PLOS ONE (2025).** [PubMed](https://pubmed.ncbi.nlm.nih.gov/40440250/)
- **ORS 2026** — presenter, *AI-Powered 3D Bone Reconstruction for Robotic Knee Arthroplasty.*
- 3 manuscripts in review/prep (X-ray→3D knee reconstruction, osteoarthritis auto-segmentation).

### 🛠️ Stack

`Python` · `C++` · `TypeScript/React` · `ROS 2` · `PyTorch` · state estimation · inverse kinematics · markerless pose estimation · sensor fusion · gait analysis

### 📫 Links

[Portfolio](https://jaronm.com/) · [Google Scholar / PubMed](https://pubmed.ncbi.nlm.nih.gov/?term=Mohammed+J+proprioception) · jim4226@miami.edu
