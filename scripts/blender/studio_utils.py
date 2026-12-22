"""
BIMATEK — Shared Blender 5.3.1 Studio Lighting, PBR Materials & Export Utilities
Produces consistent 3/4 perspective renders (transparent PNG) and web-optimized GLB assets.
"""

import math
import os
import bpy
from mathutils import Vector


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 64
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 8

    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.compression = 15

    # Filmic / AgX color management for premium studio look
    try:
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        scene.view_settings.view_transform = 'Filmic'
    scene.view_settings.exposure = 0.15

    return scene


def make_pbr_mat(
    name,
    color=(0.8, 0.8, 0.8, 1.0),
    metallic=0.0,
    roughness=0.35,
    coat=0.0,
    coat_roughness=0.08,
    transmission=0.0,
    ior=1.45,
    alpha=1.0,
    emission=None,
    emission_strength=0.0,
    specular=0.5,
):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    if bsdf is None:
        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')

    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['IOR'].default_value = ior
    bsdf.inputs['Alpha'].default_value = alpha
    if 'Specular IOR Level' in bsdf.inputs:
        bsdf.inputs['Specular IOR Level'].default_value = specular
    if 'Coat Weight' in bsdf.inputs:
        bsdf.inputs['Coat Weight'].default_value = coat
    if 'Coat Roughness' in bsdf.inputs:
        bsdf.inputs['Coat Roughness'].default_value = coat_roughness
    if 'Transmission Weight' in bsdf.inputs:
        bsdf.inputs['Transmission Weight'].default_value = transmission
    if emission is not None and emission_strength > 0:
        bsdf.inputs['Emission Color'].default_value = emission
        bsdf.inputs['Emission Strength'].default_value = emission_strength
    return mat


def create_material_library():
    return {
        'matte_white': make_pbr_mat(
            'MatteStudioWhite',
            color=(0.86, 0.87, 0.90, 1.0),
            metallic=0.02,
            roughness=0.28,
            coat=0.18,
            coat_roughness=0.12,
        ),
        'off_white': make_pbr_mat(
            'OffWhitePlastic',
            color=(0.76, 0.78, 0.82, 1.0),
            metallic=0.02,
            roughness=0.36,
        ),
        'paper_white': make_pbr_mat(
            'CrispPaper',
            color=(0.95, 0.95, 0.97, 1.0),
            metallic=0.0,
            roughness=0.72,
            specular=0.2,
        ),
        'graphite': make_pbr_mat(
            'DarkGraphite',
            color=(0.085, 0.088, 0.11, 1.0),
            metallic=0.18,
            roughness=0.34,
            coat=0.12,
        ),
        'matte_black': make_pbr_mat(
            'MatteChassisBlack',
            color=(0.032, 0.034, 0.044, 1.0),
            metallic=0.15,
            roughness=0.42,
        ),
        'keycap_black': make_pbr_mat(
            'KeycapBlack',
            color=(0.022, 0.024, 0.032, 1.0),
            metallic=0.05,
            roughness=0.48,
        ),
        'anodized_silver': make_pbr_mat(
            'AnodizedSilver',
            color=(0.68, 0.70, 0.75, 1.0),
            metallic=0.92,
            roughness=0.22,
            coat=0.1,
        ),
        'space_gray': make_pbr_mat(
            'SpaceGrayAluminum',
            color=(0.24, 0.25, 0.30, 1.0),
            metallic=0.88,
            roughness=0.26,
            coat=0.12,
        ),
        'chrome': make_pbr_mat(
            'BrushedChrome',
            color=(0.82, 0.84, 0.88, 1.0),
            metallic=0.98,
            roughness=0.12,
        ),
        'rubber': make_pbr_mat(
            'SoftRubber',
            color=(0.025, 0.025, 0.03, 1.0),
            metallic=0.0,
            roughness=0.82,
            specular=0.25,
        ),
        'purple_metal': make_pbr_mat(
            'BimatekPurpleMetal',
            color=(0.28, 0.10, 0.62, 1.0),
            metallic=0.72,
            roughness=0.24,
            coat=0.35,
        ),
        'purple_glow': make_pbr_mat(
            'BimatekPurpleRGB',
            color=(0.55, 0.24, 0.98, 1.0),
            metallic=0.0,
            roughness=0.18,
            emission=(0.52, 0.22, 1.0, 1.0),
            emission_strength=4.5,
        ),
        'purple_glow_soft': make_pbr_mat(
            'BimatekPurpleSoftGlow',
            color=(0.48, 0.20, 0.92, 1.0),
            metallic=0.0,
            roughness=0.22,
            emission=(0.46, 0.18, 0.96, 1.0),
            emission_strength=2.4,
        ),
        'screen_glow': make_pbr_mat(
            'EditorialScreen',
            color=(0.06, 0.03, 0.14, 1.0),
            metallic=0.05,
            roughness=0.08,
            coat=0.9,
            coat_roughness=0.04,
            emission=(0.22, 0.10, 0.52, 1.0),
            emission_strength=1.35,
        ),
        'lcd_panel': make_pbr_mat(
            'PrinterLCD',
            color=(0.03, 0.03, 0.07, 1.0),
            metallic=0.0,
            roughness=0.06,
            coat=0.95,
            emission=(0.28, 0.14, 0.65, 1.0),
            emission_strength=1.8,
        ),
        'optical_glass': make_pbr_mat(
            'OpticalLensGlass',
            color=(0.10, 0.08, 0.22, 1.0),
            metallic=0.05,
            roughness=0.03,
            transmission=0.82,
            ior=1.52,
            coat=1.0,
            coat_roughness=0.02,
        ),
        'dark_glass': make_pbr_mat(
            'DarkOpticalFace',
            color=(0.018, 0.018, 0.03, 1.0),
            metallic=0.12,
            roughness=0.05,
            coat=1.0,
            coat_roughness=0.03,
        ),
        'tempered_glass': make_pbr_mat(
            'TemperedGlass',
            color=(0.88, 0.86, 0.96, 1.0),
            metallic=0.0,
            roughness=0.02,
            transmission=0.95,
            ior=1.48,
            alpha=0.14,
            coat=1.0,
            coat_roughness=0.02,
        ),
        'pcb_dark': make_pbr_mat(
            'MotherboardPCB',
            color=(0.04, 0.045, 0.06, 1.0),
            metallic=0.22,
            roughness=0.38,
            coat=0.25,
        ),
        'ir_led': make_pbr_mat(
            'InfraredLED',
            color=(0.14, 0.03, 0.18, 1.0),
            metallic=0.1,
            roughness=0.1,
            emission=(0.45, 0.12, 0.72, 1.0),
            emission_strength=1.6,
        ),
        'led_cyan': make_pbr_mat(
            'StatusIndicator',
            color=(0.70, 0.58, 1.0, 1.0),
            metallic=0.0,
            roughness=0.1,
            emission=(0.68, 0.45, 1.0, 1.0),
            emission_strength=4.0,
        ),
    }


