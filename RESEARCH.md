# What I built and how I checked it

[Interactive gallery](https://jim4226.github.io/jim4226/) · [About me](README.md) · [Lab work](https://jaronm.com/research) · [Robotics](https://jaronm.com/robotics)

[Film sources and cover checks](docs/posters/README.md) explain the simulation, data or software test behind each preview.

## Human movement and imaging

**Finding 40° by feel.** I built a [two-sensor knee brace](https://jaronm.com/work/musculoskeletal#instrument), ran trials, analyzed data and helped write the paper. Thirty adults carried boxes and pushed or pulled a sled. A higher rate of energy expenditure was associated with a larger loss of knee position sense and less time balancing heel to toe. We measured both outcomes after the task. We did not measure falls on the job. [Lemus et al., PLOS ONE, 2025](https://doi.org/10.1371/journal.pone.0324996) · [My contributions as second author](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0324996)

**From two views to a 3D knee.** As second author on a review of 28 studies, I helped curate the evidence, analyze the methods and write the paper. How a study constructed its X-rays and scored its errors mattered when we tried to compare methods. [Gurbanli et al., PLOS ONE, 2026](https://doi.org/10.1371/journal.pone.0356987) · [Contributions](https://journals.plos.org/plosone/article/authors?id=10.1371/journal.pone.0356987)

At [Bone Vision](https://jaronm.com/work/bone-vision#ct-accuracy), Dr. Yusif Gurbanli and I developed software to reconstruct knee bones from two X-rays. In a separate 100-knee study using clinical radiographs paired with CT, surface RMSE was **0.98 mm for the femur and 0.92 mm for the tibia**. This is manuscript work under review. A good average can conceal an error at the surface a surgeon cares about.

### Two first-author conference abstracts

Accepted for the **2027 Orthopaedic Research Society meeting**.

- [CT segmentation from twelve hand-traced knees](https://jaronm.com/papers/ors-2027-1284-twelve-hand-traced-knees.pdf). I trained and tested a segmentation pipeline using patient-level splits. Across 24 bones, the mean symmetric surface distance was **0.27 mm**. This evaluates CT segmentation, a different task from reconstructing bones from radiographs.
- [Generating changes in femoral shape](https://jaronm.com/papers/ors-2027-1297-femoral-shape-severity.pdf). In a dataset of 507 MRI-derived knees, I compared two ways of generating synthetic examples. At 90% specificity, sensitivity for severe arthritis rose from **60% to 68%** with disease-related shape changes. Adding unstructured noise made performance worse.

## Robotics

**[Humanoid walking](research/h1/)** · I trained simulated H1 controllers on retargeted human motion. I evaluated both policies on the same 12 held-out walkers. Leaving out any one person changes the mean completion gap from 44.3 percentage points to somewhere between 39.3 and 48.3. Training data volume changed along with the number of people. [Target motion and scores](https://jim4226.github.io/jim4226/h1/) · [Live physics demo](https://jaronm.com/robotics#walk)

**[Biomech Teleop](https://github.com/jim4226/biomech-teleop/tree/feat/camera-return-evidence)** · I built a pose and rate tracker in Python and C++. When a camera returns from an outage, it can be hard to distinguish a temporary error in pose from a real change in inertial drift. The new check reduced false restarts from 47 to 4 in 48 simulated one-second camera shifts. It also reacted more slowly to some true changes. These are synthetic walks. [Review all 384 paired runs](https://github.com/jim4226/biomech-teleop/blob/feat/camera-return-evidence/docs/camera-return.md)

**[Morph and the elbow exosuit](https://jaronm.com/robotics#machines)** · [Morph](https://jaronm.com/work/morph) is software I built to design soft robots and generate casting molds. Its source is private. The exosuit is a separate prototype I built and tested in the lab.

<details><summary>Watch the 16-second workshop film</summary>

<a href="https://jaronm.com/robotics"><img src="assets/proposal-film.gif" width="570" alt="A proposal film labels the evidence behind the knee instrument, bone reconstruction, a gripper design, the elbow rig, a simulated pipe crawler and a proposed wearable."></a>

Each shot carries its own evidence label. The simulated climb and mold design in the film are design studies. The personalized sleeve is a research proposal.

</details>

## Learning and agent tools

**[Weight Hive](https://github.com/jim4226/weight-hive)** · Independent research. I studied when a model should share a weight change, keep a private specialist or skip the edit. In the first study, **523 of 882** shared edits that improved both practice checks hurt accuracy on held-out questions from earlier tasks. In the follow-up, focusing the check on exposed tasks did not reliably prevent forgetting. The [preprint](https://github.com/jim4226/weight-hive/blob/main/paper/weight-hive.pdf) and [locked protocol](https://github.com/jim4226/weight-hive/blob/main/replaycheck/PROTOCOL.md) describe the different experiments.

An [additional replay](https://github.com/jim4226/weight-hive/blob/feat/specialist-availability/replaycheck/OUTAGES.md) asks whether to devote one of eight slots to a backup. I counted a win when accuracy exceeded the frozen model under both answer mappings. For Qwen2.5 1.5B, seven specialists and a backup won more often than eight distinct specialists only when the modeled probability of losing one uniformly random file exceeded 75.8%. Task identity is known. I used recorded scores and simulated outages. No deployment failure rate was measured.

**[Workspace Brain](https://github.com/jim4226/claude-workspace-brain/tree/feat/parallel-handoff-review)** · I built a Claude Code plugin, local viewer and handoff tests. In the [synthetic comparison](https://github.com/jim4226/claude-workspace-brain/blob/feat/parallel-handoff-review/eval/evidence/README.md), Qwen3-4B got 147 of 160 answers right with either structured notes or a plain summary. The two formats tied. The [three-way check](https://jim4226.github.io/jim4226/workspace-brain/#parallel) separately tests a deterministic rule for contradictory updates.

**[CSIS](https://github.com/jim4226/CSIS/tree/feat/batch-boundary-audit)** · I designed a system that reviews proposed changes to agent memory before keeping them. The [five proposals](https://jim4226.github.io/jim4226/csis/) are scripted. In a separate [equal-budget comparison](https://github.com/jim4226/CSIS/blob/feat/batch-boundary-audit/docs/batch-boundaries.md), concentrating the tests near numeric boundaries catches two counting bugs that ordinary grids miss.

**[Bench](https://jim4226.github.io/bench-eeg-camera-workbench/)** · I integrated the camera, headband signal and approval log for our Founders, Inc. hackathon project. Alper Sametoglu built gesture recognition and the reject flow. Claude contributed the EEG, phone camera and mock voting code. The [timing check](https://github.com/jim4226/bench-eeg-camera-workbench/tree/fix/guard-stale-approvals#what-if-a-thumb-goes-up-between-frames) leaves a vote unresolved when the last attention sample no longer identifies the same prototype. The score has no validation as a workload measure.

## HumanVector

I designed and analyzed an ECG study with [Claude’s help](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/CLAUDE_SCIENCE_METHODS.md). Our prespecified test found no detectable additional information about mortality from disagreement between four phase-specific ECG age estimates. In 74,715 complete cases, the adjusted hazard ratio per standard deviation was **1.010**, with a 95% confidence interval of **0.983 to 1.039**. The [independent calculation](https://github.com/jim4226/humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference) uses released summary statistics. It cannot reproduce a patient-level fit.

[Hackathon manuscript](https://jim4226.github.io/papers/from-clocks-to-coordinates-full-paper.pdf) · [Claim ledger](https://github.com/jim4226/humanvector-ecg-age-clocks/blob/main/electrical-body-clock/CLAIM_TO_ARTIFACT_LEDGER.md) · [Atlas sources](https://github.com/jim4226/jim4226.github.io/tree/feat/research-claim-lens) · [Rebuild the CT visualization](research/atlas/)

The Atlas uses separate cohorts for ECG, MRI and CT. Each modality has its own question. No individual is tracked between them.

## Reproduce the gallery

**About the animated knee on my profile.** The two stops on the brace were 40° and 70°. I animated the return to exactly 40° to illustrate the target. Each volunteer had to find that angle by feel. The motion here is an illustration, and its timing is scripted.

I rendered the right femur, tibia and fibula in Blender using [OpenSim gait2392](https://github.com/opensim-org/opensim-models) by Delp et al. (1990), with Anderson and Pandy (1999, 2001), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). I used the [adapted meshes from my site](https://jaronm.com/projects/movement/skeleton/README.txt), smoothed the surfaces, applied the model’s flexion-dependent tibial translations and added a virtual dial. The [Blender scene builder and film](research/flexion/) show how each degree maps to a pose. In [Biomech Teleop](docs/biomech-teleop/), select Gauge and cut the camera to compare that dial with the estimate and last camera reading. The profile also shows a [simulated H1 walk](research/h1/) and a [CT segmentation](research/atlas/).

I use Claude and Codex to help implement, test and document projects. The research artifacts linked above distinguish analysis, recorded results, synthetic inputs and future work. The gallery itself is static. Open [docs/index.html](docs/index.html) locally or serve the `docs` folder. The app needs no tokens, cameras, model downloads or accounts. The [film notes](docs/posters/README.md) describe each simulation, recording or replay, including the sources of all 24 key frames. Font licenses accompany the files.

```sh
python research/h1/test_compare.py
python checks/verify.py
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Optional browser checks use Node 22+ with Playwright and axe-core. From a fresh checkout run the following commands.

```sh
npm install --no-save --no-package-lock --prefix checks playwright@1.66.1 axe-core@4.11.4
npx --prefix checks playwright install chromium
node checks/gallery.cjs
node checks/gallery.cjs --axe
node checks/nav.cjs --axe
node checks/moments.cjs --axe
node checks/gauge.cjs
```

The first browser run opens the files offline. The second starts a temporary loopback server for the accessibility audit. The gauge and frame checks also use FFmpeg. Set `CHROME_PATH` to use an installed Chrome executable. Set `GALLERY_BASE` to the deployed gallery URL including its trailing slash to exercise the hosted pages.
