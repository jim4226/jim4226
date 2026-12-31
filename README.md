# Jaron Mohammed

I’m from Couva, Trinidad, and I study mechanical engineering at the University of Miami. I build wearable robots, train walking controllers and study what language models forget.

On the bench, the [elbow exosuit I built](https://jaronm.com/robotics#machines) delivered **8.6 N** at the forearm. Our simulation predicted **11.7 N**. After 50 cycles the reading fell just 2% more, leaving most of the gap unexplained. My favorite part of research is figuring out what to measure next.

**[Try eight interactive experiments ↗](https://jim4226.github.io/jim4226/)** · [Robotics](https://jaronm.com/robotics) · [Papers and methods](RESEARCH.md) · [Portfolio](https://jaronm.com/) · [Email](mailto:jim4226@miami.edu)

<p align="center"><a href="https://jim4226.github.io/jim4226/h1/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/jim4226/jim4226/220590660007fc1c64bc2a15856df8c8239d9f6d/assets/walk-loop.png"><img width="32%" src="assets/walk-loop.gif" alt="A simulated H1 follows a held-out walk. Open the controller comparison."></picture></a> <a href="https://jaronm.com/work/musculoskeletal#instrument"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/jim4226/jim4226/220590660007fc1c64bc2a15856df8c8239d9f6d/assets/knee-loop.png"><img width="32%" src="assets/knee-loop.gif" alt="Open the two-sensor brace study. The model bends from 40° to 70° and returns to the target."></picture></a> <a href="https://jim4226.github.io/jim4226/atlas/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/jim4226/jim4226/220590660007fc1c64bc2a15856df8c8239d9f6d/assets/atlas-loop.png"><img width="32%" src="assets/atlas-loop.gif" alt="The rib cage fades to show the aorta. Explore the structures in the CT atlas."></picture></a></p>

## Three places to start

**[Can a humanoid follow a stranger’s walk?](https://jim4226.github.io/jim4226/h1/)** I trained two H1 controllers in simulation. Across 12 unseen walkers, mean fall-free completion was **53.5%** with one training subject and **97.8%** with 33. For walker 104, the stronger policy still finished only **74.4%** of trials. [Reproduce the comparison](research/h1/)

**[Should every task inherit a weight edit?](https://jim4226.github.io/jim4226/weight-hive/)** In Weight Hive, Qwen voted to share an edit that fixed four more metaphor questions and cost nine correct answers on earlier tasks. Replay the decision or try spending one of eight specialist slots on a backup. [Independent preprint](https://github.com/jim4226/weight-hive/blob/main/paper/weight-hive.pdf) · [Code](https://github.com/jim4226/weight-hive/tree/feat/specialist-availability)

**[Can you find 40° of knee bend by feel?](https://jaronm.com/work/musculoskeletal#instrument)** I built a two-sensor brace and ran trials with 30 volunteers. We found that people who used more energy per minute during manual work tended to miss the target by more afterward. [PLOS ONE study](https://doi.org/10.1371/journal.pone.0324996) · [Our review of 3D knee reconstruction](https://doi.org/10.1371/journal.pone.0356987)

## Try changing one thing

| Experiment | What to try | Source |
| --- | --- | --- |
| [Biomech Teleop](https://jim4226.github.io/jim4226/biomech-teleop/) | Cut the camera for half a second. How closely does the tracker follow the knee? | [Python and C++](https://github.com/jim4226/biomech-teleop/tree/feat/camera-return-evidence) |
| [Bench](https://jim4226.github.io/bench-eeg-camera-workbench/) | Swap two prototypes, then vote between readings. Should the vote count? | [Vote checks](https://github.com/jim4226/bench-eeg-camera-workbench/tree/fix/guard-stale-approvals) |
| [HumanVector](https://jim4226.github.io/jim4226/humanvector/) | Inspect four ECG clocks and the null result in 74,715 cases. | [Statistical audit](https://github.com/jim4226/humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference) |
| [Anatomy atlas](https://jim4226.github.io/jim4226/atlas/) | Separate 115 structures in one CT. Compare volume and age across 1,227 scans. | [3D viewer](https://github.com/jim4226/jim4226.github.io/tree/feat/research-claim-lens) |
| [Workspace Brain](https://jim4226.github.io/jim4226/workspace-brain/) | Find a conflict that only appears when two shifts compare notes. | [Claude Code plugin](https://github.com/jim4226/claude-workspace-brain/tree/feat/parallel-handoff-review) |
| [CSIS](https://jim4226.github.io/jim4226/csis/) | Add one item to an order and watch a passing test miss a counting error. | [Verifier](https://github.com/jim4226/CSIS/tree/feat/batch-boundary-audit) |

I also work on [reconstructing knees from two X-rays](https://jaronm.com/work/bone-vision) and [designing soft robots with Morph](https://jaronm.com/work/morph). My [research notes](RESEARCH.md) include first-author abstracts, collaborators, AI assistance and the limits of each result.
