# Original Flash UI Reference

This note is a working implementation reference. The authoritative evidence is the original client SWF at assets/flash/SocialEmpires0926bsec.swf and recordings supplied by the user. Do not treat CSS guesses or mockups as original behavior.

## Observed geometry from supplied original-game recordings

- Original Flash/Ruffle stage is 760×600 (see templates/play.html and templates/ruffle.html).
- Main UI lane is centered and approximately 760 px wide.
- Bottom dock is approximately 128–130 px high and flush with the stage bottom.
- Bottom dock's left contextual region is approximately 580 px; the right action toolbar is approximately 180 px.
- The friends carousel and building/unit-specific panels replace one another inside the left region. The right toolbar remains.
- Top resources, XP/level/cash, and empire controls use the centered stage lane. Goals rail and zoom slider are viewport-edge controls; map rendering uses the remaining viewport.
- The object panels are not generic: the supplied recordings show distinct Town Hall, Dragon Breeding Nest, and House layouts.

## Constraints

- Only display actual accepted friends once a verified relationship source exists. Never reuse sessions.neighbors() / fb_friends_str() as a friends list: they include static villages and all other saved players.
- Use original SWF-exported artwork and verified symbol IDs. Do not invent portrait art, controls, button labels, queue slots, health states or timers.
- Keep gameplay data/actions driven by existing server/config contracts, but derive layout and interactions from the original client scripts.

## Source analysis

- Main source: assets/flash/SocialEmpires0926bsec.swf.
- Existing curated art export table: tools/export_ui.py.
- The ANALYZE workflow exports ActionScript, symbol linkage, UI text, AS2/AS3 dumps, and a searchable index as the original-flash-ui-source artifact.
- After inspecting that artifact, document exact script/class names, display object instance names, symbol IDs, source coordinates/depth, and state changes here before implementing the final dock.

Decompilation workflow setup commit: 3bb4dc821954b78526959ce5bf22392be13adb2b. This reference update intentionally retriggers the analysis workflow.

## Source-verified display classes and positions

Decompiled from the SWF on 2026-12-20 using JPEXS FFDec. Symbol IDs were cross-checked in `flash-ui-analysis/symbols/symbols.csv`.

- `GuiMC` = symbol 284; root GUI, includes `bgBar:Symbol1`, XP/level bar, `parteArribaGui`, and resource readouts.
- `Symbol1` = symbol 154; bottom dock container. Named children include `mcFriends` (FriendsWindow slot), `recuadroInfo` (RecuadroInfo slot), store button, gift button, mouse/bulldozer tools, square tool, achievements, collection and related original controls.
- `MenuTabFriendsMC` = symbol 430; FriendsWindow carousel background and controls.
- `FriendButtonMC` = symbol 3382; one original friend card movieclip.
- `RecuadroInfoMC` = symbol 146; contextual selected-object panel container.
- `EP_House_MC` = 3514; `EP_Farm_MC` = 3528; `EP_TOWNHALL_MC` = 3559; `EP_BARRACKS_MC` = 3593; `EP_DragonNest_MC` = 3594.
- `GuiManager.init()` attaches FriendsWindow at `bgBar.mcFriends` with local offset (-10,-12); constructs RecuadroInfo from `bgBar.recuadroInfo`; initializes `bgBar.recuadroInfo.y=123` and hides it.
- `showRecuadro()` tweens `bgBar.recuadroInfo.y` to -9.5 over 0.7 s; `hideRecuadro()` tweens it back to 123 over 0.7 s. This is the exact friends↔detail transition; not a generic independent modal.
- Normal layout: root `GuiManager` at (0,525), bottom `bgBar.y = stageHeight - 525 - 124`, making dock height 124 px. Fullscreen: root y=`stageHeight-125`, x=`stageWidth/2-380`, `bgBar.y=0`; this anchors the dock to the bottom while centering the 760 px lane. Zoom slider x is pinned to stage right edge (stageWidth-24).
- `RecuadroInfo.initializeExtendedPortrait()` instantiates a specific panel class by building functional subcategory; Town Hall, nests, barracks, farms, houses and resources are distinct panels with their own named controls and layouts.

