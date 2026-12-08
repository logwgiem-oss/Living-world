import { system } from "@minecraft/server";
import {
  loadProfile, saveProfile, remember, addFact
} from "../memory/playerMemory.js";
import { detectIntent } from "./intent.js";
import { decide } from "./decisionEngine.js";
import { respond } from "./responseEngine.js";
import { voice, updateMood } from "../personality/personality.js";
import { requestAction } from "../actions/worldController.js";
import { tellPlayer } from "../communication/messenger.js";
import { getWorldState } from "../memory/worldMemory.js";
import { adjustTrust } from "../relationships/relationships.js";
import { topicOf } from "./language.js";
import { contextFor, addContext } from "./context.js";

function learn(player, profile, message) {
  const patterns = [
    [/my name is ([a-z0-9_]{2,16})/i, value => "Player says their name is " + value[1]],
    [/call me ([a-z0-9_]{2,16})/i, value => "Player prefers " + value[1]],
    [/i (?:like|love) (.+)/i, value => "Player likes " + value[1]],
    [/i am building (.+)/i, value => "Player is building " + value[1]],
    [/im building (.+)/i, value => "Player is building " + value[1]],
    [/remember that (.+)/i, value => "Player asked me to remember: " + value[1]]
  ];

  for (const [pattern, makeFact] of patterns) {
    const match = message.match(pattern);
    if (match) {
      addFact(player, profile, makeFact(match));
      return;
    }
  }
}

export function handleConversation(player, message) {
  if (!player || typeof message !== "string") return;

  const profile = loadProfile(player);
  const session = contextFor(player.id);
  const tick = system.currentTick;

  profile.interactionCount = (profile.interactionCount || 0) + 1;
  profile.lastInteraction = Date.now();

  learn(player, profile, message);

  const intent = detectIntent(message);
  const decision = decide(intent, profile);
  addContext(player.id, "player", message, tick);
  updateMood(profile, getWorldState().mood);

  if (decision.kind === "action") {
    const result = requestAction(player, profile, decision.action, decision.options);
    tellPlayer(player, result.message);
    remember(
      player,
      profile,
      "Requested " + decision.action + ": " + (result.ok ? "approved" : "refused"),
      "request",
      2
    );
    saveProfile(player, profile);
    return;
  }

  session.lastReply = tick;

  if (intent.type === "question" || intent.type === "conversation") {
    const topic = topicOf(intent.parsed);
    profile.topics = profile.topics || [];
    profile.topics.push(topic);
    profile.topics = profile.topics.slice(-10);
    session.lastTopic = topic;
    remember(player, profile, "Discussed " + topic, "topic", 1);
  }

  if (intent.type === "greeting") adjustTrust(player, profile, 1, "greeting");
  if (intent.type === "thanks") adjustTrust(player, profile, 1, "gratitude");

  const line = respond(decision.key, {
    player,
    profile,
    message,
    intent,
    recentMessages: session.messages.slice(-6),
    worldState: getWorldState()
  });
  const spoken = voice(
    intent.type === "greeting" ? player.name + ", " + line : line,
    profile
  );

  tellPlayer(player, spoken);
  addContext(player.id, "world", spoken, tick);
  saveProfile(player, profile);
}
