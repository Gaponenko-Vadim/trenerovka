import React, { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState, AppDispatch } from "../../store";
import { getProfile } from "../../store/reducers/authSlice";
import Avatar3DViewerThree from "../../components/Avatar3DViewerThree";
import axiosInstance from "../../api/axiosInstance";
import styles from "./style.module.css";

interface Avatar {
  id: number;
  user_id: number;
  model_url: string;
  thumbnail_url: string;
  photo_url: string;
  metadata: Record<string, unknown>;
  updated_at: string;
}

const Home: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const [loadingAvatar, setLoadingAvatar] = useState(false);

  // Используем ref для отслеживания состояния запросов
  const initializedRef = useRef(false);
  const avatarRequestedRef = useRef(false);

  useEffect(() => {
    console.log("🔄 [Home useEffect] Вызван useEffect, зависимости:", {
      isAuthenticated,
      userId: user?.id,
      userName: user?.name,
      initialized: initializedRef.current,
      avatarRequested: avatarRequestedRef.current,
    });

    // Сбрасываем флаги при разлогине
    if (!isAuthenticated) {
      console.log(
        "❌ [Home useEffect] Пользователь не авторизован, сбрасываем флаги"
      );
      initializedRef.current = false;
      avatarRequestedRef.current = false;
      setAvatar(null);
      return;
    }

    const initializeData = async () => {
      console.log("🚀 [initializeData] Начало инициализации", {
        initialized: initializedRef.current,
        avatarRequested: avatarRequestedRef.current,
      });

      // Защита от повторной инициализации
      if (initializedRef.current) {
        console.log("⏭️ [initializeData] Уже инициализирован, пропускаем");
        return;
      }
      initializedRef.current = true;
      console.log("✅ [initializeData] Установлен флаг initialized = true");

      // Загружаем профиль если нужно
      if (!user) {
        console.log("👤 [initializeData] Загружаем профиль пользователя");
        await dispatch(getProfile());
      } else {
        console.log("👤 [initializeData] Профиль уже загружен:", user.id);
      }

      // Загружаем аватар только если еще не загружали
      if (!avatarRequestedRef.current) {
        avatarRequestedRef.current = true;
        console.log(
          "🎭 [initializeData] Начинаем загрузку аватара, установлен флаг avatarRequested = true"
        );
        setLoadingAvatar(true);

        try {
          console.log("📡 [API] Отправляем запрос GET /avatars/me");
          const response = await axiosInstance.get("/avatars/me");
          console.log("📡 [API] Получен ответ GET /avatars/me:", response.data);

          if (response.data.success && response.data.data.avatar) {
            console.log(
              "✅ [Avatar] Аватар загружен успешно:",
              response.data.data.avatar.id
            );
            setAvatar(response.data.data.avatar);
          } else {
            console.log("⚠️ [Avatar] Аватар не найден в ответе");
          }
        } catch (error: unknown) {
          const statusCode =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { status?: number } }).response?.status
              : undefined;
          if (statusCode !== 404) {
            console.error("❌ [Avatar] Ошибка загрузки аватара:", error);
          } else {
            console.log("ℹ️ [Avatar] Аватар не найден (404)");
          }
        } finally {
          setLoadingAvatar(false);
          console.log("🏁 [Avatar] Загрузка аватара завершена");
        }
      } else {
        console.log("⏭️ [initializeData] Аватар уже запрашивался, пропускаем");
      }
    };

    initializeData();
  }, [isAuthenticated, user, dispatch]);

  // Добавим отладочную информацию о каждом рендере
  useEffect(() => {
    console.log("🎨 [Home Render] Компонент отрендерился:", {
      isAuthenticated,
      user: user?.id,
      avatar: avatar?.id,
      loadingAvatar,
      initialized: initializedRef.current,
      avatarRequested: avatarRequestedRef.current,
    });
  });

  return (
    <div className={styles.container}>
      {/* Hero секция */}
      <section className={styles.hero}>
        <h1 className={styles.title}>Добро пожаловать в Style Matrix!</h1>
        <p className={styles.subtitle}>
          Виртуальная 3D-примерочная с AI-аватарами
        </p>
      </section>

      {/* Главный контент */}
      <div className={styles.mainContent}>
        {/* Секция с аватаром */}
        <section className={styles.avatarSection}>
          <h2 className={styles.sectionTitle}>Ваш 3D-аватар</h2>

          {loadingAvatar ? (
            <div className={styles.avatarPlaceholder}>
              <div className={styles.loader}>
                <div className={styles.spinner}></div>
                <p className={styles.loadingText}>Загрузка аватара...</p>
              </div>
            </div>
          ) : avatar && avatar.model_url ? (
            <div className={styles.avatar3DContainer}>
              <Avatar3DViewerThree
                modelUrl={avatar.model_url}
                alt="Ваш 3D аватар"
              />
              <button
                className={styles.editAvatarBtn}
                onClick={() => navigate("/create-avatar")}
              >
                Редактировать аватар
              </button>
            </div>
          ) : (
            <div className={styles.avatarPlaceholder}>
              <div className={styles.avatarIcon}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className={styles.icon}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                  />
                </svg>
              </div>
              <p className={styles.placeholderText}>
                {isAuthenticated
                  ? "У вас еще нет 3D-аватара"
                  : "3D-аватар появится здесь после авторизации"}
              </p>
              {isAuthenticated && (
                <>
                  <p className={styles.userWelcome}>
                    Привет, {user?.name || user?.email}!
                  </p>
                  <button
                    className={styles.createAvatarBtn}
                    onClick={() => navigate("/create-avatar")}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className={styles.btnIcon}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    Создать аватар
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        {/* Секция с одеждой */}
        <section className={styles.clothingSection}>
          <h2 className={styles.sectionTitle}>Гардероб</h2>
          <div className={styles.clothingGrid}>
            <div className={styles.clothingCard}>
              <div className={styles.clothingImage}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className={styles.clothingIcon}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                  />
                </svg>
              </div>
              <h3 className={styles.clothingTitle}>Футболка</h3>
              <p className={styles.clothingDesc}>Базовая футболка</p>
            </div>

            <div className={styles.clothingCard}>
              <div className={styles.clothingImage}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className={styles.clothingIcon}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                  />
                </svg>
              </div>
              <h3 className={styles.clothingTitle}>Джинсы</h3>
              <p className={styles.clothingDesc}>Классические джинсы</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
