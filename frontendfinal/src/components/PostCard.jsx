import { useRef } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Icon from "./Icon";
import Avatar from "./Avatar";
import PostActions from "./PostActions";
import CommentForm from "./CommentForm";
import { toggleLike, deletePost } from "../store/postsSlice";
import { timeAgo } from "../utils/format";

export default function PostCard({ post }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const commentInputRef = useRef(null);

  const liked = post.likes.includes(user._id);
  const isMine = post.user._id === user._id;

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
      <figure onDoubleClick={() => !liked && dispatch(toggleLike(post._id))} className="post-image-wrapper">
        <img src={post.image} alt="post" className="post-image" />
      </figure>

      <div className="post-body">
        <PostActions post={post} onCommentClick={() => commentInputRef.current.focus()} />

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

      <CommentForm postId={post._id} inputRef={commentInputRef} />
    </article>
  );
}
