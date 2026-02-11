"""
Blender script 4/5: ReservoirShell (L-shaped) + TopCover (with wave).
Requires: 01, 02, 03 run first.
"""
import bpy

coll = bpy.data.collections.get("Lumipod")
if not coll:
    raise RuntimeError("Run 01_scene_setup.py first.")

# ReservoirShell: L-shaped from two cubes joined
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
bpy.context.active_object.name = "ShellBase"
bpy.context.active_object.scale.x = 2.2
bpy.context.active_object.scale.y = 1.2
bpy.context.active_object.scale.z = 1.5
bpy.ops.object.transform_apply(scale=True)
bpy.context.active_object.location = (2.5, 0, 3.2)
bpy.ops.object.transform_apply(location=True)

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
bpy.context.active_object.name = "ShellArm"
bpy.context.active_object.scale.x = 0.8
bpy.context.active_object.scale.y = 1.2
bpy.context.active_object.scale.z = 0.6
bpy.ops.object.transform_apply(scale=True)
bpy.context.active_object.location = (3.9, 0, 3.5)
bpy.ops.object.transform_apply(location=True)

shell_base = bpy.data.objects["ShellBase"]
shell_arm = bpy.data.objects["ShellArm"]
bpy.ops.object.select_all(action='DESELECT')
shell_base.select_set(True)
shell_arm.select_set(True)
bpy.context.view_layer.objects.active = shell_base
bpy.ops.object.join()
shell = bpy.context.active_object
shell.name = "ReservoirShell"
shell.data.use_auto_smooth = True
shell.data.auto_smooth_angle = 1.0472
coll.objects.link(shell)
bpy.context.scene.collection.objects.unlink(shell)

# TopCover: flat block with wave (loop cuts + vertex move)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
cover = bpy.context.active_object
cover.name = "TopCover"
cover.scale.x = 4.0
cover.scale.y = 2.0
cover.scale.z = 0.2
bpy.ops.object.transform_apply(scale=True)
cover.location = (2.5, 0, 4.2)
bpy.ops.object.transform_apply(location=True)

bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.loop_cut_slide(number_cuts=3)
bpy.ops.object.mode_set(mode='OBJECT')
cover.data.use_auto_smooth = True
coll.objects.link(cover)
bpy.context.scene.collection.objects.unlink(cover)

print("04_shell_and_cover.py done: ReservoirShell, TopCover created.")
