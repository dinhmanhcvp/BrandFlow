# Cảnh sản phẩm chè (ảnh tĩnh quang thực) cho trang bản Thái Nguyên: hộp thiếc sơn mài có nhãn giấy, chén sứ men xanh
# có nước chè, đĩa chè khô đúng hình dáng từng hạng, nhánh chè tươi một tôm hai lá, nền đồi chè mờ xa (bokeh).
# Chạy: blender -b -P tools/blender/tea_scenes.py -- <dinh|non-tom|moc-cau|che-bup> <file ra .jpg> <samples> <rộng> <cao>
# Nhãn: python tools/blender/tea_labels.py <thư mục>; ảnh nền đồi: frontend/public/demo/photos/cdn/doi-bac-thang.jpg (CC0).
import os
import bpy, sys, math, random, bmesh
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
GRADE, OUTFILE, SAMPLES, RX, RY = argv[0], argv[1], int(argv[2]), int(argv[3]), int(argv[4])
# Nhãn hộp do tea_labels.py sinh (chạy: python tea_labels.py labels); đặt TEA_LABELS để đổi thư mục.
LABELS = os.environ.get('TEA_LABELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'labels')) + '/'
BACK = 'C:/Users/Admin/Desktop/AI/Brandflow/frontend/public/demo/photos/cdn/doi-bac-thang.jpg'
HDRI = 'C:/Program Files/Blender Foundation/Blender 4.5/4.5/datafiles/studiolights/world/'
random.seed({'dinh': 3, 'non-tom': 5, 'moc-cau': 8, 'che-bup': 13}[GRADE])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 10; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = RX, RY, 100
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
sc.render.filepath = OUTFILE

def world(hdri='interior.exr', k=0.5, rot=0.0, bg=(0.004, 0.006, 0.014)):
    """HDRI chỉ để phản chiếu/chiếu sáng; camera nhìn thấy nền navy tối của BrandFlow"""
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links; N.clear()
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = rot
    env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI + hdri)
    b1 = N.new('ShaderNodeBackground'); b1.inputs['Strength'].default_value = k
    b2 = N.new('ShaderNodeBackground'); b2.inputs['Color'].default_value = (*bg, 1)
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader'); out = N.new('ShaderNodeOutputWorld')
    L.new(tc.outputs['Generated'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], env.inputs['Vector']); L.new(env.outputs['Color'], b1.inputs['Color'])
    L.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); L.new(b1.outputs[0], mx.inputs[1]); L.new(b2.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])

# ---------- vật liệu ----------
def mat(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items():
        i = b.inputs[k]; i.default_value = (*v, 1) if isinstance(v, tuple) and len(i.default_value) == 4 else v
    return m, b

def node(m, t, **kw):
    n = m.node_tree.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n

def link(m, a, b): m.node_tree.links.new(a, b)

def ramp(m, stops):
    r = node(m, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1)
    e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]: x = e.new(p); x.color = (*c, 1)
    return r

