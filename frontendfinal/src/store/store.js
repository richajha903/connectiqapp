import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import usersReducer from "./usersSlice";
import postsReducer from "./postsSlice";
import chatReducer from "./chatSlice";
import aiReducer from "./aiSlice";

// One central store for the whole app
const store = configureStore({
  reducer: {
    auth: authReducer, // logged-in user, login/signup/edit profile
    users: usersReducer, // profile page, search, suggestions
    posts: postsReducer, // feed, explore, profile posts, likes, comments
    chat: chatReducer, // chat list, messages, online users (Socket.IO)
    ai: aiReducer, // AI captions, smart replies, chat summary
  },
});

export default store;
