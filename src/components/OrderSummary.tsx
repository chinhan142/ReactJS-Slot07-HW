import React from 'react';
import { useStore } from '../store/useStore';

export const OrderSummary: React.FC = () => {
  const { cart, shippingInfo, checkoutStatus, checkoutError, submitOrder } = useStore();

  const formatVND = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const itemsTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = itemsTotal > 0 ? 30000 : 0; // Phí ship cố định 30,000đ, miễn phí nếu giỏ hàng trống (nhưng giỏ hàng trống sẽ ko submit đc)
  const grandTotal = itemsTotal + shippingFee;

  const isFormValid = () => {
    return (
      shippingInfo.name.trim() !== '' &&
      shippingInfo.phone.trim() !== '' &&
      shippingInfo.address.trim() !== '' &&
      /^[0-9]{9,11}$/.test(shippingInfo.phone.trim())
    );
  };

  const isCartEmpty = cart.length === 0;
  const canCheckout = !isCartEmpty && isFormValid() && checkoutStatus !== 'loading';

  const handleCheckoutClick = async () => {
    if (!canCheckout) return;
    await submitOrder();
  };

  return (
    <div className="order-summary-container">
      <h2 className="section-title">Tóm tắt đơn hàng</h2>

      <div className="summary-details">
        <div className="summary-row">
          <span>Số lượng sản phẩm:</span>
          <span>{totalItems}</span>
        </div>
        <div className="summary-row">
          <span>Tiền hàng:</span>
          <span>{formatVND(itemsTotal)}</span>
        </div>
        <div className="summary-row">
          <span>Phí vận chuyển:</span>
          <span>{formatVND(shippingFee)}</span>
        </div>
        <div className="summary-divider"></div>
        <div className="summary-row total-row">
          <span>Tổng cộng:</span>
          <span className="grand-total-price">{formatVND(grandTotal)}</span>
        </div>
      </div>

      {checkoutError && (
        <div className="checkout-error-alert">
          ⚠️ {checkoutError}
        </div>
      )}

      <button
        onClick={handleCheckoutClick}
        disabled={!canCheckout}
        className={`checkout-submit-btn ${checkoutStatus === 'loading' ? 'loading' : ''} ${!canCheckout ? 'disabled' : ''}`}
      >
        {checkoutStatus === 'loading' ? (
          <>
            <span className="btn-spinner"></span>
            Đang thanh toán...
          </>
        ) : (
          'Xác nhận Thanh toán'
        )}
      </button>

      {/* Thông tin nhắc nhở người dùng */}
      {isCartEmpty && (
        <p className="summary-tip">⚠️ Vui lòng thêm sản phẩm vào giỏ để thanh toán.</p>
      )}
      {!isCartEmpty && !isFormValid() && (
        <p className="summary-tip">
          ⚠️ Vui lòng điền đầy đủ và đúng định dạng thông tin giao hàng ở trên.
        </p>
      )}
    </div>
  );
};
