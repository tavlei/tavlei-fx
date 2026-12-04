"""Blender Mantaflow -> VFX flipbook atlas (probe, stage 1b.1).

Run headless only:
    blender -b --factory-startup -t 12 --python tools/textures/blender/flipbook.py -- \
        --kind fire_loop --frames 64 --cell 256 --out <dir> --seed 1

Builds a gas simulation in a fresh scene, bakes it, renders an orthographic view of the volume with Cycles (CPU) to
linear premultiplied EXR frames, tone-maps them, and packs an N x N atlas.

Outputs in <out>:
    <kind>_s<seed>.png              atlas, RGBA, PREMULTIPLIED alpha, sRGB-encoded (blend: One, OneMinusSrcAlpha)
    <kind>_s<seed>.json             sidecar {fps, frames, cols, rows, loop, kind, seed, alpha, ...}
    <kind>_s<seed>.png.provenance.json
    <kind>_s<seed>_contact.png      frames 0, 8, 16, ... over #101014 for a quick human look

Why premultiplied: fire is emission with little density. A straight-alpha PNG has to store emission/alpha, which
clips; premultiplied keeps the additive glow and the occluding smoke in one texture.
"""

import argparse
import json
import math
import os
import shutil
import sys
import time

import bpy
import numpy as np
import OpenImageIO as oiio

FPS = 30
LOOP_XFADE = 16  # extra frames rendered for the fire loop crossfade
FADE_OUT = 12  # one-shots: last frames scaled to reach exactly 0 (sim dissolve alone leaves a faint wisp)
FIRE_WARMUP = 40  # frames simulated before the loop window starts (flame reaches steady state)


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser(prog="flipbook.py")
    p.add_argument("--kind", required=True, choices=["smoke_puff", "fire_loop", "explosion"])
    p.add_argument("--frames", type=int, default=64)
    p.add_argument("--cell", type=int, default=256)
    p.add_argument("--out", required=True)
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--res", type=int, default=96, help="Mantaflow base resolution (longest axis)")
    p.add_argument("--noise", type=int, default=2, help="noise upres factor, 0 = off")
    p.add_argument("--samples", type=int, default=64)
    p.add_argument("--threads", type=int, default=12)
    p.add_argument("--keep-cache", action="store_true")
    return p.parse_args(argv)


# --------------------------------------------------------------------------------------------- scene


def fresh_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    return scene


def add_mesh(kind, name, **kw):
    if kind == "cube":
        bpy.ops.mesh.primitive_cube_add(**kw)
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, **kw)
    obj = bpy.context.active_object
    obj.name = name
    return obj


