import Conversation, { findConversation } from "../models/Conversation.js";
import Message from "../models/Message.js";
import { emitToUser } from "../socket/socket.js";

// GET /api/chat  -> my chat list (left side of the Chat page)
export const getConversations = async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .sort({ updatedAt: -1 })
    .populate("participants", "name username avatar")
    .populate("lastMessage");

  // For each chat, send the OTHER person as "user"
  const chatList = conversations.map((chat) => ({
    _id: chat._id,
    user: chat.participants.find((person) => !person._id.equals(req.user._id)),
    lastMessage: chat.lastMessage,
    updatedAt: chat.updatedAt,
  }));

  res.json(chatList);
};

// GET /api/chat/:userId  -> all messages between me and this user
export const getMessages = async (req, res) => {
  const conversation = await findConversation(req.user._id, req.params.userId);
  if (!conversation) return res.json([]); // no chat yet

  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 });
  res.json(messages);
};

// POST /api/chat/:userId  (body: text)  -> send a message
export const sendMessage = async (req, res) => {
  const { text } = req.body;
  const receiverId = req.params.userId;
  if (!text?.trim()) return res.status(400).json({ message: "Message cannot be empty" });

  // First message? Create the conversation
  let conversation = await findConversation(req.user._id, receiverId);
  if (!conversation) {
    conversation = await Conversation.create({ participants: [req.user._id, receiverId] });
  }

  const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text });

  conversation.lastMessage = message._id;
  await conversation.save();

  // Real-time: deliver to the receiver instantly (if online)
  emitToUser(receiverId, "newMessage", message);

  res.status(201).json(message);
};
