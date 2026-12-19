import Post from "../models/Post.js";
import User from "../models/User.js";
import { uploadImage } from "../config/cloudinary.js";

const AUTHOR_FIELDS = "name username avatar"; // only what the UI needs

// Adds the author and the comment authors (name, username, avatar) to posts
const withAuthors = (query) => query.populate("user", AUTHOR_FIELDS).populate("comments.user", AUTHOR_FIELDS);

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
  const posts = await withAuthors(Post.find({ user: { $in: [...req.user.following, req.user._id] } }).sort({ createdAt: -1 }));
  res.json(posts);
};

// GET /api/posts/explore  -> latest posts from everyone (Explore page)
export const getExplorePosts = async (req, res) => {
  const posts = await withAuthors(Post.find().sort({ createdAt: -1 }).limit(9));
  res.json(posts);
};

// GET /api/posts/user/:username
export const getUserPosts = async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if (!user) return res.status(404).json({ message: "User not found" });

  const posts = await withAuthors(Post.find({ user: user._id }).sort({ createdAt: -1 }));
  res.json(posts);
};

// GET /api/posts/saved  -> posts I bookmarked
export const getSavedPosts = async (req, res) => {
  const posts = await withAuthors(Post.find({ _id: { $in: req.user.saved } }).sort({ createdAt: -1 }));
  res.json(posts);
};

// GET /api/posts/:id  -> one post (used by shared links: /post/:id)
export const getPost = async (req, res) => {
  const post = await withAuthors(Post.findById(req.params.id));
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json(post);
};

// DELETE /api/posts/:id  -> only the owner can delete
export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!post.user.equals(req.user._id)) {
    return res.status(403).json({ message: "You can only delete your own posts" });
  }

  await post.deleteOne();
  await User.updateMany({ saved: post._id }, { $pull: { saved: post._id } }); // remove it from everyone's Saved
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

// POST /api/posts/:id/save  -> save if not saved, unsave if already saved
export const toggleSave = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  const me = req.user;
  const isSaved = me.saved.includes(post._id);
  if (isSaved) me.saved.pull(post._id);
  else me.saved.push(post._id);

  await me.save();
  res.json({ saved: !isSaved });
};
