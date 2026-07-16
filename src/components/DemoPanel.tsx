import React, { useState } from 'react';
import {
  useLazyGetSuccessPostQuery,
  useLazyGetNotFoundPostQuery,
  useLazyGetServerErrorQuery,
  useLazyGetNetworkErrorQuery,
} from '../store/services/apiSlice';
import { useAppDispatch } from '../store';
import { clearAllNotifications } from '../store/slices/notificationSlice';

export const DemoPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const [lastAction, setLastAction] = useState<string>('Chưa thực hiện request nào');

  // RTK Query lazy hooks
  const [triggerSuccess, successRes] = useLazyGetSuccessPostQuery();
  const [triggerNotFound, notFoundRes] = useLazyGetNotFoundPostQuery();
  const [triggerServerError, serverErrorRes] = useLazyGetServerErrorQuery();
  const [triggerNetworkError, networkErrorRes] = useLazyGetNetworkErrorQuery();

  const handleSuccessClick = async () => {
    setLastAction('Gọi API thành công (GET /posts/1)');
    try {
      // RTK Query unwrapped promises will throw if rejected, 
      // but we don't have to handle toasts here!
      await triggerSuccess().unwrap();
    } catch (err) {
      console.log('Component caught success trigger error (expected none):', err);
    }
  };

  const handleNotFoundClick = async () => {
    setLastAction('Gọi API lỗi 404 (GET /posts/999999)');
    try {
      await triggerNotFound().unwrap();
    } catch (err) {
      // Component chỉ cần catch để tránh unhandled promise rejection error, 
      // HOÀN TOÀN không cần code hiển thị Toast ở đây.
      console.log('Component caught 404 error locally:', err);
    }
  };

  const handleServerErrorClick = async () => {
    setLastAction('Gọi API lỗi 500 (GET /status/500)');
    try {
      await triggerServerError().unwrap();
    } catch (err) {
      console.log('Component caught 500 error locally:', err);
    }
  };

  const handleNetworkErrorClick = async () => {
    setLastAction('Gọi API lỗi mạng (GET /invalid-domain)');
    try {
      await triggerNetworkError().unwrap();
    } catch (err) {
      console.log('Component caught Network error locally:', err);
    }
  };

  const handleClearNotifications = () => {
    dispatch(clearAllNotifications());
  };

  // Determine current active result to display in panel
  const getActiveResult = () => {
    if (successRes.isFetching || notFoundRes.isFetching || serverErrorRes.isFetching || networkErrorRes.isFetching) {
      return { status: 'loading', data: 'Đang gửi request và đợi phản hồi...' };
    }
    if (successRes.isSuccess) {
      return { status: 'success', data: successRes.data };
    }
    if (notFoundRes.isError) {
      return { status: 'error', data: notFoundRes.error };
    }
    if (serverErrorRes.isError) {
      return { status: 'error', data: serverErrorRes.error };
    }
    if (networkErrorRes.isError) {
      return { status: 'error', data: networkErrorRes.error };
    }
    return { status: 'idle', data: 'Bấm một trong các nút phía trên để bắt đầu test.' };
  };

  const activeRes = getActiveResult();

  return (
    <div className="demo-panel">
      <div className="demo-header">
        <h3>Bảng Điều Khiển Gọi API Demo</h3>
        <p className="demo-subtitle">
          Tất cả các hàm trigger() trong component đều <strong>không</strong> chứa code gọi Toast. 
          Middleware ở Redux Store tự động bắt các action lỗi và đẩy thông báo.
        </p>
      </div>

      <div className="button-group">
        <button onClick={handleSuccessClick} className="btn btn-success">
          Gọi API Thành Công (200 OK)
        </button>
        <button onClick={handleNotFoundClick} className="btn btn-warning">
          Gọi API Lỗi 404 (Not Found)
        </button>
        <button onClick={handleServerErrorClick} className="btn btn-danger">
          Gọi API Lỗi 500 (Internal Error)
        </button>
        <button onClick={handleNetworkErrorClick} className="btn btn-dark">
          Gọi API Lỗi Mạng (Network Error)
        </button>
      </div>

      <div className="action-info">
        <strong>Thao tác cuối:</strong> <span className="action-badge">{lastAction}</span>
      </div>

      <div className="result-section">
        <h4>Trạng thái phản hồi tại Component:</h4>
        <pre className={`response-box response-${activeRes.status}`}>
          {typeof activeRes.data === 'object'
            ? JSON.stringify(activeRes.data, null, 2)
            : activeRes.data}
        </pre>
      </div>

      <div className="control-section">
        <button onClick={handleClearNotifications} className="btn btn-outline">
          Xóa nhanh tất cả Toasts thông báo
        </button>
      </div>
    </div>
  );
};

export default DemoPanel;
