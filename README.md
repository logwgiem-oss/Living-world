# Living World

## What changed in 1.0.25

- Rebuilt dialogue as an original procedural language generator. It composes fresh lines from grammatical structures and interchangeable vocabulary, rather than selecting a fixed bank of complete replies.
- Replies draw on player topics, remembered facts, recent world events and current mood, and avoid close matches with recent world messages.
- The World’s voice is more calculating, territorial and threatening, without relying on repeated spooky catchphrases.
- Kept the stable `@minecraft/server` 2.1.0 dependency. No Beta API, experimental toggle, external service or `script_eval` is used.
- Preserved all pack UUIDs.


## What changed in 1.0.24

- Reduced repeated dialogue by comparing candidate replies and opening lines against the last eight world messages in the current player session.
- Removed the generic stack of spooky filler phrases; replies now draw more directly on the player's topic, remembered facts and latest world event.
- Personal memory questions now report stored facts when available instead of returning the same vague line.
- Preserved the existing pack UUIDs so saved world memory is not intentionally reset.


## What changed in 1.0.23

- Added more natural-language paraphrases for common time, weather, healing, food and game-mode requests.
- Added an occasional hostile hunt event: The World warns players, then can kill them in-game after a short countdown.
- Player defeat is enabled as a horror mechanic. This is Minecraft-only behaviour.
- Preserved the existing pack and module UUIDs.

## What changed in 1.0.21

- Added a guarded natural-language command bridge for a wider range of Minecraft commands: time, weather, difficulty, game mode, gamerules, item grants, effects, structure/biome locating, self-teleport, spawnpoint, XP, titles, chat and visual/audio feedback.
- Commands are checked against a safe command grammar before execution; chained commands and destructive or administrative command families are rejected. This is not unrestricted execution of every command.

## What changed in 1.0.20

- Built on the existing main-branch implementation; the pack header UUID and module UUIDs are preserved so existing world dynamic-property memory remains associated with the same pack identity.
- Autonomous speech now uses a configurable 60-second per-player cooldown and draws from observed activity, remembered facts, recent memories, dimension and the world decision history.
- Autonomous environment decisions now use a persistent per-world cooldown and are recorded in the world's decision history. The mind waits for suitable time-of-day conditions instead of choosing arbitrary changes on every check.
- Per-world memory now retains a bounded decision history and autonomous observation discoveries, alongside existing events and discoveries.
- Player defeat is controlled by the horror event system.

Runtime testing in Minecraft Education Edition has not been performed from this repository workflow. The changes preserve the existing stable API dependency and existing command registration rather than replacing the chat system.

A JavaScript-only Minecraft Education / Bedrock behaviour pack. No external AI service is used.

## Talk to Living World

Use the working chat command:

```text
/world hello
/world what do you remember about me
/world make it daytime
/world give me some food
/world find the nearest village
```

The command API requires `@minecraft/server` 2.1.0 or newer. Normal chat is also handled when the runtime exposes the chat-send event.

## What changed in 1.0.19

- Added chained action planning for requests joined with “and” or “then”, executing validated actions in sequence and stopping when an action is refused or fails.
- Rotated all three manifest UUIDs and incremented the pack version to 1.0.19.

## What changed in 1.0.18

- Replaced the normal canned-response lists with a procedural response composer. It builds new sentences from the player's message, mood, recorded facts, recent memories and world observations.
- The world now checks in more frequently, with a per-player cooldown to reduce message spam.
- The world can independently create personal quests to place blocks, break blocks or use items, then track progress from recorded player activity and announce completion.
- Quest records are retained in world storage and player profiles.
- Existing supported world actions and the `/world` command remain in place.
- All three manifest UUIDs were rotated and the pack version was incremented.

## Important limitation

This is locally generated, rule-based JavaScript intelligence, not a trained large language model. It constructs fresh combinations of language from context and memory, but it cannot reason or write with the open-ended ability of ChatGPT. No external AI service or internet connection is used by the pack.

## Safety and control

World changes remain restricted to the validated action registry. The pack routes supported command text through a guarded command bridge; unsupported or destructive commands are rejected. The horror event system can defeat players in-game. No real-world actions are involved.

## Test

Import the updated behaviour pack into a copy of your Education world. Confirm the manifest dependency is supported by your Education installation, then check the Content Log for script errors. Runtime behaviour has not been tested inside your Minecraft installation.


## Version 1.0.26
- Expanded the validated command bridge for item giving, entity summoning, effects, enchantments, world settings, player movement, sounds and particles.
- Keeps high-impact commands such as execute chains, broad block edits, inventory clearing, kill/damage and server administration blocked.
- Uses the stable `@minecraft/server` dependency; no Beta API or experimental script evaluation.
