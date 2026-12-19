import { createSlice, createAsyncThunk, isPending, isFulfilled, isRejected } from "@reduxjs/toolkit";
import api from "./api";

// ---------- API calls ----------

// POST /api/auth/login
export const login = createAsyncThunk("auth/login", async (form) => {
  const res = await api.post("/auth/login", form);
  localStorage.setItem("token", res.data.token);
  return res.data.user;
});

// POST /api/auth/signup
export const signup = createAsyncThunk("auth/signup", async (form) => {
  const res = await api.post("/auth/signup", form);
  localStorage.setItem("token", res.data.token);
  return res.data.user;
});

// GET /api/auth/me  -> on page reload, get the user with the saved token
export const fetchMe = createAsyncThunk(
  "auth/fetchMe",
  async () => {
    try {
      const res = await api.get("/auth/me");
      return res.data;
    } catch (message) {
      localStorage.removeItem("token"); // token expired
      throw message;
    }
  },
  { condition: () => Boolean(localStorage.getItem("token")) } // only run if a token is saved
);

// PUT /api/users/profile  (FormData: name, bio, avatar)
export const updateProfile = createAsyncThunk("auth/updateProfile", async (formData) => {
  const res = await api.put("/users/profile", formData);
  return res.data;
});

// POST /api/users/:id/follow  -> follow or unfollow
export const toggleFollow = createAsyncThunk("auth/toggleFollow", async (userId, { getState }) => {
  const res = await api.post(`/users/${userId}/follow`);
  return { userId, following: res.data.following, myId: getState().auth.user._id };
});

// POST /api/posts/:id/save  -> save or unsave a post (bookmark)
export const toggleSave = createAsyncThunk("auth/toggleSave", async (postId) => {
  const res = await api.post(`/posts/${postId}/save`);
  return { postId, saved: res.data.saved };
});

// Logout: remove the token and clear the user
export const logoutUser = () => (dispatch) => {
  localStorage.removeItem("token");
  dispatch(logout());
};

// ---------- Slice ----------

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    checkingLogin: Boolean(localStorage.getItem("token")), // true while we check the saved token
    submitting: false, // login / signup / edit profile form is sending
    error: "",
  },
  reducers: {
    logout: (state) => {
      state.user = null;
    },
    clearError: (state) => {
      state.error = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.checkingLogin = false;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.checkingLogin = false;
      })
      .addCase(toggleFollow.fulfilled, (state, action) => {
        const { userId, following } = action.payload;
        const list = state.user.following;
        state.user.following = following ? [...list, userId] : list.filter((id) => id !== userId);
      })
      .addCase(toggleSave.fulfilled, (state, action) => {
        const { postId, saved } = action.payload;
        const list = state.user.saved;
        state.user.saved = saved ? [...list, postId] : list.filter((id) => id !== postId);
      })
      // login, signup and updateProfile are all forms -> same loading + error handling
      .addMatcher(isPending(login, signup, updateProfile), (state) => {
        state.submitting = true;
        state.error = "";
      })
      .addMatcher(isFulfilled(login, signup, updateProfile), (state, action) => {
        state.submitting = false;
        state.user = action.payload;
      })
      .addMatcher(isRejected(login, signup, updateProfile), (state, action) => {
        state.submitting = false;
        state.error = action.error.message;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