def add_bevel(obj, width=0.015, segments=3):
    mod = obj.modifiers.new(name='Bevel', type='BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE'
    mod.angle_limit = math.radians(32)
    mod.harden_normals = False
    return obj


def set_smooth(obj):
    if obj.type != 'MESH':
        return obj
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return obj


def add_box(
    name,
    size=(1.0, 1.0, 1.0),
    location=(0.0, 0.0, 0.0),
    rotation=(0.0, 0.0, 0.0),
    mat=None,
    bevel=0.012,
    segments=3,
    parent=None,
):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=segments)
    set_smooth(obj)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_cylinder(
    name,
    radius=0.5,
    depth=1.0,
    vertices=48,
    location=(0.0, 0.0, 0.0),
    rotation=(0.0, 0.0, 0.0),
    mat=None,
    bevel=0.006,
    parent=None,
):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    set_smooth(obj)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(
    name,
    radius=0.5,
    segments=32,
    ring_count=20,
    location=(0.0, 0.0, 0.0),
    scale=(1.0, 1.0, 1.0),
    mat=None,
    parent=None,
):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=ring_count, radius=radius, location=location
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    set_smooth(obj)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def add_torus(
    name,
    major_radius=0.5,
    minor_radius=0.06,
    major_segments=48,
    minor_segments=18,
    location=(0.0, 0.0, 0.0),
    rotation=(0.0, 0.0, 0.0),
    mat=None,
    parent=None,
):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=major_segments,
        minor_segments=minor_segments,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    set_smooth(obj)
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj


def create_root(name):
    empty = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(empty)
    return empty


def normalize_asset(root, target_extent=1.8):
    """Centers the asset horizontally, rests it cleanly on Z=0, and normalizes scale."""
    bpy.context.view_layer.update()
    # Traverse ALL descendants (including nested pivots like Laptop LidPivot and CCTV CameraHead)
    def is_descendant(obj, ancestor):
        cur = obj
        while cur is not None:
            if cur == ancestor:
                return True
            cur = cur.parent
        return False

    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and is_descendant(o, root)]
    if not meshes:
        return Vector((0, 0, 0)), 1.0

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for obj in meshes:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    size = max_v - min_v
    max_dim = max(size.x, size.y, size.z, 0.001)
    scale_factor = target_extent / max_dim

    root.scale = (scale_factor, scale_factor, scale_factor)
    bpy.context.view_layer.update()

    # Recompute bounds after scale
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for obj in meshes:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    center_x = (min_v.x + max_v.x) * 0.5
    center_y = (min_v.y + max_v.y) * 0.5
    root.location.x -= center_x
    root.location.y -= center_y
    root.location.z -= min_v.z
    bpy.context.view_layer.update()

    final_center = Vector((0.0, 0.0, (max_v.z - min_v.z) * 0.5))
    radius = (max_v - min_v).length * 0.5
    return final_center, radius