## Exact movieclip exports

`tools/export_ui.py` now includes exports for `GuiMC`, `Symbol1`, the FriendsWindow and FriendButton symbols, RecuadroInfo, and the five panel classes above. `.github/workflows/analyze-original-flash-ui.yml` now also exports these images using the full FFDec distribution and commits them to `feature/html5-stage2`. The first export run will confirm whether all selected movieclips render through FFDec; dimensions and child placement will be recorded after inspecting the PNGs.


FFDec download retry: the first artwork-export action run hit the unauthenticated GitHub API rate limit; the workflow now authenticates release metadata lookup with its built-in Actions token. No personal token is stored in the repository. This doc touch reruns the source-art export.

Workflow retry note: the first authenticated retry had a YAML indentation error in the Python header block. The workflow syntax has been corrected; this doc touch triggers a clean run.

Workflow dependency note: authenticated FFDec export succeeded; the export script then required Pillow. The workflow now installs Pillow before running tools/export_ui.py. This doc touch triggers the updated export.

Registration-point extraction: the artwork workflow now exports `original.swf.xml` and writes `client/assets/ui/manifest.json` with the original bounds and registration offsets (`ax`, `ay`) for each full movieclip. Use these offsets when placing cropped movieclip PNGs; do not center or guess their anchor. Workflow source commit `7c4ded5` and exporter manifest support commit `e1979b1` (newline cleanup `b5929b0`).

The previous manifest-export attempt failed because the sparse checkout omitted `tools/export_sprites.py`, which supplies `sprite_bounds()`. The workflow now includes that helper in its sparse paths. This update triggers a clean export with registration metadata.

## HTML5 implementation status (2026-12-20)

- `client/index.html` now groups the friends area and detail panel inside `#bottom-ui-lane`, a centered 760 px stage-width layer.
- `client/style.css` positions the original blank parchment plate and the RecuadroInfo panel at the SWF registration coordinates. The detail container is attached at (27.5,-26.5) relative to the dock origin and transitions from y=123 to y=-9.5 in 0.7 s linear; it does not replace/hide the FriendsWindow.
- `client/js/main.js` chooses the source-exported panel art by the original subcategory/building IDs, places each art sprite using its per-symbol `ay` anchor, overlays the selected item's sprite/name, and wires only the currently supported existing commands (Town Hall/barracks train, farm worker assign/remove, farm collect).
- The friends panel deliberately renders no example names or portraits. The existing server neighbor list is not an accepted-friend relationship list.
- The toolbar is centered against the same 760 px lane and scales with it. The Workers tool is hidden from the generic toolbar; farm contextual panel offers Assign/Remove.
- The exporter strips FFDec-rendered hover-only tooltip popovers from the static panel PNGs because those are not visible in the normal unhovered original game state. The final tooltip cleanup region was last adjusted in exporter commit `81e3777`; its generated asset workflow run is pending.

### Known visual/functional gaps
- The Town Hall's queue slots/countdown are not yet dynamically recreated. The source panel image provides the building/trainee/cost/time/upgrade elements; queue visuals/state remain a separate task.
- Dragon Nest ENTER artwork is present, but no server action is connected.
- Move, Flip, Store and Upgrade artwork is not all connected to backend commands. Do not imply those controls work.
- The current panel health label does not expose actual current HP. Do not substitute configured max life as live health.
- The exact Android/Render screenshot comparison has not yet been run; panel transitions and click targets remain unverified in a browser.



## Default dock scroll backing correction (2026-12-20)