def recipe(kind, rng):
    """Per-kind simulation and look settings. Numbers are hand-picked first guesses, not tuned targets."""
    j = lambda s: float(rng.uniform(-s, s))  # seed jitter
    if kind == "smoke_puff":
        return {
            "emitter": {"loc": (j(0.04), j(0.04), -0.3), "radius": 0.22 + j(0.02), "surface": 0.1},
            "flow": {
                "flow_type": "SMOKE",
                "temperature": 0.5,
                "density": 1.0,
                "vel": (j(0.2), j(0.2), 0.6),
                "normal": 4.0,
                "inflow_frames": 6,
            },
            "domain": {
                "vorticity": 0.35 + j(0.05),
                "alpha": 0.2,
                "beta": 0.4,
                "dissolve": (True, 28),
                "burning_rate": 0.75,
                "flame_smoke": 1.0,
                "flame_vorticity": 0.5,
            },
            "look": {"color": (0.78, 0.78, 0.8), "density": 10.0, "blackbody": 0.0, "anisotropy": 0.3},
            "cam": {"z": 0.0, "ortho": 1.2},
            "frame_start": 2,
        }
    if kind == "explosion":
        return {
            "emitter": {"loc": (j(0.04), j(0.04), -0.5), "radius": 0.24 + j(0.02), "surface": 0.1},
            "flow": {
                "flow_type": "BOTH",
                "temperature": 2.0,
                "density": 1.0,
                "fuel": 2.5,
                "vel": (0, 0, 0.3),
                "normal": 6.0,
                "inflow_frames": 5,
            },
            "domain": {
                "vorticity": 0.35 + j(0.05),
                "alpha": 0.1,
                "beta": 0.5,
                "dissolve": (True, 28),
                "time_scale": 0.6,
                "burning_rate": 0.7,
                "flame_smoke": 2.0,
                "flame_vorticity": 0.9,
            },
            "look": {"color": (0.45, 0.43, 0.42), "density": 12.0, "blackbody": 3.0, "anisotropy": 0.2},
            "cam": {"z": 0.0, "ortho": 1.8},
            "frame_start": 2,
        }
    # fire_loop
    return {
        "emitter": {"loc": (j(0.03), j(0.03), -0.6), "radius": 0.18 + j(0.02), "surface": 0.08},
        "flow": {
            "flow_type": "FIRE",
            "temperature": 1.5,
            "density": 1.0,
            "fuel": 1.0,
            "vel": (0, 0, 0.3),
            "normal": 0.0,
            "inflow_frames": None,
        },
        "domain": {
            "vorticity": 0.2,
            "alpha": 0.4,
            "beta": 1.0,
            "dissolve": (True, 10),
            "burning_rate": 1.2,
            "flame_smoke": 0.25,
            "flame_vorticity": 1.2,
        },
        "look": {"color": (0.12, 0.11, 0.1), "density": 4.0, "blackbody": 1.0, "anisotropy": 0.1},
        "cam": {"z": 0.0, "ortho": 1.6},
        "frame_start": FIRE_WARMUP,
    }


