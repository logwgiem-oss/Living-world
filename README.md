# Living World — test build

This build targets Minecraft Education / Bedrock with `@minecraft/server` 2.0.0.

## Test
1. Import the mcpack and activate the Behavior Pack in a test world.
2. Enter the world. You should see a world-awake startup message and a personal greeting.
3. Try `/livingworld:world hello` or `/scriptevent livingworld:chat hello`.
4. If startup fails, enable Content Log GUI and Content Log File in Settings > Creator and send the first error.

## Important status
This update fixes Script API v2 initialisation timing: command registration happens during startup, while world-dependent systems wait for `world.afterEvents.worldLoad`. Existing players are greeted after worldLoad as well as players who spawn later.

The current conversation engine is still a scripted/statistical prototype, not the neural offline AI originally requested. The full autonomous world intelligence, bundled model integration, and isolated per-world memory still need proper implementation and device testing. No in-game test has been run from this development environment.
