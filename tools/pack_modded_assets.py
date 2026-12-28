#!/usr/bin/env python3
"""Pack selected assets from the Plants-vs-Zombies-MODDED clone into sprite sheets.

Source (not in this repo): ~/workspace/pvz-research/plants-vs-zombies-modded/game/
Output: images/*.webp sprite sheets + images/background.jpg + audio/*.mp3
        + js/sprites-data.js manifest.

Assets are from Plants-vs-Zombies-MODDED/game by ROBINET13 & Clay (clay.rip),
dual-licensed PolyForm Noncommercial 1.0.0 + Changjiang River License v3;
character art/music remain PopCap/EA IP. Noncommercial fan/lab use only.
See ATTRIBUTION.md.
"""
import json
import os
import shutil

from PIL import Image

SRC = os.path.expanduser("~/workspace/pvz-research/plants-vs-zombies-modded/game")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_OUT = os.path.join(ROOT, "images")
AUD_OUT = os.path.join(ROOT, "audio")
MAX_FRAMES = 18

# key -> (source path relative to SRC, optional target frame height)
SHEETS = {
    # plants
    "sunflower_idle": ("images/Plants/SunFlower/SunFlower.gif", None),
    "peashooter_idle": ("images/Plants/Peashooter/Peashooter.gif", None),
    "snowpea_idle": ("images/Plants/SnowPea/SnowPea.gif", None),
    "repeater_idle": ("images/Plants/Repeater/Repeater.gif", None),
    "threepeater_idle": ("images/Plants/Threepeater/Threepeater.gif", None),
    "gatlingpea_idle": ("images/Plants/GatlingPea/GatlingPea.gif", None),
    "torchwood_idle": ("images/Plants/Torchwood/Torchwood.gif", None),
    "wallnut_idleH": ("images/Plants/WallNut/WallNut.webp", None),
    "wallnut_idleM": ("images/Plants/WallNut/Wallnut_cracked1.webp", None),
    "wallnut_idleL": ("images/Plants/WallNut/Wallnut_cracked2.webp", None),
    "potatomine_idle": ("images/Plants/PotatoMine/PotatoMine.gif", None),
    "potatomine_notready": ("images/Plants/PotatoMine/PotatoMineNotReady.gif", None),
    "spikeweed_idle": ("images/Plants/Spikeweed/Spikeweed.gif", None),
    "squash_idle": ("images/Plants/Squash/Squash.gif", 150),
    "squash_attack": ("images/Plants/Squash/SquashAttack.gif", 150),
    "chomper_idle": ("images/Plants/Chomper/Chomper.gif", None),
    "chomper_attack": ("images/Plants/Chomper/ChomperAttack.gif", None),
    "chomper_digest": ("images/Plants/Chomper/ChomperDigest.gif", None),
    "puffshroom_idle": ("images/Plants/PuffShroom/PuffShroom.gif", None),
    "jalapeno_idle": ("images/Plants/Jalapeno/Jalapeno.gif", None),
    "jalapeno_fire": ("images/Plants/Jalapeno/JalapenoAttack.gif", None),
    "iceshroom_idle": ("images/Plants/IceShroom/IceShroom.gif", None),
    "cherrybomb_idle": ("images/Plants/CherryBomb/CherryBomb.gif", None),
    "cherrybomb_attack": ("images/Plants/CherryBomb/Boom.gif", None),
    # zombies
    "zombie_walk": ("images/Zombies/Zombie/Zombie.gif", None),
    "zombie_attack": ("images/Zombies/Zombie/ZombieAttack.gif", None),
    "zombie_die": ("images/Zombies/Zombie/ZombieDie.gif", None),
    "zombie_dieboom": ("images/Zombies/BoomDie.gif", None),
    "cone_walk": ("images/Zombies/ConeheadZombie/ConeheadZombie.gif", None),
    "cone_attack": ("images/Zombies/ConeheadZombie/ConeheadZombieAttack.gif", None),
    "bucket_walk": ("images/Zombies/BucketheadZombie/BucketheadZombie.gif", None),
    "bucket_attack": ("images/Zombies/BucketheadZombie/BucketheadZombieAttack.gif", None),
    "flag_walk": ("images/Zombies/FlagZombie/FlagZombie.gif", None),
    "flag_attack": ("images/Zombies/FlagZombie/FlagZombieAttack.gif", None),
    "newspaper_walk": ("images/Zombies/NewspaperZombie/HeadWalk0.gif", 150),
    "newspaper_attack": ("images/Zombies/NewspaperZombie/HeadAttack0.gif", 150),
    "newspaper_enraged_walk": ("images/Zombies/NewspaperZombie/HeadWalk1.gif", 150),
    "newspaper_enraged_attack": ("images/Zombies/NewspaperZombie/HeadAttack1.gif", 150),
    "polevault_walk": ("images/Zombies/PoleVaultingZombie/PoleVaultingZombieWalk.gif", 160),
    "polevault_jump": ("images/Zombies/PoleVaultingZombie/PoleVaultingZombieJump.gif", 160),
    "polevault_attack": ("images/Zombies/PoleVaultingZombie/PoleVaultingZombieAttack.gif", 160),
    "football_walk": ("images/Zombies/FootballZombie/FootballZombie.gif", None),
    "football_attack": ("images/Zombies/FootballZombie/Attack.gif", None),
    "screendoor_walk": ("images/Zombies/ScreenDoorZombie/ScreenDoorZombie.gif", None),
    "screendoor_attack": ("images/Zombies/ScreenDoorZombie/ScreenDoorZombieAttack.gif", None),
    "gargantuar_walk": ("images/Zombies/Gargantuar/Walk.webp", 210),
    "gargantuar_attack": ("images/Zombies/Gargantuar/Attack.webp", 210),
    "gargantuar_walk_noimp": ("images/Zombies/Gargantuar/WalkNoImp.webp", 210),
    "gargantuar_attack_noimp": ("images/Zombies/Gargantuar/AttackNoImp.webp", 210),
    "imp_walk": ("images/Zombies/Imp/Zombie.gif", None),
    "imp_attack": ("images/Zombies/Imp/ZombieAttack.gif", None),
    # projectiles / misc single images packed as 1-frame sheets
    "pea": ("images/Plants/PB00.gif", None),
    "pea_snow": ("images/Plants/PB-10.gif", None),
    "pea_fire": ("images/Plants/PB01.gif", None),
    "car": ("images/interface/LawnCleaner.png", None),
    # --- expansion plants (2026-12-28) ---
    "splitpea_idle": ("images/Plants/SplitPea/SplitPea.gif", None),
    "cactus_idle": ("images/Plants/Cactus/Cactus.gif", None),
    "cactus_attack": ("images/Plants/Cactus/Attack.gif", None),
    "blover_idle": ("images/Plants/Blover/Blover.gif", None),
    "blover_attack": ("images/Plants/Blover/BloverBlow.gif", None),
    "garlic_idle": ("images/Plants/Garlic/Garlic.gif", None),
    "garlic_idleM": ("images/Plants/Garlic/Garlic_body2.gif", None),
    "garlic_idleL": ("images/Plants/Garlic/Garlic_body3.gif", None),
    "hypnoshroom_idle": ("images/Plants/HypnoShroom/HypnoShroom.gif", None),
    "doomshroom_idle": ("images/Plants/DoomShroom/DoomShroom.gif", None),
    "doomshroom_attack": ("images/Plants/DoomShroom/BeginBoom.gif", None),
    "crater": ("images/Plants/DoomShroom/crater10.png", None),
    "magnetshroom_idle": ("images/Plants/MagnetShroomOld/Shrubbery.gif", None),
    "pumpkin_idle": ("images/Plants/PumpkinHead/PumpkinHead.gif", None),
    "pumpkin_idleM": ("images/Plants/PumpkinHead/Pumpkin_damage1.gif", None),
    "pumpkin_idleL": ("images/Plants/PumpkinHead/Pumpkin_damage2.gif", None),
    "twinsunflower_idle": ("images/Plants/TwinSunflower/TwinSunflower.gif", None),
    "starfruit_idle": ("images/Plants/Starfruit/Starfruit.gif", None),
    "star": ("images/Plants/Starfruit/Star.gif", None),
    "fumeshroom_idle": ("images/Plants/FumeShroom/FumeShroom.gif", None),
    "fumeshroom_attack": ("images/Plants/FumeShroom/FumeShroomAttack.gif", None),
    "tallnut_idleH": ("images/Plants/TallNut/TallNut.gif", None),
    "tallnut_idleM": ("images/Plants/TallNut/TallnutCracked1.gif", None),
    "tallnut_idleL": ("images/Plants/TallNut/TallnutCracked2.gif", None),
    "cattail_idle": ("images/Plants/Cattail/Cattail.gif", None),
    "cattail_attack": ("images/Plants/Cattail/Attack.gif", None),
    "scaredyshroom_idle": ("images/Plants/ScaredyShroom/ScaredyShroom.gif", None),
    "scaredyshroom_cry": ("images/Plants/ScaredyShroom/ScaredyShroomCry.gif", None),
    "spike": ("images/Plants/Cactus/Projectile32.png", None),
    # --- expansion zombies ---
    "balloon_walk": ("images/Zombies/BalloonZombie/Walk.gif", 190),
    "balloon_attack": ("images/Zombies/BalloonZombie/Attack.gif", 190),
    "digger_tunnel": ("images/Zombies/Diggerzombie/DiggerZombie.gif", 160),
    "digger_walk": ("images/Zombies/Diggerzombie/Walk1.gif", 160),
    "digger_attack": ("images/Zombies/Diggerzombie/Attack1.gif", 160),
    "jack_walk": ("images/Zombies/JackinTheBoxZombie/Walk.gif", 170),
    "jack_attack": ("images/Zombies/JackinTheBoxZombie/Attack.gif", 170),
    "dancer_walk": ("images/Zombies/DancingZombie/DancingZombie.gif", 170),
    "dancer_attack": ("images/Zombies/DancingZombie/Attack.gif", 170),
    "backup_walk": ("images/Zombies/BackupDancer/BackupDancer.gif", 150),
    "backup_attack": ("images/Zombies/BackupDancer/Attack.gif", 150),
    "zomboni_walk": ("images/Zombies/Zomboni/1.gif", 210),
    "mustache_walk": ("images/Zombies/MustacheZombie/Zombie.gif", 150),
    "mustache_attack": ("images/Zombies/MustacheZombie/ZombieAttack.gif", 150),
    "liondance_walk": ("images/Zombies/LionDanceZombie/Zombie.gif", 160),
    "liondance_attack": ("images/Zombies/LionDanceZombie/ZombieAttack.gif", 160),
}

