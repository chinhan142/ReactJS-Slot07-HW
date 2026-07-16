import { create } from 'zustand';

export interface ApiLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'request' | 'success' | 'cancelled';
}

interface SearchState {
  query: string;
  results: string[];
  isLoading: boolean;
  isOptimized: boolean;
  apiLogs: ApiLog[];
  
  setQuery: (query: string) => void;
  setIsOptimized: (value: boolean) => void;
  clearLogs: () => void;
  performSearch: (searchTerm: string) => Promise<void>;
}

const MOCK_PRODUCTS = [
  "Macbook Pro 14 inch M3",
  "Macbook Air 13 inch M2",
  "Macbook Pro 16 inch M3 Max",
  "Dell XPS 13 Plus",
  "Dell Inspiron 15",
  "HP Spectre x360",
  "HP Pavilion 14",
  "Lenovo ThinkPad X1 Carbon",
  "Lenovo Yoga Slim 7",
  "ASUS Zenbook 14 OLED",
  "ASUS ROG Zephyrus G14",
  "iPhone 15 Pro Max",
  "iPhone 14 Pro",
  "Samsung Galaxy S24 Ultra",
  "Samsung Galaxy Book4"
];

let debounceTimeoutId: any = null;
let currentAbortController: AbortController | null = null;
let logIdCounter = 0;

const getTimestamp = () => {
  const now = new Date();
  return now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
};

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  results: [],
  isLoading: false,
  isOptimized: true,
  apiLogs: [],

  setIsOptimized: (value) => {
    if (debounceTimeoutId) {
      clearTimeout(debounceTimeoutId);
      debounceTimeoutId = null;
    }
    if (currentAbortController) {
      currentAbortController.abort();
      currentAbortController = null;
    }
    set({
      isOptimized: value,
      query: '',
      results: [],
      isLoading: false,
      apiLogs: []
    });
  },

  clearLogs: () => set({ apiLogs: [] }),

  setQuery: (query) => {
    set({ query });

    const { isOptimized, performSearch } = get();

    if (!isOptimized) {
      // Chế độ không tối ưu: Gọi API ngay lập tức cho mỗi ký tự gõ vào
      performSearch(query);
    } else {
      // Chế độ tối ưu: Sử dụng Debounce 300ms
      if (debounceTimeoutId) {
        clearTimeout(debounceTimeoutId);
      }

      debounceTimeoutId = setTimeout(() => {
        performSearch(query);
      }, 300);
    }
  },

  performSearch: async (searchTerm) => {
    // Nếu từ khóa trống, xóa kết quả và dừng
    if (!searchTerm.trim()) {
      set({ results: [], isLoading: false });
      return;
    }

    const { isOptimized } = get();
    
    // Tên của từ khóa hiện tại để hiển thị trong log hủy request
    const abortReason = currentAbortController ? (currentAbortController as any)._searchTerm : '';

    // Hủy request trước đó nếu đang chạy ở chế độ Tối ưu
    if (isOptimized && currentAbortController) {
      currentAbortController.abort();
      
      const cancelledLog: ApiLog = {
        id: `log-${logIdCounter++}`,
        timestamp: getTimestamp(),
        message: `❌ HỦY REQUEST: Hủy yêu cầu tìm "${abortReason}" vì có request mới`,
        type: 'cancelled'
      };
      set(state => ({ apiLogs: [cancelledLog, ...state.apiLogs] }));
    }

    const controller = new AbortController();
    if (isOptimized) {
      (controller as any)._searchTerm = searchTerm; // Gắn thông tin để lấy lại trong log hủy
      currentAbortController = controller;
    }

    // Ghi log gửi request mới
    const newLog: ApiLog = {
      id: `log-${logIdCounter++}`,
      timestamp: getTimestamp(),
      message: `📡 GỬI REQUEST: GET /api/products?q=${encodeURIComponent(searchTerm)}`,
      type: 'request'
    };
    set(state => ({ 
      isLoading: true,
      apiLogs: [newLog, ...state.apiLogs] 
    }));

    try {
      // Giả lập độ trễ mạng 600ms
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          resolve();
        }, 600);

        if (isOptimized) {
          controller.signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }
      });

      // Lọc danh sách sản phẩm mock
      const matched = MOCK_PRODUCTS.filter(product =>
        product.toLowerCase().includes(searchTerm.toLowerCase())
      );

      const successLog: ApiLog = {
        id: `log-${logIdCounter++}`,
        timestamp: getTimestamp(),
        message: `✅ NHẬN KẾT QUẢ: Thành công! Tìm thấy ${matched.length} sản phẩm cho "${searchTerm}"`,
        type: 'success'
      };

      set(state => ({
        results: matched,
        isLoading: false,
        apiLogs: [successLog, ...state.apiLogs]
      }));

      if (isOptimized && currentAbortController === controller) {
        currentAbortController = null;
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        // Request đã bị hủy, không làm gì cả (UI đã log dòng hủy rồi)
        return;
      }
      set({ isLoading: false });
    }
  }
}));
