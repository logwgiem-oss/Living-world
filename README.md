# Living World

A JavaScript-only Minecraft Education / Bedrock behaviour pack. No external AI service is used.

## Offline text generation — 1.0.20 branch

The pack now includes \`scripts/brain/textModel.js\`, a bundled statistical trigram language model. It builds next-token transition probabilities from an embedded dialogue corpus and the current world's saved facts, memories, topics and recorded events. It then samples the next token repeatedly to compose a reply. It does not select a complete prewritten response or use sentence templates.

This is a small statistical language model, not a neural transformer. Its vocabulary, grammar and reasoning are limited by its compact training corpus. It can produce new combinations of words, but may sometimes be repetitive or incoherent. The corpus and transition table are generated locally in JavaScript at runtime; no model download, network connection, Beta API, \`eval\` or \`script_eval\` is required.

The existing deterministic personal-record answers (such as the player's stored name, activity counters and trust score) remain direct database lookups. General conversation is generated token by token.

## Compatibility

The manifest retains \`@minecraft/server\` 2.1.0 and the existing stable-API target. The existing \`/world\` command is preserved. This branch has not yet been tested inside Minecraft Education V26.33.

## Test

Import the behaviour pack into a copy of your Education world. Try:

\`\`\`text
/world tell me what you think about this place
/world what should I do next
/world describe what you have noticed
/world I have been building a house near the river
/world what do you think of that
\`\`\`

Check the Content Log for script errors. Generated text quality is experimental.

## Safety and control

World changes remain restricted to the validated action registry. The pack does not execute arbitrary text as a Minecraft command and does not implement player-killing or lethal punishment.