CARD_ORDER = ["SunFlower", "Peashooter", "SnowPea", "Repeater", "Threepeater",
              "GatlingPea", "Torchwood", "WallNut", "PotatoMine", "Spikeweed",
              "Squash", "Chomper", "PuffShroom", "Jalapeno", "IceShroom", "CherryBomb",
              "SplitPea", "Cactus", "Blover", "Garlic", "HypnoShroom", "DoomShroom",
              "MagnetShroom", "Pumpkin", "TwinSunflower", "Starfruit", "FumeShroom",
              "TallNut", "Cattail", "ScaredyShroom"]

AUDIO = ["plant.mp3", "splat.mp3", "points.mp3", "chomp.mp3", "gulp.mp3",
         "explosion.mp3", "groan.mp3", "awooga.mp3", "lawnmower.mp3",
         "winmusic.mp3", "losemusic.mp3", "potato_mine.mp3", "jalapeno.mp3",
         "frozen.mp3", "squash_hmm.mp3", "polevault.mp3", "newspaper_rip.mp3",
         "RVthrow.mp3", "firepea.mp3", "puff.mp3", "balloon_pop.mp3", "blover.mp3",
         "digger_zombie.mp3", "jackinthebox.mp3", "dancer.mp3", "doomshroom.mp3",
         "magnetshroom.mp3", "seastar_roll.mp3"]


