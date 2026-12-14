import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Icon from "./Icon";
import Avatar from "./Avatar";
import { toggleLike, addComment, deletePost } from "../store/postsSlice";
import { timeAgo } from "../utils/format";

export default function PostCard({ post }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [saved, setSaved] = useState(false);
  const [newComment, setNewComment] = useState("");

  const liked = post.likes.includes(user._id);
  const isMine = post.user._id === user._id;

  const handleLike = () => dispatch(toggleLike(post._id));

  const handleComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    dispatch(addComment({ postId: post._id, text: newComment }));
    setNewComment("");
  };

  const handleDelete = () => {
    if (confirm("Delete this post?")) dispatch(deletePost(post._id));
  };

  return (
    <article className="card post-card">
      {/* Header */}
      <div className="post-header">
        <Link to={`/profile/${post.user.username}`}>
          <Avatar src={post.user.avatar} ring />
        </Link>
        <div className="post-author">
          <Link to={`/profile/${post.user.username}`} className="user-name-link">
            {post.user.name}
          </Link>
          <p className="user-handle">@{post.user.username} · {timeAgo(post.createdAt)}</p>
        </div>

        {isMine && (
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-ghost btn-sm btn-circle">
              <Icon name="more" />
            </button>
            <ul tabIndex={0} className="dropdown-content menu post-menu">
              <li>
                <a onClick={handleDelete} className="post-menu-delete">
                  <Icon name="trash" className="icon-xs" /> Delete
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Image (double click to like ❤️) */}
      <figure onDoubleClick={() => !liked && handleLike()} className="post-image-wrapper">
        <img src={post.image} alt="post" className="post-image" />
      </figure>

      <div className="post-body">
        {/* Actions */}
        <div className="post-actions">
          <button onClick={handleLike} className="btn btn-ghost btn-sm btn-circle">
            <Icon name="heart" filled={liked} className={`icon post-like-icon ${liked ? "is-liked" : ""}`} />
          </button>
          <button className="btn btn-ghost btn-sm btn-circle">
            <Icon name="chat" />
          </button>
          <button className="btn btn-ghost btn-sm btn-circle">
            <Icon name="send" />
          </button>
          <button onClick={() => setSaved(!saved)} className="btn btn-ghost btn-sm btn-circle post-save-button">
            <Icon name="bookmark" filled={saved} className={`icon post-save-icon ${saved ? "is-saved" : ""}`} />
          </button>
        </div>

        <p className="post-stats">
          {post.likes.length.toLocaleString()} likes · {post.comments.length} comments
        </p>
        {post.caption && (
          <p className="post-caption">
            <span className="post-username">{post.user.username}</span>
            {post.caption}
          </p>
        )}

        {/* Comments */}
        <ul className="comment-list">
          {post.comments.map((c) => (
            <li key={c._id} className="comment-item">
              <span className="post-username">{c.user.username}</span>
              {c.text}
            </li>
          ))}
        </ul>
      </div>

      {/* Add comment */}
      <form onSubmit={handleComment} className="comment-form">
        <input
          className="input input-ghost input-sm comment-input"
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button className="btn btn-link btn-sm comment-submit" disabled={!newComment.trim()}>
          Post
        </button>
      </form>
    </article>
  );
}
