import mongoose from "mongoose";

// One conversation = a chat between two users
const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
  },
  { timestamps: true }
);

const Conversation = mongoose.model("Conversation", conversationSchema);

// Helper: find the chat between two users (used by chat + AI controllers)
export const findConversation = (userA, userB) =>
  Conversation.findOne({ participants: { $all: [userA, userB] } });

export default Conversation;
