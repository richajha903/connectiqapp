import Conversation, { findConversation } from "../models/Conversation.js";
import Message from "../models/Message.js";
import Post from "../models/Post.js";
import { emitToUser } from "../socket/socket.js";

// For a shared post, send its photo, caption and author's username (to show a small preview)
const SHARED_POST = { path: "post", select: "image caption user", populate: { path: "user", select: "username" } };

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

  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).populate(SHARED_POST);
  res.json(messages);
};

// POST /api/chat/:userId  (body: text, postId)  -> send a message (postId = share a post)
export const sendMessage = async (req, res) => {
  const { text = "", postId } = req.body;
  const receiverId = req.params.userId;
  if (!text.trim() && !postId) return res.status(400).json({ message: "Message cannot be empty" });
  if (postId && !(await Post.exists({ _id: postId }))) return res.status(404).json({ message: "Post not found" });

  // First message? Create the conversation
  let conversation = await findConversation(req.user._id, receiverId);
  if (!conversation) {
    conversation = await Conversation.create({ participants: [req.user._id, receiverId] });
  }

  const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text, post: postId });
  await message.populate(SHARED_POST);

  conversation.lastMessage = message._id;
  await conversation.save();

  // Real-time: deliver to the receiver instantly (if online)
  emitToUser(receiverId, "newMessage", message);

  res.status(201).json(message);
};
