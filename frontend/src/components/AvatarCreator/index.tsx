import React, { useState, useEffect, useCallback } from "react";
import { AvaturnSDK } from "@avaturn/sdk";
import { HexColorPicker } from "react-colorful";
import styles from "./style.module.css";
import type { AvatarData } from "../../types/avatar";

interface AvatarCreatorProps {
  onAvatarCreated?: (avatarData: AvatarData) => void;
  onClose?: () => void;
}

const AvatarCreator: React.FC<AvatarCreatorProps> = ({ onAvatarCreated, onClose }) => {
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const [sdk] = useState<AvaturnSDK>(new AvaturnSDK());
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [hairColor, setHairColor] = useState("#000000");

  useEffect(() => {
    if (!containerRef) return;

    setEditorLoaded(false);

    sdk
      .init(containerRef, {
        // Используем стандартный UI Avaturn
        iframeClassName: "avaturn-iframe",
        disableUi: false,
      })
      .then(() => {
        sdk.on("load", () => {
          console.log("Avaturn editor loaded");
          setEditorLoaded(true);
        });

        sdk.on("export", (data) => {
          console.log("Avatar exported:", data);
          if (onAvatarCreated) {
            onAvatarCreated(data);
          }
        });
      })
      .catch((error) => {
        console.error("Avaturn SDK Error:", error);
      });

    return () => {
      sdk.destroy();
    };
  }, [sdk, containerRef, onAvatarCreated]);

  const handleExportAvatar = useCallback(() => {
    setIsExporting(true);
    sdk
      .exportAvatar()
      .then((data) => {
        console.log("Avatar exported successfully:", data);
        if (onAvatarCreated) {
          onAvatarCreated(data);
        }
        setIsExporting(false);
      })
      .catch((error) => {
        console.error("Export error:", error);
        setIsExporting(false);
      });
  }, [sdk, onAvatarCreated]);

  const handleChangeHairColor = useCallback(
    (color: string) => {
      setHairColor(color);
      sdk.setHairColor(color as `#${string}`);
    },
    [sdk]
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Создание 3D-аватара</h2>
        {onClose && (
          <button className={styles.closeBtn} onClick={onClose}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      <div className={styles.content}>
        <div ref={setContainerRef} className={styles.avaturnContainer} />

        {editorLoaded && (
          <div className={styles.controls}>
            <div className={styles.controlGroup}>
              <button
                className={styles.colorBtn}
                onClick={() => setShowColorPicker(!showColorPicker)}
              >
                <span
                  className={styles.colorPreview}
                  style={{ backgroundColor: hairColor }}
                />
                Цвет волос
              </button>

              {showColorPicker && (
                <div className={styles.colorPickerWrapper}>
                  <HexColorPicker color={hairColor} onChange={handleChangeHairColor} />
                </div>
              )}
            </div>

            <button
              className={`${styles.btn} ${styles.primaryBtn}`}
              onClick={handleExportAvatar}
              disabled={isExporting}
            >
              {isExporting ? "Сохранение..." : "Сохранить аватар"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AvatarCreator;
