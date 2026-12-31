# Films in the experiment gallery

Each preview and its cover use the same data. The web player loads a film only for the selected project. With reduced motion enabled it starts on a still. Press Play or move the timeline. Left and right arrow keys on the timeline advance by one frame.

## What each film shows

| Project | What drives the picture | What to look for |
| --- | --- | --- |
| Humanoid walking | An eight-second MuJoCo run of the 33-person H1 controller, with a reference walk held out of training. Blender uses the saved body poses. | The distance is the pelvis’s forward travel. The reference repeats at 3.8 seconds while the simulation continues. |
| Biomech Teleop | The [tracker](https://github.com/jim4226/biomech-teleop/tree/c888913a850047448ca8a1f5fa42a49b58e9df2a) processes a synthetic gait signal at 200 Hz. Its estimate drives the rendered leg. | The camera is out for two seconds. Its first second back has a six-degree offset. The white trace gives the simulated ground truth. |
| Weight Hive | One dot per [recorded weight edit](https://github.com/jim4226/weight-hive/tree/0e744b2ebb53c559346c748b12e4c4e3a764754c) that improved both practice scores. | The outcomes on unseen questions from earlier tasks split into 523 losses, 22 ties and 337 gains. The sort reveals those groups. |
| Bench | Blender renders the two shells from [Bench CAD](https://github.com/jim4226/bench-eeg-camera-workbench/tree/aee8919aeac6e1c6d193b0da16c76c518a4ed803). The approval code runs on the swap test. | Between test positions, the interpolated path keeps the CAD bounding boxes at least 9.5 mm apart at every rendered frame. The first vote stays unresolved. A fresh reading and a new vote approve A. |
| HumanVector | The four [model estimates](https://github.com/jim4226/humanvector-ecg-age-clocks/tree/84a98e797ee70bc4304ef2195638f8a30f93fb5a) use different intervals across all 12 leads of a median beat from PTB-XL record 00233. | Each highlight shows the interval presented to one model. The estimated ages have no diagnostic interpretation. |
| Anatomy atlas | [CT surface meshes](https://github.com/jim4226/jim4226.github.io/tree/3fb518aa84a521a5d12480e8256e780d996d002e/public/models) of a reference scan, s1045. | The camera rotates and the ribs fade to expose the aorta. The larger study is cross-sectional. This is a single scan. |
| Workspace Brain | The real [handoff checker](https://github.com/jim4226/claude-workspace-brain/tree/820297b111b677ac67256c9d1bb91653157b325d) reads two fictional shift notes. | Each passes alone. The combined review finds one disagreement about scanner WH-85. |
| CSIS | [The boundary test](https://github.com/jim4226/CSIS/tree/fe27c3a7d7b6d40300e679fdac61627cc360baba) probes 32 inputs from 65,520 through 65,551. | The deliberately faulty unsigned counter returns zero for 65,536. The bits display the actual return value. |

## Verify the covers

Each cover is a lossless WebP of a decoded frame from its own final H.264 file. The films are 1000 × 700, silent and 24 or 25 fps. Frame numbers in [timing.json](../../checks/timing.json) start at zero. The software sequences condense results into presentation time.

With Node, FFmpeg and ffprobe on the path, run the following from the repository root.

```sh
node checks/films.cjs
```

The script checks the codec, dimensions, frame count, rate and duration. It compares every decoded RGB pixel in each WebP against the selected MP4 frame. Pass an alternate directory of matched files and a JSON report path as the two optional arguments. To rebuild all the link previews from these covers, use `node checks/cards.cjs` with Playwright and Chromium available. Set `CHROME_PATH` to use an installed browser.

## Geometry, motion and recording credits

- [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/), subject 104, trial 28. The database was created with support from NSF EIA-0196217. The controller uses the reference as a target.
- [Unitree H1 visual meshes](https://github.com/google-deepmind/mujoco_menagerie/tree/75baad4273c9baa79bbafd158a96098831a96b3a/unitree_h1), rendered from simulated transforms. [BSD 3-Clause notice](./H1-LICENSE.txt).
- [OpenSim gait2392 geometry and credits](https://jaronm.com/projects/movement/skeleton/README.txt), Delp et al. and Anderson & Pandy, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Selected segments were posed to follow the tracker’s angle. [Synthetic gait sources](https://github.com/jim4226/biomech-teleop/blob/c888913a850047448ca8a1f5fa42a49b58e9df2a/python/biomech_teleop/normative_gait.py).
- Wagner et al., [PTB-XL v1.0.3](https://doi.org/10.13026/kfzx-aw45), [dataset paper](https://doi.org/10.1038/s41597-020-0495-6), via [PhysioNet](https://doi.org/10.1161/01.CIR.101.23.e215). Median beat with overlaid phase masks, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Wasserthal et al., [TotalSegmentator v2](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected CT structures were converted to meshes, colored and rendered in motion.

## Jump to a measurement

Choose a project, then **Key frames**. Each of the three thumbnails opens the exact frame it describes. The timeline and arrow buttons step through the film. **Copy frame link** on the web or **Pin frame** locally stores the project and zero-based frame number in the URL. For example, `#h1/134` opens the 135th frame. Inside an exhibit use the experiments button or Ctrl/⌘ K to search across all eight projects.

`docs/moments.js` holds the annotations. Run `node checks/contacts.cjs --check` at the repository root to compare the 24 thumbnails with their selected source frames. Add `--write` to regenerate them with FFmpeg and libwebp. The checks use RGB pixel equality after resizing.

The gallery uses [Radix Icons](https://github.com/radix-ui/icons/tree/112af91ad275a63c3a29b0da2588342af74ef9bf) under the [MIT license](../icons/Radix-MIT.txt) and [Commit Mono](https://github.com/eigilnikolajsen/commit-mono/tree/d407cd2bf8e01ca1db70544052fbbb9606406c3b) under the [SIL Open Font License](../fonts/CommitMono-OFL.txt).
