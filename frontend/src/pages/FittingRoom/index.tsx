import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState, AppDispatch } from "../../store";
import { getProfile } from "../../store/reducers/authSlice";
import CategoryPanel, { type ClothingCategory } from "../../components/CategoryPanel";
import Avatar3DViewerThree from "../../components/Avatar3DViewerThree";
import AvatarControls from "../../components/AvatarControls";
import SizeSelector, { type AvatarSize } from "../../components/SizeSelector";
import ProductGrid, { type Product } from "../../components/ProductGrid";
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

const FittingRoom: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // Состояния для аватара
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const [loadingAvatar, setLoadingAvatar] = useState(false);
  const initializedRef = useRef(false);
  const avatarRequestedRef = useRef(false);

  // Состояния
  const [selectedCategory, setSelectedCategory] = useState<ClothingCategory>("all");
  const [avatarSize, setAvatarSize] = useState<AvatarSize>("M");

  // Моковые данные товаров
  const products: Product[] = [
    { id: 1, name: "Базовая футболка", brand: "Style Co.", price: 1299, category: "tops" },
    { id: 2, name: "Классическая рубашка", brand: "Urban Wear", price: 2499, category: "tops" },
    { id: 3, name: "Джинсы Slim Fit", brand: "Denim Pro", price: 3999, category: "bottoms" },
    { id: 4, name: "Спортивные брюки", brand: "Active Fit", price: 2799, category: "bottoms" },
    { id: 5, name: "Летнее платье", brand: "Fashion Line", price: 4299, category: "dresses" },
    { id: 6, name: "Кожаная куртка", brand: "Premium Wear", price: 8999, category: "outerwear" },
    { id: 7, name: "Кроссовки", brand: "Sport Pro", price: 5499, category: "shoes" },
    { id: 8, name: "Ботинки", brand: "Classic Shoes", price: 6799, category: "shoes" },
  ];

  // Загружаем аватар при монтировании компонента
  useEffect(() => {
    console.log("🔄 [FittingRoom useEffect] Вызван useEffect");

    // Сбрасываем флаги при разлогине
    if (!isAuthenticated) {
      console.log("❌ [FittingRoom] Пользователь не авторизован");
      initializedRef.current = false;
      avatarRequestedRef.current = false;
      setAvatar(null);
      return;
    }

    const initializeData = async () => {
      // Защита от повторной инициализации
      if (initializedRef.current) {
        console.log("⏭️ [FittingRoom] Уже инициализирован");
        return;
      }
      initializedRef.current = true;

      // Загружаем профиль если нужно
      if (!user) {
        console.log("👤 [FittingRoom] Загружаем профиль");
        await dispatch(getProfile());
      }

      // Загружаем аватар
      if (!avatarRequestedRef.current) {
        avatarRequestedRef.current = true;
        setLoadingAvatar(true);

        try {
          console.log("📡 [API] Запрос GET /avatars/me");
          const response = await axiosInstance.get("/avatars/me");

          if (response.data.success && response.data.data.avatar) {
            console.log("✅ [FittingRoom] Аватар загружен");
            setAvatar(response.data.data.avatar);
          } else {
            console.log("⚠️ [FittingRoom] Аватар не найден");
          }
        } catch (error: unknown) {
          const statusCode =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { status?: number } }).response?.status
              : undefined;
          if (statusCode !== 404) {
            console.error("❌ [FittingRoom] Ошибка загрузки аватара:", error);
          }
        } finally {
          setLoadingAvatar(false);
        }
      }
    };

    initializeData();
  }, [isAuthenticated, user, dispatch]);

  // Обработчики
  const handleRotate = () => {
    console.log("Rotate avatar");
  };

  const handleTryOn = () => {
    console.log("Try on clothing");
  };

  const handleScreenshot = () => {
    console.log("Take screenshot");
  };

  const handleSettings = () => {
    console.log("Open settings");
  };

  return (
    <div className={styles.container}>
      {/* Hero секция */}
      <section className={styles.hero}>
        <h1 className={styles.title}>Виртуальная Примерочная</h1>
        <p className={styles.subtitle}>
          Примерьте одежду на своем 3D-аватаре прямо сейчас
        </p>
      </section>

      {/* Главный layout */}
      <div className={styles.mainLayout}>
        {/* Левая панель - категории */}
        <CategoryPanel
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {/* Центральная область - 3D аватар */}
        <main className={styles.centerArea}>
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
                alt="Ваш 3D аватар в примерочной"
              />
            </div>
          ) : (
            <div className={styles.avatarPlaceholder}>
              <div className={styles.iconWrapper}>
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
                  : "Войдите, чтобы создать свой 3D-аватар"}
              </p>
              {isAuthenticated && (
                <button
                  className={styles.createBtn}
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
              )}
            </div>
          )}

          {avatar && (
            <>
              <AvatarControls
                onRotate={handleRotate}
                onTryOn={handleTryOn}
                onScreenshot={handleScreenshot}
                onSettings={handleSettings}
              />

              <SizeSelector
                selectedSize={avatarSize}
                onSizeChange={setAvatarSize}
              />
            </>
          )}
        </main>

        {/* Правая панель - товары */}
        <ProductGrid
          products={products}
          selectedCategory={selectedCategory}
        />
      </div>
    </div>
  );
};

export default FittingRoom;
