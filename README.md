# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI service is used. The behaviour pack combines phrase-based language understanding, intent detection, player memory, personality, relationships, world observation, autonomous speech, events and an allowlisted action system.

## Talk to Living World

Use the custom chat command:

```text
/world hello
/world what do you remember about me
/world make it daytime
/world give me some food
```

The command is registered as `livingworld:world`. Minecraft's custom-command system provides the short chat alias `/world` as well as the namespaced form. The message is passed into the same conversation engine used by the normal chat listener.

The command currently accepts up to eight space-separated words because Bedrock custom commands have an eight-parameter limit. Keep `/world` requests concise; ordinary chat remains available when the runtime exposes the chat-send event. The pack also listens for ordinary chat through `world.afterEvents.chatSend` or `world.beforeEvents.chatSend` when the installed runtime exposes those events.

## Autonomous speech

Living World can also start conversations without being prompted. Its autonomy scheduler periodically observes the world and may send a spontaneous message to an online player. This is controlled by `enableAutonomy` and the timing settings in `scripts/config.js`.

## What it can do

The conversation engine recognises implemented language patterns and supported requests such as food, healing, time, weather, fog, player game mode, difficulty and Keep Inventory. It can remember selected player-provided facts, track interactions and respond according to its current rules and relationship state.

This is scripted intelligence, not a trained language model. It does not understand every possible sentence, and it cannot safely or reliably perform every possible Minecraft action. Requests are limited to actions explicitly implemented in the action registry and checked by the world rules.

## Install and test

Import the behaviour pack into Minecraft Education and activate it in a test world. The current manifest targets `@minecraft/server` `2.0.0-beta`; the user's Education installation must expose that module version for this build to load. Actual runtime compatibility still needs to be confirmed in the target world. Check the Content Log if the pack reports an import, module, or script error.

The fog action requires the configured resource-pack fog identifier. Test changes in a copy of your world.
