import { Router } from "express";
import {
  getProfile,
  getFollowers,
  getFollowing,
  updateProfile,
  toggleFollow,
  searchUsers,
  getSuggestedUsers,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = Router();
router.use(protect); // every route below needs login

router.get("/search", searchUsers);
router.get("/suggested", getSuggestedUsers);
router.put("/profile", upload.single("avatar"), updateProfile);
router.post("/:id/follow", toggleFollow);
router.get("/:username/followers", getFollowers);
router.get("/:username/following", getFollowing);
router.get("/:username", getProfile); // keep last, so "/search" is not read as a username

export default router;
