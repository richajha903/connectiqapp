import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, default: "", trim: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post" }, // a shared post (optional)
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
