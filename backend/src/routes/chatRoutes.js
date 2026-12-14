import { Router } from "express";
import { getConversations, getMessages, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect); // every route below needs login

router.get("/", getConversations);
router.get("/:userId", getMessages);
router.post("/:userId", sendMessage);

export default router;
