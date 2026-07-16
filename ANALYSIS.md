# BÁO CÁO PHÂN TÍCH & ĐỀ XUẤT GIẢI PHÁP TỐI ƯU AUTOCOMPLETE SEARCH

## 1. Đặt vấn đề (Bối cảnh)
Khi người dùng thực hiện tìm kiếm tự động (Autocomplete/Search-as-you-type), hệ thống sẽ gọi API tìm kiếm ngay khi người dùng gõ ký tự.
Nếu không có cơ chế tối ưu, khi người dùng gõ nhanh từ khóa `"Macbook"` (7 ký tự) trong vòng 1 giây, trình duyệt sẽ gửi liên tục 7 requests API lên Server:
1. `GET /api/products?q=M`
2. `GET /api/products?q=Ma`
3. `GET /api/products?q=Mac`
4. ...
5. `GET /api/products?q=Macbook`

**Hậu quả:**
*   **Spam Server**: Gây lãng phí tài nguyên mạng và băng thông, làm quá tải server.
*   **Race Conditions (Tranh chấp tài nguyên)**: Request tìm chữ `"Mac"` phản hồi chậm hơn request tìm chữ `"Macbook"`, dẫn đến kết quả hiển thị trên UI bị sai lệch (gõ xong "Macbook" nhưng kết quả cuối cùng lại hiển thị của từ "Mac").

---

## 2. Các giải pháp đề xuất

Để giải quyết vấn đề trên, chúng ta có 2 giải pháp chính:

### Giải pháp 1: Sử dụng Debounce thuần tại React Component
*   **Mô tả**: Sử dụng `useState` cho giá trị ô input và một `useEffect` kết hợp `setTimeout`/`clearTimeout` để trì hoãn việc cập nhật từ khóa tìm kiếm thực tế (ví dụ: đợi 300ms sau khi người dùng ngừng gõ mới gọi API).
*   **Cách triển khai**:
    ```javascript
    const [searchTerm, setSearchTerm] = useState("");
    
    useEffect(() => {
      const handler = setTimeout(() => {
        if (searchTerm.trim() !== "") {
          fetchApi(searchTerm);
        }
      }, 300);
      return () => clearTimeout(handler);
    }, [searchTerm]);
    ```

### Giải pháp 2: Quản lý Debounce và Hủy Request (AbortController) trong Zustand Store
*   **Mô tả**: Chuyển toàn bộ logic xử lý từ khóa và gọi API vào Zustand store. Khi người dùng nhập liệu, ta cập nhật nhanh từ khóa thô (`query`) lên Store để UI hiển thị mượt mà. Đồng thời, hàm gọi API trong store sẽ dùng cơ chế **AbortController** để tự động hủy (cancel) các request cũ đang chạy nếu có request mới được kích hoạt, kết hợp với trì hoãn gọi API bằng debounce.
*   **Cách triển khai**:
    *   Tạo Zustand store với state `query`, `results`, `isLoading`.
    *   Sử dụng một biến tham chiếu tới `AbortController` hiện tại trong store. Mỗi khi gọi API mới, gọi `.abort()` trên controller cũ để hủy request đang bay trên mạng, sau đó tạo controller mới.

---

## 3. Bảng so sánh và Đánh giá sự đánh đổi (Trade-off)

| Tiêu chí | Giải pháp 1: Debounce thuần tại Component | Giải pháp 2: Zustand Store + AbortController (Chọn) |
| :--- | :--- | :--- |
| **Tốc độ & Hiệu năng** | Trung bình (Giảm số lượng request gửi đi, nhưng không hủy được các request đã lỡ bay đi). | Rất tốt (Vừa giảm request gửi đi bằng debounce, vừa hủy ngay các request lỗi thời bằng AbortController). |
| **Dễ bảo trì & Tái sử dụng** | Kém (Logic debounce nằm rải rác ở Component, khó chia sẻ từ khóa tìm kiếm cho các Component khác như Header, Sidebar). | Tốt (Tách biệt hoàn toàn Logic gọi API và State ra khỏi UI. Component chỉ làm nhiệm vụ hiển thị). |
| **Trải nghiệm người dùng (UX)** | Tốt (UI mượt mà, kết quả chính xác khi người dùng dừng gõ). | Xuất sắc (Không lo lỗi bất đồng bộ Race Condition, UI cập nhật tức thì trạng thái Loading/Kết quả). |
| **Độ phức tạp khi code** | Dễ viết, dễ hiểu với người mới bắt đầu. | Khó hơn một chút vì cần hiểu cơ chế AbortController và quản lý bất đồng bộ trong Zustand. |

---

## 4. Giải pháp lựa chọn
**Lựa chọn: Giải pháp 2 (Sử dụng Zustand Store kết hợp Debounce & AbortController).**

**Lý do chọn:**
1.  Phù hợp với chủ đề môn học (Quản lý State với **Zustand**).
2.  Tối ưu hóa triệt để tài nguyên server bằng cách vừa chặn spam (Debounce) vừa chủ động hủy request thừa (AbortController).
3.  Tách biệt hoàn toàn Business Logic ra khỏi React Component, giúp code component cực kỳ gọn gàng (`App.tsx` chỉ cần gọi hook và hiển thị dữ liệu).
