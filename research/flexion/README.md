# Flexion

[![A virtual knee gauge at forty degrees](../../assets/knee-loop.png)](./knee-loop.mp4)

There's a different question behind each view of this knee.

- **[Profile film](./knee-loop.mp4)**. In the [brace study](https://doi.org/10.1371/journal.pone.0324996), a volunteer had to find 40° again by feel after the knee moved to 70°. The four-second illustration returns exactly to the target. I scripted its timing. It contains no participant data.
- **[Camera experiment](../../docs/biomech-teleop/index.html)**. Choose **Gauge**, then **Cut video**. The bones follow a synthetic reference angle. The inner pointer follows an estimate based on camera frames and angular velocity. The outer pointer stays at the most recent camera angle. Dragging time or changing the view preserves the same underlying trial.

The ring, mounts, light and finish are virtual components I added to make the measurement visible. The shank translates as well as rotates. The translation at every degree comes from the OpenSim knee joint. The display is a kinematic model. It does not measure contact forces or ligament strain.

## Rebuild

I used Blender 5.1.2 with Cycles, Node 22, FFmpeg with libx264 and the packages below. From this directory, run the following commands. Blender will use the CPU when an OptiX device is unavailable.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100 sharp@0.35.6
blender -b --factory-startup --python-exit-code 1 --python instrument.py -- export
blender -b --factory-startup Flexion.blend --python-exit-code 1 --python verify_scene.py
blender -b --factory-startup --python-exit-code 1 --python instrument.py -- plates all
node pack.cjs
node profile.cjs
```

- `Flexion.blend` has a keyframe for each whole degree, starting at frame 1 for 0°. The scene check verifies the packaged font, all 71 joint transforms and the output dimensions.
- For a fast lighting check, substitute `-- plates 0 40 70` for `-- plates all`. Both packaging scripts need the full set.
- `pack.cjs` writes a reference plate and two sizes of pose sheet to `published/`. Only a 736 × 624 region moves. The browser picks the nearest degree for the bone drawing, then projects both independently calculated pointers at their unrounded angles. The 64 tiles cover the entire reference range of this gait trace.
- `profile.cjs` writes the MP4, its first decoded frame and a smaller GIF in `published/`. Run `node verify_film.cjs` to check loop length and first-frame pixel equality.

To publish, copy the three WebPs into `docs/biomech-teleop/`, the PNG and GIF into `assets/`, and the MP4 here. Run `node checks/profile.cjs` and `node checks/gauge.cjs` at the repository root. The latter uses Playwright and FFmpeg. No camera or sensor is required.

## Sources and modifications

The bone surfaces and knee translations come from the [OpenSim gait2392 model](https://github.com/opensim-org/opensim-models/tree/master/Models/Gait2392_Simbody), Delp et al. (1990), with Anderson and Pandy (1999, 2001). The geometry is adapted from [my site’s skeleton](https://jaronm.com/projects/movement/skeleton/README.txt) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The surfaces were triangulated and smoothed. I selected the right femur and lower-leg meshes, sectioned them at the collars, capped them, added the virtual gauge and assigned the materials. The model inputs have been reduced to this joint. See [OpenSim.txt](./OpenSim.txt) for the original model credits.

The dial uses [Commit Mono 1.43, 500 Regular](https://github.com/eigilnikolajsen/commit-mono/tree/d407cd2bf8e01ca1db70544052fbbb9606406c3b/src/fonts/fontlab) by Eigil Nikolajsen, distributed with its [SIL Open Font License](./CommitMono-OFL.txt). The [synthetic gait generator](https://github.com/jim4226/biomech-teleop/blob/520fdef3e306f49c62dc959b50ee7cd9c3e4629d/demo/synthetic.py) and the [browser filter](../../docs/biomech-teleop/tracking.js) supply the interactive measurements.
