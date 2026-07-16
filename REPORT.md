# BÁO CÁO PHÂN TÍCH KIẾN TRÚC: HỆ THỐNG MINI NOTIFICATION (BẮT LỖI GLOBAL)

## 1. Vấn đề đặt ra
Trong các dự án thực tế, hệ thống có thể có hàng chục hoặc hàng trăm API khác nhau. Việc viết code xử lý hiển thị Toast (thông báo lỗi) thủ công ở từng component mỗi khi API bị lỗi (ví dụ: lỗi mạng, lỗi 401 Unauthorized, lỗi 500 Server Error) mang lại nhiều nhược điểm lớn:
- **Lặp lại code (Boilerplate code):** Lớp giao diện (Component UI) bị tràn ngập code logic nghiệp vụ phụ như hiển thị thông báo.
- **Khó bảo trì:** Nếu muốn thay đổi thư viện Toast hoặc đổi cách hiển thị lỗi, ta phải sửa đổi hàng chục file Component.
- **Thiếu đồng nhất:** Các lập trình viên khác nhau có thể hiển thị thông báo lỗi theo các kiểu khác nhau (văn bản khác nhau, thời gian đóng khác nhau).

## 2. Giải pháp Kiến trúc: Global Error Middleware
Để giải quyết triệt để vấn đề trên, kiến trúc ứng dụng sử dụng một **Custom Middleware** đứng ở tầng Redux Store đóng vai trò bộ lọc trung gian, tự động chặn bắt các action thất bại từ RTK Query.

### Sơ đồ Luồng dữ liệu (Data Flow)
```
[ Component ]
     │  (Chỉ gọi trigger API, không có code Toast)
     ▼
[ RTK Query Service ] ──(Gọi API lên Server)──► [ Server ]
     │                                             │
     │◄─────────(Phản hồi lỗi 404/500/Mạng)────────┘
     ▼
[ Action (api/queries/rejected) ]
     │
     ▼
[ Custom errorLoggerMiddleware ] (Bắt action bằng isRejectedWithValue)
     │
     ├─► [ Phân tích status/message ]
     │
     ├─► [ Dispatch action: addNotification ] ──► [ notificationSlice ]
                                                         │
                                                         ▼
                                                 [ ToastContainer ]
                                               (Tự động render Toast)
```

## 3. Chi tiết Triển khai Middleware
Middleware sử dụng hàm kiểm tra `isRejectedWithValue` cung cấp sẵn bởi Redux Toolkit. Hàm này sẽ trả về `true` nếu action được gửi lên đại diện cho một request API thất bại từ RTK Query.

```typescript
import { isRejectedWithValue } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';
import { addNotification } from '../slices/notificationSlice';

export const errorLoggerMiddleware: Middleware = (api) => (next) => (action) => {
  // Kiểm tra xem action có phải là cuộc gọi API bị lỗi của RTK Query không
  if (isRejectedWithValue(action)) {
    let message = 'Đã xảy ra lỗi không xác định khi kết nối với máy chủ.';
    let status = action.payload?.status ?? 'ERROR';

    // Trích xuất thông tin lỗi từ payload
    if (action.payload?.data) {
      const data = action.payload.data;
      message = typeof data === 'object' ? data.message || JSON.stringify(data) : data;
    } else if (action.payload?.error) {
      message = action.payload.error;
    }

    // Việt hóa các mã lỗi phổ biến cho thân thiện với người dùng
    if (status === 404) message = 'Không tìm thấy dữ liệu yêu cầu (404 Not Found).';
    else if (status === 500) message = 'Máy chủ gặp sự cố (500 Internal Server Error).';
    else if (status === 'FETCH_ERROR') message = 'Mất kết nối mạng hoặc server không phản hồi.';

    // Gửi thông báo lỗi vào notificationSlice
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
```

## 4. Đánh giá Ưu điểm & Lợi ích
- **Tách biệt mối quan tâm (Separation of Concerns):** Component hoàn toàn không biết và không quan tâm đến việc hiển thị Toast như thế nào. Nhiệm vụ của nó chỉ là gọi API lấy dữ liệu và hiển thị giao diện phù hợp.
- **Tiết kiệm Token & Dòng code:** Không còn các khối `try/catch` lặp lại chỉ để bắn alert/toast lỗi.
- **Trải nghiệm nhất quán:** Mọi API lỗi đều đi qua một cổng xử lý duy nhất, đảm bảo tất cả các Toast lỗi trên ứng dụng đều có chung giao diện và hành vi giống nhau.
- **Mở rộng dễ dàng:** Nếu sau này cần gửi log lỗi về server phân tích (Sentry, LogRocket), ta chỉ cần viết thêm vài dòng code trong duy nhất file Middleware này.
