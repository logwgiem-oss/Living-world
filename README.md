# Living World

## Version 1.0.27

- Added a custom settings screen opened with the gear icon beside Living World in the world Behaviour Packs list.
- Added four per-world evil levels: Calm, Unsettling, Nightmare and Pure Evil. They adjust horror-event frequency, event intensity and Creative intrusion chance.
- Added a toggle to automatically return players to Creative after an intrusion. When disabled, the affected player remains in Survival until changing mode themselves.
- Expanded the world into an active antagonist: new false-dawn, hush, world-bending and territory-claim events manipulate atmosphere, weather, time, sound and temporary status effects.
- The world now reacts to player habits in its dialogue, remembers building and mining patterns, and can turn the weather or time against the player.
- Hunt events now create a tense chase cue and nearby threat rather than forcibly ending the player's session.
- Keeps the existing `@minecraft/server` dependency at `2.1.0`; no script-module upgrade was made.
- Uses manifest format version 3 and minimum engine version 1.21.130 for custom pack settings.
- Reads settings defensively: if the runtime does not expose `world.getPackSettings()`, the script falls back to Nightmare and automatic Creative return.

## Compatibility and testing

Custom behaviour-pack settings require manifest format version 3 and a sufficiently recent Bedrock runtime. The settings UI and `world.getPackSettings()` availability vary by Minecraft release and platform. This update has not been runtime-tested inside Minecraft or Minecraft Education Edition. Test in a disposable copy of a world and check the Content Log before using it in an important world. The script dependency remains `@minecraft/server` 2.1.0.

## Existing features

The pack retains its procedural dialogue, player memory, autonomy, validated command bridge and horror events. Destructive command validation remains unchanged. The new horror effects are temporary and do not intentionally delete builds or inventory.
