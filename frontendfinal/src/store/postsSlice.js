import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./api";
import { logout } from "./authSlice";

// ---------- API calls ----------

// GET /api/posts/feed
export const fetchFeed = createAsyncThunk("posts/fetchFeed", async () => {
  const res = await api.get("/posts/feed");
  return res.data;
});

// GET /api/posts/explore
export const fetchExplorePosts = createAsyncThunk("posts/fetchExplorePosts", async () => {
  const res = await api.get("/posts/explore");
  return res.data;
});

// GET /api/posts/user/:username
export const fetchUserPosts = createAsyncThunk("posts/fetchUserPosts", async (username) => {
  const res = await api.get(`/posts/user/${username}`);
  return res.data;
});

// GET /api/posts/saved  -> my saved posts
export const fetchSavedPosts = createAsyncThunk("posts/fetchSavedPosts", async () => {
  const res = await api.get("/posts/saved");
  return res.data;
});

// GET /api/posts/:id  -> one post (shared link page)
export const fetchPost = createAsyncThunk("posts/fetchPost", async (postId) => {
  const res = await api.get(`/posts/${postId}`);
  return res.data;
});

// POST /api/posts  (FormData: image, caption)
export const createPost = createAsyncThunk("posts/createPost", async (formData) => {
  const res = await api.post("/posts", formData);
  return res.data;
});

// DELETE /api/posts/:id
export const deletePost = createAsyncThunk("posts/deletePost", async (postId) => {
  await api.delete(`/posts/${postId}`);
  return postId;
});

// POST /api/posts/:id/like  -> like or unlike
export const toggleLike = createAsyncThunk("posts/toggleLike", async (postId, { getState }) => {
  const res = await api.post(`/posts/${postId}/like`);
  return { postId, liked: res.data.liked, myId: getState().auth.user._id };
});

// POST /api/posts/:id/comment
export const addComment = createAsyncThunk("posts/addComment", async ({ postId, text }) => {
  const res = await api.post(`/posts/${postId}/comment`, { text });
  return { postId, comment: res.data };
});

// ---------- Slice ----------

const initialState = {
  feed: [],
  feedLoading: true,
  explorePosts: [],
  profilePosts: [],
  profileUsername: "", // whose posts are in profilePosts
  savedPosts: [],
  singlePost: null, // the post on the /post/:id page
  singlePostNotFound: false,
  creating: false,
  createError: "",
};

// The same post can be in many lists (feed, profile, explore, saved...) -> find it in all of them
const findPost = (state, postId) =>
  [...state.feed, ...state.profilePosts, ...state.explorePosts, ...state.savedPosts, state.singlePost].filter(
    (post) => post?._id === postId
  );

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    clearCreateError: (state) => {
      state.createError = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.feedLoading = true;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.feed = action.payload;
        state.feedLoading = false;
      })
      .addCase(fetchExplorePosts.fulfilled, (state, action) => {
        state.explorePosts = action.payload;
      })
      .addCase(fetchUserPosts.pending, (state, action) => {
        state.profilePosts = [];
        state.profileUsername = action.meta.arg;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.profilePosts = action.payload;
      })
      .addCase(fetchSavedPosts.fulfilled, (state, action) => {
        state.savedPosts = action.payload;
      })
      .addCase(fetchPost.pending, (state) => {
        state.singlePost = null;
        state.singlePostNotFound = false;
      })
      .addCase(fetchPost.fulfilled, (state, action) => {
        state.singlePost = action.payload;
      })
      .addCase(fetchPost.rejected, (state) => {
        state.singlePostNotFound = true;
      })
      // Create post: show it at the top of the feed (and on my profile)
      .addCase(createPost.pending, (state) => {
        state.creating = true;
        state.createError = "";
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.creating = false;
        state.feed.unshift(action.payload);
        if (state.profileUsername === action.payload.user.username) state.profilePosts.unshift({ ...action.payload });
      })
      .addCase(createPost.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.error.message;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.feed = state.feed.filter((post) => post._id !== action.payload);
        state.profilePosts = state.profilePosts.filter((post) => post._id !== action.payload);
        state.explorePosts = state.explorePosts.filter((post) => post._id !== action.payload);
        state.savedPosts = state.savedPosts.filter((post) => post._id !== action.payload);
        if (state.singlePost?._id === action.payload) state.singlePostNotFound = true;
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, liked, myId } = action.payload;
        findPost(state, postId).forEach((post) => {
          post.likes = liked ? [...post.likes, myId] : post.likes.filter((id) => id !== myId);
        });
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        findPost(state, postId).forEach((post) => post.comments.push(comment));
      })
      .addCase(logout, () => initialState);
  },
});

export const { clearCreateError } = postsSlice.actions;
export default postsSlice.reducer;
