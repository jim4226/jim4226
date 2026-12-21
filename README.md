# Jaron Mohammed

Mechanical Engineering and Physics · University of Miami · PhD applicant for Fall 2027

I study how people keep their balance under load. I built a [two-sensor knee instrument](https://jaronm.com/work/musculoskeletal) to measure joint position sense and now work on estimating knee motion from noisy signals. I want to use those measurements to design wearable devices that help people stay on their feet.

[Knee tracking](https://github.com/jim4226/biomech-teleop) · [ECG clocks](https://github.com/jim4226/humanvector-ecg-age-clocks) · [Research portfolio](https://jaronm.com/research) · [PhD interests](https://jaronm.com/phd) · [Robotics demos](https://jaronm.com/robotics) · [jim4226@miami.edu](mailto:jim4226@miami.edu)

## Peer-reviewed research

- **[Balance under load](https://doi.org/10.1371/journal.pone.0324996) · PLOS ONE, 2025.** I helped design and analyze the experiments as [second author](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0324996). In 30 participants, our mixed-effects model linked each additional kcal/min of energy expenditure during manual handling to 3.85 seconds less in heel-to-toe stance. The study did not track workplace falls.
- **[Reconstructing 3D knees from 2D images](https://doi.org/10.1371/journal.pone.0356987) · PLOS ONE, 2026.** As [second author](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0356987), I helped curate and analyze 28 studies and draft the review. Recent methods reported root mean square errors around 0.5–1.0 mm. Different accuracy metrics and validation protocols prevented a pooled estimate.

## Research code

### [biomech-teleop](https://github.com/jim4226/biomech-teleop) · Tracking knee flexion

I developed a Python and C++ library with Claude’s help to track knee motion between noisy pose samples. In one **synthetic** 45-second walk, a Kalman filter combining pose and inertial rates reduced knee angle RMSE from **3.06° to 0.50°**. The demo and figure use simulated inputs. No real sensors or physical robot were tested.

[Run the demo](https://github.com/jim4226/biomech-teleop#quickstart) · [Synthetic trace](https://github.com/jim4226/biomech-teleop/blob/main/demo/figures/fusion_knee.png) · [Data assumptions](https://github.com/jim4226/biomech-teleop/blob/main/docs/provenance.md)

### [HumanVector](https://github.com/jim4226/humanvector-ecg-age-clocks) · Testing four ECG age clocks

Does disagreement between four phase-specific ECG age estimates help predict mortality? **The prespecified test was null** in 74,715 CODE‑15% cases (hazard ratio per SD 1.010, 95% CI 0.983–1.039). I designed and analyzed the study with [Claude’s help](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/CLAUDE_SCIENCE_METHODS.md) on hypotheses, code and review. The drug analysis is exploratory. The [Atlas](https://github.com/jim4226/jim4226.github.io) draws on **independent cohorts**, so the ECG and imaging panels represent different people.

[Hackathon manuscript](https://jim4226.github.io/papers/from-clocks-to-coordinates-full-paper.pdf) · [Interactive result](https://jim4226.github.io/results/?slide=null) · [Claim ledger](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/electrical-body-clock/CLAIM_TO_ARTIFACT_LEDGER.md) · [Reproduce](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/REPRODUCE.md)

## Prototypes and developer tools

- **[Bench](https://github.com/jim4226/bench-eeg-camera-workbench)** logs design decisions. I integrated the system. Claude authored the EEG and phone camera commits. Alper Sametoglu built gesture recognition and the rejection flow. In [simulation](https://foundersinchacknight.netlify.app/control?demo=1), the same approval can advance a design or trigger review. The [hardware recording](https://foundersinchacknight.netlify.app/live-demo.mp4) shows the setup running. The EEG score remains unvalidated for mental workload.
- **[Workspace Brain](https://github.com/jim4226/claude-workspace-brain/releases/tag/v0.2.1)** uses Markdown and two hooks to preserve decisions across coding sessions. I developed the viewer and evaluation with Claude. In a [recorded A/B test](https://github.com/jim4226/claude-workspace-brain#eval-harness-does-the-brain-help), answers with notes scored higher on five questions about a fictional project. Developer productivity was outside the test.
- **[CSIS](https://github.com/jim4226/CSIS)** explores which changes an agent should keep in memory. I proposed the architecture and worked with Claude on implementation. The [offline demo](https://github.com/jim4226/CSIS/blob/main/scripts/demo_pr_scenario.py) accepts one of five scripted patches and rolls back four. The [internal review record](https://github.com/jim4226/CSIS/blob/main/CYCLES.md#the-numbers) lists three deferred findings.

<a href="https://jaronm.com"><img src="assets/proposal-film.gif" width="520" alt="Sixteen seconds from my proposal film, seven drawn shots, each labelled with what its evidence is: the question, which parts of a wearable device have to be tuned to one person and which can stay fixed for everyone (plan); the two-sensor brace I built, with which volunteers tried to reproduce a 40-degree knee bend blindfolded (published, PLOS ONE 2025); knees from two X-rays, 0.98 mm, femur vs CT, 100 knees (measured, second author, under review); Morph, the design software I built, closing a casting mold round a soft gripper (design only, not built); the elbow exosuit I built in our lab, where our model predicted 11.7 N, we measured 8.6 N and our tests couldn't separate the likely causes (measured); a pipe crawler that should climb and slid back in every simulated climb (simulated); and the loop I want to build, a model proposing a device for one person, drawn as a dashed sleeve on a leg (plan, not built)"></a>

Sixteen seconds from my proposal film. Each shot is labelled with its evidence: published, measured, simulated, design only or plan. [Lab and instrument](https://jaronm.com/work/musculoskeletal) · [Morph](https://jaronm.com/work/morph) generates robot designs. The mold and the crawler shown here are not built. Morph’s code is private.
