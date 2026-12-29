# harpoon-bolometer

Open `index.html` in a modern browser to play.

## Controls

- A / D: move
- Shift: run
- Space: jump
- Mouse: aim the Bolometer
- Left click: scan for heat
- Right click: fire or disconnect the tether
- E: engage a tethered mechanism
- R: reset the device

## The Whale's Heart

After silencing the Storm Eye, enter the final chamber. Scan the Heart Echo,
Warm Vent, and Central Heat Source in order. Then tether the Intake Vane,
Flywheel Lock, Resonance Bell, and Heart Conduit in sequence to restore the
ancient machinery. The opened chamber's Heart Terminal reveals the final
archive sequence.

## Threats

In the Heart chamber, a shadow can track nearby movement and Bolometer pulses.
Watch for its warning, use the sensor to read its unclassified return, and move
before it closes in. Its strike drains device energy and suit integrity, but it
retreats afterward. Storm arcs also damage suit integrity. At zero integrity,
the player returns to the latest checkpoint. The Heart chamber gives a pressure
warning before each non-lethal wind surge; moving platforms sway during release.

## Audio and Atmosphere

All sounds are synthesized in-game with the Web Audio API; no external audio
assets are used. Ambient drones, wind, footsteps, sensor pulses, winch and door
mechanisms, and token pickups respond to movement and level changes.

## Settings and Progress

The settings menu provides master, music, and sound-effects volume, brightness,
mouse sensitivity, screen shake, and fullscreen controls. Settings are stored
locally in the browser. Continue restores the latest level checkpoint, unlocked
and completed levels, puzzle state, discovered heat sources, and collected
tokens. Progress autosaves after scans, mechanism interactions, token pickups,
and checkpoint or level-completion events.

The final archive sequence leads to a victory screen. Zero suit integrity opens
a failure screen with checkpoint retry or main-menu options. Ending-cinematic
progress is saved and can be resumed with Continue.
