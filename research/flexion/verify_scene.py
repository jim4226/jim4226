"""Verify the packed Blender scene without rendering frames or network access."""
from pathlib import Path
import bpy
from math import cos, sin, radians
import json
base = Path(__file__).resolve().parent
rig = json.loads((base / "rig.json").read_text())
s = bpy.context.scene
assert (s.frame_start, s.frame_end) == (1, 71)
assert (s.render.resolution_x, s.render.resolution_y) == (1280, 1008)
assert any(f.packed_file for f in bpy.data.fonts)
assert all(f.packed_file or f.filepath == "<builtin>" for f in bpy.data.fonts)
a = radians(21)
bone = bpy.data.objects["tibia_r"]
for i in range(71):
    s.frame_set(i + 1)
    assert abs(bone.rotation_euler.z - (a - radians(i))) < 0.00001
    x, y = rig["kneeTx"][i] + 0.0045, rig["kneeTy"][i] + 0.39582
    assert abs(bone.location.x - 10 * (x * cos(a) - y * sin(a))) < 0.00001
    assert abs(bone.location.y - 10 * (x * sin(a) + y * cos(a))) < 0.00001
print("Verified 71 poses, tibial shifts, resolution and embedded lettering.")
