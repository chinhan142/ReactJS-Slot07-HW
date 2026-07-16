import React from 'react';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { CheckoutForm } from './components/CheckoutForm';
import { OrderSummary } from './components/OrderSummary';
import { SuccessModal } from './components/SuccessModal';
import './App.css';

const App: React.FC = () => {
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <span className="header-logo">🛒 Student E-Store</span>
          <h1 className="header-title">Hệ thống Thanh toán Đơn hàng</h1>
          <span className="header-badge">Bài tập 10 - Zustand</span>
        </div>
      </header>

      <main className="main-content">
        <div className="grid-layout">
          {/* Cột trái: Chọn sản phẩm & Điền thông tin */}
          <div className="left-column">
            <section className="app-section">
              <ProductList />
            </section>
            
            <section className="app-section">
              <CheckoutForm />
            </section>
          </div>

          {/* Cột phải: Xem giỏ hàng & Review thanh toán */}
          <div className="right-column">
            <section className="app-section sticky-section">
              <Cart />
              <div style={{ height: '20px' }}></div>
              <OrderSummary />
            </section>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>© 2026 - Bài tập 10 (Zustand & React) - Học viên nộp bài</p>
      </footer>

      {/* Modal hiển thị khi checkout thành công */}
      <SuccessModal />
    </div>
  );
};

export default App;
