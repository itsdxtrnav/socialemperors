#!/usr/bin/env python3
"""Export the original Social Empires UI art for the HTML5 client.

The HUD, buttons, resource icons and parchment panels live inside the client
SWF (assets/flash/SocialEmpires0926bsec.swf) as sprites. This script exports
them with JPEXS FFDec and writes plain PNGs to client/assets/ui/, so the
HTML5 client can use the original art instead of drawing its own.

    python tools/export_ui.py --ffdec /path/to/ffdec.jar

Only static art is exported. Text baked into a few sprites (for example the
"Save" and "Cancel" buttons) is avoided; the client draws labels in HTML.
"""
import argparse
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zlib

from PIL import Image
from export_sprites import sprite_bounds

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SWF = os.path.join(ROOT, "assets", "flash", "SocialEmpires0926bsec.swf")
OUT = os.path.join(ROOT, "client", "assets", "ui")

# output name -> (sprite character id in the SWF, frame number)
SPRITES = {
    "ico_gold": (4064, 1),
    "ico_wood": (4062, 1),
    "ico_stone": (4066, 1),
    "ico_food": (4069, 1),
    "ico_mana": (4067, 1),
    "ico_cash": (506, 1),
    "btn_blue": (1901, 1),            # blank blue pill button
    "btn_blue_over": (1901, 2),
    "btn_blue_wide": (755, 1),
    "btn_blue_wide_over": (755, 2),
    "btn_add_cash": (222, 1),
    "btn_build": (35, 1),             # the red and white BUILD stall sign
    "panel_frame": (1340, 1),         # wood border + parchment, stretches as a 9-slice
    "panel_info": (146, 1),           # parchment plaque with the sword emblem
    "panel_collection": (170, 1),
    "icon_gift": (41, 1),
    "icon_achievements": (49, 1),
    "icon_collections": (104, 1),
    "icon_collect": (54, 1),          # the white glove used for collect all
    "icon_news": (110, 1),
    "tooltip_arrow": (473, 1),
    "green_tick": (485, 1),
    "for_sale": (1279, 1),
    "zoom_slider": (778, 1),
    "star_off": (3411, 1),
    "star_on": (3411, 4),
    "btn_glove": (54, 1),             # white glove: collect all
    "btn_move": (419, 10),            # four yellow arrows from the cursor sprite
    "daily_bonus": (831, 1),
    # Original stage-level GUI movieclips and bottom-dock content slots.
    "hud_base": (284, 1),                 # GuiMC: root HUD composition
    "bottom_dock": (154, 1),              # Symbol1: bottom dock + right toolbar
    "friends_window": (430, 1),           # MenuTabFriendsMC: carousel frame/arrows
    "friend_card": (3382, 1),             # FriendButtonMC: original ally card
    "detail_panel_base": (146, 1),         # RecuadroInfoMC: contextual panel backing
    # Exact original object-specific contextual panel movieclips.
    "panel_house": (3514, 1),             # EP_House_MC
    "panel_farm": (3528, 1),              # EP_Farm_MC
    "panel_townhall": (3559, 1),          # EP_TOWNHALL_MC
    "panel_barracks": (3593, 1),          # EP_BARRACKS_MC
    "panel_dragon_nest": (3594, 1),       # EP_DragonNest_MC
    # Original island-quest selector and exploration-world movieclips.
    "world_quests_frame": (467, 1),              # PopupQuestsManagerMC
    "world_quest_island_button": (3415, 1),      # NewQuestIslandButtonMC
    "world_quest_level_lock": (3749, 1),         # LevelUnlockMC
    "world_exploration_frame": (1099, 1),        # ExplorationWorldMC
    "world_map_symbol": (1045, 1),               # SE_Lib_fla.World_294, frame 1
    "world_map_symbol_alt": (1045, 2),           # SE_Lib_fla.World_294, frame 2
    "world_stage_blocker": (3334, 1),            # StageBlockerMC
}


