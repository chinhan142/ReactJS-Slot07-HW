import React, { useState } from 'react';
import {
  useGetProductsQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} from './services/apiSlice';
import type { Product } from './services/apiSlice';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning';
}

function App() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Form states
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCategory, setFormCategory] = useState('Điện thoại');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Simulation states
  const [simulateError, setSimulateError] = useState(false);
  const [apiDelay, setApiDelay] = useState(500);

  // RTK Query hooks
  const { data: products = [], isLoading: isFetching, isError: isFetchError, refetch } = useGetProductsQuery({ delay: apiDelay });
  const [addProduct, { isLoading: isAdding }] = useAddProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const addToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice) {
      addToast('Vui lòng điền đầy đủ Tên và Giá sản phẩm!', 'warning');
      return;
    }

    const priceNum = Number(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      addToast('Giá sản phẩm phải là số dương!', 'warning');
      return;
    }

    const productData = {
      name: formName.trim(),
      price: priceNum,
      category: formCategory,
    };

    try {
      if (editingProduct) {
        await updateProduct({
          id: editingProduct.id,
          body: productData,
          simulateError,
          delay: apiDelay,
        }).unwrap();
        addToast('Cập nhật sản phẩm thành công!', 'success');
        handleCancelEdit();
      } else {
        await addProduct({
          body: productData,
          simulateError,
          delay: apiDelay,
        }).unwrap();
        addToast('Thêm sản phẩm thành công!', 'success');
        setFormName('');
        setFormPrice('');
      }
    } catch (error: any) {
      addToast(error?.data?.message || 'Thao tác thất bại!', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
      try {
        await deleteProduct({
          id,
          simulateError,
          delay: apiDelay,
        }).unwrap();
        addToast('Xóa thành công', 'success');
      } catch (error: any) {
        addToast(error?.data?.message || 'Xóa sản phẩm thất bại!', 'error');
      }
    }
  };

  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormPrice(product.price.toString());
    setFormCategory(product.category);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setFormName('');
    setFormPrice('');
    setFormCategory('Điện thoại');
  };

  const isMutating = isAdding || isUpdating || isDeleting;

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <h1>Bài 8: Quản lý Sản phẩm - Tự động làm mới Cache</h1>
        <p>Sử dụng RTK Query Mutations &amp; InvalidatesTags để tự động đồng bộ Client-Server</p>
        <div className="student-info">
          <span><strong>Học viên:</strong> Nguyễn Văn A</span>
          <span><strong>Bài tập:</strong> Slot 07 - RTK Query Cache Invalidation</span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid">
        {/* Left column: Form & Simulator Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Simulation controller card */}
          <div className="card simulation-panel">
            <h3>Bảng giả lập API Server</h3>
            
            <label className="checkbox-label" style={{ fontWeight: '500', color: '#92400e' }}>
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(e) => setSimulateError(e.target.checked)}
              />
              Giả lập lỗi Server (HTTP 500)
            </label>
            <p style={{ fontSize: '0.8rem', color: '#b45309', marginBottom: '0.75rem', lineHeight: '1.3' }}>
              Khi bật tùy chọn này, các mutation Thêm/Sửa/Xóa sẽ trả về mã lỗi 500. RTK Query sẽ không tự động xóa cache, do đó danh sách sản phẩm sẽ giữ nguyên không đổi.
            </p>

            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.85rem', color: '#92400e', display: 'flex', justifyContent: 'space-between' }}>
                <span>Độ trễ API:</span>
                <strong>{apiDelay}ms</strong>
              </label>
              <input
                type="range"
                min="0"
                max="3000"
                step="100"
                value={apiDelay}
                onChange={(e) => setApiDelay(Number(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Form card */}
          <div className="card">
            <h2>{editingProduct ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="prod-name">Tên sản phẩm</label>
                <input
                  id="prod-name"
                  type="text"
                  className="form-control"
                  placeholder="Nhập tên sản phẩm..."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  disabled={isMutating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prod-price">Giá sản phẩm (VNĐ)</label>
                <input
                  id="prod-price"
                  type="number"
                  className="form-control"
                  placeholder="Nhập giá sản phẩm..."
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  disabled={isMutating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prod-category">Danh mục</label>
                <select
                  id="prod-category"
                  className="form-control"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  disabled={isMutating}
                >
                  <option value="Điện thoại">Điện thoại</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Máy tính bảng">Máy tính bảng</option>
                  <option value="Phụ kiện">Phụ kiện</option>
                </select>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                {editingProduct && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancelEdit}
                    disabled={isMutating}
                  >
                    Hủy
                  </button>
                )}
                <button
                  type="submit"
                  className={`btn btn-primary ${isMutating ? 'btn-disabled' : ''}`}
                  disabled={isMutating}
                >
                  {isAdding || isUpdating ? 'Đang xử lý...' : editingProduct ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right column: Product list table */}
        <div className="card" style={{ position: 'relative' }}>
          <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
            <h2 style={{ border: 'none', margin: 0, padding: 0 }}>Danh sách sản phẩm</h2>
            <button
              onClick={() => refetch()}
              className="btn btn-secondary"
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', margin: 0 }}
              disabled={isFetching}
            >
              {isFetching ? 'Đang tải...' : 'Làm mới (Refetch)'}
            </button>
          </div>

          {isFetchError && (
            <div className="error-banner">
              Lỗi tải dữ liệu sản phẩm! Vui lòng thử lại sau.
            </div>
          )}

          {isFetching && products.length === 0 ? (
            <div className="loading">Đang kết nối Server và lấy dữ liệu...</div>
          ) : products.length === 0 ? (
            <div className="empty-state">Không có sản phẩm nào trong hệ thống. Hãy thêm mới!</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="product-table">
                <thead>
                  <tr>
                    <th>Tên sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Đơn giá</th>
                    <th style={{ textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td style={{ fontWeight: '500' }}>{product.name}</td>
                      <td>
                        <span className={`badge ${
                          product.category === 'Laptop' ? 'badge-info' : ''
                        }`}>
                          {product.category}
                        </span>
                      </td>
                      <td style={{ color: '#059669', fontWeight: '600' }}>
                        {product.price.toLocaleString('vi-VN')} đ
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-edit"
                          onClick={() => handleStartEdit(product)}
                          disabled={isMutating}
                        >
                          Sửa
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(product.id)}
                          disabled={isMutating}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span>{toast.message}</span>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
