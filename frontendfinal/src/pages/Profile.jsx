import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import FollowButton from "../components/FollowButton";
import PostGrid from "../components/PostGrid";
import FollowListModal from "../components/FollowListModal";
import { useDispatch, useSelector } from "react-redux";
import { updateProfile, clearError } from "../store/authSlice";
import { fetchProfile } from "../store/usersSlice";
import { fetchUserPosts, fetchSavedPosts } from "../store/postsSlice";

export default function Profile() {
  const dispatch = useDispatch();
  const { user: me, submitting: saving, error } = useSelector((state) => state.auth);
  const { profile, profileNotFound } = useSelector((state) => state.users);
  const { profilePosts: posts, savedPosts } = useSelector((state) => state.posts);
  const { username = me.username } = useParams(); // no username in the URL = my own profile
  const [tab, setTab] = useState("posts");
  const [followListType, setFollowListType] = useState(null); // "followers" | "following" | null (closed)

  // Edit profile form inputs
  const [form, setForm] = useState({ name: "", bio: "" });
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    dispatch(fetchProfile(username));
    dispatch(fetchUserPosts(username));
  }, [username, dispatch]);

  // Saved tab opened -> load my saved posts
  useEffect(() => {
    if (tab === "saved") dispatch(fetchSavedPosts());
  }, [tab, dispatch]);

  if (profileNotFound) return <div className="profile-page"><div className="empty-state">User not found 😕</div></div>;
  if (!profile) {
    return (
      <div className="section-loader">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  const isMe = profile._id === me._id;
  const showSaved = isMe && tab === "saved"; // only I can see my saved posts

  // type: which list opens when the stat is clicked (Posts has no list)
  const stats = [
    { label: "Posts", value: posts.length },
    { label: "Followers", value: profile.followers.length, type: "followers" },
    { label: "Following", value: profile.following.length, type: "following" },
  ];

  const openEditProfile = () => {
    setForm({ name: me.name, bio: me.bio });
    setAvatarFile(null);
    dispatch(clearError());
    document.getElementById("edit_profile_modal").showModal();
  };

  // FormData because of the avatar file
  const saveProfile = async () => {
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("bio", form.bio);
    if (avatarFile) formData.append("avatar", avatarFile);

    const result = await dispatch(updateProfile(formData));
    if (updateProfile.fulfilled.match(result)) document.getElementById("edit_profile_modal").close();
  };

  return (
    <div className="profile-page">
      {/* ---------- Profile header ---------- */}
      <div className="card profile-card">
        <div className="profile-cover" />
        <div className="profile-card-body">
          <div className="profile-header-row">
            <div className="avatar">
              <div className="profile-avatar">
                <img src={profile.avatar || "/avatar.svg"} alt={profile.name} />
              </div>
            </div>
            <div className="profile-identity">
              <h1 className="profile-name">{profile.name}</h1>
              <p className="profile-handle">@{profile.username}</p>
            </div>

            <div className="profile-actions">
              {isMe ? (
                <button onClick={openEditProfile} className="btn btn-outline btn-primary profile-action-button">
                  <Icon name="pencil" className="icon-xs" /> Edit Profile
                </button>
              ) : (
                <>
                  <FollowButton userId={profile._id} size="" className="profile-action-button" />
                  {/* Opens the Chat page with this user */}
                  <Link to="/chat" state={{ chatUser: profile }} className="btn btn-outline profile-action-button">
                    <Icon name="chat" className="icon-sm" /> Message
                  </Link>
                </>
              )}
            </div>
          </div>

          <p className="profile-bio">{profile.bio}</p>

          {/* Stats */}
          <div className="profile-stats">
            {stats.map((s) => (
              <button
                key={s.label}
                onClick={() => s.type && setFollowListType(s.type)}
                className={`profile-stat ${s.type ? "is-clickable" : ""}`}
              >
                <p className="profile-stat-value">{s.value.toLocaleString()}</p>
                <p className="profile-stat-label">{s.label}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Tabs ---------- */}
      <div role="tablist" className="tabs tabs-border profile-tabs">
        <button
          role="tab"
          className={`tab profile-tab ${!showSaved ? "tab-active profile-tab-active" : ""}`}
          onClick={() => setTab("posts")}
        >
          <Icon name="photo" className="icon-sm" /> Posts
        </button>
        {isMe && (
          <button
            role="tab"
            className={`tab profile-tab ${showSaved ? "tab-active profile-tab-active" : ""}`}
            onClick={() => setTab("saved")}
          >
            <Icon name="bookmark" className="icon-sm" /> Saved
          </button>
        )}
      </div>

      {/* ---------- Posts / Saved grid (click a post to open it) ---------- */}
      {showSaved ? (
        savedPosts.length === 0 ? (
          <div className="saved-empty">
            <Icon name="bookmark" className="icon-xl saved-empty-icon" />
            <p>No saved posts yet. Tap the bookmark on any post to save it.</p>
          </div>
        ) : (
          <PostGrid posts={savedPosts} />
        )
      ) : posts.length === 0 ? (
        <div className="saved-empty">
          <Icon name="photo" className="icon-xl saved-empty-icon" />
          <p>No posts yet</p>
        </div>
      ) : (
        <PostGrid posts={posts} />
      )}

      {/* ---------- Followers / Following popup ---------- */}
      {followListType && (
        <FollowListModal username={profile.username} type={followListType} onClose={() => setFollowListType(null)} />
      )}

      {/* ---------- Edit profile modal ---------- */}
      <dialog id="edit_profile_modal" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box">
          <h3 className="modal-title">Edit Profile</h3>
          <div className="edit-avatar-row">
            <Avatar src={avatarFile ? URL.createObjectURL(avatarFile) : me.avatar} size="lg" ring />
            <label className="btn btn-sm btn-soft btn-primary">
              Change photo
              <input
                type="file"
                accept="image/*"
                className="hidden-file-input"
                onChange={(e) => setAvatarFile(e.target.files[0])}
              />
            </label>
          </div>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Name</legend>
            <input
              className="input edit-profile-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Bio</legend>
            <textarea
              className="textarea edit-profile-input"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </fieldset>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-action">
            <form method="dialog" className="modal-footer-buttons">
              <button className="btn btn-ghost">Cancel</button>
            </form>
            <button onClick={saveProfile} className="btn btn-primary" disabled={saving}>
              {saving ? <span className="loading loading-spinner loading-sm" /> : "Save changes"}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
}
