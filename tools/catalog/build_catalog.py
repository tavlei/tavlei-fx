# /// script
# requires-python = ">=3.10"
# dependencies = ["pyyaml"]
# ///
"""Build catalog.yaml (the factory backlog) from taxonomy/*.yaml and taxonomy/core-set.md.

Run: uv run tools/catalog/build_catalog.py [--out catalog.yaml] [--summary]

Deterministic: same taxonomy in, byte-identical file out. Numbers here are ranking weights, not targets.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
TAX = ROOT / "taxonomy"

STYLES = ["toon", "realistic"]  # generated styles; core-set cells may use others
GUESS_DEMAND = 2.5  # label "guess": used when the taxonomy gives no demand for a value
W_ROLE, W_ELEM, W_STYLE = 0.5, 0.3, 0.2  # ranking weights (guess, not a target)

MAGIC = ["fire", "ice", "lightning", "water", "wind", "earth", "poison", "dark", "arcane", "holy", "nature"]
PHYS = ["physical", "neutral"]
# Elements that make sense with the realistic style (physically grounded ones).
REAL_ELEMENTS = {"physical", "neutral", "fire", "water", "earth", "wind", "ice", "lightning", "nature", "poison"}
# Roles that get a realistic line, and of those, the ones whose realistic cell needs flipbooks.
REAL_ROLES = {
    "impact", "impact_surface", "explosion", "slash", "muzzle", "projectile", "beam", "cone", "sky_strike", "aoe",
    "nova", "ground_slam", "vortex", "zone", "environment_loop", "weather", "smoke_cloud", "splash", "status",
}
FLIPBOOK_ROLES = {
    "impact", "impact_surface", "explosion", "muzzle", "projectile", "cone", "sky_strike", "aoe", "nova",
    "ground_slam", "vortex", "zone", "environment_loop", "smoke_cloud", "splash", "status",
}
REAL_STATUSES = {"burn", "poison", "freeze", "shock", "wet"}

# Launch batch 2 (owner 07.12.2026: about 500 S+A effects in toon and realistic). Every id here gets a toon and a
# realistic job, whatever its role; the realistic job takes only the REAL_ELEMENTS of the list. The variant's own look
# is in role.yaml variant_briefs. Value: (elements, intensity or None for the role default, realistic needs flipbook
# even when the role does not).
TWO_STYLE: dict[tuple[str, str], tuple[list[str], str | None, bool]] = {
    ("impact", "pierce"): (["physical", "lightning"], None, False),
    ("impact", "ricochet"): (["physical"], None, False),
    ("impact", "finisher"): (["physical", "fire"], "damage", False),
    ("impact", "headshot"): (["physical"], "damage", False),
    ("impact_surface", "metal"): (["physical"], None, False),
    ("impact_surface", "wood"): (["physical"], None, False),
    ("impact_surface", "stone"): (["physical"], None, False),
    ("impact_surface", "concrete"): (["physical"], None, False),
    ("impact_surface", "dirt"): (["earth", "physical"], None, False),
    ("impact_surface", "sand"): (["earth"], None, False),
    ("impact_surface", "liquid"): (["water"], None, False),
    ("impact_surface", "glass"): (["physical"], None, False),
    ("impact_surface", "flesh"): (["physical"], None, False),
    ("impact_surface", "snow"): (["ice"], None, False),
    ("impact_surface", "foliage"): (["nature"], None, False),
    ("impact_surface", "mud"): (["earth", "water"], None, False),
    ("impact_surface", "frozen"): (["ice"], None, False),
    ("slash", "overhead"): (["physical", "fire"], None, False),
    ("slash", "whip"): (["physical", "fire"], None, False),
    ("slash", "wave"): (["physical", "wind"], None, False),
    ("slash", "iaido"): (["physical", "lightning"], None, False),
    ("slash", "flurry"): (["physical", "wind"], None, False),
    ("slash", "scythe"): (["physical", "dark"], None, False),
    ("weapon_trail", "spark_drag"): (["physical", "fire"], None, False),
    ("weapon_trail", "smoke_trail"): (["fire", "neutral"], None, True),
    ("weapon_trail", "motion_blur"): (["physical", "wind"], None, False),
    ("cast", "ground_gather"): (["earth", "fire"], None, True),
    ("cast", "overhead_orb"): (["fire", "lightning", "water"], None, True),
    ("cast", "whirl"): (["wind", "water"], None, False),
    ("cast", "weapon_charge"): (["lightning", "fire", "physical"], None, False),
    ("muzzle", "pistol"): (["physical"], None, False),
    ("muzzle", "rifle"): (["physical"], None, False),
    ("muzzle", "shotgun"): (["physical"], None, False),
    ("muzzle", "smg"): (["physical"], None, False),
    ("muzzle", "sniper"): (["physical"], None, False),
    ("muzzle", "minigun"): (["physical"], None, False),
    ("muzzle", "rocket"): (["fire", "physical"], None, False),
    ("muzzle", "suppressed"): (["physical"], None, False),
    ("muzzle", "grenade_launcher"): (["physical"], None, False),
    ("muzzle", "plasma"): (["lightning", "tech"], None, False),
    ("muzzle", "musket"): (["fire", "physical"], None, False),
    ("projectile", "grenade"): (["physical"], None, False),
    ("projectile", "homing_swarm"): (["fire", "arcane"], None, False),
    ("projectile", "boulder"): (["earth"], None, False),
    ("projectile", "needle"): (["physical", "ice", "poison"], None, False),
    ("projectile", "sniper_trail"): (["physical"], None, False),
    ("projectile", "flare"): (["fire"], None, False),
    ("projectile", "cannonball"): (["physical", "fire"], None, False),
    ("beam", "sweep"): (["fire", "tech"], None, False),
    ("beam", "drain"): (["dark", "poison"], None, False),
    ("beam", "spiral"): (["water", "arcane"], None, False),
    ("beam", "cutting"): (["fire"], None, False),
    ("cone", "spore"): (["nature", "poison"], None, False),
    ("cone", "steam_jet"): (["water"], None, False),
    ("sky_strike", "airstrike"): (["fire", "physical"], None, False),
    ("sky_strike", "artillery"): (["fire", "physical"], "game_changer", False),
    ("sky_strike", "hail"): (["ice"], "damage", False),
    ("sky_strike", "arrow_rain"): (["physical", "fire"], "damage", False),
    ("aoe", "acid_rain"): (["poison"], None, False),
    ("aoe", "blizzard"): (["ice"], None, False),
    ("aoe", "firestorm"): (["fire"], "game_changer", False),
    ("aoe", "quicksand"): (["earth"], None, False),
    ("nova", "shard"): (["ice", "earth"], None, False),
    ("nova", "flashbang"): (["neutral"], None, False),
    ("line_wave", "burning_trail"): (["fire"], None, True),
    ("line_wave", "frost_path"): (["ice"], None, False),
    ("line_wave", "thorn_line"): (["nature", "earth"], None, False),
    ("zone", "caltrops"): (["physical"], None, False),
    ("zone", "web"): (["nature", "poison"], None, False),
    ("telegraph", "donut"): (["neutral"], None, False),
    ("telegraph", "charge_path"): (["neutral"], None, False),
    ("dash", "roll"): (["earth", "neutral"], None, True),
    ("dash", "air_dash"): (["wind"], None, False),
    ("dash", "charge"): (["physical", "fire"], None, False),
    ("teleport", "vanish"): (["neutral", "dark"], None, True),
    ("movement", "wading"): (["water"], None, True),
    ("movement", "skid"): (["earth"], None, True),
    ("movement", "double_jump"): (["wind", "arcane"], None, False),
    ("shield", "deflect"): (["physical", "lightning"], None, False),
    ("shield", "absorb"): (["water", "arcane"], None, False),
    ("shield", "recharge"): (["lightning", "tech"], None, False),
    ("aura", "rage"): (["fire", "blood"], None, False),
    ("aura", "steam"): (["water", "fire"], None, True),
    ("aura", "wings"): (["fire", "holy"], None, False),
    ("aura", "wisps"): (["dark", "neutral"], None, True),
    ("heal", "revive"): (["nature", "holy"], "game_changer", False),
    ("heal", "potion"): (["water", "nature"], None, False),
    ("heal", "mana_restore"): (["water", "arcane"], None, False),
    ("summon", "elemental_form"): (["fire", "water", "earth"], None, True),
    ("summon", "swarm"): (["nature", "poison"], None, False),
    ("spawn", "drop_pod"): (["fire", "tech"], None, True),
    ("spawn", "dig_out"): (["earth"], None, True),
    ("death", "crumble"): (["earth", "neutral"], None, True),
    ("death", "melt"): (["fire", "poison"], None, True),
    ("death", "electrocute"): (["lightning"], None, True),
    ("pickup", "ammo"): (["physical"], "idle", False),
    ("pickup", "medkit"): (["neutral"], "idle", False),
    ("pickup", "mana_orb"): (["water", "arcane"], "idle", False),
    ("pickup", "powerup"): (["lightning", "neutral"], "idle", False),
    ("pickup", "weapon_drop"): (["neutral"], "idle", False),
    ("pickup", "magnet_trail"): (["neutral"], None, False),
    ("pickup", "crate_break"): (["physical"], None, False),
    ("level_up", "skill_unlock"): (["arcane", "neutral"], None, False),
    ("celebration", "streamers"): (["neutral"], None, False),
    ("celebration", "sparkler"): (["fire"], None, False),
    ("world_ui", "capture_point"): (["neutral"], None, False),
    ("world_ui", "interact_glint"): (["neutral"], None, False),
    ("world_ui", "target_lock"): (["neutral", "tech"], None, False),
    ("world_ui", "move_order"): (["neutral"], None, False),
    ("world_ui", "range_ring"): (["neutral"], None, False),
    ("world_ui", "alert"): (["neutral", "fire"], None, False),
    ("environment_loop", "fountain"): (["water"], None, False),
    ("environment_loop", "chimney_smoke"): (["neutral"], None, False),
    ("environment_loop", "broken_wire"): (["lightning"], None, False),
    ("environment_loop", "burning_wreck"): (["fire"], None, False),
    ("environment_loop", "cauldron"): (["poison", "water"], None, False),
    ("environment_loop", "geyser"): (["water"], None, False),
    ("environment_loop", "dust_motes"): (["neutral"], None, False),
    ("environment_loop", "embers"): (["fire"], None, False),
    ("environment_loop", "lava_flow"): (["fire"], None, False),
    ("weather", "petals"): (["nature"], None, False),
    ("weather", "heat_haze"): (["fire"], None, False),
    ("weather", "aurora"): (["ice", "arcane"], None, False),
    ("weather", "wind_streaks"): (["wind"], None, False),
    ("smoke_cloud", "signal"): (["fire", "neutral"], None, False),
    ("smoke_cloud", "exhaust"): (["neutral"], None, False),
    ("smoke_cloud", "dust_trail"): (["earth"], None, False),
    ("splash", "wake"): (["water"], None, False),
    ("splash", "slime"): (["poison", "nature"], None, False),
    ("splash", "mud"): (["earth"], None, False),
    ("splash", "foam_crash"): (["water"], None, False),
    ("screen", "rain_lens"): (["water"], None, False),
    ("screen", "poison_haze"): (["poison"], None, True),
    ("screen", "heat_distortion"): (["fire"], None, False),
    ("screen", "static"): (["lightning", "tech"], None, False),
    ("explosion", "mine"): (["earth", "fire"], None, False),
    ("explosion", "underwater"): (["water"], None, False),
    ("explosion", "emp"): (["lightning", "tech"], None, False),
    ("explosion", "gas"): (["poison"], None, False),
    ("explosion", "airburst"): (["fire", "physical"], None, False),
    ("explosion", "vehicle"): (["fire"], "game_changer", False),
}
BATCH2_STATUSES = {"taunt", "marked", "armor_break", "berserk", "corrode", "radiation", "overheat", "plague", "empower",
                   "stoneskin", "thorns"}
REAL_STATUSES |= BATCH2_STATUSES

# Launch batch 3 (owner 07.12.2026: expand toward ~500 S+A effects after the toon queue ran empty). Same value shape as
# TWO_STYLE; batch-3 statuses are toon only (not in REAL_STATUSES). Looks are in role.yaml variant_briefs.
BATCH3: dict[tuple[str, str], tuple[list[str], str | None, bool]] = {
    ("impact", "punch"): (["physical"], None, False),
    ("impact", "bite"): (["physical", "poison"], None, False),
    ("impact", "backstab"): (["physical", "dark"], "damage", False),
    ("impact", "counter"): (["physical", "lightning"], "damage", False),
    ("impact", "resist"): (["neutral"], None, False),
    ("impact", "armored"): (["physical"], None, False),
    ("impact", "multi_hit"): (["physical", "lightning"], None, False),
    ("impact_surface", "electronics"): (["lightning", "physical"], None, False),
    ("impact_surface", "cloth"): (["physical"], None, False),
    ("impact_surface", "bone"): (["physical"], None, False),
    ("impact_surface", "crystal"): (["ice", "physical"], None, False),
    ("impact_surface", "lava"): (["fire"], None, True),
    ("explosion", "cluster"): (["fire", "physical"], None, False),
    ("explosion", "shrapnel"): (["physical"], None, False),
    ("explosion", "concussion"): (["neutral", "wind"], None, False),
    ("explosion", "demolition"): (["earth", "fire"], "game_changer", True),
    ("explosion", "firebomb"): (["fire"], None, True),
    ("explosion", "delayed"): (["fire", "lightning"], None, False),
    ("slash", "dual"): (["physical", "fire"], None, False),
    ("slash", "chop"): (["physical", "earth"], None, False),
    ("slash", "quick"): (["physical", "wind"], "basic", False),
    ("slash", "plunge"): (["physical", "lightning"], None, False),
    ("slash", "cleave"): (["physical", "fire"], None, False),
    ("weapon_trail", "drip"): (["water", "poison", "fire"], None, False),
    ("weapon_trail", "crackle"): (["lightning"], None, False),
    ("weapon_trail", "rune"): (["fire", "ice"], None, False),
    ("cast", "tome"): (["fire", "water"], None, False),
    ("cast", "staff_tip"): (["lightning", "ice", "fire"], None, False),
    ("cast", "invoke"): (["lightning", "nature"], None, False),
    ("cast", "rune_draw"): (["fire", "ice"], None, False),
    ("cast", "instant"): (["fire", "lightning"], None, False),
    ("muzzle", "bow"): (["physical", "wind"], None, False),
    ("muzzle", "laser"): (["lightning", "fire"], None, False),
    ("projectile", "shuriken"): (["physical", "ice"], None, False),
    ("projectile", "boomerang"): (["physical", "wind"], None, False),
    ("projectile", "spear"): (["physical", "lightning"], None, False),
    ("projectile", "spit"): (["poison", "water"], None, False),
    ("projectile", "bubble"): (["water", "poison"], None, False),
    ("projectile", "spread"): (["physical", "fire"], None, False),
    ("projectile", "comet"): (["fire", "ice"], None, False),
    ("projectile", "fuse_bomb"): (["fire"], None, False),
    ("beam", "heal"): (["nature", "water"], "defensive", False),
    ("beam", "pulse"): (["lightning", "fire"], None, False),
    ("beam", "prism"): (["lightning", "ice"], None, False),
    ("beam", "tractor"): (["lightning", "wind"], None, False),
    ("cone", "sonic"): (["wind", "neutral"], None, False),
    ("cone", "gust"): (["wind"], None, False),
    ("cone", "sparks"): (["lightning", "fire"], None, False),
    ("chain", "heal"): (["nature", "water"], "defensive", False),
    ("chain", "link"): (["lightning", "poison"], None, False),
    ("sky_strike", "sword_rain"): (["physical", "lightning"], None, False),
    ("sky_strike", "smite"): (["lightning", "fire"], "damage", False),
    ("sky_strike", "anvil"): (["physical"], "damage", False),
    ("sky_strike", "rockfall"): (["earth"], "damage", True),
    ("aoe", "bramble"): (["nature", "poison"], None, False),
    ("aoe", "cross"): (["fire", "lightning"], None, False),
    ("aoe", "cage"): (["fire", "lightning", "ice"], None, False),
    ("nova", "sonic"): (["wind", "neutral"], None, False),
    ("nova", "knockback"): (["wind", "physical"], None, False),
    ("nova", "star"): (["lightning", "fire"], None, False),
    ("ground_slam", "stomp"): (["earth", "ice"], "basic", False),
    ("ground_slam", "crater"): (["earth", "fire"], "ultimate", True),
    ("line_wave", "tidal"): (["water"], None, False),
    ("line_wave", "geysers"): (["water", "fire"], None, True),
    ("vortex", "blades"): (["physical", "wind"], None, False),
    ("zone", "oil"): (["fire", "physical"], None, False),
    ("zone", "sanctuary"): (["nature", "water"], None, False),
    ("zone", "slow_field"): (["ice", "wind"], None, False),
    ("telegraph", "square"): (["neutral"], None, False),
    ("telegraph", "cross"): (["neutral"], None, False),
    ("telegraph", "arrow"): (["neutral"], None, False),
    ("telegraph", "scatter"): (["neutral"], None, False),
    ("magic_circle", "ritual"): (["fire", "nature"], None, False),
    ("magic_circle", "seal"): (["fire", "ice"], None, False),
    ("dash", "grapple"): (["physical", "neutral"], None, False),
    ("dash", "zigzag"): (["lightning", "wind"], None, False),
    ("teleport", "swap"): (["neutral", "lightning"], None, False),
    ("teleport", "recall"): (["neutral", "water"], None, False),
    ("portal", "wormhole"): (["neutral", "lightning"], None, False),
    ("portal", "mirror"): (["water", "ice"], None, False),
    ("movement", "wall_jump"): (["earth", "neutral"], None, False),
    ("movement", "wall_run"): (["wind", "earth"], None, False),
    ("movement", "glide"): (["wind"], None, False),
    ("movement", "jetpack"): (["fire"], None, True),
    ("movement", "hover"): (["wind", "lightning"], None, False),
    ("movement", "sprint"): (["earth", "wind"], None, True),
    ("shield", "orbit"): (["earth", "ice"], None, False),
    ("shield", "handheld"): (["lightning", "neutral"], None, False),
    ("aura", "halo"): (["lightning", "fire"], None, False),
    ("aura", "sparkle"): (["neutral", "water"], None, False),
    ("aura", "runes"): (["fire", "ice"], None, False),
    ("heal", "lifesteal"): (["nature", "poison"], None, False),
    ("heal", "rain"): (["water", "nature"], None, False),
    ("heal", "cleanse"): (["water", "neutral"], None, False),
    ("heal", "stamina"): (["neutral", "lightning"], None, False),
    ("summon", "turret"): (["lightning", "physical"], None, False),
    ("summon", "familiar"): (["nature", "fire"], None, False),
    ("summon", "clone"): (["neutral", "water"], None, False),
    ("summon", "weapon"): (["physical", "lightning"], None, False),
    ("spawn", "hatch"): (["nature", "neutral"], None, False),
    ("spawn", "assemble"): (["lightning", "neutral"], None, False),
    ("death", "pop"): (["neutral"], None, False),
    ("death", "disintegrate"): (["lightning", "fire"], None, False),
    ("death", "splat"): (["poison", "water"], None, False),
    ("pickup", "food"): (["neutral"], "idle", False),
    ("pickup", "armor"): (["physical", "neutral"], "idle", False),
    ("pickup", "scroll"): (["neutral", "fire"], "idle", False),
    ("pickup", "relic"): (["neutral", "lightning"], "idle", False),
    ("level_up", "rank_up"): (["neutral", "fire"], None, False),
    ("level_up", "stat_up"): (["neutral", "nature"], "basic", False),
    ("level_up", "evolve"): (["nature", "lightning"], "game_changer", False),
    ("level_up", "achievement"): (["neutral", "fire"], None, False),
    ("celebration", "balloons"): (["neutral"], None, False),
    ("celebration", "star_burst"): (["neutral", "fire"], None, False),
    ("celebration", "coin_shower"): (["neutral"], None, False),
    ("world_ui", "checkpoint"): (["neutral", "fire"], None, False),
    ("world_ui", "spawn_point"): (["neutral"], None, False),
    ("world_ui", "guide_path"): (["neutral"], None, False),
    ("world_ui", "hit_marker"): (["neutral"], None, False),
    ("world_ui", "cooldown_ring"): (["neutral"], None, False),
    ("environment_loop", "lantern"): (["fire"], None, False),
    ("environment_loop", "sparks"): (["lightning", "fire"], None, False),
    ("environment_loop", "bubbles"): (["water"], None, False),
    ("environment_loop", "pollen"): (["nature"], None, False),
    ("environment_loop", "drips"): (["water"], None, False),
    ("environment_loop", "light_shafts"): (["neutral"], None, False),
    ("environment_loop", "hologram"): (["lightning", "neutral"], None, False),
    ("environment_loop", "force_field"): (["lightning"], None, False),
    ("environment_loop", "power_core"): (["lightning", "fire"], None, False),
    ("environment_loop", "glyphs"): (["fire", "ice"], None, False),
    ("weather", "shooting_stars"): (["neutral"], None, False),
    ("weather", "spores"): (["nature", "poison"], None, False),
    ("smoke_cloud", "ring"): (["neutral", "fire"], None, True),
    ("smoke_cloud", "fumes"): (["poison", "neutral"], None, True),
    ("splash", "paint"): (["water", "neutral"], None, False),
    ("splash", "dive"): (["water"], None, True),
    ("screen", "dizzy"): (["neutral"], None, False),
    ("screen", "low_health"): (["neutral", "fire"], None, False),
    ("screen", "cracks"): (["physical", "ice"], None, False),
    ("screen", "ink_splat"): (["water", "poison"], None, False),
}
BATCH3_STATUSES = {"doom", "disarm", "levitate", "shrink", "enlarge", "focus"}
LAUNCH_IDS = TWO_STYLE | BATCH3  # every id that gets both styles and its own elements/intensity

# Elements per role (default) with per-variant overrides. Only elements present in element.yaml are used.
ROLE_ELEMENTS: dict[str, list[str]] = {
    "impact": PHYS, "impact_surface": ["physical"], "explosion": ["fire", "physical"],
    "slash": ["physical", "fire", "ice", "lightning", "dark", "holy"], "weapon_trail": ["physical", "fire", "ice", "lightning"],
    "cast": MAGIC, "muzzle": ["physical"], "projectile": ["fire", "ice", "lightning", "arcane", "poison", "dark", "holy", "water"],
    "beam": ["lightning", "fire", "holy", "arcane", "tech", "dark"], "cone": ["fire", "ice", "poison", "water", "wind"],
    "chain": ["lightning", "arcane", "dark"], "sky_strike": ["fire", "lightning", "ice", "holy", "arcane"],
    "aoe": ["fire", "ice", "lightning", "poison", "holy", "dark", "arcane", "nature"], "nova": ["fire", "ice", "lightning", "arcane", "holy", "dark"],
    "ground_slam": ["earth", "fire", "ice", "lightning"], "line_wave": ["fire", "ice", "water", "earth", "lightning", "wind"],
    "vortex": ["wind", "fire", "water", "dark", "void", "ice"], "zone": ["fire", "ice", "poison", "holy", "dark", "water", "nature"],
    "telegraph": ["neutral"], "magic_circle": ["arcane", "fire", "ice", "holy", "dark", "nature"],
    "dash": ["wind", "neutral", "lightning", "fire"], "teleport": ["arcane", "dark", "lightning", "void"],
    "portal": ["arcane", "void", "tech", "dark", "holy"], "movement": ["earth", "wind", "water", "neutral"],
    "shield": ["arcane", "holy", "fire", "ice", "lightning", "tech", "nature"], "aura": ["fire", "ice", "lightning", "holy", "dark", "nature", "arcane"],
    "heal": ["holy", "nature", "arcane"], "summon": ["arcane", "dark", "holy", "nature"],
    "spawn": ["arcane", "neutral", "tech", "holy"], "death": ["fire", "dark", "neutral", "arcane"],
    "pickup": ["neutral", "holy", "arcane"], "loot_beam": ["neutral"], "level_up": ["holy", "arcane"],
    "celebration": ["neutral"], "world_ui": ["neutral", "holy"],
    "environment_loop": ["fire", "water", "nature", "arcane", "ice"], "weather": ["water", "ice", "wind", "earth", "nature"],
    "smoke_cloud": ["neutral", "earth", "poison", "fire"], "splash": ["water", "poison", "blood"],
    "screen": ["neutral", "ice", "fire", "blood"],
}
# Toon-only spell studies. Do not infer an unplanned realistic version from the role.
SPELL_STUDIES = {
    ("nova", "solar_flare"): "fire",
    ("nova", "time_fracture"): "arcane",
    ("aoe", "lotus"): "nature",
    ("sky_strike", "eclipse"): "dark",
    ("line_wave", "crystal_spine"): "ice",
    ("vortex", "fire_whirl"): "fire",
}

VARIANT_ELEMENTS: dict[tuple[str, str], list[str]] = {
    ("impact", "magic"): ["arcane", "fire", "ice", "lightning", "holy", "dark"],
    ("impact", "critical"): ["neutral"], ("impact", "parry"): ["physical"], ("impact", "block"): ["physical"],
    ("explosion", "magic"): ["arcane", "dark"], ("explosion", "plasma"): ["tech"], ("explosion", "implosion"): ["void", "dark"],
    ("explosion", "barrel"): ["fire"], ("explosion", "nuke"): ["fire"],
    ("muzzle", "magic"): ["arcane", "fire", "ice", "lightning"], ("muzzle", "cannon"): ["fire", "physical"],
    ("projectile", "arrow"): ["physical", "fire", "ice"], ("projectile", "tracer"): ["physical"],
    ("projectile", "missile"): ["fire", "physical"], ("projectile", "lob"): ["fire", "poison", "water"],
    ("projectile", "bolt"): ["lightning", "arcane", "ice"],
    ("slash", "claw"): ["physical", "dark"], ("slash", "thrust"): ["physical", "lightning"],
    ("beam", "pillar"): ["holy", "arcane", "fire"], ("beam", "laser"): ["tech", "fire"],
    ("beam", "tether"): ["arcane", "nature", "dark"],
    ("chain", "bounce"): ["arcane", "lightning"],
    ("sky_strike", "meteor"): ["fire", "ice"], ("sky_strike", "lightning_strike"): ["lightning"],
    ("sky_strike", "orbital_beam"): ["tech", "holy"], ("sky_strike", "barrage"): ["fire", "ice", "arcane"],
    ("vortex", "tornado"): ["wind", "fire", "ice", "lightning"], ("vortex", "black_hole"): ["void", "dark"],
    ("vortex", "whirlpool"): ["water"], ("vortex", "whirlwind"): ["wind", "fire"],
    ("environment_loop", "campfire"): ["fire"], ("environment_loop", "torch"): ["fire"],
    ("environment_loop", "candle"): ["fire"], ("environment_loop", "brazier"): ["fire"],
    ("environment_loop", "steam_vent"): ["water"], ("environment_loop", "fireflies"): ["nature"],
    ("environment_loop", "crystals"): ["arcane", "ice"], ("environment_loop", "waterfall"): ["water"],
    ("weather", "rain"): ["water"], ("weather", "snow"): ["ice"], ("weather", "fog"): ["neutral"], ("weather", "haze"): ["neutral"],
    ("weather", "leaves"): ["nature"], ("weather", "ash"): ["fire"], ("weather", "sandstorm"): ["earth"],
    ("weather", "storm"): ["lightning"],
    ("smoke_cloud", "dust"): ["earth", "neutral"], ("smoke_cloud", "steam"): ["water"], ("smoke_cloud", "puff"): ["neutral"],
    ("smoke_cloud", "bomb"): ["neutral", "poison"], ("smoke_cloud", "column"): ["fire", "neutral"],
    ("splash", "splatter"): ["blood", "poison"], ("splash", "drip"): ["water", "poison"], ("splash", "ripple"): ["water"],
    ("movement", "land"): ["earth"], ("movement", "footstep"): ["earth", "water"], ("movement", "jump"): ["wind"],
    ("movement", "slide"): ["earth"], ("movement", "swim"): ["water"],
    ("dash", "speed_lines"): ["wind"], ("dash", "afterimage"): ["arcane", "neutral"],
    ("shield", "hit_ripple"): ["arcane", "tech"], ("shield", "break"): ["arcane", "ice"], ("shield", "wall"): ["arcane", "fire", "ice"],
    ("pickup", "coin"): ["neutral"], ("pickup", "gem"): ["arcane"], ("pickup", "xp_orb"): ["arcane"],
    ("pickup", "heart"): ["holy"], ("pickup", "key"): ["neutral"], ("pickup", "collect_burst"): ["neutral"],
    ("pickup", "chest_open"): ["holy"],
    ("death", "dissolve_out"): ["fire", "arcane", "neutral"], ("death", "burn_away"): ["fire"], ("death", "ash"): ["fire"],
    ("death", "soul"): ["holy", "dark"], ("death", "shatter"): ["ice", "crystal"],
    ("spawn", "dissolve_in"): ["arcane"], ("spawn", "poof"): ["neutral"], ("spawn", "respawn"): ["holy"],
    ("spawn", "beam_in"): ["tech"],
    ("heal", "bloom"): ["nature", "holy"],
    ("screen", "frost_edge"): ["ice"], ("screen", "speed_lines"): ["neutral"], ("screen", "flash"): ["neutral"],
    ("screen", "vignette"): ["blood", "neutral"], ("screen", "transition"): ["neutral"],
    ("world_ui", "damage_number"): ["neutral"],
}
# Typical intensity per role, with per-variant overrides.
ROLE_INTENSITY: dict[str, str] = {
    "impact": "basic", "impact_surface": "basic", "explosion": "damage", "slash": "damage", "weapon_trail": "basic",
    "cast": "basic", "muzzle": "basic", "projectile": "damage", "beam": "damage", "cone": "damage", "chain": "damage",
    "sky_strike": "ultimate", "aoe": "damage", "nova": "damage", "ground_slam": "damage", "line_wave": "damage",
    "vortex": "damage", "zone": "defensive", "telegraph": "idle", "magic_circle": "defensive", "dash": "basic",
    "teleport": "basic", "portal": "idle", "movement": "basic", "shield": "defensive", "aura": "defensive",
    "heal": "defensive", "summon": "damage", "spawn": "basic", "death": "basic", "pickup": "basic",
    "loot_beam": "idle", "level_up": "damage", "celebration": "damage", "world_ui": "idle",
    "environment_loop": "idle", "weather": "idle", "smoke_cloud": "basic", "splash": "basic", "screen": "basic",
    "status": "basic",
}
VARIANT_INTENSITY: dict[tuple[str, str], str] = {
    ("impact", "critical"): "damage", ("impact", "magic"): "damage", ("explosion", "small"): "damage",
    ("explosion", "large"): "game_changer", ("explosion", "nuke"): "ultimate", ("explosion", "implosion"): "game_changer",
    ("sky_strike", "lightning_strike"): "damage", ("beam", "pillar"): "game_changer", ("vortex", "tornado"): "damage",
    ("pickup", "coin"): "idle", ("pickup", "gem"): "idle", ("pickup", "xp_orb"): "idle", ("pickup", "heart"): "idle",
    ("pickup", "key"): "idle", ("level_up", "pillar"): "game_changer",
}

# One short line on how each role reads in gameplay.
READS: dict[str, str] = {
    "impact": "tells the player the hit landed; must read in the first frames and stay short so rapid hits do not pile up.",
    "impact_surface": "shows what the shot hit; the surface material picks debris, dust, sparks and decal.",
    "explosion": "marks a blast and its reach; flash first, then shock, fireball and a smoke tail that outlives the rest.",
    "slash": "shows the sweep of a swing and where it ends; the arc direction tells the attack direction.",
    "weapon_trail": "follows the weapon and shows its motion path; stays on while the enchant lasts or the weapon moves.",
    "cast": "warns that a release is coming; energy gathers at the caster and hands off to the delivery effect.",
    "muzzle": "marks the moment of firing at the barrel or hand; very short, and it hands over to the projectile.",
    "projectile": "carries the attack from caster to target; the head reads at a distance and the trail shows direction.",
    "beam": "a sustained line from source to target; the end point repeats the hit effect while it lasts.",
    "cone": "a stream that covers a wedge in front of the caster; its width shows the real reach.",
    "chain": "jumps between targets; each link must read as one visible hop.",
    "sky_strike": "falls from above onto a marked spot; the lead-in warns, the landing delivers the hit.",
    "aoe": "covers a ground area at one moment; the edge shows the real radius.",
    "nova": "expands outward from the caster; the ring front is the damage edge.",
    "ground_slam": "a heavy blow that cracks the ground and throws dust and debris; the weight comes from the pause and the shake.",
    "line_wave": "travels along the ground in a line; the front is the hit edge.",
    "vortex": "a spinning mass that holds its place or drifts; the rotation shows pull and danger.",
    "zone": "stays on the ground and affects whoever stands in it; the boundary must stay readable for its whole life.",
    "telegraph": "shows where and when an attack will land; clear on any ground, fills up as time runs out.",
    "magic_circle": "a glyph on the ground or in the air that starts, holds and ends a spell; it signals a cast or a summon.",
    "dash": "shows fast travel of the character; the trail shows direction and distance.",
    "teleport": "marks the leave and arrive points; the two ends must match so the jump reads as one move.",
    "portal": "a gate that stays open; the edge and the swirl show where it leads.",
    "movement": "small feedback for steps, jumps and landings; subtle, so it never hides the character.",
    "shield": "a barrier around the unit; shows when it takes a hit and when it breaks.",
    "aura": "a loop around the unit that shows an active buff or power; low opacity so the body stays visible.",
    "heal": "tells the player that health came back; soft and rising, easy to tell from damage.",
    "summon": "brings a creature or object in; builds up, then the thing appears at the peak.",
    "spawn": "a thing appears; the entrance must not hide the object for long.",
    "death": "a thing leaves the world; it clears the object and leaves almost nothing behind.",
    "pickup": "marks something to collect and confirms the collection; bright and small, never confused with enemies.",
    "loot_beam": "a column of light over a drop; the colour and height tell the rarity from far away.",
    "level_up": "a reward moment for the player; bigger and longer than a normal pickup.",
    "celebration": "a short party moment: many small bright pieces, no gameplay meaning.",
    "world_ui": "marks things in the world for the player (selection, waypoint, ping); clean and never noisy.",
    "environment_loop": "a looping light or fire source in the level; the loop has no visible seam and it lights nearby things.",
    "weather": "a loop over the whole view that sets the mood; must not hide gameplay.",
    "smoke_cloud": "a puff of smoke or dust that hides or marks a spot; lobed shape and slow fade.",
    "splash": "a liquid hit or drip; a quick rise and a fall under gravity.",
    "screen": "a full-screen cue for state or impact; short, and easy to turn off.",
    "status": "a loop on the body that shows a condition, plus a short flare when it starts or ends.",
}

CELL_RE = re.compile(r"^\|\s*(\d+)\s*\|\s*`([^`]+)`")


def _load(name: str):
    with open(TAX / name, encoding="utf-8") as f:
        return yaml.safe_load(f)


def load_taxonomy() -> dict:
    roles = {v["id"]: v for v in _load("role.yaml")["values"]}
    statuses = {v["id"]: v for v in _load("statuses.yaml")["statuses"]}
    elements = {v["id"]: v for v in _load("element.yaml")["values"]}
    styles = {v["id"]: v for v in _load("style.yaml")["values"]}
    intensities = {v["id"]: v for v in _load("intensity.yaml")["values"]}
    chains = _load("chains.yaml")["chains"]
    core: list[str] = []
    for line in (TAX / "core-set.md").read_text(encoding="utf-8").splitlines():
        m = CELL_RE.match(line)
        if m:
            core.append(m.group(2))
    return {"roles": roles, "statuses": statuses, "elements": elements, "styles": styles,
            "intensities": intensities, "chains": chains, "core": core}


def variants_of(tax: dict, role: str) -> list[str]:
    if role == "status":
        return list(tax["statuses"])
    return list(tax["roles"][role].get("variants", []))


def parse_key(key: str) -> dict:
    head, element, style, intensity = key.split(":")
    role, variant = head.split("/")
    return {"role": role, "variant": variant, "element": element, "style": style, "intensity": intensity}


def make_key(role: str, variant: str, element: str, style: str, intensity: str) -> str:
    return f"{role}/{variant}:{element}:{style}:{intensity}"


def validate_cells(cells: list[dict], tax: dict) -> list[str]:
    """Return a list of errors; empty means the cells are consistent with the taxonomy."""
    errors: list[str] = []
    seen: set[str] = set()
    for c in cells:
        key = c.get("key", "?")
        if key in seen:
            errors.append(f"duplicate key {key}")
        seen.add(key)
        try:
            p = parse_key(key)
        except ValueError:
            errors.append(f"{key}: malformed key")
            continue
        if p["role"] not in tax["roles"]:
            errors.append(f"{key}: unknown role {p['role']}")
        elif p["variant"] not in variants_of(tax, p["role"]):
            errors.append(f"{key}: unknown variant {p['variant']} for role {p['role']}")
        if p["element"] not in tax["elements"]:
            errors.append(f"{key}: unknown element {p['element']}")
        if p["style"] not in tax["styles"]:
            errors.append(f"{key}: unknown style {p['style']}")
        if p["intensity"] not in tax["intensities"]:
            errors.append(f"{key}: unknown intensity {p['intensity']}")
        for f in ("element", "style", "intensity"):
            if c.get(f) != p[f]:
                errors.append(f"{key}: field {f} does not match key")
        if c.get("id") != f"{p['role']}/{p['variant']}":
            errors.append(f"{key}: id does not match key")
    return errors


def _num(x, label: str) -> tuple[float, str]:
    if isinstance(x, (int, float)):
        return float(x), label
    return GUESS_DEMAND, f"{label} guess {GUESS_DEMAND}"


def demand_of(tax: dict, role: str, variant: str, element: str, style: str) -> tuple[float, str]:
    if role == "status":
        rd, rl = _num(tax["statuses"][variant].get("demand"), f"status {variant}")
    else:
        rd, rl = _num(tax["roles"][role].get("demand"), f"role {role}")
    ed, el = _num(tax["elements"][element].get("demand"), f"element {element}")
    sd, sl = _num(tax["styles"][style].get("demand"), f"style {style}")
    d = round(W_ROLE * rd + W_ELEM * ed + W_STYLE * sd, 2)
    return d, f"{W_ROLE}*{rl} {rd:g} + {W_ELEM}*{el} {ed:g} + {W_STYLE}*{sl} {sd:g} (weights are a guess)"


def chains_of(tax: dict, role: str, variant: str) -> list[str]:
    out = []
    for ch in tax["chains"]:
        for m in ch["members"]:
            if m["role"] == role and m.get("variant") in (None, variant):
                out.append(f"bundle/{ch['id']}")
                break
    return out


def _cap(s: str) -> str:
    return s[:1].upper() + s[1:]


def make_brief(tax: dict, role: str, variant: str, element: str, style: str, intensity: str) -> str:
    r = tax["roles"][role]
    e = tax["elements"][element]
    st = tax["styles"][style]
    it = tax["intensities"][intensity]
    if role == "status":
        s = tax["statuses"][variant]
        l1 = f"Status {variant} ({s['kind']}), {element}: {s['overlay']}; start or end flare: {s['proc']}."
    else:
        look = (r.get("variant_briefs", {}).get(variant) or r["description"]).rstrip(".")
        l1 = f"{r['name']}, variant {variant}, {element}: {_cap(look)}. Element look: {e['flavor']}."
    reads = READS[role]
    lead = "In play, " if re.match(r"an? ", reads) else "In play it "  # noun phrase vs verb phrase
    l2 = f"{lead}{reads} Intensity {intensity}: {it['size']} size, {it['saturation']} saturation, {it['silhouette']} silhouette."
    t = st.get("traits", {})
    if t:
        l3 = f"Style {style}: shape {t['shape']}; shading {t['shading']}; motion {t['motion']}."
    else:
        l3 = f"Style {style}: {st.get('description', '').rstrip('.')}."
    return "\n".join([l1, l2, l3])


def make_cell(tax: dict, role: str, variant: str, element: str, style: str, intensity: str, core: bool) -> dict:
    d, src = demand_of(tax, role, variant, element, style)
    cell = {
        "key": make_key(role, variant, element, style, intensity),
        "id": f"{role}/{variant}",
        "element": element,
        "style": style,
        "intensity": intensity,
        "demand": d,
        "demand_source": src,
        "rank": 0,
        "chain": chains_of(tax, role, variant),
        "brief": make_brief(tax, role, variant, element, style, intensity),
    }
    if core:
        cell["core"] = True
    if style == "realistic" and (role in FLIPBOOK_ROLES or LAUNCH_IDS.get((role, variant), ([], None, False))[2]):
        cell["needs"] = ["flipbook"]
    return cell


def generated_specs(tax: dict) -> list[tuple[str, str, str, str, str]]:
    specs = []
    for role in tax["roles"]:
        if role == "status":
            for sid, s in tax["statuses"].items():
                if s["element"] in tax["elements"]:
                    for style in STYLES:
                        if style == "realistic" and sid not in REAL_STATUSES:
                            continue
                        specs.append((role, sid, s["element"], style, ROLE_INTENSITY["status"]))
            continue
        for v in variants_of(tax, role):
            # Some variants are composed for a single style, element and intensity.
            # Keep these opt-ins next to their art briefs in role.yaml.
            spec = tax["roles"][role].get("variant_specs", {}).get(v)
            if spec is not None:
                style, element, intensity = spec
                specs.append((role, v, element, style, intensity))
                continue
            if (role, v) in SPELL_STUDIES:
                specs.append((role, v, SPELL_STUDIES[role, v], "toon", "damage"))
                continue
            two = LAUNCH_IDS.get((role, v))
            elems = two[0] if two else VARIANT_ELEMENTS.get((role, v), ROLE_ELEMENTS.get(role, ["neutral"]))
            intensity = (two[1] if two else None) or VARIANT_INTENSITY.get((role, v), ROLE_INTENSITY[role])
            for e in elems:
                if e not in tax["elements"]:
                    continue
                for style in STYLES:
                    if style == "realistic" and ((role not in REAL_ROLES and not two) or e not in REAL_ELEMENTS):
                        continue
                    specs.append((role, v, e, style, intensity))
    return specs


def build(tax: dict) -> list[dict]:
    by_key: dict[str, dict] = {}
    for role, v, e, st, i in generated_specs(tax):
        by_key[make_key(role, v, e, st, i)] = make_cell(tax, role, v, e, st, i, False)
    core_index: dict[str, int] = {}
    for n, key in enumerate(tax["core"]):
        p = parse_key(key)
        core_index[key] = n
        by_key[key] = make_cell(tax, p["role"], p["variant"], p["element"], p["style"], p["intensity"], True)
    order = list(tax["roles"])

    def sort_key(c: dict):
        p = parse_key(c["key"])
        if c.get("core"):
            return (0, core_index[c["key"]], 0, "", "", "", "", "")
        # at equal demand, batch-2 ids come after the established ones and batch-3 ids after batch 2 (keeps earlier order)
        rv, st = (p["role"], p["variant"]), p["role"] == "status"
        new = 2 if rv in BATCH3 or (st and p["variant"] in BATCH3_STATUSES) else int(
            rv in TWO_STYLE or (st and p["variant"] in BATCH2_STATUSES))
        # A scene-specific study must not displace a standard effect
        # for a bare role query when their demand scores are tied.
        if p["variant"] in tax["roles"][p["role"]].get("variant_specs", {}):
            new = 3
        return (1, -c["demand"], new, order.index(p["role"]), p["element"], p["style"], p["variant"], p["intensity"])

    cells = sorted(by_key.values(), key=sort_key)
    for n, c in enumerate(cells, 1):
        c["rank"] = n
    return cells


HEADER = """\
# catalog.yaml: the factory backlog. GENERATED by tools/catalog/build_catalog.py from taxonomy/*.yaml; do not edit by hand.
# Regenerate: uv run tools/catalog/build_catalog.py
# Order: core-set cells first (core-set.md order), then demand desc, role, element, style. rank is the position.
# demand is a ranking weight (guess where marked), not a target. The size of this file is NOT a launch target:
# launch with the most needed cells, ranked by demand. Owner decides the cut and the style ratio.
# No status here: a cell's status is derived from effects/, factory/ and picks/ (npm run factory -- status <id>).
"""


class _Dumper(yaml.SafeDumper):
    pass


def _str_repr(dumper, data):
    if chr(10) in data:
        return dumper.represent_scalar("tag:yaml.org,2002:str", data + chr(10), style="|")
    return dumper.represent_scalar("tag:yaml.org,2002:str", data)


_Dumper.add_representer(str, _str_repr)


def render(cells: list[dict]) -> str:
    body = yaml.dump({"cells": cells}, Dumper=_Dumper, sort_keys=False, allow_unicode=True, width=10000, default_flow_style=False)
    return HEADER + body


def summary(tax: dict, cells: list[dict]) -> str:
    groups = {g["id"]: g["name"] for g in _load("role.yaml")["groups"]}
    per_group: dict[str, int] = {}
    per_style: dict[str, int] = {}
    for c in cells:
        role = c["id"].split("/")[0]
        g = "defense_support" if role == "status" else tax["roles"][role]["group"]
        per_group[g] = per_group.get(g, 0) + 1
        per_style[c["style"]] = per_style.get(c["style"], 0) + 1
    lines = [f"total {len(cells)} (core {sum(1 for c in cells if c.get('core'))})", "by role group:"]
    lines += [f"  {g} ({groups[g]}): {per_group[g]}" for g in groups if g in per_group]
    lines.append("by style:")
    lines += [f"  {s}: {n}" for s, n in sorted(per_style.items())]
    lines.append(f"needs flipbook: {sum(1 for c in cells if 'needs' in c)}")
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "catalog.yaml"))
    ap.add_argument("--summary", action="store_true")
    a = ap.parse_args()
    tax = load_taxonomy()
    cells = build(tax)
    errs = validate_cells(cells, tax)
    if errs:
        print("\n".join(errs), file=sys.stderr)
        return 1
    with open(a.out, "w", encoding="utf-8", newline="\n") as f:
        f.write(render(cells))
    print(summary(tax, cells))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
