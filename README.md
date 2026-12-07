# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## API compatibility

This release targets the stable `@minecraft/server` API version `1.14.0`, matching the dependency version supplied for the user's working Education add-on. The manifest minimum engine version is `1.21.30`, the corresponding Bedrock product-version baseline in Microsoft's API versioning table.

## Talk normally in chat

Living World attempts to listen to ordinary player chat automatically. Open chat, type a message, and send it normally; no prefix or command is intended for everyday conversation.

The router checks for `world.afterEvents.chatSend` and then `world.beforeEvents.chatSend` at runtime. Important compatibility note: Microsoft documents these chat-send events as pre-release APIs, so a stable `1.14.0` dependency may not expose them. If neither event exists, the script logs that chat listening is unavailable and retains the script-event bridge as a diagnostic fallback. The exact behaviour must be verified in the target Minecraft Education runtime; the dependency version alone cannot guarantee chat-event availability.

Fallback for testing only:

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