# The full movieclip export is alpha-cropped by FFDec. Recover the SWF
# registration point for these symbols so the cropped pixels can be positioned
# at their exact original local coordinates in the HTML5 dock.
SPRITE_CLASSES = {
    "hud_base": "GuiMC",
    "bottom_dock": "Symbol1",
    "friends_window": "MenuTabFriendsMC",
    "friend_card": "FriendButtonMC",
    "detail_panel_base": "RecuadroInfoMC",
    "panel_house": "EP_House_MC",
    "panel_farm": "EP_Farm_MC",
    "panel_townhall": "EP_TOWNHALL_MC",
    "panel_barracks": "EP_BARRACKS_MC",
    "panel_dragon_nest": "EP_DragonNest_MC",
    "world_quests_frame": "PopupQuestsManagerMC",
    "world_quest_island_button": "NewQuestIslandButtonMC",
    "world_quest_level_lock": "LevelUnlockMC",
    "world_exploration_frame": "ExplorationWorldMC",
    "world_map_symbol": "SE_Lib_fla.World_294",
    "world_map_symbol_alt": "SE_Lib_fla.World_294",
    "world_stage_blocker": "StageBlockerMC",
}

# output name -> (source sprite id, (left, top, right, bottom) in that sprite's PNG)
CROPS = {
    "gui_settings": (284, (745, 149, 774, 178)),
    "gui_music": (284, (774, 149, 803, 178)),
    "gui_sound": (284, (803, 149, 832, 178)),
    "gui_shrink": (284, (774, 178, 803, 207)),
    "gui_pause": (284, (803, 178, 832, 207)),
    "btn_close": (794, (653, 76, 697, 120)),
    "gui_tools": (284, (774, 149, 803, 178)),
    # top HUD: blue swoosh panels with empty gold plates; the client writes the numbers on top
    "hud_resources": (162, (0, 0, 263, 88)),
    "hud_empire": (162, (498, 0, 762, 90)),
    # zoom slider pieces (the original draws the thumb at a fixed spot, so it is cut into parts)
    "zoom_plus": (778, (0, 0, 30, 26)),
    "zoom_thumb": (778, (0, 29, 30, 42)),
    "zoom_track": (778, (8, 44, 22, 158)),
    "zoom_minus": (778, (0, 160, 30, 172)),
}


def run_ffdec(ffdec, ids, out_dir):
    args = ["-onerror", "ignore", "-selectid", ",".join(str(i) for i in ids),
            "-format", "sprite:png", "-export", "sprite", out_dir, SWF]
    if os.path.isdir(ffdec):
        classpath = os.pathsep.join([os.path.join(ffdec, "*"), os.path.join(ffdec, "lib", "*")])
        cmd = ["java", "-Djava.awt.headless=true", "-Xmx3g", "-cp", classpath,
               "com.jpexs.decompiler.flash.gui.Main"] + args
    else:
        cmd = ["java", "-Djava.awt.headless=true", "-Xmx3g", "-jar", ffdec] + args
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)


def frame_path(out_dir, sprite_id, frame):
    prefix = f"DefineSprite_{sprite_id}_"
    for name in os.listdir(out_dir):
        if name == f"DefineSprite_{sprite_id}" or name.startswith(prefix):
            path = os.path.join(out_dir, name, f"{frame}.png")
            if os.path.exists(path):
                return path
    return None



