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

## Autonomous world actions

The World now executes gameplay actions independently during its thinking cycles. Depending on the selected evil level, it can trigger cave ambience and particles, sudden bat appearances, warning titles, rain, midnight thunderstorms, brief darkness pulses, and hostile entities appearing nearby or overhead. These actions are throttled by cooldowns and selected probabilistically so the world does not spam effects every tick.

The command bridge intentionally does not execute arbitrary unrestricted command text. It validates supported command patterns and rejects high-risk or administrative commands that could erase builds, wipe inventories, alter permissions, or disrupt a multiplayer server. The autonomous horror actions use a small, explicit set of in-game commands instead.


## The World's judgment

On Pure Evil, when player defeat is enabled, The World has a rare chance to select one player in Survival or Adventure for judgment. It announces its decision, applies a short darkness warning, waits four seconds, and can then inflict lethal in-game magic damage. This is limited to one judgment attempt per 20 minutes and does not target players in Creative or Spectator. Normal Minecraft death and inventory rules apply. This is an intentional horror-game mechanic; use a test world first.


## Death announcements

The pack listens for player death events and posts a short in-world announcement describing the reported damage cause where available. Deaths caused by The World's Judgment receive a distinct World-authored announcement. These are chat announcements; Bedrock's built-in death-screen text remains controlled by Minecraft and is not replaced by the behaviour pack.

### Creative-to-Survival intrusion tuning

Creative intrusions are enabled by default and can now occur more often at every evil level: Calm 5%, Unsettling 12%, Nightmare 25%, and Pure Evil 45% per eligible event opportunity. A 10-minute cooldown prevents repeated mode changes. The affected player is switched to Survival for the configured five-minute duration; if automatic return is enabled, the pack restores Creative afterward. If automatic return is disabled, the player remains in Survival until they change modes themselves.

### Custom damage reason

Bedrock's `/damage` command only accepts Minecraft's built-in damage-cause values; it does not accept arbitrary custom cause text. The pack therefore keeps the engine damage cause as `magic` for The World's Judgment and adds the custom in-world explanation to The World's chat announcement.