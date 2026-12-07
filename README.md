# Living World

Self-contained JavaScript intelligence for Minecraft Bedrock 1.21.130. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## Important: enable chat support

The Minecraft chat-send Script API event is marked pre-release in the API documentation. In the world settings, enable the **Beta APIs** experiment, then deactivate and reactivate the behavior pack or reload the world. Without a chat event, the join greeting can still appear while ordinary chat messages receive no response. Check the Content Log for a clear `CHAT IS NOT AVAILABLE` warning. Depending on the API build, the pack may use the after-chat event fallback; in that mode `!world` commands can remain visible in chat.

## Player awareness

The pack stores each player profile under their Bedrock player ID and refreshes the username. It records block placements, block breaking, item use and entity hits. Periodic observations record the player name, dimension, approximate coordinates, health, movement and sneaking state. Use `!world who`, `!world observe` and `!world activity` to inspect these systems.

## Supported controls

Natural-language patterns currently include food, healing, time, weather, fog, player game mode, difficulty and Keep Inventory. `!world actions` lists registered actions. Chat commands include `!world help`, `status`, `memory`, `laws`, `quests`, `remember <text>`, `propose <rule>` and `quest <title>`.

The optional in-game self-defeat action is disabled by default (`allowPlayerDefeat:false` in `scripts/config.js`). If enabled, it only targets the requesting player and requires maximum trust. The world can refuse requests based on trust and laws. An optional, mild mischief feature (`enableMischief:true`) can apply a two-second Slowness prank only to a very distrusted player (trust 5 or lower), with a 30-minute cooldown; it is off by default. Players can rebuild trust over time through positive interactions.

## Install and limits

Download the repository ZIP, place the behavior pack in the Bedrock development behavior_packs folder, activate it in a test world, and inspect the content log. This is deterministic scripted intelligence, not a trained language model. Only validated actions are executable; arbitrary command strings and every possible command combination are deliberately not accepted. Bedrock scripts cannot control every internal game feature. `!world` is a chat fallback, not a custom slash command. The fog action requires the configured resource-pack fog identifier. Test in a copy of your world.