# blender_props.py - builds four low-poly toon props in Blender 5.3 headless
# and exports them to ../web/models.js (Y-up, metres, flat-shaded, triangulated).
#
# Blender axes: X=right, Y=forward, Z=up.
# Export mapping: three.x = bx, three.y = bz, three.z = -by  (right-handed, Y up).
#
# Run:
#   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --factory-startup --python "work\blender_props.py"

import bpy
import bmesh
import math
import os
import json

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_JS = os.path.normpath(os.path.join(HERE, "..", "web", "models.js"))

# palette -------------------------------------------------------------------
COL = {
    "body":     "#8f2a2a",
    "glass":    "#1c2833",
    "tyre":     "#1a1a1a",
    "hub":      "#c8c8c8",
    "chrome":   "#d6d9dc",
    "headlamp": "#fff3c4",
    "tail":     "#e03a2f",
    "steel":    "#8b949c",
    "steel_dk": "#5d666e",
    "brass":    "#c9a24a",
    "red":      "#c4452b",
    "lever":    "#2f3640",
    "iron":     "#262b30",
    "lantern":  "#f2e4a8",
}

# per-model registry:  name -> (hex, smooth_bool)
PARTS = {}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _mat(name, hexcol):
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
        r = int(hexcol[1:3], 16) / 255.0
        g = int(hexcol[3:5], 16) / 255.0
        b = int(hexcol[5:7], 16) / 255.0
        m.diffuse_color = (r, g, b, 1.0)
    return m


def reg(obj, colname, smooth=False):
    hexcol = COL[colname]
    obj.data.materials.clear()
    obj.data.materials.append(_mat("m_" + colname, hexcol))
    obj["pcol"] = hexcol
    # flat shading is default; optional smooth on curved sides
    for p in obj.data.polygons:
        p.use_smooth = bool(smooth)
    PARTS.setdefault(obj.name, hexcol)
    return obj


