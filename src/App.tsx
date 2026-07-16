import DemoPanel from './components/DemoPanel';
import ToastContainer from './components/ToastContainer';
import './App.css';

function App() {
  return (
    <main className="app-main">
      <header className="app-header">
        <h1>Bài Tập 9: Hệ Thống Mini Notification (Bắt Lỗi Global)</h1>
        <p className="app-desc">
          Xây dựng cơ chế Middleware trong Redux Toolkit tự động chặn các action thất bại (có đuôi <code>.rejected</code> / <code>isRejectedWithValue</code>)
          để đẩy thông báo Toast lên màn hình, giải phóng component khỏi code hiển thị lỗi lặp lại.
        </p>
      </header>

      <section className="app-content">
        <DemoPanel />
      </section>

      {/* Container hiển thị các Toast thông báo lỗi */}
      <ToastContainer />
    </main>
  );
}

export default App;
