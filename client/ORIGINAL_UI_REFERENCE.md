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
