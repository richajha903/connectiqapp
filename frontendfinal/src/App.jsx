import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe } from "./store/authSlice";
import { connectSocket, disconnectSocket } from "./store/chatSlice";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import PostPage from "./pages/PostPage";

export default function App() {
  const dispatch = useDispatch();
  const { user, checkingLogin } = useSelector((state) => state.auth);
  const userId = user?._id;

  // On page reload: get the logged-in user (if a token is saved)
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // After login: connect Socket.IO (real-time chat). Logout: disconnect.
  useEffect(() => {
    if (!userId) return;
    dispatch(connectSocket());
    return () => dispatch(disconnectSocket());
  }, [userId, dispatch]);

  // Wait until we know if the user is logged in
  if (checkingLogin) {
    return (
      <div className="page-loader">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Auth pages: logged-in users go to Home */}
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />

      {/* App pages: only for logged-in users */}
      <Route element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="/post/:id" element={<PostPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
