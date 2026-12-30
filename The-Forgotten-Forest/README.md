# The Forgotten Forest • 10 Levels of Fear

An original single-player survival mystery. Serve dist over HTTP or HTTPS. All runtime assets are bundled. The game uses Three.js with a CPU fallback, browser speech synthesis and Web Audio. Checkpoints, unlocks, settings and endings are stored per browser and origin under canopy-1. Clearing site data deletes them.

## Play

Follow the amber diamond. M shows a walking route. Objects can be picked up within reach using E. Click the scene to capture the mouse, or drag to look. Use WASD, Shift, Space, Ctrl or C to move, run, jump and crouch. F toggles the light, Q fires a pulse, R reloads, H treats wounds, V changes perspective, Tab opens the journal and pack, Esc or P pauses. Exit ends the game session inside the current tab.

Touch players can drag the left stick and swipe the scene simultaneously. Run and Duck toggle. Use the pack for reloading and first aid. Landscape is recommended.

The archive and gate open through story progress. Level selection starts a fresh checkpoint while keeping achievements. A completed game allows another final choice.

## Source and tests

The game state and collision code live in dist/game.js, the ten scenarios in dist/story.js, puzzle and route logic in dist/route.js, and the interface in dist/main.js. Scene construction is in dist/world.js and dist/art.js. The software path uses dist/raster.js with an optional WebAssembly kernel. Static hosting requires no build step.

Run npm test with Node 22 or newer. The tests navigate using controller inputs, check interactions, exercise failure cases, reload snapshots, and verify each of the three outcomes on each difficulty. Optional development dependencies support npm run render-test and npm run kernel. The render tests inspect the software path. They do not emulate a hardware GPU or physical touch device.

Three.js, Manrope and Barlow Condensed licenses are included in dist. Music, ambience, title art and surface textures were generated for this game.