def walnut(scale=(40, 4, 40)):
    """Vân gỗ óc chó: sóng dải bị nhiễu bẻ cong, hai tầng màu, độ nhám theo thớ, lớp vecni"""
    m, b = mat('walnut', **{'Roughness': 0.45, 'Coat Weight': 0.35, 'Coat Roughness': 0.22})
    tc = node(m, 'ShaderNodeTexCoord'); mp = node(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale
    link(m, tc.outputs['Object'], mp.inputs['Vector'])
    wv = node(m, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='X'); wv.inputs['Scale'].default_value = 0.9; wv.inputs['Distortion'].default_value = 14; wv.inputs['Detail'].default_value = 10; wv.inputs['Detail Roughness'].default_value = 0.72
    nz = node(m, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; nz.inputs['Detail'].default_value = 8
    link(m, mp.outputs['Vector'], wv.inputs['Vector']); link(m, mp.outputs['Vector'], nz.inputs['Vector'])
    mix = node(m, 'ShaderNodeMix', data_type='FLOAT'); mix.inputs['Factor'].default_value = 0.3
    link(m, wv.outputs['Fac'], mix.inputs['A']); link(m, nz.outputs['Fac'], mix.inputs['B'])
    col = ramp(m, [(0.0, (0.02, 0.009, 0.004)), (0.4, (0.06, 0.03, 0.015)), (0.7, (0.13, 0.07, 0.035)), (1.0, (0.2, 0.11, 0.055))])
    link(m, mix.outputs['Result'], col.inputs['Fac']); link(m, col.outputs['Color'], b.inputs['Base Color'])
    rg = ramp(m, [(0.0, (0.55, 0.55, 0.55)), (1.0, (0.32, 0.32, 0.32))]); link(m, mix.outputs['Result'], rg.inputs['Fac']); link(m, rg.outputs['Color'], b.inputs['Roughness'])
    bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.08; bp.inputs['Distance'].default_value = 0.002
    link(m, mix.outputs['Result'], bp.inputs['Height']); link(m, bp.outputs['Normal'], b.inputs['Normal'])
    return m

def concrete(base=(0.05, 0.052, 0.058)):
    m, b = mat('concrete', **{'Base Color': base, 'Roughness': 0.8})
    nz = node(m, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 14; nz.inputs['Roughness'].default_value = 0.7
    link(m, node(m, 'ShaderNodeTexCoord').outputs['Object'], nz.inputs['Vector'])
    r = ramp(m, [(0.35, tuple(x * 0.8 for x in base)), (0.7, tuple(x * 1.2 for x in base))]); link(m, nz.outputs['Fac'], r.inputs['Fac']); link(m, r.outputs['Color'], b.inputs['Base Color'])
    rr = ramp(m, [(0.3, (0.55, 0.55, 0.55)), (0.8, (0.9, 0.9, 0.9))]); link(m, nz.outputs['Fac'], rr.inputs['Fac']); link(m, rr.outputs['Color'], b.inputs['Roughness'])
    bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.15; link(m, nz.outputs['Fac'], bp.inputs['Height']); link(m, bp.outputs['Normal'], b.inputs['Normal'])
    return m

def printed(img, paper=True, gloss=False):
    """Giấy in: ảnh làm màu, tán xạ dưới bề mặt nhẹ, độ nhám giấy (in ảnh bóng thì có lớp phủ)"""
    m, b = mat('print_' + img.split('/')[-1], **{'Roughness': 0.85 if not gloss else 0.25, 'Subsurface Weight': 0.08 if paper else 0, 'Subsurface Radius': (0.02, 0.02, 0.02), 'Sheen Weight': 0.15, 'Coat Weight': 0.6 if gloss else 0, 'Coat Roughness': 0.08})
    t = node(m, 'ShaderNodeTexImage'); t.image = bpy.data.images.load(img); t.interpolation = 'Cubic'
    link(m, t.outputs['Color'], b.inputs['Base Color'])
    return m

def obj(mesh_op, name, m=None, bevel=0, seg=3, smooth=True, **kw):
    mesh_op(**kw); o = bpy.context.active_object; o.name = name
    if 'scale' in kw: bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = seg; bv.limit_method = 'ANGLE'
    if smooth: bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object, 'shade_auto_smooth') else bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o

def area(loc, size, power, color=(1, 1, 1), look=(0, 0, 0), shape='RECTANGLE', sy=None):
    bpy.ops.object.light_add(type='AREA', location=loc); l = bpy.context.active_object
    l.data.shape = shape; l.data.size = size; l.data.size_y = sy or size; l.data.energy = power; l.data.color = color
    d = Vector(look) - l.location; l.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return l


# ================= hình học =================
def to_obj(bm, name, m=None, smooth=True, parent_coll=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); (parent_coll or sc.collection).objects.link(o)
    if m: me.materials.append(m)
    return o

def bez(p0, p1, p2, n):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]

def revolve(profile, name, m=None, steps=120):
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, axis=(0, 0, 1), cent=(0, 0, 0), steps=steps, angle=2 * math.pi)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return to_obj(bm, name, m)