- The default/friends state and the selected-object panel use different original Flash art. The earlier HTML5 markup incorrectly reused `RecuadroInfoMC` (`detail_panel_base.png`, symbol 146) as the default friends background.
- Decompiling the original SWF display list confirms `Symbol1` (sprite 154) places Shape 15 at (0,0); Shape 15 uses bitmap 14 for the persistent dock backing. Bitmap 14 is the 769×133 rolled-scroll texture. Its exact Shape 15 bounds are x=-2.05 to 766.95 and y=-5.55 to 127.45 px (SWF twips converted at 20 twips/px).
- `tools/export_ui.py` now extracts bitmap 14 as `client/assets/ui/dock_scroll.png`, restoring its JPEG3 alpha channel and recording the source bitmap/shape and bounds in the UI manifest.
- The bottom lane renders this scroll at its original bounds under both states. The default friends section no longer uses `detail_panel_base.png`; that RecuadroInfo art remains only inside the selected-object panel, which continues to slide from y=123 to y=-9.5.
- `MenuTabFriendsMC` (symbol 430) remains a separate layer containing the friends navigation arrows; it is not the scroll backing itself.
- Export and browser/Render comparison still need to complete after the next UI-art workflow run.


## World map extraction request (2026-12-24)

- Extract and inspect the complete original world/island selection screen from `assets/flash/SocialEmpires0926bsec.swf` using `.github/workflows/analyze-original-flash-ui.yml`.
- Required evidence: exact world map/island classes, ActionScript click handlers and progression/unlock logic, symbol linkage, exported background/markers/labels/arrows/buttons, display-list hierarchy, original coordinates/scale/rotation/depth, and exact stage sequence from Unknown Isle through God Isle 3 (including all intermediate stages that actually exist).
- Search full exported scripts, symbols, UI text, AS2/AS3 dumps and SWF XML. Do not infer sequence or layout from asset names alone. Document source file/class and line/symbol evidence before implementing. Explicitly mark any detail that cannot be established as unverified. Do not touch enemy-camp or pathfinding work.


## World-map extraction retry (2026-12-24)

- The first world-map source extraction successfully decompiled ActionScript, symbol linkage, UI text, AS2/AS3 dumps and SWF XML, but the workflow failed after rendering 53 UI images because sparse checkout omitted `tools/clean_button_text.py`, which `tools/export_ui.py` invokes at exit.
- The sparse checkout was corrected and workflow run #77 completed successfully. Its artifact contains the seven source-verified world/island movieclip PNGs and updated manifest; the workflow committed these files to `feature/html5-stage2`.
- The original map-page JPGs are still external localized assets and were not part of the SWF export. Their correct runtime URL must be verified before use. Do not implement a guessed map.

## Source-verified island quest selector (2026-12-24)

The completed FFDec extraction from workflow run #77 (original-flash-ui-source, SWF XML and ActionScript) establishes the following original island-selector behavior:

- The stage/island selector is popups.PopupQuestsManager extending PopupQuestsManagerMC (symbol 467). It is a seven-page horizontal parchment map (maxScroll = 7) with page width 723 px. The original page artwork is loaded as the seven localized external images quests_manager_img_1.jpg through quests_manager_img_7.jpg; these are not embedded in the SWF export and their exact source URL still needs to be resolved.
- The selector's island marker positions, in its content coordinate space, are exactly:
  [132,203], [550,246], [130,400], [370,545], [620,435], [893,530], [1053,318], [1311,214], [1303,507], [1726,540], [1586,270], [2046,260], [1896,415], [2066,543], [2412,541], [2779,534], [2519,320], [2771,232], [3044,250], [3500,250], [3030,500], [3250,540], [3510,490], [3770,515], [3955,308], [4496,265], [4898,260], [4623,508].
  These are the 28 original NewQuestIslandButton positions from PopupQuestsManager.buttonCoords, not estimated coordinates.
