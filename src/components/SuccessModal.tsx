import React from 'react';
import { useStore } from '../store/useStore';

export const SuccessModal: React.FC = () => {
  const { checkoutStatus, lastOrder, resetCheckout } = useStore();

  if (checkoutStatus !== 'success' || !lastOrder) return null;

  const formatVND = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="modal-overlay">
      <div className="success-modal-card">
        <div className="success-icon-wrapper">
          <span className="success-emoji">🎉</span>
        </div>
        
        <h2 className="success-title">Đặt hàng thành công!</h2>
        <p className="success-subtitle">Cảm ơn bạn đã mua hàng tại hệ thống của chúng tôi.</p>
        
        <div className="order-details-box">
          <div className="order-info-row">
            <span className="info-label">Mã đơn hàng:</span>
            <span className="info-value order-id">{lastOrder.id}</span>
          </div>
          <div className="order-info-row">
            <span className="info-label">Ngày đặt hàng:</span>
            <span className="info-value">{lastOrder.date}</span>
          </div>

          <div className="details-divider"></div>

          <div className="customer-info-section">
            <h4 className="info-sub-title">Thông tin giao hàng:</h4>
            <p><strong>Người nhận:</strong> {lastOrder.shippingInfo.name}</p>
            <p><strong>Số điện thoại:</strong> {lastOrder.shippingInfo.phone}</p>
            <p><strong>Địa chỉ:</strong> {lastOrder.shippingInfo.address}</p>
            {lastOrder.shippingInfo.notes && (
              <p><strong>Ghi chú:</strong> {lastOrder.shippingInfo.notes}</p>
            )}
          </div>

          <div className="details-divider"></div>

          <div className="order-items-section">
            <h4 className="info-sub-title">Sản phẩm đã mua:</h4>
            <div className="order-items-list">
              {lastOrder.items.map((item) => (
                <div key={item.id} className="order-item-row">
                  <span className="order-item-qty">{item.quantity}x</span>
                  <span className="order-item-name">{item.name}</span>
                  <span className="order-item-price">{formatVND(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="details-divider"></div>

          <div className="order-total-row">
            <span>Tổng thanh toán (đã gồm ship):</span>
            <span className="order-total-price">{formatVND(lastOrder.total + 30000)}</span>
          </div>
        </div>

        <button onClick={resetCheckout} className="continue-shopping-btn">
          Tiếp tục mua sắm
        </button>
      </div>
    </div>
  );
};
