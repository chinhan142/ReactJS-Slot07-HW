import { createApi } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn } from '@reduxjs/toolkit/query/react';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

interface CustomQueryParams {
  simulateError?: boolean;
  delay?: number;
}

const localBaseQuery: BaseQueryFn<
  {
    url: string;
    method?: string;
    body?: any;
    params?: CustomQueryParams;
  },
  unknown,
  { status: number; data: { message: string } }
> = async ({ url, method = 'GET', body, params }) => {
  // Simulating network delay
  const latency = params?.delay ?? 400;
  await new Promise((resolve) => setTimeout(resolve, latency));

  // Check if we want to simulate a network error
  if (params?.simulateError) {
    return {
      error: {
        status: 500,
        data: { message: 'Lỗi Server (HTTP 500): Thao tác thất bại!' },
      },
    };
  }

  // Helper functions for reading/writing simulated database
  const getStoredProducts = (): Product[] => {
    const data = localStorage.getItem('bt08_products');
    if (!data) {
      const initialProducts: Product[] = [
        { id: '1', name: 'MacBook Air M2', price: 24990000, category: 'Laptop' },
        { id: '2', name: 'iPhone 15 Pro', price: 27990000, category: 'Điện thoại' },
        { id: '3', name: 'iPad Pro M4', price: 28990000, category: 'Máy tính bảng' },
      ];
      localStorage.setItem('bt08_products', JSON.stringify(initialProducts));
      return initialProducts;
    }
    return JSON.parse(data);
  };

  const setStoredProducts = (products: Product[]) => {
    localStorage.setItem('bt08_products', JSON.stringify(products));
  };

  let products = getStoredProducts();

  if (url === '/products') {
    if (method === 'GET') {
      return { data: products };
    } else if (method === 'POST') {
      const newProduct: Product = {
        id: Date.now().toString(),
        name: body.name || 'Sản phẩm mới',
        price: Number(body.price) || 0,
        category: body.category || 'Khác',
      };
      products.push(newProduct);
      setStoredProducts(products);
      return { data: newProduct };
    }
  } else if (url.startsWith('/products/')) {
    const id = url.split('/').pop();
    if (method === 'PUT') {
      const index = products.findIndex((p) => p.id === id);
      if (index !== -1) {
        products[index] = {
          ...products[index],
          name: body.name ?? products[index].name,
          price: body.price !== undefined ? Number(body.price) : products[index].price,
          category: body.category ?? products[index].category,
        };
        setStoredProducts(products);
        return { data: products[index] };
      }
      return {
        error: {
          status: 404,
          data: { message: 'Không tìm thấy sản phẩm cần sửa!' },
        },
      };
    } else if (method === 'DELETE') {
      const index = products.findIndex((p) => p.id === id);
      if (index !== -1) {
        const deletedProduct = products[index];
        products = products.filter((p) => p.id !== id);
        setStoredProducts(products);
        return { data: deletedProduct };
      }
      return {
        error: {
          status: 404,
          data: { message: 'Không tìm thấy sản phẩm cần xóa!' },
        },
      };
    }
  }

  return {
    error: {
      status: 404,
      data: { message: 'Không tìm thấy endpoint tương ứng.' },
    },
  };
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: localBaseQuery,
  tagTypes: ['Product'],
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], CustomQueryParams | void>({
      query: (params) => ({
        url: '/products',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
    addProduct: builder.mutation<Product, { body: Omit<Product, 'id'>; simulateError?: boolean; delay?: number }>({
      query: ({ body, simulateError, delay }) => ({
        url: '/products',
        method: 'POST',
        body,
        params: { simulateError, delay },
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
    updateProduct: builder.mutation<Product, { id: string; body: Omit<Product, 'id'>; simulateError?: boolean; delay?: number }>({
      query: ({ id, body, simulateError, delay }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body,
        params: { simulateError, delay },
      }),
      invalidatesTags: (result, error, { id }) => {
        if (result || error) { /* noop */ }
        return [
          { type: 'Product', id },
          { type: 'Product', id: 'LIST' },
        ];
      },
    }),
    deleteProduct: builder.mutation<Product, { id: string; simulateError?: boolean; delay?: number }>({
      query: ({ id, simulateError, delay }) => ({
        url: `/products/${id}`,
        method: 'DELETE',
        params: { simulateError, delay },
      }),
      invalidatesTags: (result, error, { id }) => {
        if (result || error) { /* noop */ }
        return [
          { type: 'Product', id },
          { type: 'Product', id: 'LIST' },
        ];
      },
    }),
  }),
});

export const {
  useGetProductsQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = apiSlice;
