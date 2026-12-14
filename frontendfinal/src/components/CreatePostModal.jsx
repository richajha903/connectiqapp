import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Icon from "./Icon";
import Avatar from "./Avatar";
import { createPost, clearCreateError } from "../store/postsSlice";
import { generateCaptions, clearCaptions } from "../store/aiSlice";

const tones = ["Funny", "Casual", "Professional"];
const closeModal = () => document.getElementById("create_post_modal").close();

export default function CreatePostModal() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { creating, createError } = useSelector((state) => state.posts);
  const { captions, loading, captionError } = useSelector((state) => state.ai);

  // Form inputs
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [keywords, setKeywords] = useState("");
  const [tone, setTone] = useState("Casual");

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    setImage(null);
    setPreview(null);
    setCaption("");
    setKeywords("");
    dispatch(clearCaptions());
    dispatch(clearCreateError());
  };

  // Image is a file, so we send FormData
  const sharePost = async () => {
    const formData = new FormData();
    if (image) formData.append("image", image);
    formData.append("caption", caption);

    const result = await dispatch(createPost(formData));
    if (createPost.fulfilled.match(result)) {
      resetForm();
      closeModal();
    }
  };

  return (
    <dialog id="create_post_modal" className="modal modal-bottom sm:modal-middle">
      <div className="modal-box create-post-box">
        {/* Header */}
        <div className="modal-header">
          <h3 className="modal-title">Create New Post</h3>
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost">✕</button>
          </form>
        </div>

        <div className="create-post-content">
          {/* Image upload */}
          <label className="image-upload-area">
            {preview ? (
              <img src={preview} alt="preview" className="image-preview" />
            ) : (
              <>
                <Icon name="photo" className="icon-xl image-upload-icon" />
                <span className="image-upload-title">Tap to upload a photo</span>
                <span className="image-upload-hint">PNG, JPG up to 5MB</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden-file-input" onChange={handleImage} />
          </label>

          {/* Caption */}
          <div className="caption-section">
            <div className="caption-author">
              <Avatar src={user.avatar} size="xs" />
              <span className="user-name">{user.username}</span>
            </div>
            <textarea
              className="textarea caption-input"
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />

            {/* AI Caption Generator */}
            <div className="ai-caption-panel">
              <p className="ai-label">
                <Icon name="sparkles" className="icon-sm" /> AI Caption Generator
              </p>
              <input
                className="input input-sm keyword-input"
                placeholder="Keywords e.g. trek, sunrise, friends"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
              />
              <div className="join tone-switcher">
                {tones.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={`btn btn-xs join-item tone-button ${tone === t ? "btn-primary" : ""}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                onClick={() => dispatch(generateCaptions({ keywords, tone }))}
                className="btn btn-sm btn-secondary generate-button"
                disabled={loading === "captions"}
              >
                {loading === "captions" ? <span className="loading loading-dots loading-sm" /> : "✨ Generate Captions"}
              </button>
              {captionError && <p className="form-error">{captionError}</p>}

              {captions.length > 0 && (
                <ul className="caption-suggestion-list">
                  {captions.map((s) => (
                    <li key={s} className="caption-suggestion">
                      <span className="caption-suggestion-text">{s}</span>
                      <button onClick={() => setCaption(s)} className="btn btn-xs btn-primary btn-soft">
                        Use
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {createError && <p className="form-error">{createError}</p>}
          </div>
        </div>

        <div className="modal-footer">
          <form method="dialog" className="modal-footer-buttons">
            <button className="btn btn-ghost">Cancel</button>
          </form>
          <button onClick={sharePost} className="btn btn-primary share-button" disabled={creating}>
            {creating ? <span className="loading loading-spinner loading-sm" /> : "Share"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
