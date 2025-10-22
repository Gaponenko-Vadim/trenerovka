import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./style.module.css";

interface AvatarViewerProps {
  isAuthenticated: boolean;
}

const AvatarViewer: React.FC<AvatarViewerProps> = ({ isAuthenticated }) => {
  const navigate = useNavigate();

  const handleCreateAvatar = () => {
    navigate("/create-avatar");
  };

  return (
    <div className={styles.container}>
      <div className={styles.placeholder}>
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
        <p className={styles.text}>
          {isAuthenticated
            ? "У вас еще нет 3D-аватара"
            : "Войдите, чтобы создать свой 3D-аватар"}
        </p>
        {isAuthenticated && (
          <button className={styles.createBtn} onClick={handleCreateAvatar}>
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
    </div>
  );
};

export default AvatarViewer;