def place(o, loc, rot=(0, 0, 0)):
    o.location = loc; o.rotation_euler = Euler(rot, 'XYZ'); return o

# ================= vật liệu =================
def noise_bump(m, b, scale, strength, dist=0.001):
    nz = node(m, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 6
    bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist
    link(m, node(m, 'ShaderNodeTexCoord').outputs['Object'], nz.inputs['Vector']); link(m, nz.outputs['Fac'], bp.inputs['Height']); link(m, bp.outputs['Normal'], b.inputs['Normal'])

def lacquer(color):
    m, b = mat('lacquer', **{'Base Color': color, 'Roughness': 0.3, 'Coat Weight': 0.6, 'Coat Roughness': 0.06, 'Specular IOR Level': 0.6})
    noise_bump(m, b, 900, 0.03, 0.0004); return m

def gold():
    m, b = mat('gold', **{'Base Color': (0.92, 0.64, 0.24), 'Metallic': 1.0, 'Roughness': 0.2, 'Anisotropic': 0.25}); return m

def label_mat(path):
    m, b = mat('label', **{'Roughness': 0.62, 'Sheen Weight': 0.25, 'Subsurface Weight': 0.04, 'Specular IOR Level': 0.3})
    t = node(m, 'ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.interpolation = 'Cubic'
    link(m, t.outputs['Color'], b.inputs['Base Color']); noise_bump(m, b, 1400, 0.05, 0.0003); return m

def porcelain():
    m, b = mat('porcelain', **{'Base Color': (0.9, 0.92, 0.9), 'Roughness': 0.1, 'Coat Weight': 1.0, 'Coat Roughness': 0.02, 'Subsurface Weight': 0.1, 'Subsurface Radius': (0.5, 0.6, 0.6)})
    # hai vành lam dưới miệng chén: dải theo độ cao
    tc = node(m, 'ShaderNodeTexCoord'); sp = node(m, 'ShaderNodeSeparateXYZ'); link(m, tc.outputs['Object'], sp.inputs['Vector'])
    r = ramp(m, [(0.0, (0, 0, 0)), (0.5, (1, 1, 1))]); e = r.color_ramp.elements
    mp = node(m, 'ShaderNodeMapRange'); mp.inputs['From Min'].default_value = 0.030; mp.inputs['From Max'].default_value = 0.040; mp.inputs['To Min'].default_value = 0; mp.inputs['To Max'].default_value = 1
    link(m, sp.outputs['Z'], mp.inputs['Value'])
    wv = node(m, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z'); wv.inputs['Scale'].default_value = 95; wv.inputs['Distortion'].default_value = 0.3
    link(m, tc.outputs['Object'], wv.inputs['Vector'])
    band = node(m, 'ShaderNodeMath', operation='MULTIPLY'); band.use_clamp = True
    stripe = node(m, 'ShaderNodeMath', operation='GREATER_THAN'); stripe.inputs[1].default_value = 0.0
    link(m, mp.outputs['Result'], stripe.inputs[0]); link(m, stripe.outputs['Value'], band.inputs[0]); link(m, wv.outputs['Fac'], band.inputs[1])
    mx = node(m, 'ShaderNodeMix', data_type='RGBA'); mx.inputs['A'].default_value = (0.9, 0.92, 0.9, 1); mx.inputs['B'].default_value = (0.04, 0.09, 0.24, 1)
    link(m, band.outputs['Value'], mx.inputs['Factor']); link(m, mx.outputs['Result'], b.inputs['Base Color']); return m

def liquid():
    m, b = mat('tea_liquid', **{'Base Color': (0.9, 0.95, 0.45), 'Roughness': 0.0, 'IOR': 1.333, 'Transmission Weight': 1.0})
    va = node(m, 'ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value = (0.9, 0.78, 0.1, 1); va.inputs['Density'].default_value = 95
    vs = node(m, 'ShaderNodeVolumeScatter'); vs.inputs['Color'].default_value = (0.9, 0.82, 0.3, 1); vs.inputs['Density'].default_value = 45; vs.inputs['Anisotropy'].default_value = 0.35
    ad = node(m, 'ShaderNodeAddShader'); link(m, va.outputs['Volume'], ad.inputs[0]); link(m, vs.outputs['Volume'], ad.inputs[1])
    link(m, ad.outputs['Shader'], m.node_tree.nodes['Material Output'].inputs['Volume']); return m

def stoneware():
    m, b = mat('stoneware', **{'Base Color': (0.07, 0.06, 0.05), 'Roughness': 0.5, 'Coat Weight': 0.25, 'Coat Roughness': 0.3})
    nz = node(m, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 400; nz.inputs['Detail'].default_value = 3
    r = ramp(m, [(0.4, (0.05, 0.045, 0.04)), (0.62, (0.16, 0.12, 0.08))]); link(m, node(m, 'ShaderNodeTexCoord').outputs['Object'], nz.inputs['Vector'])
    link(m, nz.outputs['Fac'], r.inputs['Fac']); link(m, r.outputs['Color'], b.inputs['Base Color']); return m

def dried_mat(c_dark, c_light):
    m, b = mat('dried', **{'Roughness': 0.55, 'Sheen Weight': 0.5, 'Sheen Roughness': 0.4, 'Specular IOR Level': 0.35})
    oi = node(m, 'ShaderNodeObjectInfo'); r = ramp(m, [(0.0, c_dark), (1.0, c_light)])
    link(m, oi.outputs['Random'], r.inputs['Fac']); link(m, r.outputs['Color'], b.inputs['Base Color'])
    noise_bump(m, b, 600, 0.35, 0.0006); return m

def leaf_mat(c_base, c_tip, fuzz=0.0):
    m, b = mat('leaf', **{'Roughness': 0.52, 'Coat Weight': 0.0, 'Sheen Weight': fuzz, 'Sheen Roughness': 0.3, 'Specular IOR Level': 0.28})
    uv = node(m, 'ShaderNodeTexCoord'); sp = node(m, 'ShaderNodeSeparateXYZ'); link(m, uv.outputs['UV'], sp.inputs['Vector'])
    r = ramp(m, [(0.0, c_base), (1.0, c_tip)]); link(m, sp.outputs['Y'], r.inputs['Fac']); link(m, r.outputs['Color'], b.inputs['Base Color'])
    # gân bên: các vạch chéo toả từ gân giữa về phía ngọn (chữ V), rãnh chìm
    def mth(op, a=None, b_=None, **kw):
        n = node(m, 'ShaderNodeMath', operation=op, **kw)
        if a is not None: (link(m, a, n.inputs[0]) if not isinstance(a, (int, float)) else n.inputs[0].__setattr__('default_value', a))
        if b_ is not None: (link(m, b_, n.inputs[1]) if not isinstance(b_, (int, float)) else n.inputs[1].__setattr__('default_value', b_))
        return n
    half = mth('SUBTRACT', sp.outputs['X'], 0.5); ab = mth('ABSOLUTE', half.outputs[0])
    f = mth('SUBTRACT', mth('MULTIPLY', sp.outputs['Y'], 15).outputs[0], mth('MULTIPLY', ab.outputs[0], 9).outputs[0])
    pp = mth('PINGPONG', f.outputs[0], 1.0)
    mr = node(m, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = 0.2; link(m, pp.outputs[0], mr.inputs['Value'])
    bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.7; bp.inputs['Distance'].default_value = 0.0004
    link(m, mr.outputs['Result'], bp.inputs['Height']); link(m, bp.outputs['Normal'], b.inputs['Normal'])
    return m

# ================= vật thể =================
def wood():
    m, b = mat('wood', **{'Roughness': 0.5, 'Coat Weight': 0.15, 'Coat Roughness': 0.3})
    tc = node(m, 'ShaderNodeTexCoord'); mp = node(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (46, 2.2, 46); mp.inputs['Rotation'].default_value[2] = math.pi / 2
    link(m, tc.outputs['Object'], mp.inputs['Vector'])
    wv = node(m, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='X'); wv.inputs['Scale'].default_value = 1.4; wv.inputs['Distortion'].default_value = 1.6; wv.inputs['Detail'].default_value = 4; wv.inputs['Detail Scale'].default_value = 1.0
    nz = node(m, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 24; nz.inputs['Detail'].default_value = 10
    link(m, mp.outputs['Vector'], wv.inputs['Vector']); link(m, mp.outputs['Vector'], nz.inputs['Vector'])
    mix = node(m, 'ShaderNodeMix', data_type='FLOAT'); mix.inputs['Factor'].default_value = 0.35
    link(m, wv.outputs['Fac'], mix.inputs['A']); link(m, nz.outputs['Fac'], mix.inputs['B'])
    col = ramp(m, [(0.0, (0.07, 0.034, 0.015)), (0.5, (0.15, 0.075, 0.036)), (1.0, (0.24, 0.13, 0.062))])
    link(m, mix.outputs['Result'], col.inputs['Fac']); link(m, col.outputs['Color'], b.inputs['Base Color'])
    rg = ramp(m, [(0.0, (0.62, 0.62, 0.62)), (1.0, (0.4, 0.4, 0.4))]); link(m, mix.outputs['Result'], rg.inputs['Fac']); link(m, rg.outputs['Color'], b.inputs['Roughness'])
    bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.22; bp.inputs['Distance'].default_value = 0.0006
    link(m, nz.outputs['Fac'], bp.inputs['Height']); link(m, bp.outputs['Normal'], b.inputs['Normal'])
    return m

def build_tin(grade, tincolor):
    R, H = 0.0377, 0.088
    body = obj(bpy.ops.mesh.primitive_cylinder_add, 'tin', lacquer(tincolor), bevel=0.0012, seg=3, vertices=128, radius=R, depth=H, location=(0, 0, H / 2))
    lid = obj(bpy.ops.mesh.primitive_cylinder_add, 'lid', lacquer(tincolor), bevel=0.0022, seg=5, vertices=128, radius=R + 0.0012, depth=0.016, location=(0, 0, H + 0.008))
    for z, r in ((0.0014, R + 0.0001), (H - 0.0006, R + 0.0003), (H + 0.0155, R + 0.0011)):
        obj(bpy.ops.mesh.primitive_torus_add, 'ring', gold(), major_segments=128, minor_segments=14, major_radius=r, minor_radius=0.0009, location=(0, 0, z))
    # nhãn giấy ôm 150° quanh thân, mặt hướng về camera (-y)
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); nx, ny, span, h, z0 = 60, 2, math.radians(150), 0.052, 0.018
    grid = [[bm.verts.new((((R + 0.00025) * math.cos(-math.pi / 2 - span / 2 + span * i / nx)), ((R + 0.00025) * math.sin(-math.pi / 2 - span / 2 + span * i / nx)), z0 + h * j / ny)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            for lp, (u, v) in zip(f.loops, ((i / nx, j / ny), ((i + 1) / nx, j / ny), ((i + 1) / nx, (j + 1) / ny), (i / nx, (j + 1) / ny))): lp[uvl].uv = (u, v)
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    lab = to_obj(bm, 'label', label_mat(LABELS + f'label_{grade}.png'))
    return body

def build_cup(loc):
    outer = [(0.0, 0.004), (0.0175, 0.004), (0.0175, 0.0), (0.0205, 0.0)] + bez((0.0205, 0.0), (0.0385, 0.0045), (0.0362, 0.0405), 22)[1:]
    rim = bez((0.0362, 0.0405), (0.0366, 0.0428), (0.0348, 0.0425), 6)[1:] + bez((0.0348, 0.0425), (0.0336, 0.0422), (0.0342, 0.0400), 4)[1:]
    inner = bez((0.0342, 0.0400), (0.0368, 0.0100), (0.0200, 0.0082), 22)[1:] + bez((0.0200, 0.0082), (0.0100, 0.0072), (0.0, 0.0072), 8)[1:]
    cup = revolve(outer + rim + inner, 'cup', porcelain(), 128); place(cup, loc)
    top = 0.0335; w = [p for p in inner if p[1] <= top]
    lq = revolve([(0.0, top)] + [(max(r - 0.0004, 0.0), z) for r, z in reversed(w)] + [(0.0, 0.0076)], 'tea', liquid(), 128); place(lq, loc)
    return cup

def dried_variant(L, rad, curl, hook, twist, m):
    n, ring = 14, 6; bm = bmesh.new(); p = Vector((0, 0, 0)); rings = []; pts = []
    for i in range(n + 1):
        t = i / n; ang = curl * t + hook * (max(0, t - 0.55) / 0.45) ** 2
        pts.append((p.copy(), Vector((math.cos(ang), 0, math.sin(ang))), t)); p = p + Vector((math.cos(ang), 0, math.sin(ang))) * (L / n)
    c = pts[len(pts) // 2][0]
    for P, T, t in pts:
        a = rad * max(math.sin(math.pi * (0.04 + 0.92 * t)), 0.02) ** 0.6; bq = a * 0.5
        N1 = Vector((0, 1, 0)); N1.rotate(__import__('mathutils').Quaternion(T, twist * t)); N2 = T.cross(N1)
        rings.append([bm.verts.new(P - c + N1 * (a * math.cos(2 * math.pi * k / ring)) + N2 * (bq * math.sin(2 * math.pi * k / ring))) for k in range(ring)])
    for i in range(n):
        for k in range(ring): bm.faces.new((rings[i][k], rings[i][(k + 1) % ring], rings[i + 1][(k + 1) % ring], rings[i + 1][k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return to_obj(bm, 'dv', m).data

LEAF = {  # L, rad, curl, hook, twist, số lá, màu tối, màu sáng
    'dinh':    ((0.011, 0.016), 0.00032, 0.15, 0.35, 0.5, 700, (0.30, 0.34, 0.20), (0.62, 0.66, 0.46)),
    'non-tom': ((0.014, 0.020), 0.00068, 0.55, 0.9, 1.2, 600, (0.05, 0.09, 0.022), (0.17, 0.24, 0.07)),
    'moc-cau': ((0.018, 0.027), 0.00095, 0.8, 3.3, 1.5, 460, (0.012, 0.03, 0.01), (0.07, 0.11, 0.035)),
    'che-bup': ((0.024, 0.040), 0.0011, 1.2, 1.6, 3.2, 300, (0.05, 0.07, 0.025), (0.18, 0.2, 0.07)),
}

def dried_heap(grade, loc, R=0.043):
    (l0, l1), rad, curl, hook, twist, count, cd, cl = LEAF[grade]; m = dried_mat(cd, cl)
    vm = [dried_variant(random.uniform(l0, l1), rad * random.uniform(0.8, 1.2), curl * random.uniform(0.7, 1.3), hook * random.uniform(0.7, 1.2), twist * random.uniform(0.6, 1.3), m) for _ in range(6)]
    dish = revolve([(0, 0.0), (0.034, 0.0), (0.036, 0.0016)] + bez((0.036, 0.0016), (0.05, 0.003), (0.0565, 0.0125), 12)[1:] + [(0.0575, 0.0125), (0.0565, 0.0125)] + bez((0.0565, 0.0125), (0.0475, 0.0028), (0.032, 0.0026), 12)[1:] + [(0, 0.0026)], 'dish', stoneware(), 120)
    place(dish, loc)
    for i in range(count):
        r = R * math.sqrt(random.random()); a = random.uniform(0, 2 * math.pi)
        h = 0.0035 + 0.016 * max(0, 1 - (r / R) ** 2) ** 1.25 + random.uniform(0, 0.0045)
        o = bpy.data.objects.new('l%d' % i, random.choice(vm)); sc.collection.objects.link(o)
        o.location = (loc[0] + r * math.cos(a), loc[1] + r * math.sin(a), loc[2] + h)
        o.rotation_euler = Euler((random.uniform(0, 2 * math.pi), random.uniform(-0.55, 0.55), random.uniform(0, 2 * math.pi)), 'XYZ')
    return dish

def leaf_obj(L, W, base, tip, droop=0.2, curl=0.14, fuzz=0.0, nu=22, nv=10):
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); g = []
    for i in range(nu + 1):
        u = i / nu; row = []
        for j in range(nv + 1):
            v = -1 + 2 * j / nv
            hw = W / 2 * math.sin(math.pi * u ** 0.8) ** 0.8 * (1 + 0.075 * abs(math.sin(u * 52)) * abs(v) ** 6)
            x = v * hw; y = u * L
            z = -(abs(v) ** 2.2) * W * curl + L * droop * (u * 0.4 - u * u * 0.9) - 0.0006 * math.exp(-(v * 6) ** 2) + 0.0004 * math.sin(abs(v) * 14 + u * 22) * abs(v)
            row.append(bm.verts.new((x, y, z)))
        g.append(row)
    for i in range(nu):
        for j in range(nv):
            f = bm.faces.new((g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]))
            for lp, (a, b) in zip(f.loops, ((i / nu, j / nv), (i / nu, (j + 1) / nv), ((i + 1) / nu, (j + 1) / nv), ((i + 1) / nu, j / nv))): lp[uvl].uv = (b, a)
    o = to_obj(bm, 'leaf', leaf_mat(base, tip, fuzz)); so = o.modifiers.new('th', 'SOLIDIFY'); so.thickness = 0.00035
    return o

def sprig(origin, yaw):
    st = obj(bpy.ops.mesh.primitive_cylinder_add, 'stem', mat('stem', **{'Base Color': (0.1, 0.12, 0.04), 'Roughness': 0.5})[0], vertices=16, radius=0.00085, depth=0.054, location=(0, 0, 0))
    bpy.context.view_layer.objects.active = st; bpy.ops.object.shade_smooth(); st.rotation_euler = (0, math.pi / 2, 0); st.location = (0.027, 0, 0.0014)
    parts = [(st, (0, 0, 0))]
    young = (0.22, 0.36, 0.05), (0.33, 0.45, 0.09)
    l1 = leaf_obj(0.052, 0.022, (0.006, 0.045, 0.004), (0.03, 0.11, 0.008), 0.2, 0.13); l1.location = (0.034, 0.001, 0.0016); l1.rotation_euler = (0, 0, math.radians(-48)); l1.rotation_euler = (math.radians(6), 0, math.radians(-48) - math.pi / 2 + math.pi / 2)
    l2 = leaf_obj(0.04, 0.017, (0.012, 0.075, 0.006), (0.05, 0.16, 0.012), 0.22, 0.15); l2.location = (0.044, -0.001, 0.0017); l2.rotation_euler = (math.radians(4), 0, math.radians(44))
    bud = leaf_obj(0.021, 0.006, (0.1, 0.2, 0.03), (0.34, 0.42, 0.16), 0.0, 0.8, fuzz=1.0, nu=14, nv=6); bud.location = (0.0545, 0, 0.0024); bud.rotation_euler = (0, math.radians(-10), math.radians(-90))
    for o in (l1, l2, bud): parts.append((o, None))
    root = bpy.data.objects.new('sprig', None); sc.collection.objects.link(root); root.location = origin; root.rotation_euler = (0, 0, yaw)
    for o, _ in parts: o.parent = root
    return root

def mature_leaf(loc, yaw, L=0.066, W=0.028):
    o = leaf_obj(L, W, (0.004, 0.032, 0.003), (0.02, 0.08, 0.006), 0.08, 0.1, nu=26, nv=12); o.location = loc; o.rotation_euler = (math.radians(3), math.radians(2), yaw); return o

# ================= dựng cảnh =================
TIN = {'dinh': (0.012, 0.012, 0.012), 'non-tom': (0.008, 0.075, 0.03), 'moc-cau': (0.15, 0.017, 0.011), 'che-bup': (0.5, 0.42, 0.28)}[GRADE]
world('interior.exr', 0.12, 0.6, bg=(0.012, 0.014, 0.012))
obj(bpy.ops.mesh.primitive_cube_add, 'desk', wood(), bevel=0.004, size=1, location=(0, 0.0, -0.02), scale=(2.2, 1.1, 0.02))
# vách sau bàn: ảnh đồi chè Thái Nguyên thật, nhoè xa (bokeh) nhờ DOF
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.55, 0.1), rotation=(math.pi / 2, 0, 0)); bk = bpy.context.active_object; bk.scale = (1.1, 0.62, 1); bk.name = 'backdrop'
bm_, bb = mat('backdrop', **{'Roughness': 1.0})
bb.inputs['Emission Strength'].default_value = 0.32; ti = node(bm_, 'ShaderNodeTexImage'); ti.image = bpy.data.images.load(BACK)
link(bm_, ti.outputs['Color'], bb.inputs['Emission Color']); link(bm_, ti.outputs['Color'], bb.inputs['Base Color']); bk.data.materials.append(bm_)

build_tin(GRADE, TIN)
bpy.ops.object.select_all(action='DESELECT')
for o in [o for o in bpy.data.objects if o.name.startswith(('tin', 'lid', 'ring', 'label'))]: o.location.x -= 0.068
build_cup((0.04, -0.05, 0.0))
dried_heap(GRADE, (0.108, 0.03, 0.0))
sprig((-0.112, -0.074, 0.0), math.radians(9))
mature_leaf((0.075, -0.12, 0.0), math.radians(38))

# máy ảnh: tiêu cự 75mm, thấp gần mặt bàn, lấy nét vào nhãn hộp
bpy.ops.object.camera_add(location=(0.012, -0.60, 0.16)); cam = bpy.context.active_object; sc.camera = cam
cam.data.lens = 70; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4.0
bpy.ops.object.empty_add(location=(-0.05, -0.05, 0.04)); fo = bpy.context.active_object; cam.data.dof.focus_object = fo
bpy.ops.object.empty_add(location=(0.012, 0.0, 0.055)); tgt = bpy.context.active_object
tr = cam.constraints.new('TRACK_TO'); tr.target = tgt; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'

# ánh sáng: cửa sổ ấm bên trái-trước, viền lạnh phía sau-phải, bìa phản bounce nhẹ bên phải
area((-0.55, -0.45, 0.42), 0.55, 38, (1.0, 0.9, 0.76), (-0.03, 0, 0.04), sy=0.4)
area((0.5, 0.45, 0.28), 0.4, 22, (0.82, 0.92, 1.0), (0.0, 0, 0.05))
area((0.42, -0.4, 0.2), 0.45, 5, (1.0, 0.95, 0.88), (0.02, 0, 0.04))

if len(argv) > 5 and argv[5] == 'leaf':
    cam.location = (-0.045, -0.2, 0.085); cam.data.lens = 85; cam.data.dof.aperture_fstop = 8; tgt.location = (-0.052, -0.06, 0.004); fo.location = (-0.052, -0.06, 0.004)
bpy.ops.render.render(write_still=True)
print('rendered', OUTFILE)
