// Adds demo users, posts, follows, likes, comments and chats to MongoDB.
// Run: npm run seed      (safe to run again – it only replaces these demo users)
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/User.js";
import Post from "./src/models/Post.js";
import Conversation from "./src/models/Conversation.js";
import Message from "./src/models/Message.js";

const PASSWORD = "test123";
const photo = (id) => `https://images.unsplash.com/photo-${id}?w=700&h=700&fit=crop`;
const face = (path) => `https://randomuser.me/api/portraits/${path}.jpg`;

const demoUsers = [
  { name: "John Carter", username: "john", avatar: face("men/32"), bio: "Full-stack developer | Coffee + Code" },
  { name: "Max Fernandes", username: "max", avatar: face("men/45"), bio: "Traveller and mountain lover" },
  { name: "Anjali Sharma", username: "anjali", avatar: face("women/44"), bio: "Food blogger | Home chef" },
  { name: "Alex Thomas", username: "alex", avatar: face("men/22"), bio: "Street photographer | City stories" },
  { name: "Priya Verma", username: "priya", avatar: face("women/65"), bio: "UI/UX designer | Colours make me happy" },
  { name: "Aman Gupta", username: "aman", avatar: face("men/75"), bio: "Book reader | Learning every day" },
  { name: "Nikita Rao", username: "nikita", avatar: face("women/68"), bio: "Nature, flowers and sunsets" },
];

// [username, photo id, caption]
const demoPosts = [
  ["max", "1506905925346-21bda4d32df4", "Woke up above the clouds. Totally worth the 5 AM trek! #travel #mountains"],
  ["anjali", "1504674900247-0877df9cc836", "Sunday special: fresh homemade food. Recipe coming soon! #foodie"],
  ["john", "1498050108023-c5249f4df085", "Late-night coding session. Finally fixed that bug! #developer #mern"],
  ["priya", "1561070791-2526d30994b5", "New design project in progress. Colours, shapes and ideas! #uiux"],
  ["alex", "1477959858617-67f85cf4f1df", "City lights never get old. #citylife #photography"],
  ["max", "1507525428034-b723cf961d3e", "Beach day = best day. Sun, sand and calm waves. #beach"],
  ["john", "1495474472287-4d71bcdd2085", "Coffee first, code later. #morning #coffee"],
  ["nikita", "1448375240586-882707db888b", "Lost in the forest and loving it. #nature #peace"],
  ["nikita", "1470252649378-9c29740c9fa8", "Golden hour hits different. #sunset"],
  ["aman", "1512820790803-83ca734da794", "Weekend plan: books, tea and zero notifications. #reading"],
  ["alex", "1449824913935-59a10b8d2000", "Every street has a story. #streetphotography"],
  ["nikita", "1490750967868-88aa4486c946", "Spring is here and so are the flowers. #flowers"],
  ["priya", "1499951360447-b19be8fe80f5", "A clean desk = a clear mind. My workspace for today. #productivity"],
];

// who follows whom
const follows = {
  john: ["max", "anjali", "alex", "priya", "aman", "nikita"],
  max: ["john", "anjali", "nikita"],
  anjali: ["john", "priya", "nikita"],
  alex: ["john", "max", "priya"],
  priya: ["john", "anjali", "alex", "nikita"],
  aman: ["john", "priya"],
  nikita: ["max", "anjali", "priya"],
};

const comments = [
  "This is amazing!", "Love this", "Wow, great shot!", "So beautiful",
  "Need to try this!", "Goals!", "Nice one", "Adding this to my list",
];

// [user A, user B, messages: [sender, text]]
const demoChats = [
  ["john", "priya", [
    ["priya", "Hi John! Can you help me with a React doubt?"],
    ["john", "Sure Priya, tell me."],
    ["priya", "How do I share state between two pages?"],
    ["john", "Use Redux Toolkit – create a slice and use useSelector in both pages."],
    ["priya", "Got it, thanks a lot!"],
  ]],
  ["john", "max", [
    ["max", "Bro, that mountain trip was awesome!"],
    ["john", "Your photos are amazing. Next trip I am coming too."],
    ["max", "Deal! Planning for next month."],
  ]],
  ["anjali", "nikita", [
    ["anjali", "Nikita, your sunset post is so pretty!"],
    ["nikita", "Thank you! Your food post made me hungry."],
    ["anjali", "Come home this Sunday, I will cook for you."],
  ]],
];

const pick = (list, count) => [...list].sort(() => Math.random() - 0.5).slice(0, count);

await mongoose.connect(process.env.MONGO_URI);
console.log("Connected to MongoDB");

// 1. Remove old demo data (only these demo users and their content)
const emails = demoUsers.map((u) => `${u.username}@connectiq.com`);
const usernames = demoUsers.map((u) => u.username);
const old = await User.find({ $or: [{ email: { $in: emails } }, { username: { $in: usernames } }] });
const oldIds = old.map((u) => u._id);
const oldChats = await Conversation.find({ participants: { $in: oldIds } });
await Message.deleteMany({ conversation: { $in: oldChats.map((c) => c._id) } });
await Conversation.deleteMany({ _id: { $in: oldChats.map((c) => c._id) } });
await Post.deleteMany({ user: { $in: oldIds } });
await Post.updateMany({}, { $pull: { likes: { $in: oldIds }, comments: { user: { $in: oldIds } } } });
await User.updateMany({}, { $pull: { followers: { $in: oldIds }, following: { $in: oldIds } } });
await User.deleteMany({ _id: { $in: oldIds } });

// 2. Users (all with password test123)
const hashedPassword = await bcrypt.hash(PASSWORD, 10);
const created = await User.insertMany(
  demoUsers.map((u) => ({ ...u, email: `${u.username}@connectiq.com`, password: hashedPassword }))
);
const byName = Object.fromEntries(created.map((u) => [u.username, u]));

// 3. Follows
for (const [username, list] of Object.entries(follows)) {
  for (const other of list) {
    byName[username].following.push(byName[other]._id);
    byName[other].followers.push(byName[username]._id);
  }
}
await Promise.all(created.map((u) => u.save()));

// 4. Posts with likes and comments (spread over the last few days)
const HOUR = 60 * 60 * 1000;
const posts = demoPosts.map(([username, photoId, caption], i) => {
  const others = created.filter((u) => u.username !== username);
  const time = new Date(Date.now() - (i * 7 + 2) * HOUR);
  return {
    user: byName[username]._id,
    image: photo(photoId),
    caption,
    likes: pick(others, 2 + (i % 5)).map((u) => u._id),
    comments: pick(others, 1 + (i % 3)).map((u, j) => ({
      user: u._id,
      text: comments[(i + j) % comments.length],
      createdAt: new Date(time.getTime() + (j + 1) * HOUR),
    })),
    createdAt: time,
    updatedAt: time,
  };
});
await Post.insertMany(posts, { timestamps: false }); // keep our own createdAt

// 5. Chats
for (const [a, b, messages] of demoChats) {
  const conversation = await Conversation.create({ participants: [byName[a]._id, byName[b]._id] });
  let last;
  for (const [sender, text] of messages) {
    last = await Message.create({ conversation: conversation._id, sender: byName[sender]._id, text });
  }
  conversation.lastMessage = last._id;
  await conversation.save();
}

console.log(`Added ${created.length} users, ${posts.length} posts, ${demoChats.length} chats`);
console.log(`Login with any of: ${emails.join(", ")}  |  password: ${PASSWORD}`);
await mongoose.disconnect();
