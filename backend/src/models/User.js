import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 150 },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    saved: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }], // bookmarked posts
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Never send the password to the frontend
userSchema.set("toJSON", {
  transform: (doc, user) => {
    delete user.password;
    return user;
  },
});

export default mongoose.model("User", userSchema);