def build(scene, args, r, cache_dir, last_frame):
    # domain: 2 x 2 x 2 cube centred at the origin, open on top so plumes leave instead of piling up
    domain = add_mesh("cube", "Domain", size=2.0)
    mod = domain.modifiers.new("Fluid", "FLUID")
    mod.fluid_type = "DOMAIN"
    d = mod.domain_settings
    d.domain_type = "GAS"
    d.resolution_max = args.res
    d.cfl_condition = 4.0
    d.cache_directory = cache_dir
    d.cache_type = "ALL"
    d.cache_data_format = "OPENVDB"
    d.cache_frame_start = 1
    d.cache_frame_end = last_frame
    d.use_collision_border_top = False
    d.vorticity = r["domain"]["vorticity"]
    d.alpha = r["domain"]["alpha"]
    d.beta = r["domain"]["beta"]
    d.use_dissolve_smoke, d.dissolve_speed = r["domain"]["dissolve"]
    d.use_dissolve_smoke_log = True
    d.time_scale = r["domain"].get("time_scale", 1.0)
    d.burning_rate = r["domain"]["burning_rate"]
    d.flame_smoke = r["domain"]["flame_smoke"]
    d.flame_vorticity = r["domain"]["flame_vorticity"]
    if args.noise > 0:
        d.use_noise = True
        d.noise_scale = args.noise
        d.noise_strength = 1.5
        d.noise_pos_scale = 2.0
        d.noise_time_anim = 0.1 + 0.02 * (args.seed % 5)  # seed changes the turbulence phase

    # emitter
    e = r["emitter"]
    emitter = add_mesh("ico", "Emitter", radius=e["radius"], location=e["loc"])
    emitter.hide_render = True
    fm = emitter.modifiers.new("Fluid", "FLUID")
    fm.fluid_type = "FLOW"
    f = fm.flow_settings
    fr = r["flow"]
    f.flow_type = fr["flow_type"]
    f.flow_behavior = "INFLOW"
    f.flow_source = "MESH"
    f.surface_distance = e["surface"]
    f.volume_density = 1.0
    f.subframes = 2
    f.temperature = fr["temperature"]
    f.density = fr["density"]
    if "fuel" in fr:
        f.fuel_amount = fr["fuel"]
    f.use_initial_velocity = True
    f.velocity_coord = fr["vel"]
    f.velocity_normal = fr["normal"]
    # seeded cloud texture breaks the emitter's perfect sphere so each seed gives a different plume
    tex = bpy.data.textures.new("FlowNoise", "CLOUDS")
    tex.noise_scale = 0.35
    f.use_texture = True
    f.noise_texture = tex
    f.texture_map_type = "AUTO"
    f.texture_size = 1.0
    f.texture_offset = (args.seed * 7.31) % 10.0
    if fr["inflow_frames"]:
        f.use_inflow = True
        f.keyframe_insert("use_inflow", frame=1)
        f.keyframe_insert("use_inflow", frame=fr["inflow_frames"])
        f.use_inflow = False
        f.keyframe_insert("use_inflow", frame=fr["inflow_frames"] + 1)

    # volume material (Mantaflow exports density / temperature / flame attributes)
    mat = bpy.data.materials.new("Gas")
    domain.data.materials.append(mat)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    pv = nt.nodes.new("ShaderNodeVolumePrincipled")
    nt.links.new(pv.outputs["Volume"], out.inputs["Volume"])
    lk = r["look"]
    pv.inputs["Color"].default_value = (*lk["color"], 1.0)
    pv.inputs["Density"].default_value = lk["density"]
    pv.inputs["Anisotropy"].default_value = lk["anisotropy"]
    pv.inputs["Blackbody Intensity"].default_value = lk["blackbody"]

    # light: warm key from upper side, cool sky fill (the world is hidden by film_transparent but still lights)
    sun = bpy.data.lights.new("Key", "SUN")
    sun.energy = 4.0
    sun.angle = math.radians(8)
    sun.color = (1.0, 0.95, 0.88)
    so = bpy.data.objects.new("Key", sun)
    so.rotation_euler = (math.radians(50), 0.0, math.radians(35))
    scene.collection.objects.link(so)
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.35, 0.4, 0.5, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

    # orthographic camera looking along +Y at the whole domain
    cam = bpy.data.cameras.new("Cam")
    cam.type = "ORTHO"
    cam.ortho_scale = r["cam"]["ortho"]
    cam.clip_end = 50.0
    co = bpy.data.objects.new("Cam", cam)
    co.location = (0.0, -10.0, r["cam"]["z"])
    co.rotation_euler = (math.radians(90), 0.0, 0.0)
    scene.collection.objects.link(co)
    scene.camera = co
    return domain


def setup_render(scene, args, frames_dir):
    rd = scene.render
    rd.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.volume_bounces = 1
    scene.cycles.volume_step_rate = 1.0
    scene.cycles.seed = args.seed
    rd.threads_mode = "FIXED"
    rd.threads = args.threads
    rd.resolution_x = rd.resolution_y = args.cell
    rd.resolution_percentage = 100
    rd.film_transparent = True
    rd.use_compositing = False
    rd.use_sequencer = False
    rd.image_settings.file_format = "OPEN_EXR"
    rd.image_settings.color_depth = "16"
    rd.image_settings.color_mode = "RGBA"
    rd.image_settings.exr_codec = "ZIP"
    rd.filepath = os.path.join(frames_dir, "f_")
    scene.view_settings.view_transform = "Standard"  # EXR stays linear; tone mapping is ours (below)


def bake(scene, domain):
    bpy.context.view_layer.objects.active = domain
    domain.select_set(True)
    with bpy.context.temp_override(object=domain, active_object=domain, selected_objects=[domain], scene=scene):
        res = bpy.ops.fluid.bake_all()
    if res != {"FINISHED"}:
        raise RuntimeError(f"fluid.bake_all returned {res}")


def render_frames(scene, frame_list, frames_dir):
    paths = []
    for fr in frame_list:
        scene.frame_set(fr)
        path = os.path.join(frames_dir, f"f_{fr:04d}.exr")
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        paths.append(path)
    return paths


# --------------------------------------------------------------------------------------------- images


