import Groq from "groq-sdk";
import Message from "../models/Message.js";
import { findConversation } from "../models/Conversation.js";

const MODEL = "openai/gpt-oss-20b"; // free Groq model (Llama models were removed by Groq)

// Sends a prompt to Groq AI and returns the answer as a list of lines
const askAI = async (prompt) => {
  if (!process.env.GROQ_API_KEY) throw new Error("AI is not set up yet. Add GROQ_API_KEY in the backend .env file");

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
  });

  return completion.choices[0].message.content
    .split("\n")
    .map((line) => line.replace(/^(\d+[.)]|[-*•])\s*/, "").replace(/^"|"$/g, "").trim()) // remove "1." "-" and quotes
    .filter(Boolean);
};

// Gets the last few messages between me and another user as plain text
const getChatText = async (me, otherUserId, limit) => {
  const conversation = await findConversation(me, otherUserId);
  if (!conversation) return "";

  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: -1 }).limit(limit);
  return messages
    .reverse() // oldest first
    .map((m) => `${m.sender.equals(me) ? "Me" : "Friend"}: ${m.text}`)
    .join("\n");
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
  const chatText = await getChatText(req.user._id, req.params.userId, 10);
  if (!chatText) return res.status(400).json({ message: "No messages to reply to" });

  const replies = await askAI(
    `Here is a chat:\n${chatText}\n
Suggest 3 short ${tone} replies "Me" could send next. Reply with only the 3 replies, one per line.`
  );
  res.json({ replies: replies.slice(0, 3) });
};

// POST /api/ai/summarize/:userId  -> AI Conversation Summarizer
export const summarizeChat = async (req, res) => {
  const chatText = await getChatText(req.user._id, req.params.userId, 50);
  if (!chatText) return res.status(400).json({ message: "No messages to summarize" });

  const summary = await askAI(
    `Summarize this chat in 3 to 5 short bullet points (key topics, decisions and to-dos):\n${chatText}\n
Reply with only the points, one per line.`
  );
  res.json({ summary });
};
