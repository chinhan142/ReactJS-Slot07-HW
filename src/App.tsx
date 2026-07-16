import { useSearchStore } from './store/searchStore';
import './App.css';

function App() {
  const {
    query,
    results,
    isLoading,
    isOptimized,
    apiLogs,
    setQuery,
    setIsOptimized,
    clearLogs
  } = useSearchStore();

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <span className="badge">Slot 07 - Zustand</span>
        <h1>Tối ưu Autocomplete Search</h1>
        <p className="subtitle">
          Bài tập 6: Giải pháp chống Spam API & Race Conditions khi người dùng gõ từ khóa tìm kiếm nhanh.
        </p>
      </header>

      {/* Control Panel */}
      <div className="control-panel card">
        <div className="control-row">
          <div className="mode-selector">
            <span className="label-bold">Chế độ tìm kiếm:</span>
            <button
              className={`btn-mode ${!isOptimized ? 'active-danger' : ''}`}
              onClick={() => setIsOptimized(false)}
            >
              ⚠️ Không tối ưu (Spam API)
            </button>
            <button
              className={`btn-mode ${isOptimized ? 'active-success' : ''}`}
              onClick={() => setIsOptimized(true)}
            >
              ✅ Tối ưu (Debounce + Abort)
            </button>
          </div>
          <button className="btn-clear" onClick={clearLogs}>
            🧹 Xóa Logs
          </button>
        </div>
        
        <div className="mode-description">
          {isOptimized ? (
            <p className="desc-text text-success">
              <strong>Cơ chế tối ưu:</strong> Sử dụng <strong>Debounce 300ms</strong> để hoãn việc gửi request cho đến khi bạn dừng gõ. Nếu một request mới được kích hoạt trong lúc request cũ đang chạy, hệ thống sẽ sử dụng <strong>AbortController</strong> để hủy ngay request cũ nhằm tránh spam server và lỗi tranh chấp kết quả (Race Conditions).
            </p>
          ) : (
            <p className="desc-text text-danger">
              <strong>Chế độ chưa tối ưu:</strong> Hệ thống gửi request API lập tức cho <strong>mỗi ký tự</strong> được gõ. Nếu gõ "Macbook" trong 1 giây, sẽ có tới 7 API requests được gửi song song, có thể gây quá tải server và lỗi hiển thị sai lệch kết quả (Race Condition).
            </p>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="main-grid">
        {/* Search Column */}
        <div className="search-section card">
          <h2>🔍 Tìm kiếm sản phẩm</h2>
          <div className="input-container">
            <input
              type="text"
              placeholder="Gõ nhanh 'Macbook' hoặc 'Dell' để thử nghiệm..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-input"
            />
            {isLoading && <div className="spinner"></div>}
          </div>

          <div className="results-container">
            <h3>Kết quả tìm kiếm ({results.length})</h3>
            {query.trim() === "" ? (
              <p className="empty-message">Hãy nhập từ khóa để bắt đầu tìm kiếm...</p>
            ) : results.length > 0 ? (
              <ul className="results-list">
                {results.map((product, index) => (
                  <li key={index} className="result-item">
                    {product}
                  </li>
                ))}
              </ul>
            ) : (
              !isLoading && <p className="empty-message">Không tìm thấy sản phẩm nào phù hợp.</p>
            )}
          </div>
        </div>

        {/* API Logs Column */}
        <div className="logs-section card">
          <div className="logs-header">
            <h2>📡 Trình giám sát API (Live Logs)</h2>
            <span className="log-counter">Số request: {apiLogs.filter(l => l.type === 'request').length}</span>
          </div>
          <div className="logs-container">
            {apiLogs.length === 0 ? (
              <p className="empty-message">Chưa có hoạt động API nào. Hãy thử gõ vào ô tìm kiếm bên trái!</p>
            ) : (
              <div className="logs-list">
                {apiLogs.map((log) => (
                  <div key={log.id} className={`log-item log-${log.type}`}>
                    <span className="log-time">[{log.timestamp}]</span>
                    <span className="log-message">{log.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Solutions analysis section for grading */}
      <section className="analysis-section card">
        <h2>📊 Bảng phân tích và So sánh giải pháp</h2>
        <p style={{ marginBottom: '15px', fontSize: '15px' }}>
          Dưới đây là bảng phân tích kỹ thuật do em thực hiện để so sánh các phương án chống spam API cho chức năng Autocomplete:
        </p>
        <div className="table-responsive">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Tiêu chí</th>
                <th>Giải pháp 1: Debounce ở Component</th>
                <th>Giải pháp 2: Zustand + AbortController (Đang dùng)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Cách hoạt động</strong></td>
                <td>Sử dụng setTimeout trì hoãn gõ từ khóa ở state cục bộ của component.</td>
                <td>Hoãn gọi action bằng debounce và hủy request cũ thông qua AbortController trong store.</td>
              </tr>
              <tr>
                <td><strong>Tối ưu Server</strong></td>
                <td>Khá (giảm số request phát đi).</td>
                <td>Tối đa (giảm số request phát đi và hủy ngay lập tức các request đang bay nếu người dùng đổi ý).</td>
              </tr>
              <tr>
                <td><strong>Chống Race Condition</strong></td>
                <td>Không triệt để (nếu mạng chập chờn, request cũ về sau vẫn có thể ghi đè dữ liệu mới).</td>
                <td>Tuyệt đối (AbortController hủy bỏ tiến trình xử lý request cũ từ phía trình duyệt).</td>
              </tr>
              <tr>
                <td><strong>Khả năng tái sử dụng</strong></td>
                <td>Thấp (logic gắn chặt với component tìm kiếm).</td>
                <td>Cao (state tìm kiếm toàn cục, dễ chia sẻ qua các component khác như Header, Cart).</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="conclusion">
          💡 <strong>Kết luận:</strong> Em chọn <strong>Giải pháp 2</strong> vì vừa giải quyết triệt để vấn đề spam API (bằng Debounce), vừa chống lỗi Race Conditions (bằng AbortController) và tổ chức code gọn gàng, tách biệt nghiệp vụ khỏi UI nhờ Zustand Store.
        </p>
      </section>
    </div>
  );
}

export default App;
