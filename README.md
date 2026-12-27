# Jaron Mohammed

Mechanical Engineering · University of Miami · PhD applicant for Fall 2027

Could you find 40° of knee bend again with your eyes closed? I built a [two-sensor brace](https://jaronm.com/work/musculoskeletal) to measure that error. I also build software for teams picking up unfinished work. You can run the same experiment I did, including the cases where my first approach failed.

[Research](https://jaronm.com/research) · [Robotics demos](https://jaronm.com/robotics) · [PhD interests](https://jaronm.com/phd) · [jim4226@miami.edu](mailto:jim4226@miami.edu)

## Try a build

These project links open working branches with examples you can run locally. I use Claude and Codex for implementation and testing.

### [Workspace Brain](https://github.com/jim4226/claude-workspace-brain/tree/feat/plugin-handoff-evaluation) · Which tickets can the next shift trust?

I built a Markdown viewer, a Claude Code plugin and an evaluation for project handoffs. In the [sample shift](https://github.com/jim4226/claude-workspace-brain/blob/feat/plugin-handoff-evaluation/examples/shift-end.md), a scanner is both calibrated and blocked. Another ticket disappeared. The local report shows the original lines for both. You can check them without sending the notes to a model.

[Run the comparison](https://github.com/jim4226/claude-workspace-brain/tree/feat/plugin-handoff-evaluation#quickstart) · [Inspect the Skill](https://github.com/jim4226/claude-workspace-brain/blob/feat/plugin-handoff-evaluation/skills/handoff/SKILL.md) · [See what the model missed](https://github.com/jim4226/claude-workspace-brain/blob/feat/plugin-handoff-evaluation/eval/evidence/handoff-retest.md)

Do headings help? In [40 synthetic questions with four answer orders](https://github.com/jim4226/claude-workspace-brain/blob/feat/plugin-handoff-evaluation/eval/evidence/README.md), local Qwen3-4B scored **147/160 with either structured notes or a plain summary** and 118/160 with only the latest update. In a separate six-task follow-up, invoking the Skill directly passed five checks versus one for ordinary requests. Two extra passes came from formatting.

### [Bench](https://github.com/jim4226/bench-eeg-camera-workbench/tree/fix/review-integrity-and-replay) · Which prototype got the thumbs-up?

I integrated a camera, gesture voting and a headband signal into a design log. A vote should stay with its prototype when two tracked objects trade places. The [regression tests](https://github.com/jim4226/bench-eeg-camera-workbench/blob/fix/review-integrity-and-replay/tests/test_decisions.py) cover identity changes and archived designs.

[Run the offline simulation](https://github.com/jim4226/bench-eeg-camera-workbench/tree/fix/review-integrity-and-replay#try-the-offline-record) · [Watch the hardware recording](https://foundersinchacknight.netlify.app/live-demo.mp4)

Try the same change at three scores. Only the simulated record changes. The score has no validation as a measure of mental workload. Alper Sametoglu built gesture recognition and the rejection flow. Claude authored the EEG and phone camera commits.

### [Biomech Teleop](https://github.com/jim4226/biomech-teleop/tree/feat/fair-fusion-benchmark) · How long can the camera go dark?

I built a Python and C++ motion library. Combining pose and inertial data reduced knee angle error from **3.06° to 0.50° RMSE** on the same 1,114 synthetic camera frames.

When I simulated a two-second camera outage, estimating a steady sensor offset cut mean error from **4.73° to 0.55°**. When the offset reversed, a simpler method won all ten trials.

[Run the benchmark](https://github.com/jim4226/biomech-teleop/tree/feat/fair-fusion-benchmark#quickstart) · [Compare six conditions](https://github.com/jim4226/biomech-teleop/blob/feat/fair-fusion-benchmark/docs/benchmark.md) · [Inspect the scores](https://github.com/jim4226/biomech-teleop/blob/feat/fair-fusion-benchmark/docs/knee-scores.csv)

### [CSIS](https://github.com/jim4226/CSIS/tree/feat/replayable-decision-report) · What should an agent remember?

One accepted patch and four rollbacks can still be the wrong result. I proposed the architecture and worked with Claude on implementation. The [offline report](https://github.com/jim4226/CSIS/tree/feat/replayable-decision-report#quickstart) lets you inspect each decision on five scripted proposals. [Swap two cases](https://github.com/jim4226/CSIS/blob/feat/replayable-decision-report/tests/test_pr_report.py) and the check fails even though the totals match.

## Peer-reviewed research

- **[Balance under load](https://doi.org/10.1371/journal.pone.0324996) · PLOS ONE, 2025.** I helped design and analyze the experiments as [second author](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0324996). In 30 participants, our mixed-effects model linked each additional kcal/min of energy expenditure during manual handling to 3.85 seconds less in heel-to-toe stance. The study did not track workplace falls.
- **[Reconstructing 3D knees from 2D images](https://doi.org/10.1371/journal.pone.0356987) · PLOS ONE, 2026.** As [second author](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0356987), I helped curate and analyze 28 studies and draft the review. Recent methods reported root mean square errors around 0.5–1.0 mm. Different accuracy metrics and validation protocols prevented a pooled estimate.

## [HumanVector](https://github.com/jim4226/humanvector-ecg-age-clocks/tree/fix/portable-manifest-checkout) · Testing four ECG age clocks

Does disagreement between four phase-specific ECG age estimates help predict mortality? **The prespecified test was null** in 74,715 CODE‑15% cases (hazard ratio per SD 1.010, 95% CI 0.983–1.039). I designed and analyzed the study with [Claude’s help](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/CLAUDE_SCIENCE_METHODS.md) on hypotheses, code and review. The drug analysis is exploratory. The [Atlas](https://github.com/jim4226/jim4226.github.io/tree/fix/atlas-visitor-journey) draws on **independent cohorts**, so the ECG and imaging panels represent different people.

[Hackathon manuscript](https://jim4226.github.io/papers/from-clocks-to-coordinates-full-paper.pdf) · [Interactive result](https://jim4226.github.io/results/?slide=null) · [Claim ledger](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/electrical-body-clock/CLAIM_TO_ARTIFACT_LEDGER.md) · [Reproduce](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/fix/portable-manifest-checkout/REPRODUCE.md) · [Test the Atlas offline](https://github.com/jim4226/jim4226.github.io/tree/fix/atlas-visitor-journey#checks)

## From the workshop

<a href="https://jaronm.com"><img src="assets/proposal-film.gif" width="520" alt="A knee brace, a reconstructed bone, a gripper mold, an elbow exosuit test, a simulated crawler and a proposed wearable. Each shot labels its evidence."></a>

For my elbow exosuit, we predicted **11.7 N** and measured **8.6 N**. We could not isolate the cause. This 16-second film labels which designs we measured, simulated or proposed.

[Lab and instrument](https://jaronm.com/work/musculoskeletal) · [Morph](https://jaronm.com/work/morph) generates robot designs. Its code is private.
