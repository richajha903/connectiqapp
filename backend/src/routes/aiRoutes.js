import { Router } from "express";
import { generateCaption, smartReply, summarizeChat } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect); // every route below needs login

router.post("/caption", generateCaption);
router.post("/smart-reply/:userId", smartReply);
router.post("/summarize/:userId", summarizeChat);

export default router;
