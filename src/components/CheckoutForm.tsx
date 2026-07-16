import React from 'react';
import { useStore } from '../store/useStore';

export const CheckoutForm: React.FC = () => {
  const { shippingInfo, updateShippingField } = useStore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updateShippingField(name as any, value);
  };

  return (
    <div className="checkout-form-container">
      <h2 className="section-title">Thông tin giao hàng</h2>
      
      <div className="form-group">
        <label htmlFor="name">
          Họ và tên <span className="required">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={shippingInfo.name}
          onChange={handleChange}
          placeholder="Nhập họ và tên người nhận"
          required
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="phone">
          Số điện thoại <span className="required">*</span>
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={shippingInfo.phone}
          onChange={handleChange}
          placeholder="Nhập số điện thoại di động (9 - 11 số)"
          required
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="address">
          Địa chỉ nhận hàng <span className="required">*</span>
        </label>
        <input
          type="text"
          id="address"
          name="address"
          value={shippingInfo.address}
          onChange={handleChange}
          placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
          required
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="notes">Ghi chú đơn hàng</label>
        <textarea
          id="notes"
          name="notes"
          value={shippingInfo.notes}
          onChange={handleChange}
          placeholder="Lưu ý về giờ giao hàng, chỉ dẫn đường đi..."
          rows={3}
          className="form-textarea"
        />
      </div>
      
      <div className="form-tip">
        <small className="tip-text">
          💡 Mẹo: Nhập từ <strong>"lỗi"</strong> hoặc <strong>"error"</strong> vào Tên hoặc Địa chỉ để giả lập lỗi kết nối server khi thanh toán.
        </small>
      </div>
    </div>
  );
};
