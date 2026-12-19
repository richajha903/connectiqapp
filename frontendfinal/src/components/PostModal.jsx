import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Icon from "./Icon";
import Avatar from "./Avatar";
import PostActions from "./PostActions";
import CommentForm from "./CommentForm";
import { toggleLike, deletePost } from "../store/postsSlice";
import { timeAgo } from "../utils/format";

// Instagram-style post popup: photo on the left, caption + comments + likes on the right.
// Opens as soon as it is shown. onClose: runs when it closes (✕, Esc or click outside).
export default function PostModal({ post, onClose }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const dialogRef = useRef(null);
  const commentInputRef = useRef(null);

  const liked = post.likes.includes(user._id);
  const isMine = post.user._id === user._id;

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const handleDelete = () => {
    if (confirm("Delete this post?")) dispatch(deletePost(post._id));
  };

  return (
    // e.target check: ignore when the Share popup (inside this one) closes
    <dialog ref={dialogRef} className="modal" onClose={(e) => e.target === dialogRef.current && onClose()}>
      <div className="modal-box post-modal">
        {/* Left: photo (double click to like ❤️) */}
        <figure onDoubleClick={() => !liked && dispatch(toggleLike(post._id))} className="post-modal-image-wrapper">
          <img src={post.image} alt="post" className="post-modal-image" />
        </figure>

        {/* Right: details */}
        <div className="post-modal-side">
          <div className="post-modal-header">
            <Link to={`/profile/${post.user.username}`}>
              <Avatar src={post.user.avatar} ring />
            </Link>
            <Link to={`/profile/${post.user.username}`} className="user-name-link post-author">
              {post.user.username}
            </Link>
            {isMine && (
              <button onClick={handleDelete} className="btn btn-ghost btn-sm btn-circle post-menu-delete" title="Delete">
                <Icon name="trash" className="icon-sm" />
              </button>
            )}
            <form method="dialog">
              <button className="btn btn-ghost btn-sm btn-circle" title="Close">✕</button>
            </form>
          </div>

          {/* Caption + comments (scrolls) */}
          <ul className="post-modal-comments">
            {post.caption && (
              <li className="modal-comment">
                <Avatar src={post.user.avatar} size="xs" />
                <div>
                  <p>
                    <span className="post-username">{post.user.username}</span>
                    {post.caption}
                  </p>
                  <p className="modal-comment-time">{timeAgo(post.createdAt)}</p>
                </div>
              </li>
            )}
            {post.comments.map((c) => (
              <li key={c._id} className="modal-comment">
                <Link to={`/profile/${c.user.username}`}>
                  <Avatar src={c.user.avatar} size="xs" />
                </Link>
                <div>
                  <p>
                    <span className="post-username">{c.user.username}</span>
                    {c.text}
                  </p>
                  {c.createdAt && <p className="modal-comment-time">{timeAgo(c.createdAt)}</p>}
                </div>
              </li>
            ))}
            {post.comments.length === 0 && <li className="helper-text">No comments yet. Start the conversation 💬</li>}
          </ul>

          {/* Likes + actions + add comment */}
          <div className="post-modal-footer">
            <PostActions post={post} onCommentClick={() => commentInputRef.current.focus()} />
            <p className="post-stats">{post.likes.length.toLocaleString()} likes</p>
            <p className="modal-comment-time">{timeAgo(post.createdAt)}</p>
          </div>
          <CommentForm postId={post._id} inputRef={commentInputRef} />
        </div>
      </div>

      {/* Click outside to close */}
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
