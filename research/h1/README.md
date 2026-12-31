# Does a walking policy generalize to people it never saw?

I trained two simulated Unitree H1 controllers to follow recorded human motion. One learned from one person, the other from 33. On walks from 12 people held out of training, how often did each controller finish a clip without falling?

[Try the H1 in MuJoCo](https://jaronm.com/robotics#walk) · [Inspect the paired data](completion.csv) · [Read the analysis](compare.py)

| Training set | Mean completion across test walkers |
| --- | ---: |
| One person | 53.5% |
| 33 people | 97.8% |

The second policy did better on nine walkers and tied on three. **Walker 104 is where I’d look next.** Completion rose from 14.4% to 74.4%. That was the stronger policy’s lowest score. I’d replay the failed trials to check whether the falls cluster at the same point in the gait cycle.

## Reproduce the comparison

From the repository root, run either command offline with Python 3.9 or later. Both use only the standard library.

```sh
python research/h1/compare.py
python research/h1/test_compare.py -v
```

The evaluation used 41 clips with 10 trials per clip for each policy. Each walker has equal weight, regardless of their clip count. The script subtracts the two completion rates for each walker, then averages those differences. The gap is **+44.3 percentage points**. Repeating that calculation after dropping each walker in turn gives **+39.3 to +48.3 points**. This range measures sensitivity to a single walker. It is not a confidence interval.

## Check the source

```sh
python research/h1/compare.py --check-source
```

This optional check compares the CSV with the [public results](https://jaronm.com/projects/human-walk/walks.json). The CSV preserves the full precision of `results.policies.one.finished_each` and `results.policies.many.finished_each` as of December 31, 2026. The check pairs entries by walker ID and verifies both published means.

These scripts reproduce the arithmetic from published aggregates. They do not retrain either policy, rerun physics, or establish how the controller would perform on hardware. The comparison alone cannot isolate the effect of training-set diversity from the amount of motion data.

## Rebuild the motion viewer

The [animated viewer](https://jim4226.github.io/jim4226/h1/) shows three **target motions** mapped to 19 joints. The chart reports measured simulation completion rates separately. Those aggregate rates contain no information about the frame at which a fall occurred.

```sh
python research/h1/build_motion.py --check
```

The script reads the [model description](https://jaronm.com/projects/human-walk/h1.xml), [binary reference motion](https://jaronm.com/projects/human-walk/walks.bin) and [clip and benchmark metadata](https://jaronm.com/projects/human-walk/walks.json). It verifies the three SHA-256 digests, applies the joint rotations down the kinematic chain and checks the pelvis-relative positions and scores against [poses.js](../../docs/h1/poses.js). Use `--data DIRECTORY` to point to local copies. Omit `--check` to regenerate the file.

Source motions come from the [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/), funded by NSF EIA-0196217. The viewer uses my [retargeted walking references](https://jaronm.com/robotics#strides). The body shells and motion trails are illustrations.
