# Living World

A JavaScript-only Minecraft Education / Bedrock behaviour pack. No external AI service is used.

## Native AI foundation — 1.0.20

This branch adds a deterministic, offline symbolic reasoning core in `scripts/brain/reasoningCore.js`. It classifies common conversational intents and forms answers from player facts, memory, relationship state, world mood, time/weather observations and recent context. The response engine uses it for high-confidence topics and retains the existing fallback for less certain messages.

This is a first native reasoning layer, not a trained neural language model. It does not have open-ended language understanding. The architecture is deliberately compatible with ordinary JavaScript and the existing stable `@minecraft/server` 2.1.0 dependency: no Beta API, `script_eval`, external service or network access is added.

## Talk to Living World

Use the working chat command:

```text
/world hello
/world who are you
/world how are you
/world what is happening in this world
/world what do you remember about me
/world make it daytime
```

The command API requires `@minecraft/server` 2.1.0 or newer. Normal chat is also handled when the runtime exposes the chat-send event.

## Compatibility and testing

The manifest retains `@minecraft/server` 2.1.0 and the existing `/world` command. Test this branch in a copy of your Education world and check the Content Log for script errors. This branch has not yet been tested inside Minecraft Education V26.33.

## Safety and control

World changes remain restricted to the validated action registry. The pack does not execute arbitrary text as a Minecraft command and does not implement player-killing or lethal punishment.
