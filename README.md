# Living World

Self-contained JavaScript intelligence for Minecraft Education / Bedrock. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary; add phrases and intent rules to broaden its understanding.

## Minecraft Education Edition chat

Education Edition supports released/stable Bedrock scripting APIs, but the normal Bedrock chat-send Script API events are pre-release. This pack therefore does **not** rely on `world.beforeEvents.chatSend` or `world.afterEvents.chatSend`. It uses the stable `system.afterEvents.scriptEventReceive` bridge instead.

Enable cheats/commands in a test world and use the following command in chat (replace the username with your exact in-game name):

```text
/scriptevent livingworld:chat YOUR_USERNAME|hello, Living World
```

To ask for an action, use ordinary language after the separator:

```text
/scriptevent livingworld:chat YOUR_USERNAME|please give me bread
/scriptevent livingworld:chat YOUR_USERNAME|make it daytime
```

For the `!world` tools, use:

```text
/scriptevent livingworld:command YOUR_USERNAME|status
/scriptevent livingworld:command YOUR_USERNAME|help
```

The username is needed because script-event commands may not identify the player who typed them in every runtime. The script checks that the named player is currently online before responding. The command bridge uses the stable script-event receive API documented by Microsoft. Ordinary unprefixed chat is not intercepted in this Education-compatible build; the script-event command is the supported input method.

## Player awareness

The pack stores each player profile under their Bedrock player ID and refreshes the username. It records block placements, block breaking, item use and entity hits. Periodic observations record the player name, dimension, approximate coordinates, health, movement and sneaking state.

## Supported controls

Natural-language patterns currently include food, healing, time, weather, fog, player game mode, difficulty and Keep Inventory. Use the script-event command bridge above to send requests. The `!world` tools include `help`, `status`, `activity`, `who`, `observe`, `memory`, `laws`, `quests`, `remember <text>`, `propose <rule>` and `quest <title>`.

The optional in-game self-defeat action is disabled by default (`allowPlayerDefeat:false` in `scripts/config.js`). If enabled, it only targets the requesting player and requires maximum trust. The world can refuse requests based on trust and laws. An optional, mild mischief feature (`enableMischief:true`) can apply a two-second Slowness prank only to a very distrusted player (trust 5 or lower), with a 30-minute cooldown; it is off by default. Players can rebuild trust over time through positive interactions.

## Install and limits

Import the behavior pack into Minecraft Education and activate it in a test world. This is deterministic scripted intelligence, not a trained language model. Only validated actions are executable; arbitrary command strings and every possible command combination are deliberately not accepted. Bedrock scripts cannot control every internal game feature. The fog action requires the configured resource-pack fog identifier. Test in a copy of your world. The manifest currently declares `@minecraft/server` 2.4.0 and minimum engine version 1.21.130; if your Education app is older than that, the manifest must be adjusted to your installed version.
