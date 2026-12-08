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
/world give me a stack of oak planks
/world find the nearest village
/world surprise me with a prank
```

Minecraft requires the registered custom command to have a namespace (`livingworld:world`), and Bedrock also exposes its short chat alias as `/world`. The command uses up to eight short word parameters and passes them to the conversation engine. The namespaced form `/livingworld:world` is also available. Normal chat is also handled when the runtime exposes the chat-send event.

The command API requires `@minecraft/server` 2.1.0 or newer. This release declares stable version 2.1.0 in the manifest.

## Autonomous speech

Living World can also start conversations without being prompted. Its autonomy scheduler periodically observes the world, may send a spontaneous message to an online player, and can independently choose a low-impact world change (rain, clear weather, daytime or sunset) with a cooldown. This is controlled by `enableAutonomy` and the timing settings in `scripts/config.js`.

## What it can do

Item requests are now matched against Minecraft's registered item types before becoming actions, rather than blindly turning any phrase into a guessed item ID. It supports common aliases such as diamonds, emeralds, gold, iron, wood and planks, and recognizes a requested stack as 64 items. Unknown item names are treated as conversation instead of being sent to the give command. Structure searches use a small allowlist of known structure phrases. Supported world actions include time and weather changes, game-mode changes, selected difficulty and gamerule changes, and harmless surprise effects.

Replies now have more variations and avoid selecting a line that Living World has used very recently in the same conversation. The conversation system already stores recent turns; this release begins using that history when choosing a reply.

This is still local scripted intelligence, not a trained language model. It interprets common natural-language request patterns and turns validated requests into supported Minecraft actions; it does not understand every possible sentence or have unrestricted control over every game system. Quests are currently stored records, not yet a full objective-tracking system, and autonomy still needs a deeper decision and event system.

## Install and test

Import the behaviour pack into Minecraft Education and activate it in a test world. The current manifest targets stable `@minecraft/server` `2.1.0`; the Education installation must expose that module version for this build to load. Actual runtime compatibility still needs to be confirmed in the target world. Check the Content Log if the pack reports an import, module, or script error.

The fog action requires the configured resource-pack fog identifier. Test changes in a copy of your world.