def apply_obj(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return obj


def box(name, size, loc, colname, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    apply_obj(o)
    return reg(o, colname)


def cyl(name, verts, radius, depth, loc, colname, rot=(0, 0, 0), smooth=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth,
                                        location=loc, rotation=rot, end_fill_type='NGON')
    o = bpy.context.active_object
    o.name = name
    apply_obj(o)
    return reg(o, colname, smooth=smooth)


def cone(name, verts, r1, r2, depth, loc, colname, rot=(0, 0, 0), smooth=False):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth,
                                    location=loc, rotation=rot, end_fill_type='NGON')
    o = bpy.context.active_object
    o.name = name
    apply_obj(o)
    return reg(o, colname, smooth=smooth)


def join_and_export(model_name, colour_order):
    """Join all objects by colour, triangulate, extract, return parts list."""
    parts = []
    by_col = {}
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH':
            continue
        c = o.get("pcol")
        if c is None:
            continue
        by_col.setdefault(c, []).append(o)

    for cn in colour_order:
        c = COL[cn]
        objs = by_col.get(c)
        if not objs:
            continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()
        obj = bpy.context.active_object
        obj.name = model_name + "_" + c
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # clean / recalc normals outward via bmesh
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(obj.data)
        bm.free()
        obj.data.update()

        me = obj.data
        me.calc_loop_triangles()
        # corner normals (Blender 4.1+)
        try:
            cn = me.corner_normals
        except Exception:
            cn = None
        mw = obj.matrix_world

        pos = []
        nor = []
        idx = []
        vmap = {}
        for tri in me.loop_triangles:
            for li in tri.loops:
                loop = me.loops[li]
                v = me.vertices[loop.vertex_index].co
                w = mw @ v
                # Blender (x,y,z) -> three (x, z, -y)
                tx = round(w.x, 3)
                ty = round(w.z, 3)
                tz = round(-w.y, 3)
                if cn is not None:
                    n = cn[li].vector
                else:
                    n = tri.normal
                # transform normal with rotation only (transforms already applied, identity)
                nm = mw.to_3x3() @ n
                nx = nm.x
                ny = nm.z
                nz = -nm.y
                ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
                nx, ny, nz = nx / ln, ny / ln, nz / ln
                key = (tx, ty, tz, round(nx, 3), round(ny, 3), round(nz, 3))
                vid = vmap.get(key)
                if vid is None:
                    vid = len(pos) // 3
                    vmap[key] = vid
                    pos.extend((tx, ty, tz))
                    nor.append((round(nx, 3), round(ny, 3), round(nz, 3)))
                idx.append(vid)

        # drop degenerate / zero-area tris
        clean_idx = []
        for t in range(0, len(idx), 3):
            a, b, cc = idx[t], idx[t + 1], idx[t + 2]
            if a == b or b == cc or a == cc:
                continue
            ax, ay, az = pos[a * 3:a * 3 + 3]
            bx, by, bz = pos[b * 3:b * 3 + 3]
            cx, cy, cz = pos[cc * 3:cc * 3 + 3]
            ux, uy, uz = bx - ax, by - ay, bz - az
            vx, vy, vz = cx - ax, cy - ay, cz - az
            cxx, cyy, czz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
            if (cxx * cxx + cyy * cyy + czz * czz) < 1e-12:
                continue
            clean_idx.extend((a, b, cc))

        # remap used verts only
        used = {}
        npos = []
        nnor = []
        nidx = []
        for a in clean_idx:
            m = used.get(a)
            if m is None:
                m = len(npos) // 3
                used[a] = m
                npos.extend(pos[a * 3:a * 3 + 3])
                nn = nor[a]
                nnor.append(nn)
            nidx.append(m)
        nx_arr = []
        ny_arr = []
        nz_arr = []
        for nx, ny, nz in nnor:
            nx_arr.append(nx)
            ny_arr.append(ny)
            nz_arr.append(nz)

        parts.append({
            "n": c.lstrip("#"),
            "c": c,
            "p": npos,
            "nx": nx_arr,
            "ny": ny_arr,
            "nz": nz_arr,
            "i": nidx,
        })

    # clear scene for next model
    for o in list(bpy.context.scene.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    return parts


# ---------------------------------------------------------------------------
# CAR - 1971 British boxy saloon.  Front = +X in three.js (and Blender +X).
# Length along X (4.44 m), width along Y (1.84 incl. bumpers), Z up -> three Y up.
# Origin at ground centre between wheels.
# ---------------------------------------------------------------------------
def build_car():
    reset_scene()
    # main lower body: x -2.2..2.2, y +-0.875, z 0.28..0.86
    box("car_body", (4.4, 1.75, 0.58), (0.0, 0.0, 0.57), "body")
    # slight shoulder line / hood ridge wider at mid
    # cabin: boxy greenhouse, x -1.05..0.78, z 0.86..1.38, y +-0.76
    box("car_cabin", (1.83, 1.52, 0.52), (-0.135, 0.0, 1.12), "body")

    # windscreen (front, x = 0.78 plane), dark glass slightly proud
    box("car_wind", (0.03, 1.30, 0.40), (0.78, 0.0, 1.13), "glass")
    # rear window
    box("car_rearw", (0.03, 1.30, 0.38), (-1.05, 0.0, 1.13), "glass")
    # side windows left/right (y = +-0.76), split by B pillar
    for sy, tag in ((1, "L"), (-1, "R")):
        y = sy * 0.76
        # front door window
        box("car_sidef_" + tag, (0.56, 0.03, 0.36), (0.24, y, 1.13), "glass")
        # rear door window
        box("car_sider_" + tag, (0.62, 0.03, 0.36), (-0.56, y, 1.13), "glass")
    # door-line grooves (dark thin strips on body sides)
    for sy, tag in ((1, "L"), (-1, "R")):
        y = sy * 0.876
        box("car_grille_line_" + tag, (0.025, 0.008, 0.54), (0.52, y, 0.57), "glass")
        box("car_line_r_" + tag, (0.025, 0.008, 0.54), (-0.55, y, 0.57), "glass")

    # front chrome bumper
    box("car_fbump", (0.14, 1.86, 0.14), (2.26, 0.0, 0.42), "chrome")
    # rear chrome bumper
    box("car_rbump", (0.14, 1.86, 0.14), (-2.26, 0.0, 0.42), "chrome")
    # chrome grille slab front
    box("car_grille", (0.05, 1.12, 0.24), (2.21, 0.0, 0.63), "chrome")
    # dark grille slats inset
    for k in range(3):
        box("car_slat_%d" % k, (0.02, 1.02, 0.03), (2.24, 0.0, 0.55 + k * 0.08), "glass")

    # round headlights (axis along X)
    for sy in (1, -1):
        cyl("car_head_%d" % sy, 14, 0.125, 0.05, (2.215, sy * 0.68, 0.63), "headlamp",
            rot=(0.0, math.radians(90), 0.0))
    # front indicators small amber->headlamp colour low
    for sy in (1, -1):
        box("car_ind_%d" % sy, (0.04, 0.16, 0.07), (2.225, sy * 0.68, 0.44), "tail")

    # tail lights red boxes
    for sy in (1, -1):
        box("car_tail_%d" % sy, (0.05, 0.30, 0.14), (-2.215, sy * 0.62, 0.64), "tail")
    # rear number plate / trim
    box("car_plate", (0.03, 0.42, 0.13), (-2.215, 0.0, 0.63), "chrome")

    # wheels: axis along Y, radius 0.32, width 0.22
    for sx in (1.36, -1.36):
        for sy in (1, -1):
            y = sy * 0.80
            cyl("car_tyre_%d_%d" % (sx, sy), 16, 0.32, 0.22, (sx, y, 0.32), "tyre",
                rot=(math.radians(90), 0, 0))
            cyl("car_hub_%d_%d" % (sx, sy), 12, 0.16, 0.235, (sx, y, 0.32), "hub",
                rot=(math.radians(90), 0, 0))

    return join_and_export("car", ["body", "glass", "chrome", "headlamp", "tail", "tyre", "hub"])


# ---------------------------------------------------------------------------
# VAULTDOOR - heavy circular bank vault door, face toward +Z in three.js.
# In Blender the front is -Y (since three.z = -by).  Disc centre at origin,
# thickness along Z(three) = 0.16 m, disc radius 0.45 m.
# ---------------------------------------------------------------------------
def build_vaultdoor():
    reset_scene()
    R90X = (math.radians(90), 0, 0)  # cylinder axis Z -> Y
    # main disc, radius .45, depth .16, centred
    cyl("vd_disc", 24, 0.45, 0.16, (0, 0, 0), "steel", rot=R90X)
    # raised rim ring (darker), slightly proud at front (-Y)
    # build as a short fat cylinder behind front face: radius .49 depth .06 at y=-0.075
    cyl("vd_rim", 24, 0.49, 0.07, (0, -0.075, 0), "steel_dk", rot=R90X)
    # front face plate slightly larger radius? keep
    # inner recessed ring detail: another darker ring lower at back
    cyl("vd_backrim", 24, 0.485, 0.05, (0, 0.075, 0), "steel_dk", rot=R90X)

    # 8 chunky bolt lugs around the rim, sticking out radially
    nlug = 8
    for k in range(nlug):
        ang = (k + 0.5) * (2 * math.pi / nlug)
        rr = 0.50
        lx = rr * math.cos(ang)
        lz = rr * math.sin(ang)
        # box rotated so its long axis is radial
        box("vd_lug_%d" % k, (0.15, 0.10, 0.10), (lx, -0.02, lz), "steel_dk",
            rot=(0, -ang, 0))
        # bolt tip cap
        tx = 0.55 * math.cos(ang)
        tz = 0.55 * math.sin(ang)
        cyl("vd_tip_%d" % k, 8, 0.035, 0.12, (tx, -0.02, tz), "steel", rot=(0, -ang + math.pi / 2, 0))

    # central handwheel standing proud of the front (-Y).  wheel dia ~0.45 -> radius .225
    # hub
    cyl("vd_hub", 16, 0.07, 0.12, (0, -0.16, 0), "steel_dk", rot=R90X)
    # rim torus approximated with a thin big cylinder ring: use a flattened cylinder
    cyl("vd_wheelring", 20, 0.225, 0.045, (0, -0.21, 0), "steel_dk", rot=R90X)
    cyl("vd_wheelhole", 20, 0.17, 0.05, (0, -0.215, 0), "steel", rot=R90X)
    # spokes: 4 bars crossing through hub in wheel plane (XZ plane) at y=-0.215
    for k in range(4):
        ang = k * math.pi / 4
        box("vd_spoke_%d" % k, (0.44, 0.05, 0.055), (0, -0.225, 0), "steel_dk",
            rot=(0, ang, 0))

    # combination dial box beside the wheel: lower-right front
    box("vd_dialbox", (0.17, 0.10, 0.19), (0.30, -0.13, 0.27), "steel_dk")
    # brass dial face on the box front
    cyl("vd_dialface", 14, 0.065, 0.04, (0.30, -0.19, 0.27), "brass", rot=R90X)
    # small brass knob
    cyl("vd_dialknob", 10, 0.028, 0.05, (0.30, -0.225, 0.27), "brass", rot=R90X)
    # small hinge/pivot on box top-left
    box("vd_dialhinge", (0.05, 0.06, 0.035), (0.22, -0.12, 0.37), "steel")

    # hinge arm on left (-X) side: two heavy arms + hinge barrel
    box("vd_hinge_arm", (0.11, 0.10, 0.62), (-0.55, -0.02, 0), "steel_dk")
    cyl("vd_hinge_top", 12, 0.065, 0.15, (-0.55, -0.02, 0.29), "steel", rot=(math.radians(90), 0, 0))
    cyl("vd_hinge_bot", 12, 0.065, 0.15, (-0.55, -0.02, -0.29), "steel", rot=(math.radians(90), 0, 0))
    # arm to the disc
    box("vd_hinge_link", (0.16, 0.07, 0.10), (-0.47, -0.03, 0.0), "steel_dk")

    return join_and_export("vaultdoor", ["steel", "steel_dk", "brass"])


# ---------------------------------------------------------------------------
# JACK - 1970s hydraulic bottle jack.  Origin at base bottom centre, Z up
# (three Y up).  Barrel dia .22, .38 tall, chrome ram .2 tall.
# Separate lever handle lever (#2f3640) angled from side.
# ---------------------------------------------------------------------------
def build_jack():
    reset_scene()
    # base plate dark steel: square-ish plinth 0.30 x 0.30 x 0.045
    box("j_base", (0.30, 0.30, 0.045), (0, 0, 0.0225), "steel_dk")
    # base collar ring
    cyl("j_collar", 16, 0.128, 0.035, (0, 0, 0.062), "steel_dk")
    # red painted barrel: dia .22 -> r .11, height .38 from z 0.045..0.425
    cyl("j_barrel", 16, 0.11, 0.38, (0, 0, 0.045 + 0.19), "red")
    # top shoulder ring darker
    cyl("j_topring", 16, 0.12, 0.035, (0, 0, 0.425), "steel_dk")
    # red neck taper to gland
    cone("j_neck", 16, 0.085, 0.07, 0.06, (0, 0, 0.47), "red")
    # gland nut
    cyl("j_gland", 12, 0.062, 0.045, (0, 0, 0.515), "steel_dk")
    # chrome piston ram: r .045, .20 tall rising from z 0.52..0.72
    cyl("j_ram", 16, 0.045, 0.20, (0, 0, 0.52 + 0.10), "chrome")
    # saddle cap: wider disc + small lip at top z~0.72
    cyl("j_saddle", 16, 0.085, 0.035, (0, 0, 0.735), "chrome")
    cyl("j_saddle_lip", 16, 0.095, 0.02, (0, 0, 0.76), "steel_dk")

    # pump pivot block on the right (+X) side
    box("j_pivotbracket", (0.09, 0.12, 0.10), (0.14, 0, 0.31), "steel_dk")
    cyl("j_pivotpin", 12, 0.028, 0.15, (0.17, 0, 0.31), "steel_dk", rot=(math.radians(90), 0, 0))
    # lever handle (#2f3640): length .5, angled up/out from pivot
    ang = math.radians(58)
    ln = 0.50
    px, pz = 0.17, 0.31
    hx = px + math.sin(ang) * ln * 0.5
    hz = pz + math.cos(ang) * ln * 0.5
    cyl("j_handle", 10, 0.022, ln, (hx, 0, hz), "lever", rot=(0, ang, 0))
    # handle knob at tip
    tx = px + math.sin(ang) * ln
    tz = pz + math.cos(ang) * ln
    cyl("j_knob", 10, 0.034, 0.06, (tx, 0, tz), "lever", rot=(0, ang, 0))

    return join_and_export("jack", ["red", "steel_dk", "chrome", "lever", "steel"])


# ---------------------------------------------------------------------------
# LAMPPOST - Victorian London cast-iron lamppost, 3.4 m tall.  Origin at base
# bottom centre, Z up -> three Y up.  Black cast-iron post, warm glass lantern.
# ---------------------------------------------------------------------------
def build_lamppost():
    reset_scene()
    # stepped plinth base
    box("lp_plinth1", (0.46, 0.46, 0.16), (0, 0, 0.08), "iron")
    box("lp_plinth2", (0.34, 0.34, 0.10), (0, 0, 0.16 + 0.05), "iron")
    # base collar disc
    cyl("lp_basecollar", 12, 0.19, 0.10, (0, 0, 0.31), "iron")
    cyl("lp_baserib", 12, 0.15, 0.07, (0, 0, 0.40), "iron")
    # fluted lower shaft: tapered octagonal from z .42 to z 1.80
    cone("lp_shaftlow", 8, 0.135, 0.085, 1.38, (0, 0, 0.42 + 0.69), "iron")
    # lower fluting rings (thickening rings)
    cyl("lp_ring1", 8, 0.16, 0.06, (0, 0, 0.72), "iron")
    cyl("lp_ring2", 8, 0.125, 0.05, (0, 0, 1.25), "iron")
    # mid collar
    cyl("lp_midcollar", 10, 0.125, 0.10, (0, 0, 1.83), "iron")
    # upper shaft: slimmer round-ish 12-gon to z 2.51
    cyl("lp_shaftup", 12, 0.075, 0.70, (0, 0, 1.885 + 0.35), "iron")
    # decorative ring near top
    cyl("lp_ring3", 12, 0.10, 0.055, (0, 0, 2.28), "iron")
    # cross arm at top (short bar along X) at z 2.53
    box("lp_crossarm", (0.62, 0.075, 0.075), (0, 0, 2.53), "iron")
    cyl("lp_crosstip_l", 8, 0.045, 0.07, (0.33, 0, 2.53), "iron", rot=(0, math.radians(90), 0))
    cyl("lp_crosstip_r", 8, 0.045, 0.07, (-0.33, 0, 2.53), "iron", rot=(0, math.radians(90), 0))
    # lantern seat / bracket
    cone("lp_lantseats", 4, 0.16, 0.11, 0.08, (0, 0, 2.59), "iron", rot=(0, 0, math.radians(45)))
    cyl("lp_lantbase", 4, 0.17, 0.035, (0, 0, 2.645), "iron", rot=(0, 0, math.radians(45)))
    # 4-sided tapered lantern glass: z 2.665..2.955 (rotated 45 deg so flats face axes)
    cone("lp_glass", 4, 0.155, 0.215, 0.29, (0, 0, 2.665 + 0.145), "lantern",
         rot=(0, 0, math.radians(45)))
    # thin corner ribs (iron) : 4 vertical posts at corners
    for k in range(4):
        ang = math.radians(45 + 90 * k)
        rx = 0.165 * math.cos(ang)
        ry = 0.165 * math.sin(ang)
        box("lp_rib_%d" % k, (0.028, 0.028, 0.30), (rx * 0.95, ry * 0.95, 2.815), "iron",
            rot=(0, 0, ang))
    # cornice / lantern roof ring
    cyl("lp_cornice", 4, 0.26, 0.045, (0, 0, 2.975), "iron", rot=(0, 0, math.radians(45)))
    # cupola cap: 4-sided tapered roof cone up to a ball finial
    cone("lp_cap", 4, 0.25, 0.06, 0.14, (0, 0, 3.005 + 0.07), "iron",
         rot=(0, 0, math.radians(45)))
    # finial knob + spike
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.045, location=(0, 0, 3.17))
    o = bpy.context.active_object
    o.name = "lp_finial"
    apply_obj(o)
    reg(o, "iron")
    cyl("lp_spike", 6, 0.018, 0.10, (0, 0, 3.235), "iron")
    cone("lp_spiketip", 6, 0.02, 0.0, 0.07, (0, 0, 3.31), "iron")

    return join_and_export("lamppost", ["iron", "lantern"])


def main():
    models = {}
    models["car"] = {"parts": build_car()}
    models["vaultdoor"] = {"parts": build_vaultdoor()}
    models["jack"] = {"parts": build_jack()}
    models["lamppost"] = {"parts": build_lamppost()}

    # sanity: no NaN / Inf
    def check(o, path=""):
        if isinstance(o, float):
            if math.isnan(o) or math.isinf(o):
                raise ValueError("non-finite at " + path)
        elif isinstance(o, dict):
            for k, v in o.items():
                check(v, path + "." + str(k))
        elif isinstance(o, list):
            for i, v in enumerate(o):
                check(v, path + "[%d]" % i)
    check(models)

    os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by work/blender_props.py - do not edit by hand.\n")
        f.write("// Units: metres. Right-handed, Y up. Blender (x,y,z) -> three (x, z, -y).\n")
        f.write("// car: front +X, up +Y. vaultdoor: face +Z. jack/lamppost: up +Y.\n")
        f.write("export const MODELS = ")
        json.dump(models, f, separators=(",", ":"))
        f.write(";\n")

    print("WROTE", OUT_JS, os.path.getsize(OUT_JS), "bytes")
    for name, m in models.items():
        tris = sum(len(p["i"]) // 3 for p in m["parts"])
        lo = [9e9, 9e9, 9e9]
        hi = [-9e9, -9e9, -9e9]
        for q in m["parts"]:
            for v in range(0, len(q["p"]), 3):
                for a in range(3):
                    x = q["p"][v + a]
                    lo[a] = min(lo[a], x)
                    hi[a] = max(hi[a], x)
        print("MODEL", name, "parts", len(m["parts"]), "tris", tris,
              "bbox", [round(x, 3) for x in lo], [round(x, 3) for x in hi])


main()
