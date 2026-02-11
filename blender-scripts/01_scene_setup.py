"""
Blender script 1/5: Scene setup for Lumipod pump.
Run INSIDE Blender: Scripting tab -> Open -> Run Script (Alt+P).
Do not run with system Python (bpy is only available in Blender).
"""
import bpy

# Clear default objects
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

# Unit scale: 1 Blender unit = 1 cm
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.scene.unit_settings.scale_length = 0.01

# Create Lumipod collection
if "Lumipod" not in bpy.data.collections:
    coll = bpy.data.collections.new("Lumipod")
    bpy.context.scene.collection.children.link(coll)
else:
    coll = bpy.data.collections["Lumipod"]

bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children["Lumipod"]

print("01_scene_setup.py done: units METRIC, scale 0.01, collection Lumipod created.")
