# Social Empires HTML5 client (PixiJS)

A browser client that talks to the same server as the Flash game, so it runs on
desktop **and mobile** browsers with no Flash or Ruffle.

## Play it

1. Run the server (`python server.py`).
2. Open `http://127.0.0.1:5050/`, pick your empire, choose **HTML5 client (beta)** and press play.

## Status

Stage 1 (done): village viewer. Loads your save through the normal server API,
draws buildings, trees and units on an isometric grid, pan with drag, zoom with
wheel or pinch, tap an item to see its name. `▦` shows the tile footprints.

Planned: moving/buying/collecting (`command.php` helpers already exist in
`js/api.js`), unit animations, battles, quests, shop, neighbors.

## Art

The original art is vector Flash. `tools/export_sprites.py` converts it to PNGs
using [JPEXS FFdec](https://github.com/jindrapetrik/jpexs-decompiler/releases) (needs Java):

```
python tools/export_sprites.py --ffdec path/to/ffdec.jar --initial   # sprites of the starting village (already in the repo)
python tools/export_sprites.py --ffdec path/to/ffdec.jar --all --workers 4   # everything (takes a while)
```

Anything without an exported sprite is drawn as a labelled placeholder box.

## Layout

- `index.html`, `style.css` – page and HUD laid out like the original: resource panel top left, XP bar and cash top centre, town name and population top right, zoom slider on the right edge, gear menu, BUILD sign and tools bottom right (original art from `assets/ui/`; the client only writes the numbers on the empty plates)
- `js/api.js` – server calls (`get_game_config`, `get_player_info`, `command`)
- `js/iso.js` – isometric projection (108×54 tiles)
- `js/terrain.js` – land blocks (the original 5×5 grid of 20×20-tile "Expandable Land"), ground variation, ambient flowers and stones
- `js/main.js` – PixiJS scene, camera and input
- `vendor/pixi.min.js` – PixiJS 8 (MIT license in `vendor/PIXI-LICENSE.txt`)
- `assets/sprites/` – exported PNG frames + `manifest.json`
- `assets/terrain/` – land textures (`<skin>_locked.webp`, `<skin>_owned.webp`), built by `tools/build_terrain.py`
- `assets/ui/` – HUD, buttons, resource icons and parchment panels exported from the original client by `tools/export_ui.py`

### Regenerating the terrain and UI art

```
python tools/export_ui.py --ffdec path/to/ffdec.jar
python tools/export_sprites.py --ffdec path/to/ffdec.jar --names terreno,terrenodesierto,terrenohielo,terrenomar2,terrenomineral,terrenoselva,terrenonubes
python tools/build_terrain.py
```

## Bottom dock tools

The right-hand column of the dock uses the six original tile sprites at their original positions: pointer, BUILD, darts (top row) and square tool, world, gifts (bottom row). `tools/export_dock_buttons.py` exports them (`dock_*.png`) and the ADD ALLY card (`ally_add_card.png`, the original friend card with its text removed plus the original silhouette art). BUILD works; the pointer tile opens a small menu with Fast collect and Move; darts, square tool, world and gifts are inert until those systems exist. The two arrow pairs come from `friends_window.png`; with no friends yet the strip shows only the ADD ALLY card.


## BUILD window
Rebuilt from the original `StoreMC` / `BuildingWindow` / `ItemButtonLarge` (coordinates in `main.js` come from the decompiled client). Art comes from `tools/export_store.py` (`client/assets/ui/store/`): frame with BUILD sign and resource bar, item card, tab icons, sub-category pills, page arrows. Tabs New / Buildings / Decorations / Defense / Attack / Wonders; Expand and Storage are shown dimmed (not built yet). 4 x 2 cards per page, locked items last with "Requires: Level N". The window is drawn at 765 x 562 and scaled to fit.