def read_rgba(path):
    """Linear premultiplied RGBA, top row first, float32 (h, w, 4)."""
    buf = oiio.ImageBuf(path)
    px = buf.get_pixels(oiio.FLOAT)
    if px.shape[2] == 3:
        px = np.concatenate([px, np.ones_like(px[..., :1])], axis=2)
    return np.ascontiguousarray(px[..., :4], dtype=np.float32)


def tonemap(lin_premult, exposure):
    """ACES-fitted curve on premultiplied linear colour, then sRGB encode. Alpha passes through."""
    x = np.clip(lin_premult[..., :3] * exposure, 0.0, None)
    y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
    y = np.clip(y, 0.0, 1.0)
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.power(y, 1 / 2.4) - 0.055)
    return np.concatenate([srgb, np.clip(lin_premult[..., 3:4], 0, 1)], axis=2).astype(np.float32)


def write_png(path, rgba):
    h, w, c = rgba.shape
    spec = oiio.ImageSpec(w, h, c, oiio.UINT8)
    spec.attribute("oiio:ColorSpace", "sRGB")
    buf = oiio.ImageBuf(spec)
    buf.set_pixels(oiio.ROI(0, w, 0, h, 0, 1, 0, c), np.clip(rgba, 0, 1).astype(np.float32))
    if not buf.write(path):
        raise RuntimeError(buf.geterror())


def mad(a, b):
    return float(np.mean(np.abs(a - b)))


def make_loop(frames, n, k):
    """frames has n + k entries. out[i] = mix(frames[n + i], frames[i], i / k) for i < k, else frames[i].
    Then out[n-1] = frames[n-1] and out[0] = frames[n], which are neighbours in the simulation: the seam is a
    normal step. Blending is done on premultiplied linear values, so emission and coverage mix correctly."""
    out = []
    for i in range(n):
        if i < k:
            w = (i + 0.5) / k  # never exactly 0 or 1
            out.append(frames[n + i] * (1 - w) + frames[i] * w)
        else:
            out.append(frames[i])
    return out


# --------------------------------------------------------------------------------------------- main


