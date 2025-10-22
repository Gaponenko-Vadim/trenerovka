import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import sequelize from "./config/db";
import { setupAssociations } from "./models/associations";
import apiRoutes from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

dotenv.config();

const app = express();

// CORS с поддержкой credentials для cookies
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5174",
    credentials: true, // Разрешаем отправку cookies
  })
);

// Увеличиваем лимит для больших 3D моделей от Avaturn SDK (base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser()); // Добавляем cookie-parser

// Подключение к БД
sequelize
  .authenticate()
  .then(() => console.log("✅ База данных подключена"))
  .catch((err) => console.error("❌ Ошибка подключения к БД:", err));

// Настройка ассоциаций
setupAssociations();

// Отключаем автоматическую синхронизацию таблиц
// В production используйте миграции вместо sync
if (process.env.NODE_ENV === "development" && process.env.DB_SYNC === "true") {
  sequelize
    .sync({ alter: false, force: false })
    .then(() => console.log("✅ Модели синхронизированы"))
    .catch((err) => console.error("❌ Ошибка синхронизации:", err));
} else {
  console.log("⚡ Синхронизация отключена. Используйте миграции для изменения схемы БД.");
}

// Подключаем роутеры
app.use("/api", apiRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 Сервер работает нормально",
    timestamp: new Date().toISOString(),
  });
});

// Обработчики ошибок
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(
    `📍 Регистрация: POST http://localhost:${PORT}/api/auth/register/email`
  );
  console.log(`📍 Логин: POST http://localhost:${PORT}/api/auth/login/email`);
  console.log(`📍 Профиль: GET http://localhost:${PORT}/api/auth/profile`);
});
