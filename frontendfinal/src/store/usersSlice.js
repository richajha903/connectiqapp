import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./api";
import { logout, toggleFollow, updateProfile } from "./authSlice";

// ---------- API calls ----------

// GET /api/users/:username
export const fetchProfile = createAsyncThunk("users/fetchProfile", async (username) => {
  const res = await api.get(`/users/${username}`);
  return res.data;
});

// GET /api/users/search?q=...
export const searchUsers = createAsyncThunk("users/searchUsers", async (text) => {
  const res = await api.get(`/users/search?q=${encodeURIComponent(text)}`);
  return res.data;
});

// GET /api/users/suggested
export const fetchSuggested = createAsyncThunk("users/fetchSuggested", async () => {
  const res = await api.get("/users/suggested");
  return res.data;
});

// ---------- Slice ----------

const initialState = {
  profile: null, // the profile page being viewed
  profileNotFound: false,
  searchResults: [], // Explore page
  suggested: [], // Home "Suggested for you"
};

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.profile = null;
        state.profileNotFound = false;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.profileNotFound = true;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      })
      .addCase(fetchSuggested.fulfilled, (state, action) => {
        state.suggested = action.payload;
      })
      // Follow / unfollow -> update the follower count on screen
      .addCase(toggleFollow.fulfilled, (state, action) => {
        const { userId, following, myId } = action.payload;
        const people = [state.profile, ...state.searchResults].filter((person) => person?._id === userId);
        people.forEach((person) => {
          person.followers = following ? [...person.followers, myId] : person.followers.filter((id) => id !== myId);
        });
      })
      // I edited my profile while looking at it
      .addCase(updateProfile.fulfilled, (state, action) => {
        if (state.profile?._id === action.payload._id) state.profile = action.payload;
      })
      .addCase(logout, () => initialState);
  },
});

export default usersSlice.reducer;
