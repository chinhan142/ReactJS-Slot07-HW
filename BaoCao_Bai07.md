# Báo cáo Phân tích: Giải pháp tối ưu trải nghiệm UI khi Like bài viết

## 1. Bối cảnh & Ràng buộc kỹ thuật
- **Bối cảnh**: Chức năng "Thích" (Like) bài viết gửi request lên server. Tuy nhiên, server phản hồi chậm (khoảng 2 giây).
- **Ràng buộc**: Người dùng không muốn click Like xong phải chờ 2 giây mới thấy nút Like đổi màu (chuyển sang màu đỏ/xanh biểu thị đã thích).

---

## 2. Phân tích các hướng giải quyết (Đa giải pháp)

Để giải quyết vấn đề này, ta có thể áp dụng 2 hướng thiết kế luồng dữ liệu chính:

### Hướng 1: Pessimistic Update (Cập nhật thận trọng / Cập nhật sau)
- **Cách hoạt động**:
  1. Người dùng bấm nút "Like".
  2. Hệ thống đặt trạng thái `isLoading = true` và tạm thời vô hiệu hóa (disable) nút bấm để ngăn spam click.
  3. Gửi API request lên server.
  4. Đợi phản hồi từ server (khoảng 2 giây):
     - Nếu **Thành công**: Cập nhật màu nút Like thành màu đỏ/xanh, hiển thị đã thích và tăng số lượt like, đặt `isLoading = false`.
     - Nếu **Thất bại**: Hiển thị thông báo lỗi, đặt `isLoading = false`.
- **Ưu điểm**:
  - Dữ liệu trên giao diện (UI) luôn đồng bộ chính xác 100% với server.
  - Triển khai code cực kỳ đơn giản (chỉ cần xử lý state `isLoading` và gọi API thông thường).
- **Nhược điểm**:
  - Trải nghiệm người dùng (UX) kém. Người dùng có cảm giác ứng dụng bị đơ, giật lag vì phải đợi 2 giây chỉ để thấy phản hồi của một nút Like đơn giản.

### Hướng 2: Optimistic Update (Cập nhật lạc quan / Cập nhật trước)
- **Cách hoạt động**:
  1. Người dùng bấm nút "Like".
  2. Hệ thống cập nhật giao diện ngay lập tức (chuyển nút Like sang màu đỏ/xanh và tăng số lượt like lên 1) trước khi gửi request.
  3. Gửi API request lên server.
  4. Lưu lại trạng thái cũ (snapshot/rollback function) trước khi cập nhật.
  5. Đợi phản hồi từ server (khoảng 2 giây):
     - Nếu **Thành công**: Giữ nguyên trạng thái UI, hoàn tất quá trình.
     - Nếu **Thất bại**: Sử dụng trạng thái cũ đã lưu để hoàn tác (Rollback) giao diện về ban đầu (quay về màu cũ và giảm số lượt like đi 1), đồng thời hiển thị thông báo lỗi nhỏ cho người dùng biết thao tác bị lỗi.
- **Ưu điểm**:
  - Trải nghiệm người dùng (UX) cực kỳ mượt mà, tức thời. Người dùng cảm thấy ứng dụng phản hồi rất nhanh.
- **Nhược điểm**:
  - Triển khai code phức tạp hơn nhiều vì phải tự quản lý cache và có cơ chế Rollback dữ liệu khi có lỗi xảy ra.

---

## 3. So sánh & Lựa chọn giải pháp

| Tiêu chí | Hướng 1: Pessimistic Update | Hướng 2: Optimistic Update |
| :--- | :--- | :--- |
| **Trải nghiệm người dùng (UX)** | 🔴 Kém (Chờ đợi, tạo cảm giác lag) | 🟢 Xuất sắc (Phản hồi tức thì, mượt mà) |
| **Độ khó triển khai** | 🟢 Dễ (Chỉ cần quản lý state loading cơ bản) | 🟡 Trung bình - Khó (Cần xử lý cache rollback) |
| **Khả năng đồng bộ** | 🟢 Tuyệt đối (UI chỉ đổi khi server xác nhận) | 🟡 Tương đối (Có độ lệch ngắn nếu API bị lỗi) |
| **Ngăn chặn Spam** | 🟢 Dễ (Disable nút bấm khi đang load) | 🟡 Phức tạp hơn (Cần chặn nhấp liên tục hoặc debounce) |

### Quyết định lựa chọn:
Em chọn **Hướng 2: Optimistic Update** vì đối với các tính năng có tính tương tác cao như Like, Thả tim, Bookmark,... trải nghiệm tức thì của người dùng là yếu tố quan trọng nhất. Sự chênh lệch 2 giây là quá lớn đối với trải nghiệm hiện đại.

Em sẽ triển khai giải pháp này bằng **RTK Query** của **Redux Toolkit** sử dụng hàm lifecycle `onQueryStarted` để thực hiện cập nhật cache trước và rollback khi mutation thất bại.
