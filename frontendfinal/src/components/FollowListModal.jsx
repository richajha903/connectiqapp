import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "./Avatar";
import FollowButton from "./FollowButton";
import { fetchFollowList } from "../store/usersSlice";

// Popup with the list of followers or following.
// type: "followers" | "following"
export default function FollowListModal({ username, type, onClose }) {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.user);
  const { followList, followListLoading } = useSelector((state) => state.users);
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current.showModal();
    dispatch(fetchFollowList({ username, type }));
  }, [username, type, dispatch]);

  const closeModal = () => dialogRef.current.close();

  return (
    <dialog ref={dialogRef} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
      <div className="modal-box follow-list-box">
        <div className="follow-list-header">
          <h3 className="modal-title">{type === "followers" ? "Followers" : "Following"}</h3>
          <button onClick={closeModal} className="btn btn-ghost btn-sm btn-circle">✕</button>
        </div>

        {followListLoading ? (
          <div className="section-loader">
            <span className="loading loading-spinner loading-md text-primary" />
          </div>
        ) : followList.length === 0 ? (
          <p className="helper-text follow-list-empty">
            {type === "followers" ? "No followers yet" : "Not following anyone yet"}
          </p>
        ) : (
          <ul className="follow-list">
            {followList.map((person) => (
              <li key={person._id} className="follow-list-item">
                <Link to={`/profile/${person.username}`} onClick={closeModal} className="follow-list-user">
                  <Avatar src={person.avatar} />
                  <div className="follow-list-names">
                    <p className="user-name">{person.name}</p>
                    <p className="user-handle">@{person.username}</p>
                  </div>
                </Link>
                {person._id !== me._id && <FollowButton userId={person._id} size="btn-xs" />}
              </li>
            ))}
          </ul>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
