# KIẾN TRÚC VÀ LUỒNG DỮ LIỆU (DATA FLOW) - BÀI TẬP 10

Bài tập này triển khai một luồng Checkout Mini E-commerce sử dụng **Zustand** để quản lý State (Client State & Server State giả lập). Dưới đây là mô tả chi tiết kiến trúc luồng dữ liệu giữa Store, các Component và Server.

---

## 1. Sơ đồ Luồng Dữ Liệu (Mermaid Diagram)

```mermaid
graph TD
    %% Định nghĩa các tác nhân
    Server[(Server API - Mock)]
    Store[(Zustand Global Store)]
    
    subgraph UI Components
        App[App Component]
        ProdList[ProductList Component]
        CartComp[Cart Component]
        FormComp[CheckoutForm Component]
        SummaryComp[OrderSummary Component]
        SuccessModal[SuccessModal Component]
    end

    %% Luồng 1: Lấy danh sách sản phẩm (Server State)
    App -->|1. Mount & Trigger Fetch| Store
    Store -->|2. Request GET /products| Server
    Server -->|3. Return Products Data| Store
    Store -->|4. Update state: products, loading| ProdList

    %% Luồng 2: Tương tác Giỏ hàng (Client State)
    ProdList -->|5. Add to Cart| Store
    CartComp -->|6. Adjust Quantity / Remove| Store
    Store -->|7. Display updated cart & total| CartComp

    %% Luồng 3: Điền Form giao hàng (Client State)
    FormComp -->|8. User input: Name, Phone, Address...| Store
    Store -->|9. Update form state| FormComp

    %% Luồng 4: Submit Order (Client + Server Integration)
    SummaryComp -->|10. Read Cart + Form State| Store
    SummaryComp -->|11. Trigger submitOrder action| Store
    Store -->|12. Post Checkout Data| Server
    Server -->|13. Order Response: Success/Error| Store
    
    %% Luồng 5: Clear giỏ hàng khi thành công
    Store -->|14. Clear Cart & Reset Form| Store
    Store -->|15. Show Success Modal with details| SuccessModal
```

---

## 2. Chi Tiết Luồng Chạy & Các Thành Phần

### A. Global Store (Zustand)
Store được chia thành các phần chính (Slices) nhưng gộp chung trong một `useStore` để dễ dàng giao tiếp qua lại:
1. **Product Slice (Server State giả lập)**:
   - State: `products` (danh sách), `loading` (trạng thái tải), `error` (thông báo lỗi).
   - Action: `fetchProducts()` gọi mock API bất đồng bộ sau 1 giây để lấy danh sách sản phẩm.
2. **Cart Slice (Client State)**:
   - State: `cart` (mảng chứa các item: id, title, price, quantity).
   - Actions: `addToCart()`, `removeFromCart()`, `updateQuantity()`, `clearCart()`.
3. **Checkout Form Slice (Client State)**:
   - State: `shippingInfo` (đối tượng chứa `name`, `phone`, `address`, `notes`).
   - Actions: `updateShippingField()` cập nhật thông tin động cho từng ô input.
4. **Order Submission Slice (Server Mutation giả lập)**:
   - State: `checkoutStatus` (`idle` | `loading` | `success` | `error`), `lastOrder` (thông tin đơn hàng tạo thành công), `checkoutError` (lỗi nếu có).
   - Action: `submitOrder()` gom dữ liệu từ `cart` và `shippingInfo`, giả lập gửi request POST lên server (trễ 1.5 giây để test loading). Nếu thành công thì tự động gọi `clearCart()` và chuyển trạng thái sang `success`.

### B. Luồng Nghiệp Vụ Liên Hoàn (Checkout Flow)
1. **Khởi tạo**: Khi Component `App` mount, nó sẽ gọi action `fetchProducts()` để tải danh sách sản phẩm. Trạng thái `loading` được hiển thị trên component `ProductList`.
2. **Chọn hàng**: Người dùng nhấn "Thêm vào giỏ" ở `ProductList`. Component `Cart` lắng nghe state `cart` và lập tức hiển thị sản phẩm, tính tổng tiền. Người dùng có thể chỉnh sửa số lượng hoặc xóa sản phẩm.
3. **Nhập thông tin giao hàng**: Người dùng điền thông tin vào `CheckoutForm`. Mỗi ký tự nhập vào sẽ cập nhật trực tiếp vào `shippingInfo` trong Zustand Store.
4. **Xác nhận & Mua hàng**: 
   - Component `OrderSummary` và `CheckoutForm` kiểm tra tính hợp lệ của dữ liệu (form không trống, số điện thoại đúng định dạng, giỏ hàng có ít nhất 1 sản phẩm).
   - Khi nhấn nút "Thanh toán", component gọi `submitOrder()`.
   - Trạng thái nút chuyển sang "Đang xử lý..." (disable để chống spam click gây crash hoặc gửi trùng đơn hàng).
5. **Xử lý kết quả**:
   - **Thành công**: Đơn hàng lưu thành công trên Server (mock). Zustand Store tự động thực hiện `clearCart()` (xóa giỏ hàng nội bộ) và đặt lại trạng thái form. Component `SuccessModal` xuất hiện hiển thị hóa đơn và thông tin giao hàng.
   - **Thất bại**: Nếu xảy ra lỗi mạng hoặc lỗi server (giả lập), lỗi sẽ được lưu vào `checkoutError` và hiển thị trên giao diện của `OrderSummary` để người dùng có thể thử lại mà không bị mất thông tin form đã điền.
