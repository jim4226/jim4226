# From one CT to a point cloud

[Explore the anatomy](https://jim4226.github.io/jim4226/atlas/) · [Full HumanVector Atlas](https://jim4226.github.io/) · [Source data and terms](https://github.com/jim4226/jim4226.github.io/blob/5b47904a074d9a8b7e246163dbb3ee22e820cf2a/ASSET_PROVENANCE.md)

The displayed body comes from one reference exam, **s1045**. The reported Spearman correlations compare age and segmented volume across **1,227 CT exams**. Selecting a group highlights its location on the reference body and looks up its cohort statistic. No statistic is calculated from the number of displayed dots.

## Rebuild

From the repository root, use Python 3.11 with the standard library.

```sh
python research/atlas/sample.py --check
```

The script downloads a [segmented mesh](https://github.com/jim4226/jim4226.github.io/blob/5b47904a074d9a8b7e246163dbb3ee22e820cf2a/public/models/ct-whole-body.glb) and the [published coefficient table](https://github.com/jim4226/jim4226.github.io/blob/5b47904a074d9a8b7e246163dbb3ee22e820cf2a/app/data/ctBodyAssociations.json) from one pinned version of the Atlas. It checks both hashes before using the files. Pass `--data DIRECTORY` to use local copies named `ct-whole-body.glb` and `ctBodyAssociations.json`. Omit `--check` to regenerate [scan.js](../../docs/atlas/scan.js).

For each of 115 structures I sampled triangles in proportion to their area and then sampled points uniformly within each triangle. A fixed random seed makes that choice reproducible. A minimum count keeps small structures visible. I quantized coordinates to a quarter of a mesh unit and grouped the structures into 36 regions using the source table. The browser adds color, motion and optional separation.

The script reproduces the visualization from the published analysis. Recomputing the correlations would require the cohort masks. Scan coverage, body size and sex can affect measured volume. A cross-sectional comparison cannot establish how an individual's anatomy changes over time. The ECGs and MRI data on the full site are drawn from other cohorts.

## Attribution

Wasserthal et al., [TotalSegmentator dataset v2](https://zenodo.org/records/10047292), reference CT s1045 and masks, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [TotalSegmentator paper](https://doi.org/10.1148/ryai.230024). The Atlas transformed the masks into decimated surfaces. This visualization resamples and recolors those surfaces. The geometry and derivatives retain the attribution above. For research and education only.
