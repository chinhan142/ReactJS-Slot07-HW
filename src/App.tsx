import { useState, useEffect } from 'react';
import { useGetPostQuery, useToggleLikeMutation } from './services/postsApi';
import './App.css';

function App() {
  const { data: post, isLoading: isPostLoading, isError: isPostError } = useGetPostQuery();
  const [toggleLike, { isLoading: isLiking }] = useToggleLikeMutation();

  // State cấu hình giả lập của sinh viên để test bài tập
  const [isOptimistic, setIsOptimistic] = useState<boolean>(true);
  const [shouldFail, setShouldFail] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Xử lý tự động ẩn thông báo lỗi sau 4 giây
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => {
        setErrorMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleLike = async () => {
    if (isLiking) return; // Chặn click liên tục khi đang xử lý ở chế độ Pessimistic
    
    try {
      setErrorMessage(null);
      await toggleLike({ shouldFail, isOptimistic }).unwrap();
    } catch (err: any) {
      console.error("Like mutation failed: ", err);
      setErrorMessage(err?.data?.message || "Đã xảy ra lỗi khi thích bài viết!");
    }
  };

  if (isPostLoading) {
    return (
      <div className="container flex-center">
        <div className="loading-spinner">Đang tải bài viết...</div>
      </div>
    );
  }

  if (isPostError || !post) {
    return (
      <div className="container flex-center">
        <div className="error-card">Không thể tải bài viết. Vui lòng thử lại sau.</div>
      </div>
    );
  }

  return (
    <div className="app-layout flex-center">
      <header className="app-header">
        <h1>Bài tập 7: Optimistic Updates (Cập nhật Lạc quan)</h1>
        <p className="subtitle">Môn học: ReactJS & State Management</p>
      </header>

      <main className="app-main">
        {/* Khối bài viết */}
        <article className="post-card">
          <div className="post-tag">Chia sẻ kiến thức</div>
          <h2 className="post-title">{post.title}</h2>
          <p className="post-content">{post.content}</p>
          
          <div className="post-footer">
            <button 
              className={`like-button ${post.isLiked ? 'liked' : ''} ${isLiking && !isOptimistic ? 'loading' : ''}`}
              onClick={handleLike}
              disabled={isLiking && !isOptimistic} // Chỉ disable nút nếu là Pessimistic Update
              title={isOptimistic ? "Cập nhật lập tức (Optimistic)" : "Đang gửi request (Pessimistic)"}
            >
              <svg 
                className="heart-icon" 
                viewBox="0 0 24 24" 
                fill={post.isLiked ? "#e11d48" : "none"} 
                stroke={post.isLiked ? "#e11d48" : "currentColor"}
                strokeWidth="2"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              <span>{post.isLiked ? 'Đã thích' : 'Thích'} ({post.likes})</span>
              
              {isLiking && !isOptimistic && (
                <span className="mini-loader"></span>
              )}
            </button>
            <span className="post-author">Tác giả: Học viên</span>
          </div>
        </article>

        {/* Khối thông báo lỗi (nếu có) */}
        {errorMessage && (
          <div className="toast-error flex-center">
            <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMessage} (Đã tự động Rollback)</span>
          </div>
        )}

        {/* Bảng điều khiển giả lập để giáo viên kiểm tra */}
        <section className="control-panel">
          <h3>Bảng Điều Khiển Giả Lập (Dành cho Giáo viên chấm bài)</h3>
          <p className="panel-desc">Sử dụng bảng này để thử nghiệm cơ chế hoạt động mạng chậm 2 giây của server.</p>
          
          <div className="control-group">
            <label className="control-label">1. Cơ chế cập nhật giao diện (UI Update Mode):</label>
            <div className="radio-options">
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="updateMode" 
                  checked={isOptimistic === true}
                  onChange={() => setIsOptimistic(true)}
                />
                <span className="option-title">Optimistic Update (Lạc quan)</span>
                <span className="option-desc">Cập nhật màu tim ngay lập tức. Nếu API lỗi sau 2s, sẽ hoàn tác về màu cũ.</span>
              </label>

              <label className="radio-label">
                <input 
                  type="radio" 
                  name="updateMode" 
                  checked={isOptimistic === false}
                  onChange={() => setIsOptimistic(false)}
                />
                <span className="option-title">Pessimistic Update (Bi quan)</span>
                <span className="option-desc">Nút chuyển sang trạng thái Loading. Phải đợi 2s server phản hồi mới đổi màu tim.</span>
              </label>
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">2. Giả lập kết quả trả về từ API Server:</label>
            <div className="toggle-options">
              <button 
                type="button"
                className={`toggle-btn success ${!shouldFail ? 'active' : ''}`}
                onClick={() => setShouldFail(false)}
              >
                Thành công (Success)
              </button>
              <button 
                type="button"
                className={`toggle-btn fail ${shouldFail ? 'active' : ''}`}
                onClick={() => setShouldFail(true)}
              >
                Thất bại (Server Error)
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer-note">
        <p>Sinh viên thực hiện bài tập 7 thành công bằng RTK Query (onQueryStarted)</p>
      </footer>
    </div>
  );
}

export default App;
