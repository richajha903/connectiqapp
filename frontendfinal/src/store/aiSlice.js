import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./api";
import { openChat, sendMessage } from "./chatSlice";

// ---------- API calls (backend uses Groq AI) ----------

// POST /api/ai/caption  -> AI Caption Generator
export const generateCaptions = createAsyncThunk("ai/generateCaptions", async ({ keywords, tone }) => {
  const res = await api.post("/ai/caption", { keywords, tone });
  return res.data.captions;
});

// POST /api/ai/smart-reply/:userId  -> Smart Reply
export const fetchSmartReplies = createAsyncThunk("ai/fetchSmartReplies", async ({ userId, tone }) => {
  const res = await api.post(`/ai/smart-reply/${userId}`, { tone });
  return res.data.replies;
});

// POST /api/ai/summarize/:userId  -> AI Conversation Summarizer
// Returns { title, description, other: { point, role }, you: { point, role }, takeaways, status, tone }
export const summarizeChat = createAsyncThunk("ai/summarizeChat", async (userId) => {
  const res = await api.post(`/ai/summarize/${userId}`);
  return res.data;
});

// ---------- Slice ----------

const aiSlice = createSlice({
  name: "ai",
  initialState: {
    captions: [],
    replies: [],
    summary: null, // AI chat summary (null = not shown)
    loading: "", // "captions" | "replies" | "summary" | ""
    captionError: "", // shown in Create Post
    chatError: "", // shown in Chat
  },
  reducers: {
    clearCaptions: (state) => {
      state.captions = [];
      state.captionError = "";
    },
    clearSummary: (state) => {
      state.summary = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Captions
      .addCase(generateCaptions.pending, (state) => {
        state.loading = "captions";
        state.captionError = "";
      })
      .addCase(generateCaptions.fulfilled, (state, action) => {
        state.loading = "";
        state.captions = action.payload;
      })
      .addCase(generateCaptions.rejected, (state, action) => {
        state.loading = "";
        state.captionError = action.error.message;
      })
      // Smart replies
      .addCase(fetchSmartReplies.pending, (state) => {
        state.loading = "replies";
        state.chatError = "";
      })
      .addCase(fetchSmartReplies.fulfilled, (state, action) => {
        state.loading = "";
        state.replies = action.payload;
      })
      .addCase(fetchSmartReplies.rejected, (state, action) => {
        state.loading = "";
        state.chatError = action.error.message;
      })
      // Summary
      .addCase(summarizeChat.pending, (state) => {
        state.loading = "summary";
        state.chatError = "";
      })
      .addCase(summarizeChat.fulfilled, (state, action) => {
        state.loading = "";
        state.summary = action.payload;
      })
      .addCase(summarizeChat.rejected, (state, action) => {
        state.loading = "";
        state.chatError = action.error.message;
      })
      // New chat opened -> clear old AI results. Message sent -> clear replies.
      .addCase(openChat.pending, (state) => {
        state.replies = [];
        state.summary = null;
        state.chatError = "";
      })
      .addCase(sendMessage.fulfilled, (state) => {
        state.replies = [];
      });
  },
});

export const { clearCaptions, clearSummary } = aiSlice.actions;
export default aiSlice.reducer;
