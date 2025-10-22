// controllers/avatarController.ts
import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../middleware";
import { ValidationError, NotFoundError } from "../errors";
import Avatar from "../models/Avatar";

/**
 * 🎭 Создать или обновить аватар
 */
export const createAvatar = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("📥 Получен запрос на создание аватара");
      console.log("User:", req.user);
      console.log("Body:", req.body);

      const userId = req.user?.userId;
      const { model_url, thumbnail_url, metadata } = req.body;

      if (!userId) {
        throw new ValidationError("Пользователь не авторизован");
      }

      // Проверяем, есть ли уже аватар у пользователя
      let avatar = await Avatar.findOne({ where: { user_id: userId } });

      // metadata уже приходит как строка из JSON.stringify на фронте
      const parsedMetadata = metadata ? (typeof metadata === 'string' ? JSON.parse(metadata) : metadata) : {};

      if (avatar) {
        // Обновляем существующий аватар
        console.log("🔄 Обновляем существующий аватар");
        avatar.model_url = model_url || avatar.model_url;
        avatar.thumbnail_url = thumbnail_url || avatar.thumbnail_url;
        avatar.photo_url = thumbnail_url || avatar.photo_url;
        avatar.metadata = parsedMetadata;
        avatar.updated_at = new Date();

        await avatar.save();

        res.status(200).json({
          success: true,
          message: "Аватар успешно обновлен",
          data: { avatar },
        });
      } else {
        // Создаем новый аватар
        console.log("✨ Создаем новый аватар");
        avatar = await Avatar.create({
          user_id: userId,
          face_data: {},
          body_type: {},
          photo_url: thumbnail_url || "https://example.com/avatar.jpg",
          model_url,
          thumbnail_url,
          metadata: parsedMetadata,
        });

        console.log("✅ Аватар успешно создан:", avatar.id);

        res.status(201).json({
          success: true,
          message: "Аватар успешно создан",
          data: { avatar },
        });
      }
    } catch (error) {
      console.error("❌ Ошибка при создании аватара:", error);
      throw error;
    }
  }
);

/**
 * 🎭 Получить аватар текущего пользователя
 */
export const getMyAvatar = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;

    if (!userId) {
      throw new ValidationError("Пользователь не авторизован");
    }

    const avatar = await Avatar.findOne({ where: { user_id: userId } });

    if (!avatar) {
      return res.status(404).json({
        success: false,
        message: "Аватар не найден",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Аватар получен",
      data: { avatar },
    });
  }
);

/**
 * 🎭 Получить аватар по ID - ЗАГЛУШКА
 */
export const getAvatar = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError("ID аватара обязателен");
    }

    res.status(200).json({
      success: true,
      message: "Аватар получен",
      data: {
        avatar: {
          id: parseInt(id),
          user_id: 1,
          face_data: { shape: "oval", skinTone: "light", features: {} },
          body_type: { height: 175, weight: 70, measurements: {} },
          photo_url: "https://example.com/avatar.jpg",
          current_outfit_id: 1,
          updated_at: new Date().toISOString(),
        },
      },
    });
  }
);

/**
 * ✏️ Обновить аватар - ЗАГЛУШКА
 */
export const updateAvatar = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const updates = req.body;

    if (!id) {
      throw new ValidationError("ID аватара обязателен");
    }

    res.status(200).json({
      success: true,
      message: "Аватар обновлен",
      data: {
        avatar: {
          id: parseInt(id),
          ...updates,
          updated_at: new Date().toISOString(),
        },
      },
    });
  }
);

/**
 * 👗 Получить outfits аватара - ЗАГЛУШКА
 */
export const getAvatarOutfits = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError("ID аватара обязателен");
    }

    res.status(200).json({
      success: true,
      message: "Outfits аватара получены",
      data: {
        avatarId: parseInt(id),
        outfits: [
          {
            id: 1,
            clothing_id: 1,
            size: "M",
            layer_order: 1,
            clothing_item: {
              id: 1,
              name: "Футболка",
              type: "t-shirt",
              photo_2d_url: "https://example.com/tshirt.jpg",
            },
          },
          {
            id: 2,
            clothing_id: 2,
            size: "L",
            layer_order: 2,
            clothing_item: {
              id: 2,
              name: "Джинсы",
              type: "jeans",
              photo_2d_url: "https://example.com/jeans.jpg",
            },
          },
        ],
      },
    });
  }
);

/**
 * 👑 Установить текущий outfit - ЗАГЛУШКА
 */
export const setCurrentOutfit = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { outfit_id } = req.body;

    if (!id || !outfit_id) {
      throw new ValidationError("ID аватара и outfit_id обязательны");
    }

    res.status(200).json({
      success: true,
      message: "Текущий outfit установлен",
      data: {
        avatarId: parseInt(id),
        currentOutfitId: outfit_id,
      },
    });
  }
);
