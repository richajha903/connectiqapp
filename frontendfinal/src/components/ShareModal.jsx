import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "./Avatar";
import Icon from "./Icon";
import { fetchShareList } from "../store/usersSlice";
import { sharePostInChat } from "../store/chatSlice";
import { copyPostLink } from "../utils/share";

// "Share" popup (like Instagram): pick people you follow / who follow you, add a message, send.
// The post is sent to each person as a chat message.
export default function ShareModal({ postId, onClose }) {
  const dispatch = useDispatch();
  const people = useSelector((state) => state.users.shareList);
  const dialogRef = useRef(null);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState(""); // "" | "sending" | "sent" | "copied"

  useEffect(() => {
    dialogRef.current.showModal();
    dispatch(fetchShareList());
  }, [dispatch]);

  const filteredPeople = people.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.username.includes(search.toLowerCase())
  );

  // Tick / untick a person
  const togglePerson = (id) => {
    setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  const handleSend = async () => {
    setStatus("sending");
    await dispatch(sharePostInChat({ postId, userIds: selectedIds, text }));
    setStatus("sent");
    setTimeout(() => dialogRef.current?.close(), 1000); // show "Sent" for a second, then close
  };

  const handleCopyLink = async () => {
    await copyPostLink(postId);
    setStatus("copied");
  };

  return (
    <dialog ref={dialogRef} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
      <div className="modal-box share-box">
        <div className="share-header">
          <h3 className="modal-title">Share</h3>
          <form method="dialog">
            <button className="btn btn-ghost btn-sm btn-circle">✕</button>
          </form>
        </div>

        <label className="input share-search">
          <Icon name="search" className="icon-xs search-icon" />
          <input placeholder="Search people" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>

        {/* People list */}
        <ul className="share-list">
          {people.length === 0 && <li className="helper-text share-empty">Follow people to share posts with them</li>}
          {filteredPeople.map((person) => (
            <li key={person._id}>
              <label className="share-person">
                <Avatar src={person.avatar} />
                <div className="share-person-names">
                  <p className="user-name">{person.name}</p>
                  <p className="user-handle">@{person.username}</p>
                </div>
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  checked={selectedIds.includes(person._id)}
                  onChange={() => togglePerson(person._id)}
                />
              </label>
            </li>
          ))}
        </ul>

        {/* Message + Send (shown after picking someone) */}
        {selectedIds.length > 0 && (
          <input
            className="input share-message"
            placeholder="Write a message... (optional)"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}

        <div className="share-footer">
          <button onClick={handleCopyLink} className="btn btn-ghost btn-sm">
            {status === "copied" ? "✓ Link copied" : "Copy link"}
          </button>
          <button
            onClick={handleSend}
            className="btn btn-primary share-send-button"
            disabled={selectedIds.length === 0 || status === "sending" || status === "sent"}
          >
            {status === "sending" && <span className="loading loading-spinner loading-sm" />}
            {status === "sent" ? "✓ Sent" : `Send${selectedIds.length > 1 ? ` (${selectedIds.length})` : ""}`}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
