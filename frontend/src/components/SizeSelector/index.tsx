import React from "react";
import styles from "./style.module.css";

export type AvatarSize = "XS" | "S" | "M" | "L" | "XL";

interface SizeSelectorProps {
  selectedSize: AvatarSize;
  onSizeChange: (size: AvatarSize) => void;
}

const SizeSelector: React.FC<SizeSelectorProps> = ({
  selectedSize,
  onSizeChange,
}) => {
  const sizes: AvatarSize[] = ["XS", "S", "M", "L", "XL"];

  return (
    <div className={styles.selector}>
      <span className={styles.label}>Размер аватара:</span>
      <div className={styles.buttons}>
        {sizes.map((size) => (
          <button
            key={size}
            className={`${styles.btn} ${selectedSize === size ? styles.active : ""}`}
            onClick={() => onSizeChange(size)}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SizeSelector;