def export_dock_scroll(xml_root):
    """Extract the original bottom-dock scroll bitmap used by Symbol1.

    Symbol1 (sprite 154) places Shape 15 at its origin. Shape 15 references
    bitmap 14, a JPEG3 bitmap with a separate zlib-compressed alpha channel.
    This is the persistent default dock background, not RecuadroInfoMC.
    """
    shape = next(
        (node for node in xml_root.iter("item")
         if node.get("type", "").startswith("DefineShape") and node.get("shapeId") == "15"),
        None,
    )
    if shape is None or not any(node.get("bitmapId") == "14" for node in shape.iter()):
        raise RuntimeError("Original dock Shape 15 no longer references bitmap 14")

    bitmap = next(
        (node for node in xml_root.iter("item")
         if node.get("type") == "DefineBitsJPEG3Tag" and node.get("characterID") == "14"),
        None,
    )
    if bitmap is None:
        raise RuntimeError("Original dock scroll bitmap 14 was not found in the SWF XML")

    jpeg_data = bytes.fromhex(bitmap.get("imageData", ""))
    alpha_data = zlib.decompress(bytes.fromhex(bitmap.get("bitmapAlphaData", "")))
    with Image.open(io.BytesIO(jpeg_data)) as source:
        image = source.convert("RGBA")
    expected_alpha = image.width * image.height
    if len(alpha_data) != expected_alpha:
        raise RuntimeError(
            f"Dock scroll alpha length mismatch: {len(alpha_data)} != {expected_alpha}"
        )
    image.putalpha(Image.frombytes("L", image.size, alpha_data))

    output_path = os.path.join(OUT, "dock_scroll.png")
    image.save(output_path, optimize=True)
    # Shape 15's SWF bounds are in twips (20 twips per pixel).
    return {
        "bitmap_id": 14,
        "source_shape_id": 15,
        "width": image.width,
        "height": image.height,
        "bounds": [-2.05, -5.55, 766.95, 127.45],
        "left": -2.05,
        "top": -5.55,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True, help="path to ffdec.jar or extracted FFDec distribution directory")
    ap.add_argument("--swf-xml", help="FFDec -swf2xml output for exact movieclip registration points")
    args = ap.parse_args()
    ids = sorted({i for i, _ in SPRITES.values()} | {i for i, _ in CROPS.values()})
    os.makedirs(OUT, exist_ok=True)
    failed = []
    with tempfile.TemporaryDirectory(prefix="se_ui_") as tmp:
        run_ffdec(args.ffdec, ids, tmp)
        for name, (sid, frame) in SPRITES.items():
            src = frame_path(tmp, sid, frame)
            if not src:
                failed.append(name)
                continue
            im = Image.open(src).convert("RGBA")
            box = im.getchannel("A").getbbox()
            if box:
                im = im.crop(box)
            im.save(os.path.join(OUT, name + ".png"), optimize=True)
        for name, (sid, box) in CROPS.items():
            src = frame_path(tmp, sid, 1)
            if not src:
                failed.append(name)
                continue
            Image.open(src).convert("RGBA").crop(box).save(os.path.join(OUT, name + ".png"), optimize=True)
    # FFDec rasterizes hover-only tooltip children as visible. Flash only shows
    # these on roll-over, so clear the popover regions while preserving the
    # actual TRAIN / STORE / UPGRADE controls underneath.
    tooltip_regions = {
        "panel_townhall": [(281, 0, 415, 166), (429, 0, 579, 209)],
        "panel_barracks": [(235, 0, 416, 164), (428, 0, 578, 209)],
        "panel_farm": [(428, 0, 578, 190)],
        "panel_house": [(428, 0, 576, 209)],
    }
    from PIL import ImageDraw
    for panel, regions in tooltip_regions.items():
        path = os.path.join(OUT, panel + ".png")
        if os.path.exists(path):
            with Image.open(path).convert("RGBA") as im:
                draw = ImageDraw.Draw(im)
                for region in regions:
                    draw.rectangle(region, fill=(0, 0, 0, 0))
                im.save(path, optimize=True)

    # Resolve source metadata and export the persistent dock scroll before
    # constructing the manifest. The XML is optional for legacy export calls,
    # so initialize the entry to None on every invocation.
    xml_root = ET.parse(args.swf_xml).getroot() if args.swf_xml else None
    dock_scroll_entry = export_dock_scroll(xml_root) if xml_root is not None else None
    manifest = {"source": os.path.relpath(SWF, ROOT), "coordinate_unit": "px", "images": {}}
    if dock_scroll_entry is not None:
        manifest["images"]["dock_scroll"] = dock_scroll_entry
    for name, (sid, frame) in SPRITES.items():
        path = os.path.join(OUT, name + ".png")
        if not os.path.exists(path):
            continue
        with Image.open(path) as im:
            entry = {"symbol_id": sid, "frame": frame, "width": im.width, "height": im.height}
        class_name = SPRITE_CLASSES.get(name)
        if xml_root is not None and class_name:
            bounds = sprite_bounds(xml_root, class_name, frame)
            if bounds:
                entry.update({
                    "class_name": class_name,
                    "bounds": [round(v, 2) for v in bounds],
                    "ax": round(-bounds[0], 2),
                    "ay": round(-bounds[1], 2),
                })
        manifest["images"][name] = entry
    for name in CROPS:
        path = os.path.join(OUT, name + ".png")
        if os.path.exists(path):
            with Image.open(path) as im:
                manifest["images"][name] = {"width": im.width, "height": im.height, "cropped": True}
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as out:
        json.dump(manifest, out, indent=2)
        out.write("\n")

    print(f"Exported {len(SPRITES) + len(CROPS) + (1 if dock_scroll_entry else 0) - len(failed)} UI images to {os.path.relpath(OUT, ROOT)}")
    if failed:
        print("Missing:", ", ".join(failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
    import runpy
    runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "clean_button_text.py"), run_name="__main__")
