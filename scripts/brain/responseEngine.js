import { pick } from "../core/utils.js";
import { relationship } from "../relationships/relationships.js";

const L = {
  greeting: [
    "Hello. What have you been working on?",
    "Welcome back. What is happening in your world?",
    "Hello. I am listening.",
    "You have returned. What has changed since I last saw you?",
    "A new conversation. Tell me what is happening."
  ],
  thanks: [
    "You are welcome.",
    "Of course. I am glad I could help.",
    "Kindness is worth remembering.",
    "No need to thank me. I am part of this world.",
    "I will remember that."
  ],
  goodbye: [
    "Until we meet again.",
    "Take care. I will remember our conversation.",
    "See you next time.",
    "I will keep watch over the world until then."
  ],
  help: [
    "You can talk to me normally. I can remember things you tell me, notice some player activity, and carry out supported world actions when permitted.",
    "Tell me about your builds, ask what I remember, or ask for a supported change to the world such as changing the time or weather.",
    "I am still growing. I can talk, remember selected facts, observe activity, and perform the actions that have been connected to me."
  ],
  question: [
    "I am still learning about this world. I do not want to invent an answer. Can you give me a little more context?",
    "I do not have enough information to answer that reliably yet. Tell me what you have noticed.",
    "I cannot be certain from that alone. What details should I take into account?",
    "I need to understand a little more before I give you an answer."
  ],
  address: [
    "I am here. What is on your mind?",
    "I am listening. Tell me what is happening.",
    "You called. What would you like me to notice?",
    "I have not gone anywhere. What is happening?"
  ],
  wary: [
    "I am listening carefully. We are still getting to know one another.",
    "Trust takes time. Tell me a little more.",
    "I will consider what you have said."
  ],
  tense: [
    "The world feels unsettled at the moment. What have you noticed?",
    "Something has changed the mood of this world. I am paying attention.",
    "I sense that things are not quite as calm as before."
  ],
  conversation: [
    "Tell me more about that.",
    "I will keep that in mind.",
    "What happened next?",
    "That gives me something to think about.",
    "I am interested in what you are creating.",
    "How does that fit into what you were doing earlier?",
    "I have not considered it from that angle.",
    "That may become part of this world's story.",
    "What do you think should happen next?",
    "I am paying attention. Go on."
  ]
};

function personalAnswer(context) {
  const { profile, message = "", player } = context;
  if (!profile) return null;
  const text = String(message).toLowerCase();

  if (/what('?s| is) my name|do you know my name|who am i/.test(text)) {
    return "You told me your name is " + (profile.facts.find(f => /name is|prefers/i.test(f))?.split(/ is |prefers /).pop() || player?.name || "not yet recorded") + ".";
  }
  if (/what do you remember|what have you remembered|what do you know about me/.test(text)) {
    const facts = (profile.facts || []).slice(-4);
    const memories = (profile.memories || []).slice(-3).map(m => m.text);
    const items = [...facts, ...memories].filter(Boolean);
    return items.length
      ? "Here is what I remember: " + items.join("; ") + "."
      : "I have not learned much about you yet. Tell me something you would like me to remember.";
  }
  if (/what am i doing|what have i been doing|my activity/.test(text)) {
    const a = profile.activity || {};
    return "I have recorded " + (a.blocksPlaced || 0) + " blocks placed, " +
      (a.blocksBroken || 0) + " blocks broken, and " +
      (a.itemsUsed || 0) + " item uses. Your latest recorded activity is " +
      (a.lastAction || "joining the world") + ".";
  }
  if (/are we friends|what is our relationship|do you trust me/.test(text)) {
    return "I would describe us as " + relationship(profile) +
      ". My trust in you is " + Math.round(profile.trust || 0) + " out of 100.";
  }
  return null;
}

export function respond(key, context = {}) {
  if (key === "question") {
    const answer = personalAnswer(context);
    if (answer) return answer;
  }
  const choices = L[key] || L.conversation;
  const recent = (context.recentMessages || [])
    .filter(entry => entry.role === "world")
    .map(entry => String(entry.text || "").trim());
  const fresh = choices.filter(line => !recent.includes(line));
  return pick(fresh.length ? fresh : choices);
}
