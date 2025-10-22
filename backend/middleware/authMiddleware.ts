// middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UnauthorizedError, ForbiddenError } from "../errors";

// Объявляем расширенный интерфейс
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
        role: string;
      };
    }
  }
}

/**
 * 🎯 JWT Authentication Middleware
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    console.log("🔐 Auth Middleware - Начало проверки");
    console.log("📋 Cookies:", req.cookies);
    console.log("📋 Headers:", req.headers);

    // Получаем токен из cookie вместо заголовка Authorization
    const token = req.cookies.accessToken;

    console.log("🔑 Token:", token ? "EXISTS" : "MISSING");

    if (!token) {
      console.log("❌ Токен отсутствует в cookies");
      throw new UnauthorizedError("Токен доступа не предоставлен");
    }

    console.log("🔓 Верификация токена...");
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    console.log("✅ Пользователь аутентифицирован:", req.user);
    next();
  } catch (error) {
    console.log("❌ Ошибка в auth middleware:", error);
    next(new UnauthorizedError("Недействительный токен"));
  }
};

/**
 * 🎯 Role-Based Access Control Middleware
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("Требуется аутентификация");
      }

      if (!allowedRoles.includes(req.user.role)) {
        throw new ForbiddenError("Недостаточно прав для выполнения операции");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
