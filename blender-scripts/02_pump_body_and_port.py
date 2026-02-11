"""
Blender script 2/5: PumpBody + PortAssembly.
Requires: 01_scene_setup.py run first (Lumipod collection exists).
"""
import bpy

coll = bpy.data.collections.get("Lumipod")
if not coll:
    raise RuntimeError("Run 01_scene_setup.py first.")

# --- PumpBody: 7.5 x 4.5 x 1.4 cm (in BU with scale 0.01: 7.5, 4.5, 1.4)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
body = bpy.context.active_object
body.name = "PumpBody"
body.scale.x = 7.5
body.scale.y = 4.5
body.scale.z = 1.4
bpy.ops.object.transform_apply(scale=True)
body.location = (0, 0, 0.7)
bpy.ops.object.transform_apply(location=True)

bevel = body.modifiers.new(name="Bevel", type='BEVEL')
bevel.width = 0.1
bevel.segments = 4
bevel.affect = 'EDGES'
bpy.ops.object.modifier_apply(modifier=bevel.name)
body.data.use_auto_smooth = True
body.data.auto_smooth_angle = 1.0472

coll.objects.link(body)
bpy.context.scene.collection.objects.unlink(body)

# --- PortAssembly: small block at bottom
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
port = bpy.context.active_object
port.name = "PortAssembly"
port.scale.x = 2
port.scale.y = 2
port.scale.z = 1
bpy.ops.object.transform_apply(scale=True)
port.location = (2.2, 0, -0.5)
bpy.ops.object.transform_apply(location=True)

bpy.ops.mesh.primitive_cylinder_add(radius=0.4, depth=1.2, location=port.location)
cyl = bpy.context.active_object
cyl.name = "PortHole"
mod = port.modifiers.new(name="Boolean", type='BOOLEAN')
mod.operation = 'DIFFERENCE'
mod.object = cyl
bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.data.objects.remove(cyl, do_unlink=True)

coll.objects.link(port)
bpy.context.scene.collection.objects.unlink(port)

print("02_pump_body_and_port.py done: PumpBody, PortAssembly created.")
