# Original World Map Extraction Request

This file exists to trigger `.github/workflows/analyze-original-flash-ui.yml` against the original SWF.

Required analysis scope (do not implement from guesses):
- Identify the exact original world/island selection screen class and all related ActionScript classes.
- Extract symbol linkage and exported artwork for the world map, island backgrounds, stage markers, locked/unlocked/cleared states, arrows, labels, and navigation controls.
- Identify the exact stage sequence from Unknown Isle through God Isle 3, including any intermediate islands/stages present in the SWF.
- Record exact original display-list hierarchy, symbol IDs, coordinates, scale, rotation, depth/order, labels, click handlers, unlock/progression conditions, and transition behavior.
- Search exported scripts, symbolClass data, UI text, AS2/AS3 dumps, and SWF XML. Do not infer stage order or layout from names alone.
- Do not modify enemy camp, pathfinding, or unrelated gameplay files.
- Before implementation, document evidence and source locations in `client/ORIGINAL_UI_REFERENCE.md`. If any detail cannot be established from the SWF, explicitly mark it unverified and do not invent it.