def load_frames(path):
    im = Image.open(path)
    frames = []
    try:
        while True:
            frames.append(im.convert("RGBA").copy())
            im.seek(im.tell() + 1)
    except EOFError:
        pass
    return frames


GROUPS = {  # animations sharing one sheet file (same frame size)
    "wallnut": ["wallnut_idleH", "wallnut_idleM", "wallnut_idleL"],
    "potatomine": ["potatomine_idle", "potatomine_notready"],
    "squash": ["squash_idle", "squash_attack"],
    "chomper": ["chomper_idle", "chomper_attack", "chomper_digest"],
    "zombie": ["zombie_walk", "zombie_attack", "zombie_die", "zombie_dieboom"],
    "cone": ["cone_walk", "cone_attack"],
    "bucket": ["bucket_walk", "bucket_attack"],
    "flag": ["flag_walk", "flag_attack"],
    "newspaper": ["newspaper_walk", "newspaper_attack",
                  "newspaper_enraged_walk", "newspaper_enraged_attack"],
    "polevault": ["polevault_walk", "polevault_jump", "polevault_attack"],
    "football": ["football_walk", "football_attack"],
    "screendoor": ["screendoor_walk", "screendoor_attack"],
    "gargantuar": ["gargantuar_walk", "gargantuar_attack",
                   "gargantuar_walk_noimp", "gargantuar_attack_noimp"],
    "imp": ["imp_walk", "imp_attack"],
    "peas": ["pea", "pea_snow", "pea_fire"],
    "cactus": ["cactus_idle", "cactus_attack"],
    "blover": ["blover_idle", "blover_attack"],
    "garlic": ["garlic_idle", "garlic_idleM", "garlic_idleL"],
    "doomshroom": ["doomshroom_idle", "doomshroom_attack"],
    "pumpkin": ["pumpkin_idle", "pumpkin_idleM", "pumpkin_idleL"],
    "fumeshroom": ["fumeshroom_idle", "fumeshroom_attack"],
    "tallnut": ["tallnut_idleH", "tallnut_idleM", "tallnut_idleL"],
    "cattail": ["cattail_idle", "cattail_attack"],
    "scaredyshroom": ["scaredyshroom_idle", "scaredyshroom_cry"],
    "balloon": ["balloon_walk", "balloon_attack"],
    "digger": ["digger_tunnel", "digger_walk", "digger_attack"],
    "jack": ["jack_walk", "jack_attack"],
    "dancer": ["dancer_walk", "dancer_attack"],
    "backup": ["backup_walk", "backup_attack"],
    "mustache": ["mustache_walk", "mustache_attack"],
    "liondance": ["liondance_walk", "liondance_attack"],
}
GROUP_OF = {k: g for g, ks in GROUPS.items() for k in ks}