- The selector shifts bgContent by -(723/2) - (currentScroll-1)*723; next/previous controls change the page from 1 to 7 with a 1-second Expo ease-out tween. It adds one NewQuestIslandButton for each index in Base.Items.globals.ISLE_ORDER.
- Each marker uses NewQuestIslandButtonMC (symbol 3415), containing enterQuestButton, nombreIsla, lock, mcLevelLock, and stars. The selected button receives its stage name from the corresponding static building data. Star state is derived from Base.Player.questsRank; level lock from QUESTS_MIN_LEVELS; sequential lock from Base.Player.unlockedQuestIndex; UNLOCKED_FOREVER_QUESTS bypasses sequential lock. Enter button visibility follows lock state.
- Stage clicks map the ISLE_ORDER entry through the original questIdConversor, then goToIsland() maps building IDs to quest IDs. This includes Unknown Isle (ID_BUILDING_ISLE_UNKNOWN -> QUEST_ISLA_TROLLS_2) and God Isle 1/2/3 (ID_BUILDING_ISLE_GOD_1/2/3 -> QUEST_GODS_1/2/3). Other exact cases are recorded in popups/PopupQuestsManager.as in the extracted artifact.
- The exact ISLE_ORDER, QUESTS_MIN_LEVELS, UNLOCKED_FOREVER_QUESTS, and stage names are runtime Base.Items.globals data, not defined in the decompiled ActionScript source. They must be read from the actual game config/static-data payload before hardcoding the visible order or labels.
- The World dock action is distinct from the island selector: GuiManager.showWorld() opens ExplorationsManager (ExplorationWorldMC, symbol 1099); the separate game-menu abrirSelectorMundo() opens the race selector. Do not conflate these three interfaces.
- Original symbol IDs identified for export: PopupQuestsManagerMC 467, NewQuestIslandButtonMC 3415, LevelUnlockMC 3749, ExplorationWorldMC 1099, SE_Lib_fla.World_294 1045 (two frames), and StageBlockerMC 3334. The exporter now includes these source-verified movieclips, and workflow run #77 successfully committed the PNG exports plus updated `client/assets/ui/manifest.json` to `feature/html5-stage2` (commit `a6b4e024915a0262bcbb3fdc451d9acbf12cc51f`). The seven background JPGs remain a separate external-asset retrieval task.
- No world-map screen has been implemented yet. The stage order and unlock display must not be approximated from the 28 coordinates alone.

### Verified 28-stage sequence from the checked-in original game config

Cross-checked against config/game_config_20120826.json: globals.ISLE_ORDER has exactly 28 entries. Each entry maps through PopupQuestsManager.questIdConversor to a Constants.ID_BUILDING_ISLE_* value, then to the named item in the same config. The original visible order is:

1. Mysterious Isle (building 148; order key 100000006)
2. Unknown Isle (149; 100000007)
3. Undiscovered Isle (182; 100000008)
4. Arctic Isle (145; 100000002)
5. Emergent Isle (183; 100000012)
6. Misty Isle (431; 100000021)
7. Dune Isle (432; 100000022)
8. Desert Isle (144; 100000003)
9. Nest Isle (436; 100000028)
10. Aztec Isle (294; 100000014)
11. Asian Isle (293; 100000013)
12. Wild Isle (296; 100000020)
13. Conquered Isle (297; 100000015)
14. Civilizated Isle (295; 100000019)
15. Hero Isle (298; 100000018)
16. Mythical Isle (433; 100000023)
17. Mineral Isle (284; 100000011)
18. Dangerous Isle (435; 100000033)
19. Celestial Isle (1384; 100000041)
20. Mythological Isle (1385; 100000042)
21. Necro Isle (1386; 100000043)
22. Dragons Isle (1387; 100000044)
23. Monsters Isle (1388; 100000045)
24. Pharaohs Isle (1489; 100000046)
25. Elven Empire (1490; 100000047)
26. God Isle 1 (1506; 100000090)
27. God Isle 2 (1507; 100000091)
28. God Isle 3 (1511; 100000092)

Only the last two hardcore entries have QUESTS_MIN_LEVELS values in this config (keys 100000046 and 100000047, both level 40). The three God Isle keys are in UNLOCKED_FOREVER_QUESTS. The source still applies sequential unlock logic to other entries using unlockedQuestIndex.

Config provenance: the checked-in config/game_config_20120826.json file, globals.ISLE_ORDER, globals.QUESTS_MIN_LEVELS, globals.UNLOCKED_FOREVER_QUESTS, item records, plus the decompiled Constants.as and PopupQuestsManager.as. The sequence above is source/config-derived, not guessed.
