# Living World — integrated reasoning build

Local Minecraft Bedrock behavior-pack prototype. It observes players, stores separate history in each saved world, speaks, remembers facts, forms changing opinions, creates and tracks quests, changes selected world conditions, and can refuse requests.

Import the mcpack, activate the Behavior Pack in a new test world, then use /livingworld:world hello or /scriptevent livingworld:chat hello if normal chat interception is unavailable. Use !world help for in-game commands.

Implemented: Script API v2 startup sequencing; player profiles and activity tracking; per-world mood, personality baseline, laws, events, discoveries and decisions; offline symbolic reasoning grounded in saved records; autonomous observations and speech; quests; natural-language action parsing and Minecraft command bridge. The no-kill restriction remains.

Important limitation: this build does not contain a neural language model. It uses an offline symbolic/rule-based reasoning engine. A real neural model needs a compatible inference runtime, bundled weights and performance testing on Windows and iPhone. The candidate runtime previously investigated depends on Beta APIs and script evaluation, so compatibility with stable Education V26.33 cannot be claimed.

No player-killing action or hostile mob ambush is implemented. Creative-to-Survival intervention is rare and can be disabled with allowCreativeIntrusion in scripts/config.js. This source has not been tested in Minecraft from this environment; test in a disposable world and inspect Settings > Creator > Content Log if anything fails.
