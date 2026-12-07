# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## API compatibility

Release 1.0.7 restores the stable `@minecraft/server` `1.14.0` dependency. The previous `1.14.0-beta` dependency could prevent the pack from loading in worlds where Beta APIs are not enabled or supported. This release uses the stable dependency so the behavior pack can start again in the Education environment that accepts 1.14.0.

## Talk normally in chat

The chat router checks for `world.afterEvents.chatSend` and then `world.beforeEvents.chatSend` at runtime. These chat-send events are pre-release APIs and are not part of the stable 1.14.0 surface. Therefore, ordinary chat listening is **not guaranteed** in this stable-only build. If the Education runtime exposes either event anyway, Living World will use it; otherwise the Content Log reports that the chat listener is unavailable.

A script-event diagnostic fallback remains available:

```text
/scriptevent livingworld:chat YOUR_USERNAME|hello, Living World
/scriptevent livingworld:command YOUR_USERNAME|status
```

## Player awareness

The pack stores each player profile under their Bedrock player ID and refreshes the username. It records block placements, block breaking, item use and entity hits. Periodic observations record the player name, dimension, approximate coordinates, health, movement and sneaking state.

## Supported controls

Natural-language patterns currently include food, healing, time, weather, fog, player game mode, difficulty and Keep Inventory. The `!world` tools include `help`, `status`, `activity`, `who`, `observe`, `memory`, `laws`, `quests`, `remember <text>`, `propose <rule>` and `quest <title>`.

The optional in-game self-defeat action is disabled by default (`allowPlayerDefeat:false` in `scripts/config.js`). If enabled, it only targets the requesting player and requires maximum trust. The world can refuse requests based on trust and laws. An optional, mild mischief feature (`enableMischief:true`) can apply a two-second Slowness prank only to a very distrusted player (trust 5 or lower), with a 30-minute cooldown; it is off by default. Players can rebuild trust over time through positive interactions.

## Install and limits

Import the behavior pack into Minecraft Education and activate it in a test world. This is deterministic scripted intelligence, not a trained language model. Only validated actions are executable; arbitrary command strings and every possible command combination are deliberately not accepted. Bedrock scripts cannot control every internal game feature. The fog action requires the configured resource-pack fog identifier. Test in a copy of your world.
