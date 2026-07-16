import { isRejectedWithValue } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';
import { addNotification } from '../slices/notificationSlice';

export const errorLoggerMiddleware: Middleware = (api) => (next) => (action) => {
  // Intercept actions rejected by RTK Query
  if (isRejectedWithValue(action)) {
    let message = 'Đã xảy ra lỗi không xác định khi kết nối với máy chủ.';
    let status: string | number = 'ERROR';

    const payload = action.payload as any;

    if (payload) {
      status = payload.status ?? 'ERROR';
      
      if (payload.data) {
        if (typeof payload.data === 'object') {
          message = payload.data.message || JSON.stringify(payload.data);
        } else if (typeof payload.data === 'string') {
          message = payload.data;
        }
      } else if (payload.error) {
        message = payload.error;
      }
    } else if (action.error) {
      message = action.error.message || message;
    }

    // Friendly error messaging for common HTTP error codes
    if (status === 404) {
      message = 'Không tìm thấy dữ liệu yêu cầu (404 Not Found).';
    } else if (status === 500) {
      message = 'Máy chủ gặp sự cố (500 Internal Server Error).';
    } else if (status === 'FETCH_ERROR') {
      message = 'Mất kết nối mạng hoặc server không phản hồi (Network Error).';
    }

    // Automatically dispatch action to display Toast notification
    api.dispatch(
      addNotification({
        message,
        type: 'error',
        status,
      })
    );
  }

  return next(action);
};
