import { create } from 'zustand';

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface ShippingInfo {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  shippingInfo: ShippingInfo;
  total: number;
  date: string;
}

interface StoreState {
  // Product State (Server State Mock)
  products: Product[];
  loadingProducts: boolean;
  productsError: string | null;
  fetchProducts: () => Promise<void>;

  // Cart State (Client State)
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;

  // Shipping Form State (Client State)
  shippingInfo: ShippingInfo;
  updateShippingField: (field: keyof ShippingInfo, value: string) => void;
  resetShippingInfo: () => void;

  // Checkout State (Mutation Mock)
  checkoutStatus: 'idle' | 'loading' | 'success' | 'error';
  checkoutError: string | null;
  lastOrder: Order | null;
  submitOrder: () => Promise<void>;
  resetCheckout: () => void;
}

// Mock Product Data
const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: 'Điện thoại iPhone 15 Pro Max', price: 29990000, description: 'Thiết kế titan bền bỉ, chip A17 Pro mạnh mẽ và hệ thống camera zoom 5x ấn tượng.', category: 'Điện thoại' },
  { id: 2, name: 'Laptop Macbook Air M3 2024', price: 27490000, description: 'Thiết kế mỏng nhẹ, hiệu năng vượt trội từ chip M3 và thời lượng pin lên đến 18 tiếng.', category: 'Laptop' },
  { id: 3, name: 'Tai nghe Bluetooth AirPods Pro 2', price: 5890000, description: 'Chống ồn chủ động tốt hơn gấp 2 lần, âm thanh thích ứng thông minh và hộp sạc MagSafe.', category: 'Phụ kiện' },
  { id: 4, name: 'Đồng hồ Apple Watch Series 9', price: 9490000, description: 'Tính năng chạm hai lần kỳ diệu, màn hình sáng gấp đôi và theo dõi sức khỏe chuyên sâu.', category: 'Phụ kiện' },
  { id: 5, name: 'Bàn phím cơ không dây Keychron K2', price: 1850000, description: 'Bàn phím cơ 84 phím nhỏ gọn, hỗ trợ cả Mac & Windows, switch Gateron gõ cực êm.', category: 'Phụ kiện' },
  { id: 6, name: 'Chuột Logitech MX Master 3S', price: 2490000, description: 'Chuột công thái học cao cấp, cảm biến 8K DPI cực nhạy, nút cuộn điện từ MagSpeed.', category: 'Phụ kiện' }
];

export const useStore = create<StoreState>((set, get) => ({
  // Product State Initial
  products: [],
  loadingProducts: false,
  productsError: null,

  fetchProducts: async () => {
    // Nếu đã có sản phẩm thì không load lại để tránh lãng phí (Cache mechanism)
    if (get().products.length > 0) return;

    set({ loadingProducts: true, productsError: null });
    try {
      // Giả lập độ trễ API 1 giây
      await new Promise((resolve) => setTimeout(resolve, 1000));
      set({ products: MOCK_PRODUCTS, loadingProducts: false });
    } catch {
      set({ productsError: 'Không thể tải danh sách sản phẩm. Vui lòng thử lại!', loadingProducts: false });
    }
  },

  // Cart State Initial
  cart: [],

  addToCart: (product: Product) => {
    const { cart } = get();
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      set({
        cart: cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      });
    } else {
      set({
        cart: [...cart, { id: product.id, name: product.name, price: product.price, quantity: 1 }],
      });
    }
  },

  removeFromCart: (productId: number) => {
    set({
      cart: get().cart.filter((item) => item.id !== productId),
    });
  },

  updateQuantity: (productId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set({
      cart: get().cart.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      ),
    });
  },

  clearCart: () => {
    set({ cart: [] });
  },

  // Shipping Form State Initial
  shippingInfo: {
    name: '',
    phone: '',
    address: '',
    notes: '',
  },

  updateShippingField: (field, value) => {
    set({
      shippingInfo: {
        ...get().shippingInfo,
        [field]: value,
      },
    });
  },

  resetShippingInfo: () => {
    set({
      shippingInfo: {
        name: '',
        phone: '',
        address: '',
        notes: '',
      },
    });
  },

  // Checkout State Initial
  checkoutStatus: 'idle',
  checkoutError: null,
  lastOrder: null,

  submitOrder: async () => {
    const { cart, shippingInfo } = get();

    // Validations trước khi submit
    if (cart.length === 0) {
      set({ checkoutStatus: 'error', checkoutError: 'Giỏ hàng của bạn đang trống!' });
      return;
    }
    if (!shippingInfo.name.trim() || !shippingInfo.phone.trim() || !shippingInfo.address.trim()) {
      set({ checkoutStatus: 'error', checkoutError: 'Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ giao hàng!' });
      return;
    }

    // Kiểm tra định dạng số điện thoại đơn giản (chỉ chứa số và từ 9-11 ký tự)
    const phoneRegex = /^[0-9]{9,11}$/;
    if (!phoneRegex.test(shippingInfo.phone.trim())) {
      set({ checkoutStatus: 'error', checkoutError: 'Số điện thoại không hợp lệ (phải từ 9-11 số)!' });
      return;
    }

    set({ checkoutStatus: 'loading', checkoutError: null });

    try {
      // Giả lập độ trễ mạng khi submit đơn hàng (1.5 giây)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Giả lập lỗi nếu người dùng điền "error" hoặc "lỗi" vào tên/địa chỉ để test trường hợp lỗi
      const lowerName = shippingInfo.name.toLowerCase();
      const lowerAddress = shippingInfo.address.toLowerCase();
      if (lowerName.includes('error') || lowerName.includes('lỗi') || lowerAddress.includes('error') || lowerAddress.includes('lỗi')) {
        throw new Error('Kết nối máy chủ thất bại. Vui lòng thử lại sau!');
      }

      // Tạo hóa đơn thành công
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const newOrder: Order = {
        id: 'DH-' + Math.floor(Math.random() * 900000 + 100000),
        items: [...cart],
        shippingInfo: { ...shippingInfo },
        total,
        date: new Date().toLocaleString('vi-VN'),
      };

      set({
        lastOrder: newOrder,
        checkoutStatus: 'success',
        checkoutError: null,
      });

      // Ràng buộc quy trình: Tự động Clear toàn bộ Giỏ hàng nội bộ & reset form
      get().clearCart();
      get().resetShippingInfo();

    } catch (err: any) {
      set({
        checkoutStatus: 'error',
        checkoutError: err.message || 'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại!',
      });
    }
  },

  resetCheckout: () => {
    set({
      checkoutStatus: 'idle',
      checkoutError: null,
      lastOrder: null,
    });
  },
}));
