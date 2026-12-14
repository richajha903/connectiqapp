import Post from "../models/Post.js";
import User from "../models/User.js";
import { uploadImage } from "../config/cloudinary.js";

const AUTHOR_FIELDS = "name username avatar"; // only what the UI needs

// POST /api/posts  (form-data: image, caption)
export const createPost = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Please select an image" });

  const image = await uploadImage(req.file);
  const post = await Post.create({ user: req.user._id, image, caption: req.body.caption });

  await post.populate("user", AUTHOR_FIELDS);
  res.status(201).json(post);
};

// GET /api/posts/feed  -> my posts + posts of people I follow, newest first
export const getFeed = async (req, res) => {
  const posts = await Post.find({ user: { $in: [...req.user.following, req.user._id] } })
    .sort({ createdAt: -1 })
    .populate("user", AUTHOR_FIELDS)
    .populate("comments.user", AUTHOR_FIELDS);
  res.json(posts);
};

// GET /api/posts/explore  -> latest posts from everyone (Explore page)
export const getExplorePosts = async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(9);
  res.json(posts);
};

// GET /api/posts/user/:username
export const getUserPosts = async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if (!user) return res.status(404).json({ message: "User not found" });

  const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });
  res.json(posts);
};

// DELETE /api/posts/:id  -> only the owner can delete
export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!post.user.equals(req.user._id)) {
    return res.status(403).json({ message: "You can only delete your own posts" });
  }

  await post.deleteOne();
  res.json({ message: "Post deleted" });
};

// POST /api/posts/:id/like  -> like if not liked, unlike if already liked
export const toggleLike = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  const isLiked = post.likes.includes(req.user._id);
  if (isLiked) post.likes.pull(req.user._id);
  else post.likes.push(req.user._id);

  await post.save();
  res.json({ liked: !isLiked, likes: post.likes.length });
};

// POST /api/posts/:id/comment  (body: text)
export const addComment = async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });

  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  post.comments.push({ user: req.user._id, text });
  await post.save();
  await post.populate("comments.user", AUTHOR_FIELDS);

  res.status(201).json(post.comments.at(-1)); // the new comment
};
