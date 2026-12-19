import { useState } from "react";
import { useDispatch } from "react-redux";
import { addComment } from "../store/postsSlice";

// "Add a comment..." box (used in PostCard and PostModal)
// inputRef: lets the parent focus this box when the comment icon is clicked
export default function CommentForm({ postId, inputRef }) {
  const dispatch = useDispatch();
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch(addComment({ postId, text }));
    setText("");
  };

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <input
        ref={inputRef}
        className="input input-ghost input-sm comment-input"
        placeholder="Add a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="btn btn-link btn-sm comment-submit" disabled={!text.trim()}>
        Post
      </button>
    </form>
  );
}
