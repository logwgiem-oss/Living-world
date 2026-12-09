# Living World

## Version 1.0.27

- Added a custom settings screen opened with the gear icon beside Living World in the world Behaviour Packs list.
- Added four per-world evil levels: Calm, Unsettling, Nightmare and Pure Evil. They adjust horror-event frequency, event intensity and Creative intrusion chance.
- Added a toggle to automatically return players to Creative after an intrusion. When disabled, the affected player remains in Survival until changing mode themselves.
- Kept the `@minecraft/server` dependency at `2.1.0`; no script-module upgrade was made.
- Updated the manifest to format version 3 and minimum engine version 1.21.130, as required for custom pack settings.
- The pack settings API is read defensively: if the runtime does not expose `world.getPackSettings()`, the script falls back to Nightmare and automatic Creative return.

## Compatibility and testing

Custom behaviour-pack settings require manifest format version 3 and a sufficiently recent Bedrock runtime. The settings UI and `world.getPackSettings()` availability vary by Minecraft release and platform. This update has not been runtime-tested inside Minecraft or Minecraft Education Edition. Keep a backup of worlds before testing. The script dependency remains `@minecraft/server` 2.1.0.

## Existing features

The pack retains its procedural dialogue, player memory, autonomy, validated command bridge and horror events. Destructive command validation remains unchanged.
