import User from "../models/User.js";
import { uploadImage } from "../config/cloudinary.js";

const PUBLIC_FIELDS = "-email -saved"; // other users should not see your email or saved posts

// GET /api/users/:username
export const getProfile = async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select(PUBLIC_FIELDS);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
};

// GET /api/users/:username/followers  -> people who follow this user
export const getFollowers = async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).populate("followers", "name username avatar");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.followers);
};

// GET /api/users/:username/following  -> people this user follows
export const getFollowing = async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).populate("following", "name username avatar");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.following);
};

// PUT /api/users/profile  (form-data: name, bio, avatar)
export const updateProfile = async (req, res) => {
  const { name, bio } = req.body;
  const user = req.user;

  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (req.file) user.avatar = await uploadImage(req.file);

  await user.save();
  res.json(user);
};

// POST /api/users/:id/follow  -> follow if not following, unfollow if already following
export const toggleFollow = async (req, res) => {
  const me = req.user;
  if (me._id.equals(req.params.id)) {
    return res.status(400).json({ message: "You cannot follow yourself" });
  }

  const otherUser = await User.findById(req.params.id);
  if (!otherUser) return res.status(404).json({ message: "User not found" });

  const isFollowing = me.following.includes(otherUser._id);
  if (isFollowing) {
    me.following.pull(otherUser._id);
    otherUser.followers.pull(me._id);
  } else {
    me.following.push(otherUser._id);
    otherUser.followers.push(me._id);
  }

  await Promise.all([me.save(), otherUser.save()]);
  res.json({ following: !isFollowing });
};

// GET /api/users/search?q=priya
export const searchUsers = async (req, res) => {
  const text = (req.query.q || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // make search text safe
  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [{ name: { $regex: text, $options: "i" } }, { username: { $regex: text, $options: "i" } }],
  })
    .select(PUBLIC_FIELDS)
    .limit(20);
  res.json(users);
};

// GET /api/users/suggested  -> people I don't follow yet
export const getSuggestedUsers = async (req, res) => {
  const users = await User.find({
    _id: { $nin: [...req.user.following, req.user._id] },
  })
    .select(PUBLIC_FIELDS)
    .limit(5);
  res.json(users);
};
