import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Icon from "./Icon";
import ShareModal from "./ShareModal";
import { toggleLike } from "../store/postsSlice";
import { toggleSave } from "../store/authSlice";

// Like, comment, share and save buttons (used in PostCard and PostModal)
// onCommentClick: what to do when the comment icon is clicked (we focus the comment box)
export default function PostActions({ post, onCommentClick }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [sharing, setSharing] = useState(false); // Share popup open?

  const liked = post.likes.includes(user._id);
  const saved = user.saved.includes(post._id);

  return (
    <div className="post-actions">
      <button onClick={() => dispatch(toggleLike(post._id))} className="btn btn-ghost btn-sm btn-circle" title="Like">
        <Icon name="heart" filled={liked} className={`icon post-like-icon ${liked ? "is-liked" : ""}`} />
      </button>
      <button onClick={onCommentClick} className="btn btn-ghost btn-sm btn-circle" title="Comment">
        <Icon name="chat" />
      </button>
      <button onClick={() => setSharing(true)} className="btn btn-ghost btn-sm btn-circle" title="Share">
        <Icon name="send" />
      </button>

      <button onClick={() => dispatch(toggleSave(post._id))} className="btn btn-ghost btn-sm btn-circle post-save-button" title={saved ? "Remove from saved" : "Save"}>
        <Icon name="bookmark" filled={saved} className={`icon post-save-icon ${saved ? "is-saved" : ""}`} />
      </button>

      {sharing && <ShareModal postId={post._id} onClose={() => setSharing(false)} />}
    </div>
  );
}
