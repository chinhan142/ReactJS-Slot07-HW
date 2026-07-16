import React, { useEffect } from 'react';
import { useStore } from '../store/useStore';

export const ProductList: React.FC = () => {
  const { products, loadingProducts, productsError, fetchProducts, addToCart } = useStore();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const formatVND = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (loadingProducts) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Đang tải danh sách sản phẩm...</p>
      </div>
    );
  }

  if (productsError) {
    return (
      <div className="error-box">
        <p>{productsError}</p>
        <button onClick={fetchProducts} className="retry-btn">Thử lại</button>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <h2 className="section-title">Danh sách sản phẩm</h2>
      <div className="product-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-badge">{product.category}</div>
            <h3 className="product-name">{product.name}</h3>
            <p className="product-desc">{product.description}</p>
            <div className="product-footer">
              <span className="product-price">{formatVND(product.price)}</span>
              <button 
                onClick={() => addToCart(product)} 
                className="add-to-cart-btn"
              >
                Thêm vào giỏ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
