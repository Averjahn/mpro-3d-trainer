"""
Blender script 3/5: ReservoirCylinder + DrivePlunger.
Requires: 01, 02 run first.
"""
import bpy
import math

coll = bpy.data.collections.get("Lumipod")
if not coll:
    raise RuntimeError("Run 01_scene_setup.py first.")

# ReservoirCylinder: radius 0.55 cm, height 2.8 cm, 20 segments
bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.55, depth=2.8, location=(0, 0, 0))
res = bpy.context.active_object
res.name = "ReservoirCylinder"
res.rotation_euler = (0, math.pi / 2, 0)
res.location = (2.5, 0, 2.8)
bpy.ops.object.transform_apply(rotation=True, location=True)
res.data.use_auto_smooth = True
coll.objects.link(res)
bpy.context.scene.collection.objects.unlink(res)

# DrivePlunger: thin cylinder inside
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.2, depth=1.6, location=(0, 0, 0))
plunger = bpy.context.active_object
plunger.name = "DrivePlunger"
plunger.rotation_euler = (0, math.pi / 2, 0)
plunger.location = (2.5, 0, 2.2)
bpy.ops.object.transform_apply(rotation=True, location=True)
coll.objects.link(plunger)
bpy.context.scene.collection.objects.unlink(plunger)

print("03_reservoir_and_plunger.py done: ReservoirCylinder, DrivePlunger created.")
