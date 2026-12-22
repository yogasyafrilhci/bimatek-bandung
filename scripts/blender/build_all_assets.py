"""
BIMATEK — Custom Blender 5.3.1 3D Product Illustration Builder
Generates 5 cohesive, realistic PBR 3D product assets:
  1. printer   (Multifunction Office Printer)
  2. laptop    (Premium Modern Laptop)
  3. cctv      (Professional Surveillance Camera)
  4. projector (Modern Office Projector)
  5. custom-pc (Premium Custom-Built Desktop PC with Tempered Glass & Subtle Purple RGB)

Usage:
  blender --background --python scripts/blender/build_all_assets.py
  blender --background --python scripts/blender/build_all_assets.py -- laptop
"""

import math
import os
import sys
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..', '..'))
OUT_DIR = os.path.join(PROJECT_ROOT, 'public', 'assets', '3d')
BLEND_DIR = os.path.join(SCRIPT_DIR, 'blend')

from studio_utils import (
    reset_scene,
    create_material_library,
    create_root,
    add_box,
    add_cylinder,
    add_sphere,
    add_torus,
    normalize_asset,
    setup_studio,
    render_and_export,
)


# =============================================================================
# 1. PRINTER — Multifunction Office Printer
# =============================================================================
def build_printer():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_Printer')

    # Rubber feet
    for sx in (-0.48, 0.48):
        for sy in (-0.36, 0.36):
            add_cylinder(
                'Foot', radius=0.055, depth=0.03, location=(sx, sy, 0.015),
                mat=m['rubber'], bevel=0.004, parent=root
            )

    # Lower chassis base (dark graphite)
    add_box('BaseLower', (1.16, 0.92, 0.24), (0, 0, 0.15), mat=m['graphite'], bevel=0.02, parent=root)

    # Bottom pull-out paper cassette tray (slightly extended forward)
    add_box('TrayBody', (0.78, 0.42, 0.16), (0, -0.34, 0.14), mat=m['matte_white'], bevel=0.015, parent=root)
    add_box('TrayGrip', (0.28, 0.04, 0.045), (0, -0.555, 0.15), mat=m['graphite'], bevel=0.008, parent=root)
    # Visible crisp paper stack inside open tray extension
    add_box('InputPaperStack', (0.64, 0.30, 0.065), (0, -0.36, 0.22), mat=m['paper_white'], bevel=0.004, parent=root)

    # Main middle body (matte white left/right cheeks + recessed dark output bay)
    add_box('BodyLeft', (0.22, 0.88, 0.36), (-0.47, 0.01, 0.44), mat=m['matte_white'], bevel=0.022, parent=root)
    add_box('BodyRight', (0.22, 0.88, 0.36), (0.47, 0.01, 0.44), mat=m['matte_white'], bevel=0.022, parent=root)
    add_box('BodyBack', (0.78, 0.42, 0.36), (0, 0.24, 0.44), mat=m['matte_white'], bevel=0.02, parent=root)
    add_box('OutputCavity', (0.74, 0.48, 0.28), (0, -0.14, 0.42), mat=m['matte_black'], bevel=0.01, parent=root)

    # Output tray + emerging printed paper sheets
    add_box('OutputTray', (0.66, 0.44, 0.024), (0, -0.32, 0.32), rotation=(math.radians(8), 0, 0), mat=m['graphite'], bevel=0.006, parent=root)
    add_box('PrintedSheet1', (0.52, 0.38, 0.006), (0, -0.36, 0.345), rotation=(math.radians(8), 0, math.radians(1.5)), mat=m['paper_white'], bevel=0.001, parent=root)
    add_box('PrintedSheet2', (0.52, 0.36, 0.006), (0.01, -0.39, 0.355), rotation=(math.radians(9), 0, math.radians(-1.2)), mat=m['paper_white'], bevel=0.001, parent=root)
    # Subtle Bimatek purple graphic stripe printed on top sheet
    add_box('SheetHeaderStripe', (0.38, 0.045, 0.007), (0.01, -0.49, 0.371), rotation=(math.radians(9), 0, math.radians(-1.2)), mat=m['purple_metal'], bevel=0.001, parent=root)

    # Upper flatbed scanner module & lid
    add_box('ScannerDeck', (1.18, 0.90, 0.10), (0, 0.01, 0.66), mat=m['matte_white'], bevel=0.018, parent=root)
    add_box('ScannerAccentTrim', (1.14, 0.86, 0.018), (0, 0.01, 0.715), mat=m['purple_metal'], bevel=0.004, parent=root)
    add_box('ScannerLid', (1.18, 0.90, 0.065), (0, 0.01, 0.755), mat=m['matte_white'], bevel=0.018, parent=root)
    # ADF top feeder module
    add_box('ADFUnit', (0.86, 0.46, 0.085), (-0.06, 0.14, 0.82), mat=m['off_white'], bevel=0.016, parent=root)
    add_box('ADFPaperGuide', (0.58, 0.18, 0.012), (-0.06, 0.16, 0.868), rotation=(math.radians(-10), 0, 0), mat=m['graphite'], bevel=0.003, parent=root)

    # Tilted front control panel with LCD screen & buttons (angled forward toward viewer)
    panel_rot = (math.radians(36), 0, 0)
    add_box('ControlPanel', (0.48, 0.16, 0.042), (0.28, -0.455, 0.595), rotation=panel_rot, mat=m['graphite'], bevel=0.012, parent=root)
    add_box('LCDGlass', (0.22, 0.10, 0.012), (0.21, -0.472, 0.612), rotation=panel_rot, mat=m['lcd_panel'], bevel=0.003, parent=root)
    # Power & tactile buttons
    add_cylinder('PowerBtn', radius=0.018, depth=0.016, location=(0.45, -0.472, 0.612), rotation=panel_rot, mat=m['purple_glow'], bevel=0.002, parent=root)
    for idx, bx in enumerate((0.36, 0.405)):
        for by_off in (-0.024, 0.024):
            add_box(
                f'CtrlBtn_{idx}_{by_off:.2f}', (0.028, 0.024, 0.014),
                (bx, -0.472 + by_off * 0.80, 0.612 + by_off * 0.58),
                rotation=panel_rot, mat=m['anodized_silver'], bevel=0.003, parent=root
            )

    # Subtle side vents
    for i in range(6):
        add_box(f'SideVent_{i}', (0.015, 0.032, 0.16), (0.585, -0.15 + i * 0.068, 0.44), mat=m['matte_black'], bevel=0.002, parent=root)

    center, radius = normalize_asset(root, target_extent=1.85)
    studio = setup_studio(center, radius, camera_azimuth_deg=-36.0, camera_elev_deg=24.0)
    render_and_export('printer', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 2. LAPTOP — Premium Modern Laptop
# =============================================================================
def build_laptop():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_Laptop')

    # Unibody base chassis (anodized aluminum)
    add_box('BaseChassis', (1.42, 0.96, 0.048), (0, 0, 0.032), mat=m['anodized_silver'], bevel=0.014, parent=root)
    # Subtle rubber feet
    for sx in (-0.58, 0.58):
        for sy in (-0.38, 0.38):
            add_cylinder('Foot', radius=0.032, depth=0.012, location=(sx, sy, 0.006), mat=m['rubber'], bevel=0.002, parent=root)

    # Recessed keyboard well + purple subtle underglow plate
    add_box('KeyboardWell', (1.16, 0.44, 0.012), (0, 0.13, 0.054), mat=m['matte_black'], bevel=0.004, parent=root)
    add_box('BacklightStrip', (1.14, 0.42, 0.004), (0, 0.13, 0.056), mat=m['purple_glow_soft'], bevel=0.0, parent=root)

    # Chiclet keycap grid (5 realistic rows)
    rows = [
        (0.30, 14, 0.068, 0.042),
        (0.23, 14, 0.068, 0.055),
        (0.155, 13, 0.072, 0.055),
        (0.08, 12, 0.076, 0.055),
        (0.005, 8, 0.072, 0.055),
    ]
    for r_idx, (ry, count, kw, kd) in enumerate(rows):
        if r_idx == 4:
            # Bottom row with wide spacebar
            positions = [(-0.49, 0.08), (-0.39, 0.08), (-0.28, 0.09), (0.0, 0.40), (0.28, 0.09), (0.39, 0.08), (0.49, 0.08)]
            for k_idx, (kx, w) in enumerate(positions):
                add_box(f'Key_r4_{k_idx}', (w, kd, 0.012), (kx, ry, 0.062), mat=m['keycap_black'], bevel=0.003, segments=2, parent=root)
        else:
            span = 1.08
            step = span / count
            start_x = -span / 2 + step / 2
            for k_idx in range(count):
                kx = start_x + k_idx * step
                add_box(f'Key_r{r_idx}_{k_idx}', (kw, kd, 0.012), (kx, ry, 0.062), mat=m['keycap_black'], bevel=0.003, segments=2, parent=root)

    # Precision glass trackpad
    add_box('Trackpad', (0.44, 0.28, 0.008), (0, -0.26, 0.055), mat=m['space_gray'], bevel=0.004, parent=root)
    # Front thumb notch
    add_box('ThumbNotch', (0.18, 0.03, 0.014), (0, -0.472, 0.048), mat=m['space_gray'], bevel=0.004, parent=root)

    # Side speaker grilles & USB-C ports
    for sx in (-0.64, 0.64):
        add_box(f'SpeakerGrille_{sx:.1f}', (0.055, 0.36, 0.004), (sx, 0.12, 0.056), mat=m['graphite'], bevel=0.001, parent=root)
    for py in (0.18, 0.28):
        add_box(f'USBC_L_{py:.2f}', (0.012, 0.042, 0.014), (-0.712, py, 0.032), mat=m['matte_black'], bevel=0.003, parent=root)

    # Precision hinge cylinder
    add_cylinder(
        'Hinge', radius=0.022, depth=0.92, location=(0, 0.46, 0.056),
        rotation=(0, math.radians(90), 0), mat=m['graphite'], bevel=0.003, parent=root
    )

    # Display Lid Assembly (opened at ~112 degrees from closed)
    lid_pivot = create_root('LidPivot')
    lid_pivot.location = (0, 0.46, 0.062)
    lid_pivot.rotation_euler = (math.radians(-20), 0, 0)  # Tilted back 20 deg from vertical
    lid_pivot.parent = root

    # Aluminum lid back shell
    add_box('LidBack', (1.42, 0.030, 0.90), (0, 0.015, 0.45), mat=m['anodized_silver'], bevel=0.010, parent=lid_pivot)
    # Matte-black screen bezel glass
    add_box('ScreenBezel', (1.39, 0.010, 0.87), (0, -0.001, 0.45), mat=m['dark_glass'], bevel=0.004, parent=lid_pivot)
    # Illuminated active display panel
    add_box('ActiveDisplay', (1.31, 0.006, 0.78), (0, -0.006, 0.455), mat=m['screen_glow'], bevel=0.002, parent=lid_pivot)
    # Subtle abstract purple editorial light ribbons on display
    add_box('ScreenAccent1', (0.58, 0.004, 0.032), (-0.22, -0.009, 0.56), mat=m['purple_glow'], bevel=0.002, parent=lid_pivot)
    add_box('ScreenAccent2', (0.36, 0.004, 0.018), (-0.33, -0.009, 0.49), mat=m['led_cyan'], bevel=0.002, parent=lid_pivot)
    add_box('ScreenCard1', (0.32, 0.004, 0.22), (0.32, -0.009, 0.46), mat=m['purple_metal'], bevel=0.004, parent=lid_pivot)
    # Tiny webcam sensor
    add_cylinder('Webcam', radius=0.010, depth=0.006, location=(0, -0.006, 0.865), rotation=(math.radians(90), 0, 0), mat=m['optical_glass'], bevel=0.0, parent=lid_pivot)

    center, radius = normalize_asset(root, target_extent=1.95)
    studio = setup_studio(center, radius, camera_azimuth_deg=-34.0, camera_elev_deg=22.0)
    render_and_export('laptop', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 3. CCTV — Professional Surveillance Camera
# =============================================================================
def build_cctv():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_CCTV')

    # Wall/ceiling mounting baseplate (positioned at rear-bottom)
    add_cylinder('MountBase', radius=0.28, depth=0.07, location=(0, 0.62, 0.22), rotation=(math.radians(90), 0, 0), mat=m['matte_white'], bevel=0.012, parent=root)
    add_cylinder('MountCollar', radius=0.14, depth=0.12, location=(0, 0.54, 0.22), rotation=(math.radians(90), 0, 0), mat=m['graphite'], bevel=0.008, parent=root)
    for angle_deg in (30, 150, 270):
        rad = math.radians(angle_deg)
        add_cylinder(
            f'Screw_{angle_deg}', radius=0.022, depth=0.02,
            location=(math.cos(rad) * 0.20, 0.585, 0.22 + math.sin(rad) * 0.20),
            rotation=(math.radians(90), 0, 0), mat=m['anodized_silver'], bevel=0.003, parent=root
        )

    # Articulated mounting arm & ball knuckle
    add_cylinder('ArmStem', radius=0.055, depth=0.38, location=(0, 0.36, 0.29), rotation=(math.radians(72), 0, 0), mat=m['matte_white'], bevel=0.006, parent=root)
    add_sphere('ArmKnuckle', radius=0.095, location=(0, 0.18, 0.36), mat=m['graphite'], parent=root)
    add_cylinder('ArmNeck', radius=0.052, depth=0.18, location=(0, 0.10, 0.44), rotation=(math.radians(15), 0, 0), mat=m['matte_white'], bevel=0.005, parent=root)

    # Camera Head Assembly (angled slightly downward in surveillance posture)
    head = create_root('CameraHead')
    head.location = (0, 0.0, 0.58)
    head.rotation_euler = (math.radians(-10), 0, 0)
    head.parent = root

    # Main cylindrical weatherproof housing
    add_cylinder('MainBody', radius=0.24, depth=0.72, location=(0, 0.02, 0), rotation=(math.radians(90), 0, 0), mat=m['matte_white'], bevel=0.02, parent=head)
    # Rear dark graphite cap & cooling ribs
    add_cylinder('RearCap', radius=0.225, depth=0.14, location=(0, 0.40, 0), rotation=(math.radians(90), 0, 0), mat=m['graphite'], bevel=0.015, parent=head)
    # Bimatek purple signature ring around housing
    add_torus('BrandRing', major_radius=0.242, minor_radius=0.014, location=(0, -0.18, 0), rotation=(math.radians(90), 0, 0), mat=m['purple_metal'], parent=head)

    # Sculpted overhanging sun-shield / rain hood
    add_box('SunShieldTop', (0.48, 0.78, 0.045), (0, -0.06, 0.255), mat=m['matte_white'], bevel=0.016, parent=head)
    add_box('SunShieldL', (0.038, 0.56, 0.20), (-0.245, -0.14, 0.15), mat=m['matte_white'], bevel=0.012, parent=head)
    add_box('SunShieldR', (0.038, 0.56, 0.20), (0.245, -0.14, 0.15), mat=m['matte_white'], bevel=0.012, parent=head)

    # Front optical face assembly
    add_cylinder('FrontBezel', radius=0.235, depth=0.06, location=(0, -0.34, 0), rotation=(math.radians(90), 0, 0), mat=m['graphite'], bevel=0.01, parent=head)
    add_cylinder('DarkFaceplate', radius=0.21, depth=0.02, location=(0, -0.365, 0), rotation=(math.radians(90), 0, 0), mat=m['dark_glass'], bevel=0.004, parent=head)

    # Precision multi-ring optical lens barrel + curved glass lens
    add_cylinder('LensOuterRing', radius=0.125, depth=0.065, location=(0, -0.385, 0), rotation=(math.radians(90), 0, 0), mat=m['anodized_silver'], bevel=0.005, parent=head)
    add_cylinder('LensInnerBarrel', radius=0.102, depth=0.055, location=(0, -0.398, 0), rotation=(math.radians(90), 0, 0), mat=m['matte_black'], bevel=0.003, parent=head)
    add_torus('LensPurpleAccent', major_radius=0.112, minor_radius=0.008, location=(0, -0.415, 0), rotation=(math.radians(90), 0, 0), mat=m['purple_glow_soft'], parent=head)
    add_sphere('OpticalGlassLens', radius=0.095, location=(0, -0.39, 0), scale=(1.0, 0.45, 1.0), mat=m['optical_glass'], parent=head)

    # Ring of 8 subtle IR LED emitters around the lens
    for i in range(8):
        ang = math.radians(i * 45 + 22.5)
        lx = math.cos(ang) * 0.165
        lz = math.sin(ang) * 0.165
        add_cylinder(f'IR_LED_{i}', radius=0.016, depth=0.016, location=(lx, -0.372, lz), rotation=(math.radians(90), 0, 0), mat=m['ir_led'], bevel=0.003, parent=head)

    # Tiny status LED
    add_sphere('StatusLED', radius=0.012, location=(0, -0.376, -0.17), mat=m['led_cyan'], parent=head)

    center, radius = normalize_asset(root, target_extent=1.85)
    studio = setup_studio(center, radius, camera_azimuth_deg=-40.0, camera_elev_deg=20.0)
    render_and_export('cctv', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 4. PROJECTOR — Modern Office Projector
# =============================================================================
def build_projector():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_Projector')

    # Adjustable leveling feet
    for sx in (-0.52, 0.52):
        for sy in (-0.36, 0.36):
            add_cylinder('Foot', radius=0.052, depth=0.036, location=(sx, sy, 0.018), mat=m['rubber'], bevel=0.004, parent=root)

    # Lower graphite chassis
    add_box('LowerShell', (1.36, 0.98, 0.17), (0, 0, 0.12), mat=m['graphite'], bevel=0.024, parent=root)
    # Bimatek purple subtle parting trim band
    add_box('MiddleTrim', (1.38, 1.00, 0.022), (0, 0, 0.215), mat=m['purple_metal'], bevel=0.006, parent=root)
    # Upper matte-white sculpted shell
    add_box('UpperShell', (1.38, 1.00, 0.18), (0, 0, 0.31), mat=m['matte_white'], bevel=0.028, parent=root)

    # Deeply recessed front projection lens bay (offset to left-front)
    add_cylinder('LensCavity', radius=0.165, depth=0.14, location=(-0.32, -0.46, 0.22), rotation=(math.radians(90), 0, 0), mat=m['matte_black'], bevel=0.008, parent=root)
    add_cylinder('LensOuterRing', radius=0.155, depth=0.12, location=(-0.32, -0.48, 0.22), rotation=(math.radians(90), 0, 0), mat=m['anodized_silver'], bevel=0.006, parent=root)
    add_torus('LensPurpleRing', major_radius=0.142, minor_radius=0.010, location=(-0.32, -0.535, 0.22), rotation=(math.radians(90), 0, 0), mat=m['purple_glow_soft'], parent=root)
    add_cylinder('LensInnerTube', radius=0.125, depth=0.08, location=(-0.32, -0.51, 0.22), rotation=(math.radians(90), 0, 0), mat=m['matte_black'], bevel=0.004, parent=root)
    add_sphere('ProjectionLens', radius=0.118, location=(-0.32, -0.505, 0.22), scale=(1.0, 0.42, 1.0), mat=m['optical_glass'], parent=root)

    # Front exhaust ventilation grille (right side of front face)
    add_box('FrontVentRecess', (0.52, 0.05, 0.18), (0.28, -0.485, 0.21), mat=m['matte_black'], bevel=0.008, parent=root)
    for i in range(9):
        add_box(f'FrontLouver_{i}', (0.022, 0.06, 0.16), (0.06 + i * 0.054, -0.49, 0.21), mat=m['graphite'], bevel=0.003, parent=root)

    # Side intake vents (left & right)
    for sx in (-0.692, 0.692):
        for i in range(7):
            add_box(f'SideVent_{sx:.1f}_{i}', (0.018, 0.048, 0.14), (sx, -0.26 + i * 0.085, 0.22), mat=m['matte_black'], bevel=0.002, parent=root)

    # Top focus & zoom adjustment dial bay above lens
    add_box('ZoomBay', (0.28, 0.14, 0.024), (-0.32, -0.26, 0.402), mat=m['graphite'], bevel=0.006, parent=root)
    add_cylinder('FocusRing', radius=0.045, depth=0.028, location=(-0.39, -0.26, 0.412), mat=m['anodized_silver'], bevel=0.003, parent=root)
    add_cylinder('ZoomRing', radius=0.045, depth=0.028, location=(-0.25, -0.26, 0.412), mat=m['anodized_silver'], bevel=0.003, parent=root)

    # Top control keypad (back-right)
    add_box('KeypadPlate', (0.38, 0.26, 0.016), (0.34, 0.16, 0.402), mat=m['off_white'], bevel=0.008, parent=root)
    # Navigation ring
    add_torus('NavRing', major_radius=0.068, minor_radius=0.014, location=(0.39, 0.16, 0.414), mat=m['graphite'], parent=root)
    add_cylinder('NavCenter', radius=0.032, depth=0.018, location=(0.39, 0.16, 0.414), mat=m['anodized_silver'], bevel=0.003, parent=root)
    # Glowing power button + status LEDs
    add_cylinder('PowerBtn', radius=0.026, depth=0.018, location=(0.22, 0.21, 0.414), mat=m['purple_glow'], bevel=0.003, parent=root)
    for idx in range(3):
        add_cylinder(f'TopLED_{idx}', radius=0.009, depth=0.012, location=(0.20 + idx * 0.034, 0.10, 0.412), mat=m['led_cyan'], bevel=0.002, parent=root)

    # IR sensor window on front
    add_cylinder('IRWindow', radius=0.022, depth=0.016, location=(-0.57, -0.495, 0.22), rotation=(math.radians(90), 0, 0), mat=m['dark_glass'], bevel=0.003, parent=root)

    center, radius = normalize_asset(root, target_extent=1.90)
    studio = setup_studio(center, radius, camera_azimuth_deg=-36.0, camera_elev_deg=24.0)
    render_and_export('projector', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 5. CUSTOM PC — Premium Custom-Built Desktop PC (Tempered Glass + Purple RGB)
# =============================================================================
def build_custom_pc():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_CustomPC')

    # Case dimensions: X=width(0.56), Y=depth(1.08), Z=height(1.16)
    # Front faces -Y, Tempered Glass Side Panel faces -X (facing our 3/4 camera!)

    # Angled metallic feet
    for sx in (-0.21, 0.21):
        for sy in (-0.42, 0.42):
            add_box(f'CaseFoot_{sx:.2f}_{sy:.2f}', (0.09, 0.14, 0.055), (sx, sy, 0.028), mat=m['space_gray'], bevel=0.008, parent=root)

    # Structural outer frame (open on -X for tempered glass view!)
    add_box('CaseBottom', (0.56, 1.08, 0.045), (0, 0, 0.075), mat=m['matte_black'], bevel=0.008, parent=root)
    add_box('CaseTop', (0.56, 1.08, 0.050), (0, 0, 1.19), mat=m['matte_black'], bevel=0.012, parent=root)
    add_box('TopMesh', (0.38, 0.78, 0.012), (0, 0.02, 1.216), mat=m['graphite'], bevel=0.003, parent=root)
    add_box('CaseBack', (0.56, 0.045, 1.12), (0, 0.52, 0.635), mat=m['matte_black'], bevel=0.008, parent=root)
    add_box('CaseRightSide', (0.036, 1.06, 1.12), (0.265, 0, 0.635), mat=m['matte_black'], bevel=0.008, parent=root)

    # Front bezel frame with airflow mesh & vertical purple accent strip (clean non-overlapping joints)
    add_box('FrontFrameL', (0.07, 0.06, 0.96), (-0.245, -0.52, 0.64), mat=m['graphite'], bevel=0.008, parent=root)
    add_box('FrontFrameR', (0.07, 0.06, 0.96), (0.245, -0.52, 0.64), mat=m['graphite'], bevel=0.008, parent=root)
    add_box('FrontFrameTop', (0.56, 0.06, 0.08), (0, -0.52, 1.16), mat=m['graphite'], bevel=0.010, parent=root)
    add_box('FrontFrameBot', (0.56, 0.06, 0.10), (0, -0.52, 0.11), mat=m['graphite'], bevel=0.010, parent=root)
    add_box('FrontRGBStrip', (0.014, 0.016, 0.94), (-0.281, -0.545, 0.64), mat=m['purple_glow'], bevel=0.003, parent=root)

    # Top-front I/O panel (power button + USB)
    add_cylinder('CasePowerBtn', radius=0.022, depth=0.014, location=(-0.14, -0.44, 1.216), mat=m['purple_glow'], bevel=0.002, parent=root)
    for idx in range(2):
        add_box(f'TopUSB_{idx}', (0.036, 0.018, 0.01), (-0.04 + idx * 0.06, -0.44, 1.216), mat=m['anodized_silver'], bevel=0.002, parent=root)

    # Bottom PSU Shroud
    add_box('PSUShroud', (0.48, 0.98, 0.24), (0.02, 0.02, 0.21), mat=m['graphite'], bevel=0.010, parent=root)
    add_box('PSUBadge', (0.01, 0.22, 0.042), (-0.222, -0.10, 0.21), mat=m['purple_metal'], bevel=0.004, parent=root)

    # ATX Motherboard mounted on right internal tray (x = +0.19)
    add_box('Motherboard', (0.024, 0.62, 0.72), (0.19, 0.12, 0.72), mat=m['pcb_dark'], bevel=0.004, parent=root)
    # VRM Heatsinks & I/O shroud
    add_box('VRM_Top', (0.055, 0.26, 0.075), (0.155, 0.14, 1.00), mat=m['space_gray'], bevel=0.006, parent=root)
    add_box('VRM_Rear', (0.065, 0.10, 0.28), (0.15, 0.36, 0.85), mat=m['space_gray'], bevel=0.006, parent=root)
    add_box('ChipsetHS', (0.04, 0.16, 0.14), (0.16, -0.06, 0.48), mat=m['space_gray'], bevel=0.005, parent=root)

    # 4× DDR5 RAM Sticks with subtle purple RGB top lightbars
    for i in range(4):
        ry = -0.05 - i * 0.028
        add_box(f'RAM_{i}', (0.072, 0.014, 0.24), (0.14, ry, 0.82), mat=m['matte_black'], bevel=0.002, parent=root)
        add_box(f'RAM_RGB_{i}', (0.012, 0.012, 0.23), (0.102, ry, 0.82), mat=m['purple_glow_soft'], bevel=0.002, parent=root)

    # AIO CPU Cooler Pump Block with Bimatek purple infinity ring
    add_cylinder('AIOPump', radius=0.088, depth=0.085, location=(0.135, 0.14, 0.82), rotation=(0, math.radians(90), 0), mat=m['graphite'], bevel=0.008, parent=root)
    add_torus('AIORing', major_radius=0.064, minor_radius=0.009, location=(0.090, 0.14, 0.82), rotation=(0, math.radians(90), 0), mat=m['purple_glow'], parent=root)
    add_cylinder('AIOCenter', radius=0.048, depth=0.01, location=(0.092, 0.14, 0.82), rotation=(0, math.radians(90), 0), mat=m['dark_glass'], bevel=0.002, parent=root)
    # Top AIO Radiator
    add_box('TopRadiator', (0.28, 0.62, 0.075), (0.02, 0.02, 1.12), mat=m['matte_black'], bevel=0.006, parent=root)
    # Braided AIO coolant tubes (clean curved segment)
    add_cylinder('AIOTube1', radius=0.014, depth=0.34, location=(0.06, 0.02, 0.96), rotation=(math.radians(34), math.radians(-16), 0), mat=m['rubber'], bevel=0.002, parent=root)
    add_cylinder('AIOTube2', radius=0.014, depth=0.34, location=(0.09, -0.02, 0.97), rotation=(math.radians(38), math.radians(-12), 0), mat=m['rubber'], bevel=0.002, parent=root)

    # Prominent Triple-Fan Discrete GPU (horizontal)
    add_box('GPUBody', (0.26, 0.64, 0.115), (0.04, 0.09, 0.56), mat=m['graphite'], bevel=0.012, parent=root)
    add_box('GPUBackplate', (0.255, 0.635, 0.014), (0.04, 0.09, 0.622), mat=m['space_gray'], bevel=0.004, parent=root)
    add_box('GPURGBBar', (0.014, 0.42, 0.018), (-0.092, 0.06, 0.59), mat=m['purple_glow'], bevel=0.003, parent=root)
    add_box('GPUChromeAccent', (0.012, 0.16, 0.028), (-0.092, 0.30, 0.56), mat=m['anodized_silver'], bevel=0.003, parent=root)

    # Helper for RGB cooling fan (frame + hub + 7 blades + subtle purple halo ring)
    def add_rgb_fan(prefix, loc, rot_euler, radius_f=0.115):
        fan_root = create_root(prefix)
        fan_root.location = loc
        fan_root.rotation_euler = rot_euler
        fan_root.parent = root
        add_box(f'{prefix}_Frame', (radius_f * 2.08, 0.042, radius_f * 2.08), (0, 0, 0), mat=m['matte_black'], bevel=0.008, parent=fan_root)
        add_torus(f'{prefix}_Ring', major_radius=radius_f * 0.88, minor_radius=0.011, location=(0, -0.018, 0), rotation=(math.radians(90), 0, 0), mat=m['purple_glow'], parent=fan_root)
        add_cylinder(f'{prefix}_Hub', radius=radius_f * 0.28, depth=0.036, location=(0, 0, 0), rotation=(math.radians(90), 0, 0), mat=m['graphite'], bevel=0.003, parent=fan_root)
        for b in range(7):
            ang = math.radians(b * (360.0 / 7.0))
            bx = math.cos(ang) * radius_f * 0.52
            bz = math.sin(ang) * radius_f * 0.52
            add_box(
                f'{prefix}_Blade_{b}', (radius_f * 0.52, 0.010, 0.042),
                (bx, 0, bz), rotation=(math.radians(28), ang, 0), mat=m['space_gray'], bevel=0.002, parent=fan_root
            )

    # 3× Front Intake RGB Fans (visible from front AND through tempered glass!)
    for idx, fz in enumerate((0.38, 0.65, 0.92)):
        add_rgb_fan(f'FrontFan_{idx}', (0.0, -0.47, fz), (0, 0, 0), radius_f=0.118)

    # 1× Rear Exhaust RGB Fan
    add_rgb_fan('RearFan', (0.0, 0.46, 0.88), (0, 0, math.radians(180)), radius_f=0.112)

    # Tempered Glass Side Panel (-X side, crystal clear with subtle metallic thumbscrews)
    add_box('TemperedGlassPanel', (0.016, 0.98, 1.04), (-0.276, 0.0, 0.635), mat=m['tempered_glass'], bevel=0.004, parent=root)
    # Dark glass edge border strips (top & bottom)
    add_box('GlassTrimTop', (0.018, 0.98, 0.032), (-0.277, 0.0, 1.14), mat=m['matte_black'], bevel=0.002, parent=root)
    add_box('GlassTrimBot', (0.018, 0.98, 0.032), (-0.277, 0.0, 0.13), mat=m['matte_black'], bevel=0.002, parent=root)
    for sy in (-0.45, 0.45):
        for sz in (0.16, 1.11):
            add_cylinder(
                f'ThumbScrew_{sy:.2f}_{sz:.2f}', radius=0.018, depth=0.022,
                location=(-0.288, sy, sz), rotation=(0, math.radians(90), 0),
                mat=m['anodized_silver'], bevel=0.003, parent=root
            )

    center, radius = normalize_asset(root, target_extent=1.95)
    # 3/4 camera on -X, -Y side shows BOTH the 3 glowing front fans AND the tempered glass interior!
    studio = setup_studio(center, radius, camera_azimuth_deg=-44.0, camera_elev_deg=18.0)
    # Subtle internal purple case accent light so motherboard, GPU & AIO pop through tempered glass
    int_light = bpy.data.lights.new(name='CaseInternalRGB', type='POINT')
    int_light.energy = 18.0
    int_light.shadow_soft_size = 0.25
    int_light.color = (0.64, 0.42, 1.0)
    int_obj = bpy.data.objects.new(name='CaseInternalRGB', object_data=int_light)
    bpy.context.collection.objects.link(int_obj)
    int_obj.location = (-0.12, 0.05, center.z + 0.15)
    studio.append(int_obj)
    render_and_export('custom-pc', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 6. MONITOR — Premium Ultrathin Studio Display Monitor
# =============================================================================
def build_monitor():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_Monitor')

    # Weighted brushed-aluminum flat baseplate
    add_box('StandBase', (0.64, 0.44, 0.024), (0, 0.04, 0.012), mat=m['anodized_silver'], bevel=0.008, parent=root)
    # Angled ergonomic neck column
    add_box('StandNeck', (0.14, 0.045, 0.56), (0, 0.17, 0.28), rotation=(math.radians(10), 0, 0), mat=m['anodized_silver'], bevel=0.008, parent=root)
    # Cable management cutout accent
    add_box('NeckAccent', (0.045, 0.052, 0.14), (0, 0.18, 0.18), rotation=(math.radians(10), 0, 0), mat=m['graphite'], bevel=0.005, parent=root)
    # VESA hinge mount block
    add_box('VesaMount', (0.24, 0.08, 0.18), (0, 0.12, 0.54), mat=m['graphite'], bevel=0.010, parent=root)

    # Monitor Panel Assembly (tilted slightly upward ~3 deg)
    panel = create_root('MonitorPanel')
    panel.location = (0, 0.04, 0.58)
    panel.rotation_euler = (math.radians(-3), 0, 0)
    panel.parent = root

    # Slim aluminum back housing
    add_box('BackShell', (1.52, 0.042, 0.88), (0, 0.025, 0), mat=m['space_gray'], bevel=0.012, parent=panel)
    # Subtle Bimatek purple rear bias-light bar
    add_box('RearBiasLight', (0.76, 0.014, 0.024), (0, 0.048, 0.18), mat=m['purple_glow'], bevel=0.004, parent=panel)
    # Ultra-thin frameless front bezel + aluminum bottom chin
    add_box('FrontBezel', (1.50, 0.014, 0.86), (0, -0.002, 0), mat=m['dark_glass'], bevel=0.005, parent=panel)
    add_box('BottomChin', (1.50, 0.018, 0.042), (0, -0.003, -0.415), mat=m['anodized_silver'], bevel=0.004, parent=panel)
    # Active 4K editorial display surface
    add_box('ActiveScreen', (1.44, 0.006, 0.78), (0, -0.009, 0.018), mat=m['screen_glow'], bevel=0.002, parent=panel)
    # Clean editorial UI widgets on screen
    add_box('UI_Sidebar', (0.26, 0.004, 0.68), (-0.54, -0.012, 0.018), mat=m['graphite'], bevel=0.004, parent=panel)
    add_box('UI_HeroCard', (0.64, 0.004, 0.36), (-0.02, -0.012, 0.16), mat=m['purple_metal'], bevel=0.006, parent=panel)
    add_box('UI_Bar1', (0.42, 0.004, 0.028), (-0.10, -0.013, 0.24), mat=m['purple_glow'], bevel=0.002, parent=panel)
    add_box('UI_Bar2', (0.28, 0.004, 0.018), (-0.17, -0.013, 0.18), mat=m['led_cyan'], bevel=0.002, parent=panel)
    add_box('UI_SubCard1', (0.30, 0.004, 0.24), (-0.19, -0.012, -0.18), mat=m['space_gray'], bevel=0.005, parent=panel)
    add_box('UI_SubCard2', (0.30, 0.004, 0.24), (0.15, -0.012, -0.18), mat=m['space_gray'], bevel=0.005, parent=panel)
    add_box('UI_RightPanel', (0.30, 0.004, 0.64), (0.50, -0.012, 0.018), mat=m['graphite'], bevel=0.005, parent=panel)
    # Tiny power status LED on bottom chin
    add_cylinder('PowerLED', radius=0.008, depth=0.008, location=(0.66, -0.012, -0.415), rotation=(math.radians(90), 0, 0), mat=m['purple_glow'], bevel=0.0, parent=panel)

    center, radius = normalize_asset(root, target_extent=1.95)
    studio = setup_studio(center, radius, camera_azimuth_deg=-34.0, camera_elev_deg=18.0)
    render_and_export('monitor', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 7. SMARTPHONE & TABLET — Modern Pro Tablet + Flagship Smartphone + Stylus
# =============================================================================
def build_smartphone_tablet():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_SmartphoneTablet')

    # --- Pro Tablet (tilted cleanly back on sleek minimal rear kick-stand) ---
    tablet = create_root('ProTablet')
    tablet.location = (-0.16, 0.08, 0.44)
    tablet.rotation_euler = (math.radians(-16), 0, math.radians(6))
    tablet.parent = root

    add_box('TabFrame', (1.10, 0.036, 0.78), (0, 0, 0), mat=m['anodized_silver'], bevel=0.014, parent=tablet)
    add_box('TabBezel', (1.06, 0.012, 0.74), (0, -0.016, 0), mat=m['dark_glass'], bevel=0.006, parent=tablet)
    add_box('TabScreen', (0.98, 0.006, 0.66), (0, -0.022, 0), mat=m['screen_glow'], bevel=0.003, parent=tablet)
    add_box('TabWidget1', (0.44, 0.004, 0.28), (-0.21, -0.025, 0.12), mat=m['purple_metal'], bevel=0.006, parent=tablet)
    add_box('TabWidget2', (0.36, 0.004, 0.28), (0.24, -0.025, 0.12), mat=m['graphite'], bevel=0.006, parent=tablet)
    add_box('TabBar', (0.78, 0.004, 0.042), (0, -0.025, -0.22), mat=m['purple_glow_soft'], bevel=0.004, parent=tablet)
    # Rear aluminum kickstand
    add_box('TabStand', (0.42, 0.018, 0.42), (0, 0.18, -0.20), rotation=(math.radians(38), 0, 0), mat=m['space_gray'], bevel=0.005, parent=tablet)

    # --- Flagship Smartphone (positioned forward-right in complementary 3/4 stance) ---
    phone = create_root('FlagshipPhone')
    phone.location = (0.46, -0.22, 0.30)
    phone.rotation_euler = (math.radians(-12), 0, math.radians(-18))
    phone.parent = root

    add_box('PhoneFrame', (0.30, 0.032, 0.60), (0, 0, 0), mat=m['space_gray'], bevel=0.014, parent=phone)
    add_box('PhoneBezel', (0.275, 0.010, 0.575), (0, -0.014, 0), mat=m['dark_glass'], bevel=0.008, parent=phone)
    add_box('PhoneScreen', (0.255, 0.006, 0.545), (0, -0.018, 0), mat=m['screen_glow'], bevel=0.005, parent=phone)
    # Dynamic island pill + luminous purple app cards
    add_box('PhoneIsland', (0.075, 0.005, 0.020), (0, -0.021, 0.24), mat=m['matte_black'], bevel=0.006, parent=phone)
    add_box('PhoneCard1', (0.20, 0.004, 0.12), (0, -0.021, 0.10), mat=m['purple_glow_soft'], bevel=0.006, parent=phone)
    add_box('PhoneCard2', (0.09, 0.004, 0.09), (-0.055, -0.021, -0.04), mat=m['purple_metal'], bevel=0.005, parent=phone)
    add_box('PhoneCard3', (0.09, 0.004, 0.09), (0.055, -0.021, -0.04), mat=m['graphite'], bevel=0.005, parent=phone)
    add_box('PhoneDock', (0.18, 0.004, 0.036), (0, -0.021, -0.21), mat=m['anodized_silver'], bevel=0.006, parent=phone)

    # --- Precision Magnetic Stylus Pen resting cleanly in foreground ---
    stylus = create_root('StylusPen')
    stylus.location = (-0.20, -0.44, 0.024)
    stylus.rotation_euler = (0, 0, math.radians(-12))
    stylus.parent = root
    add_cylinder('StylusBody', radius=0.018, depth=0.68, location=(0, 0, 0), rotation=(0, math.radians(90), 0), mat=m['matte_white'], bevel=0.003, parent=stylus)
    add_cylinder('StylusRing', radius=0.0195, depth=0.035, location=(0.24, 0, 0), rotation=(0, math.radians(90), 0), mat=m['purple_glow'], bevel=0.002, parent=stylus)
    add_cylinder('StylusTip', radius=0.012, depth=0.06, location=(0.36, 0, 0), rotation=(0, math.radians(90), 0), mat=m['graphite'], bevel=0.004, parent=stylus)

    center, radius = normalize_asset(root, target_extent=1.92)
    studio = setup_studio(center, radius, camera_azimuth_deg=-32.0, camera_elev_deg=22.0)
    render_and_export('smartphone-tablet', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 8. INTERACTIVE DISPLAY — Smart Interactive Flat Panel on Mobile Floor Stand
# =============================================================================
def build_interactive_display():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_InteractiveDisplay')

    # Mobile rolling floor stand base (H-frame with 4 locking caster wheels)
    for sx in (-0.52, 0.52):
        add_box(f'BaseRail_{sx:.2f}', (0.07, 0.62, 0.045), (sx, 0.04, 0.085), mat=m['graphite'], bevel=0.008, parent=root)
        for sy in (-0.22, 0.30):
            add_cylinder(f'Wheel_{sx:.2f}_{sy:.2f}', radius=0.042, depth=0.032, location=(sx, sy, 0.042), rotation=(0, math.radians(90), 0), mat=m['rubber'], bevel=0.004, parent=root)
            add_cylinder(f'WheelHub_{sx:.2f}_{sy:.2f}', radius=0.018, depth=0.036, location=(sx, sy, 0.042), rotation=(0, math.radians(90), 0), mat=m['anodized_silver'], bevel=0.002, parent=root)
    add_box('BaseCrossbar', (1.06, 0.07, 0.045), (0, 0.08, 0.085), mat=m['graphite'], bevel=0.008, parent=root)

    # Dual vertical telescopic aluminum columns
    for sx in (-0.34, 0.34):
        add_box(f'StandCol_{sx:.2f}', (0.065, 0.075, 1.05), (sx, 0.12, 0.62), mat=m['space_gray'], bevel=0.008, parent=root)
    # Mid accessory shelf (for laptop / conference hub)
    add_box('AccessoryShelf', (0.72, 0.24, 0.024), (0, -0.02, 0.44), mat=m['graphite'], bevel=0.006, parent=root)

    # Large Interactive Touchscreen Flat Panel (75" proportion)
    add_box('IFP_Frame', (1.56, 0.068, 0.94), (0, 0.04, 1.08), mat=m['graphite'], bevel=0.014, parent=root)
    add_box('IFP_Bezel', (1.52, 0.014, 0.90), (0, 0.004, 1.08), mat=m['dark_glass'], bevel=0.005, parent=root)
    # Bottom integrated soundbar + magnetic stylus tray
    add_box('IFP_Soundbar', (1.52, 0.024, 0.068), (0, 0.001, 0.65), mat=m['space_gray'], bevel=0.005, parent=root)
    add_box('IFP_PenTray', (0.62, 0.055, 0.020), (0, -0.032, 0.618), mat=m['graphite'], bevel=0.004, parent=root)
    # 2 digital stylus pens in tray
    add_cylinder('IFP_Pen1', radius=0.009, depth=0.18, location=(-0.14, -0.044, 0.632), rotation=(0, math.radians(90), 0), mat=m['matte_white'], bevel=0.002, parent=root)
    add_cylinder('IFP_Pen2', radius=0.009, depth=0.18, location=(0.14, -0.044, 0.632), rotation=(0, math.radians(90), 0), mat=m['purple_glow'], bevel=0.002, parent=root)

    # Built-in top conference camera bar
    add_box('CamBar', (0.34, 0.055, 0.042), (0, 0.02, 1.568), mat=m['matte_black'], bevel=0.008, parent=root)
    add_cylinder('CamLens', radius=0.015, depth=0.016, location=(0, -0.010, 1.568), rotation=(math.radians(90), 0, 0), mat=m['optical_glass'], bevel=0.002, parent=root)
    add_sphere('CamLED', radius=0.006, location=(0.045, -0.010, 1.568), mat=m['purple_glow'], parent=root)

    # Luminous Interactive Whiteboard Screen + collaboration diagram widgets
    add_box('IFP_Screen', (1.44, 0.006, 0.79), (0, -0.004, 1.11), mat=m['screen_glow'], bevel=0.002, parent=root)
    # Left floating toolbar pill
    add_box('WB_Toolbar', (0.075, 0.004, 0.44), (-0.64, -0.008, 1.11), mat=m['matte_white'], bevel=0.006, parent=root)
    # Interactive chart / presentation blocks
    add_box('WB_CardA', (0.48, 0.004, 0.34), (-0.24, -0.008, 1.18), mat=m['purple_metal'], bevel=0.008, parent=root)
    add_box('WB_CardB', (0.46, 0.004, 0.24), (0.32, -0.008, 1.24), mat=m['graphite'], bevel=0.008, parent=root)
    add_box('WB_CardC', (0.46, 0.004, 0.24), (0.32, -0.008, 0.94), mat=m['purple_glow_soft'], bevel=0.008, parent=root)
    # Bar chart pillars inside CardA
    for i, bh in enumerate((0.10, 0.18, 0.14, 0.24)):
        add_box(f'WB_Bar_{i}', (0.06, 0.005, bh), (-0.38 + i * 0.09, -0.010, 1.06 + bh / 2), mat=m['led_cyan'] if i == 3 else m['matte_white'], bevel=0.003, parent=root)

    center, radius = normalize_asset(root, target_extent=1.95)
    studio = setup_studio(center, radius, camera_azimuth_deg=-34.0, camera_elev_deg=16.0)
    render_and_export('interactive-display', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 9. ACCESSORIES — Studio Wireless Headphones + Ergonomic Wireless Mouse
# =============================================================================
def build_accessories():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_Accessories')

    # --- Premium Over-Ear Studio Headphones (standing gracefully upright) ---
    hp = create_root('StudioHeadphones')
    hp.location = (-0.18, 0.04, 0.56)
    hp.rotation_euler = (math.radians(-6), 0, math.radians(16))
    hp.parent = root

    # Seamless sculpted headband arch using a high-res Blender Curve converted to Mesh
    curve_data = bpy.data.curves.new('HeadbandCurve', type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 32
    curve_data.bevel_depth = 0.036
    curve_data.bevel_resolution = 6
    curve_data.extrude = 0.038
    spline = curve_data.splines.new('POLY')
    arch_pts = 25
    spline.points.add(arch_pts - 1)
    for i in range(arch_pts):
        ang = math.radians(6 + i * (168.0 / (arch_pts - 1)))
        ax = math.cos(ang) * 0.435
        az = math.sin(ang) * 0.475
        spline.points[i].co = (ax, 0.0, az, 1.0)
    band_obj = bpy.data.objects.new('HeadbandArch', curve_data)
    bpy.context.collection.objects.link(band_obj)
    bpy.context.view_layer.objects.active = band_obj
    bpy.ops.object.select_all(action='DESELECT')
    band_obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    band_obj = bpy.context.active_object
    band_obj.rotation_euler = (0, 0, 0)
    for poly in band_obj.data.polygons:
        poly.use_smooth = True
    band_obj.data.materials.append(m['graphite'])
    band_obj.parent = hp

    # Left & Right Earcups (outer metallic shell + purple signature ring + soft cushion)
    for side, sx in (('L', -0.42), ('R', 0.42)):
        # Brushed aluminum slider & yoke stem
        add_cylinder(f'Slider_{side}', radius=0.038, depth=0.10, location=(sx * 1.03, 0, 0.09), mat=m['anodized_silver'], bevel=0.005, parent=hp)
        add_cylinder(f'Yoke_{side}', radius=0.022, depth=0.16, location=(sx * 1.02, 0, 0.00), mat=m['anodized_silver'], bevel=0.004, parent=hp)
        # Outer metallic earcup housing
        add_cylinder(f'CupOuter_{side}', radius=0.22, depth=0.11, location=(sx * 0.96, 0, -0.14), rotation=(0, math.radians(90), 0), mat=m['graphite'], bevel=0.025, parent=hp)
        # Bimatek purple accent ring on cup exterior
        add_torus(f'CupPurpleRing_{side}', major_radius=0.165, minor_radius=0.014, location=(sx * 1.09, 0, -0.14), rotation=(0, math.radians(90), 0), mat=m['purple_glow_soft'], parent=hp)
        # Brushed aluminum center cap
        add_cylinder(f'CupCap_{side}', radius=0.13, depth=0.024, location=(sx * 1.095, 0, -0.14), rotation=(0, math.radians(90), 0), mat=m['anodized_silver'], bevel=0.006, parent=hp)
        # Plush oval ear cushion
        add_torus(f'Cushion_{side}', major_radius=0.17, minor_radius=0.068, location=(sx * 0.78, 0, -0.14), rotation=(0, math.radians(90), 0), mat=m['matte_black'], parent=hp)

    # --- Sculpted Ergonomic Wireless Mouse (positioned neatly forward-right) ---
    mouse = create_root('WirelessMouse')
    mouse.location = (0.50, -0.26, 0.0)
    mouse.rotation_euler = (0, 0, math.radians(-22))
    mouse.parent = root

    add_sphere('MouseBody', radius=0.24, location=(0, 0, 0.095), scale=(0.68, 1.08, 0.56), mat=m['matte_white'], parent=mouse)
    add_sphere('MouseBaseTrim', radius=0.235, location=(0, 0, 0.032), scale=(0.66, 1.04, 0.16), mat=m['graphite'], parent=mouse)
    # Scroll wheel with subtle purple glow ring
    add_cylinder('ScrollWheel', radius=0.034, depth=0.028, location=(0, -0.15, 0.18), rotation=(0, math.radians(90), 0), mat=m['anodized_silver'], bevel=0.004, parent=mouse)
    add_torus('ScrollGlow', major_radius=0.036, minor_radius=0.005, location=(0, -0.15, 0.18), rotation=(0, math.radians(90), 0), mat=m['purple_glow'], parent=mouse)
    # Subtle side DPI / thumb buttons
    add_box('MouseBtn1', (0.016, 0.065, 0.024), (-0.158, -0.04, 0.11), mat=m['purple_metal'], bevel=0.004, parent=mouse)
    add_box('MouseBtn2', (0.016, 0.065, 0.024), (-0.158, 0.04, 0.11), mat=m['graphite'], bevel=0.004, parent=mouse)

    center, radius = normalize_asset(root, target_extent=1.92)
    studio = setup_studio(center, radius, camera_azimuth_deg=-34.0, camera_elev_deg=22.0)
    render_and_export('accessories', root, studio, OUT_DIR, BLEND_DIR)


# =============================================================================
# 10. OTHER IT EQUIPMENT — Enterprise Network Switch + Rack Server / NAS Unit
# =============================================================================
def build_other_it():
    reset_scene()
    m = create_material_library()
    root = create_root('Bimatek_OtherIT')

    # Rubber isolator feet
    for sx in (-0.54, 0.54):
        for sy in (-0.36, 0.36):
            add_cylinder('Foot', radius=0.048, depth=0.028, location=(sx, sy, 0.014), mat=m['rubber'], bevel=0.004, parent=root)

    # --- Lower Unit: 2U Enterprise Storage Server / NAS ---
    add_box('ServerChassis', (1.28, 0.90, 0.38), (0, 0, 0.22), mat=m['graphite'], bevel=0.016, parent=root)
    # Brushed metallic rack ears (left & right front)
    for sx in (-0.67, 0.67):
        add_box(f'RackEar_{sx:.2f}', (0.06, 0.036, 0.36), (sx, -0.44, 0.22), mat=m['anodized_silver'], bevel=0.006, parent=root)
        add_cylinder(f'EarHandle_{sx:.2f}', radius=0.014, depth=0.22, location=(sx, -0.485, 0.22), mat=m['anodized_silver'], bevel=0.003, parent=root)

    # 4 Hot-Swap Drive Bays on Server Front (each with handle latch + Bimatek purple status LED)
    for i in range(4):
        bx = -0.43 + i * 0.285
        add_box(f'DriveBay_{i}', (0.255, 0.04, 0.28), (bx, -0.45, 0.22), mat=m['matte_black'], bevel=0.008, parent=root)
        add_box(f'DriveLatch_{i}', (0.19, 0.022, 0.045), (bx, -0.472, 0.14), mat=m['space_gray'], bevel=0.004, parent=root)
        # Ventilation slots on drive caddy
        for s in range(3):
            add_box(f'DriveVent_{i}_{s}', (0.16, 0.012, 0.018), (bx, -0.472, 0.22 + s * 0.038), mat=m['graphite'], bevel=0.002, parent=root)
        # Glowing purple drive activity LED
        add_box(f'DriveLED_{i}', (0.042, 0.012, 0.014), (bx + 0.08, -0.474, 0.32), mat=m['purple_glow'], bevel=0.002, parent=root)

    # --- Upper Unit: Managed Enterprise Network Switch (stacked cleanly on top) ---
    add_box('SwitchChassis', (1.24, 0.78, 0.18), (0, 0.04, 0.52), mat=m['matte_white'], bevel=0.016, parent=root)
    add_box('SwitchFaceplate', (1.20, 0.03, 0.14), (0, -0.35, 0.52), mat=m['graphite'], bevel=0.008, parent=root)
    add_box('SwitchPurpleAccent', (1.22, 0.76, 0.018), (0, 0.04, 0.425), mat=m['purple_metal'], bevel=0.004, parent=root)

    # Row of 10 Gigabit Ethernet RJ45 ports + link LEDs
    for i in range(10):
        px = -0.46 + i * 0.082
        add_box(f'RJ45_{i}', (0.056, 0.022, 0.052), (px, -0.365, 0.505), mat=m['matte_black'], bevel=0.003, parent=root)
        add_box(f'PortLED_{i}', (0.022, 0.012, 0.012), (px, -0.368, 0.552), mat=m['purple_glow'] if i % 2 == 0 else m['led_cyan'], bevel=0.002, parent=root)

    # 2 Fiber SFP+ Uplink Ports on right side
    for i in range(2):
        sx = 0.42 + i * 0.09
        add_box(f'SFP_{i}', (0.064, 0.026, 0.056), (sx, -0.365, 0.515), mat=m['anodized_silver'], bevel=0.003, parent=root)

    # Dual articulated Wi-Fi / Enterprise Router Antennas at rear corners (adds unmistakable IT silhouette)
    for sx in (-0.48, 0.48):
        add_cylinder(f'AntBase_{sx:.2f}', radius=0.028, depth=0.06, location=(sx, 0.36, 0.63), mat=m['graphite'], bevel=0.004, parent=root)
        add_cylinder(f'AntRod_{sx:.2f}', radius=0.018, depth=0.46, location=(sx, 0.39, 0.86), rotation=(math.radians(-10), 0, 0), mat=m['matte_black'], bevel=0.004, parent=root)
        add_torus(f'AntRing_{sx:.2f}', major_radius=0.021, minor_radius=0.005, location=(sx, 0.37, 0.72), rotation=(math.radians(-10), 0, 0), mat=m['purple_glow'], parent=root)

    center, radius = normalize_asset(root, target_extent=1.92)
    studio = setup_studio(center, radius, camera_azimuth_deg=-34.0, camera_elev_deg=22.0)
    render_and_export('other-it-equipment', root, studio, OUT_DIR, BLEND_DIR)


BUILDERS = {
    'printer': build_printer,
    'laptop': build_laptop,
    'cctv': build_cctv,
    'projector': build_projector,
    'custom-pc': build_custom_pc,
    'monitor': build_monitor,
    'smartphone-tablet': build_smartphone_tablet,
    'interactive-display': build_interactive_display,
    'accessories': build_accessories,
    'other-it-equipment': build_other_it,
}


def main():
    argv = sys.argv
    targets = []
    if '--' in argv:
        targets = [a.strip().lower() for a in argv[argv.index('--') + 1:] if a.strip()]
    if not targets:
        targets = list(BUILDERS.keys())

    for key in targets:
        if key not in BUILDERS:
            print(f'[BIMATEK 3D] Unknown target: {key}')
            continue
        print(f'[BIMATEK 3D] Building & rendering {key}...')
        BUILDERS[key]()


if __name__ == '__main__':
    main()
