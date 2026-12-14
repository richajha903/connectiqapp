import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import FollowButton from "../components/FollowButton";
import { searchUsers } from "../store/usersSlice";
import { fetchExplorePosts } from "../store/postsSlice";

export default function Explore() {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.searchResults);
  const trending = useSelector((state) => state.posts.explorePosts);
  const onlineUsers = useSelector((state) => state.chat.onlineUsers);
  const isOnline = (id) => onlineUsers.includes(id);
  const [search, setSearch] = useState("");

  // Search waits 300ms after typing stops
  useEffect(() => {
    const timer = setTimeout(() => dispatch(searchUsers(search)), 300);
    return () => clearTimeout(timer);
  }, [search, dispatch]);

  useEffect(() => {
    dispatch(fetchExplorePosts());
  }, [dispatch]);

  return (
    <div className="page-container">
      <h1 className="page-title">Explore</h1>
      <p className="page-subtitle">Discover people and follow what inspires you</p>

      {/* Search */}
      <label className="input search-bar">
        <Icon name="search" className="icon-sm search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="Search by name or username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {/* People */}
      <h2 className="section-title">People</h2>
      {users.length === 0 ? (
        <div className="empty-state">{search ? `No users found for "${search}" 🔍` : "No other users yet 👀"}</div>
      ) : (
        <div className="people-grid">
          {users.map((u) => (
            <div key={u._id} className="card person-card">
              <div className="card-body person-card-body">
                <Link to={`/profile/${u.username}`}>
                  <Avatar src={u.avatar} size="lg" online={isOnline(u._id)} ring />
                </Link>
                <Link to={`/profile/${u.username}`} className="person-name">
                  {u.name}
                </Link>
                <p className="user-handle">@{u.username}</p>
                <p className="person-bio">{u.bio}</p>
                <p className="person-followers">{u.followers.length.toLocaleString()} followers</p>
                <FollowButton userId={u._id} className="person-follow-button" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <>
          <h2 className="section-title">Trending posts 🔥</h2>
          <div className="trending-grid">
            {trending.map((post) => (
              <img key={post._id} src={post.image} alt="trending" className="trending-image" />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
