# Báo Cáo Phân Tích: Giải Pháp Đồng Bộ Client State & Server State (Filter/Search)

## 1. Vấn đề và Mục tiêu
Trong ứng dụng thực tế, một bộ lọc tìm kiếm sản phẩm cần có sự đồng bộ nhịp nhàng giữa:
- **Client State**: Từ khóa tìm kiếm do người dùng nhập vào. Trạng thái này cần được quản lý tập trung ở Client (sử dụng Redux Slice) để các component khác có thể tái sử dụng hoặc hiển thị.
- **Server State**: Danh sách sản phẩm trả về từ API tương ứng với từ khóa. Trạng thái này được quản lý và cache bởi RTK Query.

Đồng thời, cần giải quyết bài toán hiệu năng: chặn việc gọi API khi người dùng chỉ nhập khoảng trắng (`" "`), tránh lãng phí tài nguyên server (bẫy dữ liệu).

---

## 2. Giải Pháp Đề Xuất
Để kết nối dữ liệu từ `searchSlice` sang hook của RTK Query, chúng ta sử dụng luồng dữ liệu một chiều (Unidirectional Data Flow) của Redux:

```
[User Input] -> Dispatch(setSearchQuery) -> [searchSlice (Client State)]
                                                       |
                                                  useSelector()
                                                       v
[RTK Query API Response (Server State)] <- useSearchProductsQuery(searchQuery, { skip })
```

### Các bước thực hiện:
1. **Lưu trữ Client State**:
   - Định nghĩa `searchSlice` để quản lý thuộc tính `searchQuery: string`.
   - Dispatch action `setSearchQuery` mỗi khi người dùng thực hiện hành động tìm kiếm (Submit Form).

2. **Lắng nghe và Nối dữ liệu sang RTK Query**:
   - Trong component (`App.tsx`), sử dụng hook `useSelector` để lấy giá trị `searchQuery` hiện tại từ Redux Store.
   - Truyền giá trị này làm đối số trực tiếp vào hook tự động sinh ra bởi RTK Query: `useSearchProductsQuery(trimmedQuery)`. Khi `searchQuery` thay đổi, hook sẽ tự động trigger việc fetch dữ liệu mới.

3. **Xử lý bẫy dữ liệu (Whitespace blocking)**:
   - Trước khi truyền vào hook, thực hiện `trim()` từ khóa để loại bỏ toàn bộ khoảng trắng ở đầu và cuối: `const trimmedQuery = searchQuery.trim();`.
   - Sử dụng tùy chọn `skip` của RTK Query:
     ```typescript
     const shouldSkip = trimmedQuery === '';
     const { data, error, isLoading } = useSearchProductsQuery(trimmedQuery, {
       skip: shouldSkip,
     });
     ```
   - Khi `skip` được set là `true`, RTK Query sẽ **không** thực hiện bất kỳ network request nào lên Server, giải quyết triệt để vấn đề "bẫy dữ liệu khoảng trắng".

---

## 3. Đánh giá Ưu và Nhược điểm
- **Ưu điểm**:
  - Dữ liệu đồng bộ tự động: Chỉ cần cập nhật Client State, Server State sẽ tự động cập nhật theo thông qua cơ chế reactivity của React và RTK Query.
  - Tối ưu hóa tài nguyên: Chặn được các request vô nghĩa (chỉ chứa khoảng trắng) một cách tường minh qua tùy chọn `skip`.
  - Cấu trúc thư mục rõ ràng, phân tách rõ ràng trách nhiệm giữa API Service và Client Store.
- **Nhược điểm**:
  - Cần cài đặt cấu hình Store hơi phức tạp ban đầu cho các dự án cực nhỏ, nhưng rất có lợi khi dự án phình to.
