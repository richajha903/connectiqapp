import { useState } from "react";
import Icon from "./Icon";
import PostModal from "./PostModal";

// Grid of post photos (Profile, Saved, Explore). Click a photo -> it opens in a popup.
export default function PostGrid({ posts }) {
  const [openPostId, setOpenPostId] = useState(null);

  // Read the post from the list every time, so likes/comments update live in the popup
  const openPost = posts.find((post) => post._id === openPostId);

  return (
    <>
      <div className="post-grid">
        {posts.map((post) => (
          <button key={post._id} onClick={() => setOpenPostId(post._id)} className="post-grid-item">
            <img src={post.image} alt="post" className="post-grid-image" />
            <div className="post-grid-overlay">
              <span className="overlay-stat"><Icon name="heart" filled className="icon-sm" /> {post.likes.length}</span>
              <span className="overlay-stat"><Icon name="chat" filled className="icon-sm" /> {post.comments.length}</span>
            </div>
          </button>
        ))}
      </div>

      {openPost && <PostModal post={openPost} onClose={() => setOpenPostId(null)} />}
    </>
  );
}
