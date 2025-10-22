// routes/avatar/avatar.routes.ts
import { Router } from "express";
import {
  createAvatar,
  getAvatar,
  getMyAvatar,
  updateAvatar,
  getAvatarOutfits,
  setCurrentOutfit,
} from "../../controllers/avatarController";
import { authenticateToken } from "../../middleware/authMiddleware";

const router = Router();

// 🎭 Основные операции с аватаром (требуют аутентификации)
router.post("/", authenticateToken, createAvatar);
router.get("/me", authenticateToken, getMyAvatar); // Получить аватар текущего пользователя
router.get("/:id", authenticateToken, getAvatar);
router.put("/:id", authenticateToken, updateAvatar);

// 👗 Outfits аватара (требуют аутентификации)
router.get("/:id/outfits", authenticateToken, getAvatarOutfits);
router.put("/:id/current-outfit", authenticateToken, setCurrentOutfit);

export default router;
