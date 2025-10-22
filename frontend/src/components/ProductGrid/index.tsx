import React from "react";
import type { ClothingCategory } from "../CategoryPanel";
import styles from "./style.module.css";

export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  category: ClothingCategory;
}

interface ProductGridProps {
  products: Product[];
  selectedCategory: ClothingCategory;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  selectedCategory,
}) => {
  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <aside className={styles.panel}>
      <h3 className={styles.title}>
        {selectedCategory === "all" ? "Все товары" : "Выбранная категория"}
      </h3>
      <div className={styles.grid}>
        {filteredProducts.map((product) => (
          <div key={product.id} className={styles.card}>
            <div className={styles.image}>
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
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                />
              </svg>
            </div>
            <h4 className={styles.name}>{product.name}</h4>
            <p className={styles.brand}>{product.brand}</p>
            <p className={styles.price}>{product.price} ₽</p>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default ProductGrid;
