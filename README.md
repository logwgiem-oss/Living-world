# Living World

Self-contained JavaScript intelligence for Minecraft Bedrock 1.21.130. No external AI, API, model or server: the brain is implemented in scripts using language patterns, intent classification, memory, personality, decisions, rules, observation, events and an allowlisted action registry.

This is rule-based game intelligence, not a trained language model. It understands patterns implemented in its vocabulary and rules; extend those to support more ways of speaking.

Install: download the repository ZIP, place the behavior pack in the Bedrock development behavior_packs folder, activate it in a test world, and inspect the content log.

Example phrases: hello; are you there?; give me food; I'm hungry; heal me; make it day; make it night; stop the rain; make it rain; make it storm; bring back the fog; I like building castles.

Chat utilities: !world help, !world status, !world memory, !world laws, !world actions, !world remember <text>, !world propose <rule>, !world quest <title>.

Limits: Bedrock scripts cannot control every internal feature. Only supported APIs and allowlisted actions are available. !world is a chat fallback, not a custom slash command. Natural language understanding is deterministic and needs more patterns to cover more phrases. The fog action requires the configured resource-pack fog identifier. Test in a copy of your world.