# source GIFs whose frame contains two stacked copies of the sprite:
# key -> keep only the top N pixels of each frame
CROP_TOP = {"sunflower_idle": 74, "twinsunflower_idle": 84}


def sampled_frames(rel, target_h, max_frames=MAX_FRAMES, crop_top=None):
    frames = load_frames(os.path.join(SRC, rel))
    if crop_top:
        frames = [f.crop((0, 0, f.width, crop_top)) for f in frames]
    if len(frames) > max_frames:
        step = len(frames) / max_frames
        frames = [frames[int(i * step)] for i in range(max_frames)]
    fw, fh = frames[0].size
    if target_h and fh != target_h:
        fw = round(fw * target_h / fh)
        fh = target_h
        frames = [f.resize((fw, fh), Image.LANCZOS) for f in frames]
    return frames


def main():
    os.makedirs(IMG_OUT, exist_ok=True)
    os.makedirs(AUD_OUT, exist_ok=True)
    manifest = {}
    done_groups = set()
    for key, (rel, th) in SHEETS.items():
        group = GROUP_OF.get(key)
        if group:
            if group in done_groups:
                continue
            done_groups.add(group)
            all_frames, fw, fh = [], None, None
            for k in GROUPS[group]:
                r, t = SHEETS[k]
                fr = sampled_frames(r, t, 12 if group in ('gargantuar','polevault','newspaper','zombie','balloon','digger','jack','dancer','backup','mustache','liondance') else MAX_FRAMES)
                assert (fw, fh) in (None, fr[0].size) or fw is None, (group, k)
                fw, fh = fr[0].size
                manifest[k] = {"src": f"images/{group}.webp", "frames": len(fr),
                               "fw": fw, "fh": fh, "off": len(all_frames)}
                all_frames += fr
            sheet = Image.new("RGBA", (fw * len(all_frames), fh), (0, 0, 0, 0))
            for i, f in enumerate(all_frames):
                sheet.paste(f, (i * fw, 0))
            sheet.save(os.path.join(IMG_OUT, group + ".webp"), "WEBP", quality=82, method=4)
            print(group, len(all_frames), "frames")
        else:
            fr = sampled_frames(rel, th, crop_top=CROP_TOP.get(key))
            fw, fh = fr[0].size
            sheet = Image.new("RGBA", (fw * len(fr), fh), (0, 0, 0, 0))
            for i, f in enumerate(fr):
                sheet.paste(f, (i * fw, 0))
            sheet.save(os.path.join(IMG_OUT, key + ".webp"), "WEBP", quality=82, method=4)
            manifest[key] = {"src": f"images/{key}.webp", "frames": len(fr), "fw": fw, "fh": fh}
            print(key, manifest[key])

    # cards sheet: composed cells (100x60). The original card art crops several
    # plants at the cell edges (chomper/jalapeno sideways, ice-shroom cap,
    # potato-mine/spikeweed at the bottom), so each icon is rebuilt from the
    # plant's idle sprite, contain-fit with margin on a card-green panel.
    from PIL import ImageDraw
    CARD_SPRITE = {"SunFlower": "sunflower_idle", "Peashooter": "peashooter_idle",
                   "SnowPea": "snowpea_idle", "Repeater": "repeater_idle",
                   "Threepeater": "threepeater_idle", "GatlingPea": "gatlingpea_idle",
                   "Torchwood": "torchwood_idle", "WallNut": "wallnut_idleH",
                   "PotatoMine": "potatomine_idle", "Spikeweed": "spikeweed_idle",
                   "Squash": "squash_idle", "Chomper": "chomper_idle",
                   "PuffShroom": "puffshroom_idle", "Jalapeno": "jalapeno_idle",
                   "IceShroom": "iceshroom_idle", "CherryBomb": "cherrybomb_idle",
                   "SplitPea": "splitpea_idle", "Cactus": "cactus_idle",
                   "Blover": "blover_idle", "Garlic": "garlic_idle",
                   "HypnoShroom": "hypnoshroom_idle", "DoomShroom": "doomshroom_idle",
                   "MagnetShroom": "magnetshroom_idle", "Pumpkin": "pumpkin_idle",
                   "TwinSunflower": "twinsunflower_idle", "Starfruit": "starfruit_idle",
                   "FumeShroom": "fumeshroom_idle", "TallNut": "tallnut_idleH",
                   "Cattail": "cattail_idle", "ScaredyShroom": "scaredyshroom_idle"}
    cw, ch = 100, 60
    sheet = Image.new("RGBA", (cw * len(CARD_ORDER), ch), (0, 0, 0, 0))
    for i, name in enumerate(CARD_ORDER):
        cell = Image.new("RGBA", (cw, ch), (232, 232, 232, 255))
        d = ImageDraw.Draw(cell)
        for y in range(3, ch - 3):  # green gradient panel
            t = (y - 3) / (ch - 6)
            d.line([(3, y), (cw - 4, y)],
                   fill=(int(140 - 50 * t), int(205 - 45 * t), int(70 - 25 * t), 255))
        d.rectangle([3, 3, cw - 4, ch - 4], outline=(90, 140, 60, 255), width=2)
        sp = manifest[CARD_SPRITE[name]]
        src_im = Image.open(os.path.join(ROOT, sp["src"])).convert("RGBA")
        frame = src_im.crop(((sp.get("off", 0)) * sp["fw"], 0,
                             (sp.get("off", 0) + 1) * sp["fw"], sp["fh"]))
        bbox = frame.getchannel("A").getbbox()
        icon = frame.crop(bbox)
        scale = min(90 / icon.width, 50 / icon.height)
        icon = icon.resize((max(1, round(icon.width * scale)),
                            max(1, round(icon.height * scale))), Image.LANCZOS)
        x, y = (cw - icon.width) // 2, (ch - icon.height) // 2
        cell.alpha_composite(icon, (x, y))
        print(f"card {name}: icon {icon.width}x{icon.height} at ({x},{y}) "
              f"margins L{x} R{cw - x - icon.width} T{y} B{ch - y - icon.height}")
        sheet.paste(cell, (i * cw, 0))
    sheet.save(os.path.join(IMG_OUT, "cards.webp"), "WEBP", quality=90, method=4)
    manifest["cards"] = {"src": "images/cards.webp", "frames": len(CARD_ORDER),
                         "fw": cw, "fh": ch, "order": CARD_ORDER}

    # background (1400x600, same geometry the grid constants were tuned for)
    shutil.copyfile(os.path.join(SRC, "images/interface/background1.jpg"),
                    os.path.join(IMG_OUT, "background.jpg"))
    manifest["background"] = {"src": "images/background.jpg", "frames": 1, "fw": 1400, "fh": 600}

    for name in AUDIO:
        shutil.copyfile(os.path.join(SRC, "audio", name), os.path.join(AUD_OUT, name))

    js = ("// Generated by tools/pack_modded_assets.py — do not edit by hand.\n"
          "const SPRITES = " + json.dumps(manifest, indent=1) + ";\n")
    with open(os.path.join(ROOT, "js/sprites-data.js"), "w", encoding="utf-8") as f:
        f.write(js)
    print("manifest entries:", len(manifest), "| audio files:", len(AUDIO))


if __name__ == "__main__":
    main()
