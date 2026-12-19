import Groq from "groq-sdk";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { findConversation } from "../models/Conversation.js";

const MODEL = "openai/gpt-oss-20b"; // free Groq model (Llama models were removed by Groq)

// Sends a prompt to Groq AI and returns its answer as text.
// json: true -> the AI must reply with a JSON object
const callAI = async (prompt, json = false) => {
  if (!process.env.GROQ_API_KEY) throw new Error("AI is not set up yet. Add GROQ_API_KEY in the backend .env file");

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    response_format: json ? { type: "json_object" } : undefined,
  });
  return completion.choices[0].message.content;
};

// Returns the AI answer as a list of lines (captions, smart replies)
const askAI = async (prompt) => {
  const answer = await callAI(prompt);
  return answer
    .split("\n")
    .map((line) => line.replace(/^(\d+[.)]|[-*•])\s*/, "").replace(/^"|"$/g, "").replace(/\*\*|`/g, "").trim()) // remove "1." "-" quotes and **bold**
    .filter(Boolean);
};

// Gets the last few messages between me and another user.
// Returns { text: "You: Hi\nPriya: Hello", otherName: "Priya", lastIsMine: false }
const getChat = async (me, otherUserId, limit) => {
  const otherUser = await User.findById(otherUserId);
  const conversation = await findConversation(me, otherUserId);
  if (!otherUser || !conversation) return { text: "" };

  const otherName = otherUser.name.split(" ")[0]; // first name, e.g. "Priya"
  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: -1 }).limit(limit);
  const lastIsMine = messages[0]?.sender.equals(me);

  const text = messages
    .reverse() // oldest first
    .map((m) => `${m.sender.equals(me) ? "You" : otherName}: ${m.text || "[shared a post]"}`)
    .join("\n");
  return { text, otherName, lastIsMine };
};

// POST /api/ai/caption  (body: keywords, tone)  -> AI Caption Generator
export const generateCaption = async (req, res) => {
  const { keywords, tone = "Friendly" } = req.body;
  if (!keywords?.trim()) return res.status(400).json({ message: "Please add some keywords" });

  const captions = await askAI(
    `Write 3 short ${tone} social media captions for a photo about: ${keywords}.
Add 1-2 emojis and 2 hashtags to each. Reply with only the 3 captions, one per line.`
  );
  res.json({ captions: captions.slice(0, 3) });
};

// POST /api/ai/smart-reply/:userId  (body: tone)  -> Smart Reply
export const smartReply = async (req, res) => {
  const { tone = "Friendly" } = req.body;
  const chat = await getChat(req.user._id, req.params.userId, 10);
  if (!chat.text) return res.status(400).json({ message: "No messages to reply to" });
  if (chat.lastIsMine) return res.status(400).json({ message: `Wait for ${chat.otherName} to reply first` });

  const replies = await askAI(
    `Here is a chat between You and ${chat.otherName}:\n${chat.text}\n
Suggest 3 short ${tone} replies "You" could send next to ${chat.otherName}. Reply with only the 3 replies, one per line.`
  );
  res.json({ replies: replies.slice(0, 3) });
};

// POST /api/ai/summarize/:userId  -> AI Conversation Summarizer (compact card)
// Returns { title, description, other: { point, role }, you: { point, role }, takeaways, status, tone }
export const summarizeChat = async (req, res) => {
  const chat = await getChat(req.user._id, req.params.userId, 50);
  if (!chat.text) return res.status(400).json({ message: "No messages to summarize" });

  const answer = await callAI(
    `Here is a chat between You and ${chat.otherName}:\n${chat.text}\n
Summarize it as a short JSON object exactly like this:
{
  "title": "1 emoji + short title, e.g. ☕ Coffee catch-up",
  "description": "one short sentence about the chat",
  "other": { "point": "1 emoji + the main thing ${chat.otherName} said or did (max 8 words)", "role": "2-4 words, e.g. Initiated the plan" },
  "you": { "point": "1 emoji + the main thing You said or did (max 8 words)", "role": "2-4 words, e.g. Responded positively" },
  "takeaways": ["2 or 3 very short key takeaways"],
  "status": [{ "label": "2-3 words, e.g. Saturday proposed", "done": true }, { "label": "e.g. Time pending", "done": false }],
  "tone": ["1 or 2 words with 1 emoji, e.g. 😊 Friendly", "Casual"]
}
"status" = what is decided (done: true) and what is still open (done: false). Write points without the person's name.`,
    true
  );

  const summary = JSON.parse(answer);
  res.json({
    title: summary.title || "Chat summary",
    description: summary.description || "",
    other: { point: summary.other?.point || "", role: summary.other?.role || "" },
    you: { point: summary.you?.point || "", role: summary.you?.role || "" },
    takeaways: summary.takeaways || [],
    status: summary.status || [],
    tone: summary.tone || [],
  });
};