def setup_studio(center, radius, camera_azimuth_deg=-38.0, camera_elev_deg=23.0):
    scene = bpy.context.scene

    # Clean neutral-cool studio world with soft reflections
    world = bpy.data.worlds.new('BimatekStudioWorld')
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get('Background')
    if bg:
        bg.inputs['Color'].default_value = (0.78, 0.79, 0.86, 1.0)
        bg.inputs['Strength'].default_value = 0.45

    studio_objs = []

    # Softbox Key Light (front-left elevated)
    def add_area(name, loc, target, energy, size_x, size_y, color):
        ldata = bpy.data.lights.new(name=name, type='AREA')
        ldata.energy = energy
        ldata.shape = 'RECTANGLE'
        ldata.size = size_x
        ldata.size_y = size_y
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        direction = Vector(target) - Vector(loc)
        lobj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        studio_objs.append(lobj)
        return lobj

    # Key softbox — crisp warm-neutral studio key
    add_area('Studio_Key', (-3.2, -3.4, 3.6), center, energy=260, size_x=2.6, size_y=2.2, color=(1.0, 0.99, 0.98))
    # Fill softbox — soft cool fill on opposite side
    add_area('Studio_Fill', (3.6, -2.0, 2.2), center, energy=120, size_x=3.0, size_y=2.4, color=(0.90, 0.93, 1.0))
    # Bimatek purple rim light — subtle luxury violet edge separation
    add_area('Studio_PurpleRim', (2.0, 3.4, 2.6), center, energy=165, size_x=2.4, size_y=1.8, color=(0.62, 0.36, 1.0))
    # Top overhead soft strip for specular highlights on metallic edges
    add_area('Studio_Top', (0.0, 0.2, 4.4), center, energy=95, size_x=3.2, size_y=1.2, color=(0.98, 0.97, 1.0))

    # Shadow catcher ground plane for realistic soft contact shadows on transparent PNG
    bpy.ops.mesh.primitive_plane_add(size=12.0, location=(0.0, 0.0, -0.002))
    floor = bpy.context.active_object
    floor.name = 'Studio_ShadowCatcher'
    floor.is_shadow_catcher = True
    studio_objs.append(floor)

    # Consistent 3/4 Perspective Camera
    cam_data = bpy.data.cameras.new('Studio_Camera')
    cam_data.lens = 52.0
    cam_data.sensor_width = 36.0
    cam_obj = bpy.data.objects.new('Studio_Camera', cam_data)
    bpy.context.collection.objects.link(cam_obj)

    az = math.radians(camera_azimuth_deg)
    el = math.radians(camera_elev_deg)
    dist = max(radius * 3.55, 3.65)

    cx = math.sin(az) * math.cos(el) * dist
    cy = -math.cos(az) * math.cos(el) * dist
    cz = center.z + math.sin(el) * dist

    cam_obj.location = (cx, cy, cz)
    aim_target = Vector((center.x, center.y, center.z * 0.94))
    cam_obj.rotation_euler = (aim_target - cam_obj.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj
    studio_objs.append(cam_obj)

    return studio_objs


def render_and_export(name, root, studio_objs, out_dir, blend_dir):
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(blend_dir, exist_ok=True)

    # 1. Save editable .blend file
    blend_path = os.path.join(blend_dir, f'{name}.blend')
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    # 2. Render transparent studio PNG (Cycles + Denoise)
    png_path = os.path.join(out_dir, f'{name}.png')
    bpy.context.scene.render.filepath = png_path
    bpy.ops.render.render(write_still=True)

    # 3. Export optimized GLB (only product meshes, modifiers applied, no studio rig)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.data.objects:
        if obj not in studio_objs and obj.type in ('MESH', 'EMPTY'):
            obj.select_set(True)

    glb_path = os.path.join(out_dir, f'{name}.glb')
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_materials='EXPORT',
        export_yup=True,
        export_draco_mesh_compression_enable=False,
    )
    print(f'[BIMATEK 3D] Exported {name}: {png_path} & {glb_path}')
