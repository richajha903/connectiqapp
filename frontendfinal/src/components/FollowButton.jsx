import { useDispatch, useSelector } from "react-redux";
import { toggleFollow } from "../store/authSlice";

// Toggles between "Follow" and "Following"
// size: daisyUI button size class e.g. "btn-xs", "btn-sm" or "" for normal
export default function FollowButton({ userId, size = "btn-sm", className = "" }) {
  const dispatch = useDispatch();
  const following = useSelector((state) => state.auth.user.following.includes(userId));

  return (
    <button
      onClick={() => dispatch(toggleFollow(userId))}
      className={`btn ${size} follow-button ${following ? "btn-outline" : "btn-primary"} ${className}`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
