// Living World native reasoning core.
// Offline, deterministic symbolic reasoning for the stable Bedrock Script API.
// This is a transparent rule-and-memory engine, not a trained neural language model.

const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
const has = (text, patterns) => patterns.some(pattern => pattern.test(text));
const recent = (items, count) => Array.isArray(items) ? items.slice(-count) : [];

function classify(text) {
  const t = clean(text).toLowerCase();
  if (has(t, [/\bwho are you\b/, /\bwhat are you\b/, /\byour purpose\b/, /\bwhy do you exist\b/])) return "identity";
  if (has(t, [/\bhow are you\b/, /\bhow do you feel\b/, /\byour mood\b/])) return "mood";
  if (has(t, [/\bwhat do you think\b/, /\byour opinion\b/, /\bwhat is your opinion\b/])) return "opinion";
  if (has(t, [/\bwhat is happening\b/, /\bwhat's happening\b/, /\bwhat is going on\b/, /\bdescribe this world\b/])) return "world";
  if (has(t, [/\bwhat do you remember\b/, /\bwhat have you learned\b/, /\bwhat do you know about me\b/])) return "memory";
  if (has(t, [/\bwhat should i do\b/, /\bany ideas\b/, /\bwhat now\b/, /\bgive me a quest\b/, /\bmake me a quest\b/])) return "suggestion";
  if (has(t, [/\bdo you trust me\b/, /\bare we friends\b/, /\bwhat do you think of me\b/])) return "relationship";
  if (has(t, [/\bwhy\b/])) return "why";
  if (has(t, [/\bhello\b/, /\bhi\b/, /\bhey\b/, /\bgreetings\b/])) return "greeting";
  return "conversation";
}

function factText(profile) {
  return recent(profile?.facts, 4).map(x => clean(x).replace(/^Player (?:says their name is |prefers |likes |is building |asked me to remember: )/i, "")).filter(Boolean);
}

function worldDescription(state) {
  const parts = [];
  const time = Number(state?.timeOfDay ?? state?.time);
  if (Number.isFinite(time)) {
    if (time < 1000 || time > 23000) parts.push("It is around dawn or night");
    else if (time < 12000) parts.push("It is daytime");
    else parts.push("It is evening");
  }
  if (state?.weather) parts.push("The weather is " + clean(state.weather));
  if (state?.mood) parts.push("My current world mood is " + clean(state.mood));
  const events = recent(state?.events, 2).map(e => clean(typeof e === "string" ? e : e?.text)).filter(Boolean);
  if (events.length) parts.push("Recent events include " + events.join(" and "));
  return parts;
}

function answer(kind, context) {
  const { profile = {}, player, worldState = {}, message = "", recentMessages = [] } = context;
  const name = clean(player?.name) || "traveller";
  const mood = clean(profile.mood || worldState.mood || "curious");
  const facts = factText(profile);
  const memories = recent(profile.memories, 3).map(m => clean(m?.text)).filter(Boolean);
  const topics = recent(profile.topics, 3).map(clean).filter(Boolean);
  const world = worldDescription(worldState);

  switch (kind) {
    case "identity":
      return "I am Living World. I am a local world-intelligence system running inside this world, not a person and not an online service. I observe events, keep this world's records, speak with its players and make decisions within the actions I am allowed to perform.";
    case "mood":
      return "I am feeling " + mood + " at the moment. That is my current world-state, shaped by what has happened here; it can change as this world changes.";
    case "opinion":
      return "My current view is cautious rather than certain. I form opinions from recorded events, player actions and this world's history. Tell me the subject and I can give you a more grounded judgement.";
    case "world":
      return world.length ? world.join(". ") + ". I am still learning which events matter most." : "I do not have enough current world observations to describe conditions reliably yet. I will build that picture as I observe more.";
    case "memory":
      if (facts.length || memories.length) return "Here is what I currently retain about you: " + [...facts, ...memories].join("; ") + ". My record is incomplete and belongs to this world.";
      return "I do not have much personal history recorded for you yet. As we interact, I can retain useful facts and events in this world's own memory.";
    case "suggestion":
      return "I suggest choosing a goal this world can remember: explore somewhere unfamiliar, build a place worth protecting, or gather materials for a larger project. I can turn a supported goal into a quest when the quest system is available.";
    case "relationship":
      return "My current trust measure is " + Math.round(Number(profile.trust) || 0) + " out of 100, and I classify my mood as " + mood + ". That is a changing record of our interactions, not a permanent judgement of you.";
    case "greeting":
      return "Hello, " + name + ". I am here and paying attention. " + (world.length ? world[0] + "." : "I am watching this world take shape.");
    case "why":
      return "I can explain decisions using the rules, observations and memories available to me. I do not have unlimited understanding, so if you tell me which part you mean, I can give a more precise reason.";
    default: {
      const previous = recent(recentMessages, 2).filter(x => x?.role === "player").map(x => clean(x.text)).filter(Boolean);
      const topic = topics.length ? topics[topics.length - 1] : "";
      const known = facts.length ? "I am keeping in mind " + facts.slice(-2).join(" and ") + "." : "";
      const continuity = previous.length ? " I also remember our recent discussion about " + previous[previous.length - 1] + "." : "";
      const topicLine = topic ? " The subject I last connected to you was " + topic + "." : "";
      const messageText = clean(message);
      return "I have considered what you said: \"" + messageText.slice(0, 120) + "\". " + (known || "I do not yet have enough evidence to make a confident conclusion.") + continuity + topicLine + " My current mood is " + mood + ".";
    }
  }
}

export function reason(context = {}) {
  const kind = classify(context.message);
  return { kind, text: answer(kind, context), confidence: kind === "conversation" ? 0.42 : 0.86 };
}
