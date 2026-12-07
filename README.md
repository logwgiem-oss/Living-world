# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## API compatibility and normal chat

Release 1.0.6 requests `@minecraft/server` `1.14.0-beta`. The stable `1.14.0` dependency does not expose the pre-release chat-send event; the beta-track dependency is required for the chat listener.

Open chat, type normally, and send your message. No prefix or `/scriptevent` is intended for everyday conversation. The script tries `world.afterEvents.chatSend` first, then `world.beforeEvents.chatSend`. If only the before-event exists, conversation processing is deferred with `system.run` so world actions do not run inside the read-only callback.

The chat event is still a pre-release API. Education runtimes may expose a different API surface from retail Bedrock. On startup, check the Content Log for `NORMAL CHAT LISTENER ACTIVE`. If it instead reports `NORMAL CHAT LISTENER NOT AVAILABLE`, the runtime has not exposed the event and ordinary chat cannot be intercepted by this pack on that build. No runtime test has yet confirmed the event in Education 26.33.

Diagnostic fallback only:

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
