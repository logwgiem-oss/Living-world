# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI service is used. The behaviour pack combines phrase-based language understanding, intent detection, player memory, personality, relationships, world observation, autonomous speech, events and an allowlisted action system.

## Talk to Living World

Use the short chat alias:

```text
/world hello
/world what do you remember about me
/world make it daytime
/world give me some food
/world give me diamonds
/world give me 64 oak planks
/world find the nearest village
/world surprise me with a prank
```

Minecraft requires the registered custom command to have a namespace (`livingworld:world`), and Bedrock also exposes its short chat alias as `/world`. The command uses up to eight short word parameters and passes them to the conversation engine. The namespaced form `/livingworld:world` is also available. Normal chat is also handled when the runtime exposes the chat-send event.

The command API requires `@minecraft/server` 2.1.0 or newer. This release declares stable version 2.1.0 in the manifest.

## Autonomous speech

Living World can also start conversations without being prompted. Its autonomy scheduler periodically observes the world, may send a spontaneous message to an online player, and can independently choose a low-impact world change (rain, clear weather, daytime or sunset) with a cooldown. This is controlled by `enableAutonomy` and the timing settings in `scripts/config.js`.

## What it can do

The intent system now parses general item requests into Minecraft item identifiers and bounded amounts, supports structure searches through Bedrock's locate command, and includes harmless surprise actions. Examples include asking for diamonds, a stack of oak planks, or the nearest village. The exact item or structure still has to be a valid identifier supported by the active Minecraft version. It can remember selected player-provided facts, track interactions and respond according to its current rules and relationship state.

This is still local scripted intelligence, not a trained language model. It interprets common natural-language request patterns and turns validated requests into supported Minecraft actions; it does not understand every possible sentence or have unrestricted control over every game system. Requests are limited to actions explicitly implemented in the action registry and checked by the world rules.

## Install and test

Import the behaviour pack into Minecraft Education and activate it in a test world. The current manifest targets stable `@minecraft/server` `2.1.0`; the Education installation must expose that module version for this build to load. Actual runtime compatibility still needs to be confirmed in the target world. Check the Content Log if the pack reports an import, module, or script error.

The fog action requires the configured resource-pack fog identifier. Test changes in a copy of your world.
