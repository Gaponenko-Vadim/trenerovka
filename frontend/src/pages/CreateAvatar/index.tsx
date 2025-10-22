import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import AvatarCreator from "../../components/AvatarCreator";
import axiosInstance from "../../api/axiosInstance";
import type { AvatarData } from "../../types/avatar";
import styles from "./style.module.css";

const CreateAvatar: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarCreated = async (avatarData: AvatarData) => {
    if (!isAuthenticated) {
      setError("Необходимо войти в систему для сохранения аватара");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      // Отправляем данные аватара на сервер
      const response = await axiosInstance.post("/avatars", {
        model_url: avatarData.url || avatarData.modelUrl,
        thumbnail_url: avatarData.thumbnailUrl || avatarData.preview,
        metadata: JSON.stringify({
          ...avatarData,
          createdAt: new Date().toISOString(),
        }),
      });

      console.log("Avatar saved:", response.data);

      // Перенаправляем пользователя в примерочную
      navigate("/fitting-room");
    } catch (err: unknown) {
      console.error("Error saving avatar:", err);
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(errorMessage || "Ошибка при сохранении аватара");
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    navigate(-1);
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <h2>Необходима авторизация</h2>
          <p>Пожалуйста, войдите в систему для создания аватара</p>
          <button className={styles.btn} onClick={() => navigate("/")}>
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {error && (
        <div className={styles.error}>
          <p>{error}</p>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {isSaving && (
        <div className={styles.saving}>
          <div className={styles.spinner} />
          <p>Сохранение аватара...</p>
        </div>
      )}

      <div className={styles.creatorWrapper}>
        <AvatarCreator onAvatarCreated={handleAvatarCreated} onClose={handleClose} />
      </div>
    </div>
  );
};

export default CreateAvatar;
