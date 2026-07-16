import React from 'react';
import { useStore } from '../store/useStore';

export const Cart: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, clearCart } = useStore();

  const formatVND = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="cart-container empty-cart">
        <h2 className="section-title">Giỏ hàng</h2>
        <div className="empty-message-box">
          <p>🛒 Giỏ hàng của bạn đang trống.</p>
          <p className="sub-text">Hãy thêm sản phẩm từ danh sách bên trái!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2 className="section-title">Giỏ hàng ({cart.reduce((sum, i) => sum + i.quantity, 0)} sản phẩm)</h2>
        <button onClick={clearCart} className="clear-cart-btn">Xóa tất cả</button>
      </div>

      <div className="cart-list">
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-info">
              <h4 className="cart-item-name">{item.name}</h4>
              <span className="cart-item-price">{formatVND(item.price)}</span>
            </div>

            <div className="cart-item-actions">
              <div className="quantity-controls">
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="qty-btn"
                >
                  -
                </button>
                <span className="qty-value">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="qty-btn"
                >
                  +
                </button>
              </div>

              <div className="cart-item-subtotal">
                <span>{formatVND(item.price * item.quantity)}</span>
              </div>

              <button 
                onClick={() => removeFromCart(item.id)}
                className="remove-item-btn"
                title="Xóa sản phẩm"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-total-section">
        <div className="total-row">
          <span>Tổng tiền hàng:</span>
          <span className="total-amount">{formatVND(totalAmount)}</span>
        </div>
      </div>
    </div>
  );
};