def main():
    args = parse_args()
    side = round(math.sqrt(args.frames))
    if side * side != args.frames:
        raise SystemExit("--frames must be a square number (64 -> 8x8)")
    rng = np.random.default_rng(args.seed)
    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)
    stem = f"{args.kind}_s{args.seed}"
    work = os.path.join(out_dir, f"_work_{stem}")
    cache_dir = os.path.join(work, "cache")
    frames_dir = os.path.join(work, "frames")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(frames_dir)

    cwd = os.getcwd()
    os.chdir(work)  # Mantaflow writes waveletNoiseTile.bin into the working directory
    scene = fresh_scene()
    r = recipe(args.kind, rng)
    loop = args.kind == "fire_loop"
    first = r["frame_start"]
    count = args.frames + (LOOP_XFADE if loop else 0)
    frame_list = list(range(first, first + count))
    scene.frame_start, scene.frame_end = 1, frame_list[-1]
    domain = build(scene, args, r, cache_dir, frame_list[-1])
    setup_render(scene, args, frames_dir)

    t0 = time.time()
    bake(scene, domain)
    t_bake = time.time() - t0
    print(f"[flipbook] bake {t_bake:.1f}s", flush=True)

    t0 = time.time()
    paths = render_frames(scene, frame_list, frames_dir)
    t_render = time.time() - t0
    os.chdir(cwd)
    print(f"[flipbook] render {t_render:.1f}s for {len(paths)} frames", flush=True)

    lin = [read_rgba(p) for p in paths]
    raw_seam = None
    if loop:
        raw_seam = mad(lin[args.frames - 1], lin[0])
        lin = make_loop(lin, args.frames, LOOP_XFADE)
    else:
        n = len(lin)
        pre_fade_alpha = float(lin[-1][..., 3].mean())
        fade = min(FADE_OUT, n // 4)
        for i in range(n - fade, n):
            lin[i] = lin[i] * ((n - 1 - i) / fade)  # premultiplied: scaling RGBA together is a correct fade
    exposure = 1.0
    frames = [tonemap(f, exposure) for f in lin]

    # numbers a human or a check can trust
    steps = [mad(frames[i + 1], frames[i]) for i in range(len(frames) - 1)]
    seam = mad(frames[-1], frames[0])
    alpha_mean = [float(f[..., 3].mean()) for f in frames]

    cell = args.cell
    atlas = np.zeros((side * cell, side * cell, 4), np.float32)
    for i, f in enumerate(frames):
        rr, cc = divmod(i, side)
        atlas[rr * cell : (rr + 1) * cell, cc * cell : (cc + 1) * cell] = f
    write_png(os.path.join(out_dir, f"{stem}.png"), atlas)

    bg = np.array([0x10, 0x10, 0x14], np.float32) / 255.0
    picks = list(range(0, args.frames, max(1, args.frames // 8)))[:8]
    gap = 8
    contact = np.zeros((cell + 2 * gap, len(picks) * (cell + gap) + gap, 4), np.float32)
    contact[..., :3] = bg
    contact[..., 3] = 1.0
    for j, i in enumerate(picks):
        f = frames[i]
        comp = f[..., :3] + bg * (1.0 - f[..., 3:4])  # premultiplied over
        x = gap + j * (cell + gap)
        contact[gap : gap + cell, x : x + cell, :3] = np.clip(comp, 0, 1)
    write_png(os.path.join(out_dir, f"{stem}_contact.png"), contact)

    side_json = {
        "kind": args.kind,
        "seed": args.seed,
        "fps": FPS,
        "frames": args.frames,
        "cols": side,
        "rows": side,
        "cell": cell,
        "loop": loop,
        "alpha": "premultiplied",
        "color": "sRGB",
        "order": "row-major, top-left first",
        "sim_frames": [frame_list[0], frame_list[-1]],
        "seam_mad": round(seam, 5),
        "step_mad_mean": round(float(np.mean(steps)), 5),
        "step_mad_max": round(float(np.max(steps)), 5),
        "alpha_mean_first": round(alpha_mean[0], 4),
        "alpha_mean_last": round(alpha_mean[-1], 4),
        "alpha_mean_max": round(max(alpha_mean), 4),
        "bake_seconds": round(t_bake, 1),
        "render_seconds": round(t_render, 1),
        "sim": {"res": args.res, "noise_upres": args.noise, "samples": args.samples, "threads": args.threads},
    }
    if loop:
        side_json["seam_mad_before_crossfade"] = round(raw_seam, 5)
        side_json["crossfade_frames"] = LOOP_XFADE
    else:
        side_json["fade_out_frames"] = min(FADE_OUT, args.frames // 4)
        side_json["alpha_mean_last_before_fade"] = round(pre_fade_alpha, 4)
    with open(os.path.join(out_dir, f"{stem}.json"), "w", encoding="utf-8") as fh:
        json.dump(side_json, fh, indent=2)

    script_rel = "tools/textures/blender/flipbook.py"
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    prov = {
        "asset": f"{stem}.png",
        "made_by": "tavlei-fx",
        "licence": "CC0-1.0",
        "tool": f"Blender {bpy.app.version_string} + Mantaflow (gas), Cycles CPU",
        "generator": "simulation (no AI model)",
        "script": script_rel,
        "args": argv,
        "seed": args.seed,
        "created": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    with open(os.path.join(out_dir, f"{stem}.png.provenance.json"), "w", encoding="utf-8") as fh:
        json.dump(prov, fh, indent=2)

    if not args.keep_cache:
        shutil.rmtree(work, ignore_errors=True)
    print(
        "[flipbook] "
        + json.dumps(
            {
                k: side_json[k]
                for k in ("kind", "seam_mad", "step_mad_mean", "alpha_mean_last", "bake_seconds", "render_seconds")
            }
        ),
        flush=True,
    )


if __name__ == "__main__":
    main()
