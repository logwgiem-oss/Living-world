# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## Talk normally in chat

Living World now attempts to listen to ordinary player chat automatically. Open chat, type a message, and send it normally. You do not need `/scriptevent` or a prefix.

The chat router first checks for `world.afterEvents.chatSend`, then for `world.beforeEvents.chatSend`. Microsoft currently documents chat-send events as pre-release. If your Education runtime exposes them only as experimental APIs, enable the **Beta APIs** experiment in the world settings. The script checks whether the event exists and reports the result in the Content Log. Minecraft Education V26.33 does not guarantee that this experimental event is exposed, so if the Content Log says `This runtime does not expose chatSend`, ordinary chat listening is not available in that runtime; the script cannot safely invent an event that the game does not provide.

A script-event fallback is retained for testing on runtimes without the chat event:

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

The manifest declares `@minecraft/server` `2.4.0` and minimum engine version `1.21.130`. These are the pack's baseline dependencies; ordinary chat listening still depends on whether the installed Education runtime exposes the pre-release chat event.
