import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./api";
import { socket } from "./socket";
import { logout } from "./authSlice";

// ---------- API calls ----------

// GET /api/chat  -> my chat list
export const fetchChats = createAsyncThunk("chat/fetchChats", async () => {
  const res = await api.get("/chat");
  return res.data;
});

// GET /api/chat/:userId  -> open a chat and load its messages
export const openChat = createAsyncThunk("chat/openChat", async (chatUser) => {
  const res = await api.get(`/chat/${chatUser._id}`);
  return res.data;
});

// POST /api/chat/:userId  -> backend saves it and sends it to the receiver with Socket.IO
export const sendMessage = createAsyncThunk("chat/sendMessage", async ({ userId, text }, { dispatch }) => {
  const res = await api.post(`/chat/${userId}`, { text });
  dispatch(fetchChats()); // update "last message" in the list
  return res.data;
});

// Share a post with one or more people (it is sent as a chat message to each of them)
export const sharePostInChat = createAsyncThunk("chat/sharePostInChat", async ({ postId, userIds, text }, { dispatch }) => {
  await Promise.all(userIds.map((userId) => api.post(`/chat/${userId}`, { postId, text })));
  dispatch(fetchChats());
});

// ---------- Real-time (Socket.IO) ----------

export const connectSocket = () => (dispatch) => {
  socket.auth = { token: localStorage.getItem("token") };
  socket.connect();

  socket.on("getOnlineUsers", (ids) => dispatch(setOnlineUsers(ids)));
  socket.on("newMessage", (message) => {
    dispatch(messageReceived(message));
    dispatch(fetchChats());
  });
  socket.on("typing", (userId) => dispatch(setTyping({ userId, typing: true })));
  socket.on("stopTyping", (userId) => dispatch(setTyping({ userId, typing: false })));
};

// Tell the other person "I am typing..." / "I stopped typing"
export const startTyping = (toUserId) => socket.emit("typing", toUserId);
export const stopTyping = (toUserId) => socket.emit("stopTyping", toUserId);

export const disconnectSocket = () => () => {
  socket.off("getOnlineUsers");
  socket.off("newMessage");
  socket.off("typing");
  socket.off("stopTyping");
  socket.disconnect();
};

// ---------- Slice ----------

const initialState = {
  chats: [],
  activeUser: null, // the person I'm chatting with
  messages: [],
  onlineUsers: [], // ids of online users
  typingUsers: [], // ids of users typing to me right now
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    // New message from Socket.IO: show it if that chat is open
    messageReceived: (state, action) => {
      const { sender } = action.payload;
      if (sender === state.activeUser?._id) state.messages.push(action.payload);
      state.typingUsers = state.typingUsers.filter((id) => id !== sender); // they sent it, so they stopped typing
    },
    setTyping: (state, action) => {
      const { userId, typing } = action.payload;
      state.typingUsers = state.typingUsers.filter((id) => id !== userId);
      if (typing) state.typingUsers.push(userId);
    },
    closeChat: (state) => {
      state.activeUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.chats = action.payload;
      })
      .addCase(openChat.pending, (state, action) => {
        state.activeUser = action.meta.arg;
        state.messages = [];
      })
      .addCase(openChat.fulfilled, (state, action) => {
        state.messages = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        if (action.meta.arg.userId === state.activeUser?._id) state.messages.push(action.payload);
      })
      .addCase(logout, () => initialState);
  },
});

export const { setOnlineUsers, messageReceived, setTyping, closeChat } = chatSlice.actions;
export default chatSlice.reducer;
