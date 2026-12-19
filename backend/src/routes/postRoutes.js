import { Router } from "express";
import {
  createPost,
  getFeed,
  getExplorePosts,
  getUserPosts,
  getSavedPosts,
  getPost,
  deletePost,
  toggleLike,
  addComment,
  toggleSave,
} from "../controllers/postController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = Router();
router.use(protect); // every route below needs login

router.post("/", upload.single("image"), createPost);
router.get("/feed", getFeed);
router.get("/explore", getExplorePosts);
router.get("/user/:username", getUserPosts);
router.get("/saved", getSavedPosts);
router.get("/:id", getPost); // keep after "/feed", "/explore" and "/saved"
router.delete("/:id", deletePost);
router.post("/:id/like", toggleLike);
router.post("/:id/comment", addComment);
router.post("/:id/save", toggleSave);

export default router;
