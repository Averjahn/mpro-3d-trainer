"""
Blender script 5/5: Materials + apply transforms + smooth.
Requires: 01–04 run first.
"""
import bpy
import math

coll = bpy.data.collections.get("Lumipod")
if not coll:
    raise RuntimeError("Run 01_scene_setup.py first.")

def make_material(name, base_color, roughness=0.5, metallic=0.0, transmission=0.0, ior=1.45):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Transmission"].default_value = transmission
    bsdf.inputs["IOR"].default_value = ior
    return mat

# Colors: (R,G,B) 0-1
M_PumpBody = make_material("M_PumpBody", (0.96, 0.97, 0.98), 0.5, 0.05)
M_TransparentPlastic = make_material("M_TransparentPlastic", (0.86, 0.92, 1.0), 0.15, 0.0, 1.0)
M_Reservoir = make_material("M_Reservoir", (0.86, 0.92, 1.0), 0.2, 0.0, 1.0)
M_DarkRubber = make_material("M_DarkRubber", (0.067, 0.094, 0.153), 0.75, 0.0)

assign = {
    "PumpBody": M_PumpBody,
    "PortAssembly": M_DarkRubber,
    "ReservoirCylinder": M_Reservoir,
    "DrivePlunger": M_DarkRubber,
    "ReservoirShell": M_TransparentPlastic,
    "TopCover": M_TransparentPlastic,
}

for obj in coll.objects:
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if obj.name in assign:
        if obj.data.materials:
            obj.data.materials[0] = assign[obj.name]
        else:
            obj.data.materials.append(assign[obj.name])
    obj.data.use_auto_smooth = True
    obj.data.auto_smooth_angle = math.radians(30)
    obj.select_set(False)

bpy.context.view_layer.update()
print("05_materials_and_finalize.py done: materials assigned, transforms applied.")
