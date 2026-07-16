import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

export interface Post {
  id: number;
  title: string;
  content: string;
  likes: number;
  isLiked: boolean;
}

// Giả lập cơ sở dữ liệu trên server
let serverPost: Post = {
  id: 1,
  title: "Tối ưu hóa trải nghiệm UI với Optimistic Updates trong React",
  content: "Optimistic Updates (Cập nhật Lạc quan) là một kỹ thuật xuất sắc giúp nâng cao trải nghiệm người dùng (UX). Thay vì bắt người dùng phải nhìn màn hình chờ xoay vòng suốt 2 giây khi bấm Thích bài viết, ta cập nhật trạng thái đã Thích ngay lập tức trên màn hình. Nếu kết nối mạng thành công, trạng thái được giữ nguyên. Nếu gặp lỗi, hệ thống sẽ tự động hoàn tác (Rollback) về trạng thái cũ.",
  likes: 42,
  isLiked: false,
};

export const postsApi = createApi({
  reducerPath: 'postsApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Post'],
  endpoints: (builder) => ({
    getPost: builder.query<Post, void>({
      queryFn: async () => {
        // Giả lập thời gian load ban đầu rất nhanh
        await new Promise((resolve) => setTimeout(resolve, 150));
        return { data: { ...serverPost } };
      },
    }),
    toggleLike: builder.mutation<Post, { shouldFail: boolean; isOptimistic: boolean }>({
      queryFn: async ({ shouldFail }) => {
        // Giả lập thời gian xử lý chậm của server (2 giây)
        await new Promise((resolve) => setTimeout(resolve, 2000));

        if (shouldFail) {
          return {
            error: {
              status: 500,
              data: { message: "Kết nối thất bại! Không thể cập nhật lượt thích." }
            }
          };
        }

        // Cập nhật DB trên "server giả lập"
        if (serverPost.isLiked) {
          serverPost.likes -= 1;
          serverPost.isLiked = false;
        } else {
          serverPost.likes += 1;
          serverPost.isLiked = true;
        }

        return { data: { ...serverPost } };
      },
      
      // Triển khai Optimistic Update sử dụng onQueryStarted
      async onQueryStarted({ isOptimistic }, { dispatch, queryFulfilled }) {
        // Nếu người dùng chọn dùng cơ chế Optimistic
        if (isOptimistic) {
          // 1. Cập nhật cache ngay lập tức trước khi API phản hồi
          const patchResult = dispatch(
            postsApi.util.updateQueryData('getPost', undefined, (draft) => {
              if (draft) {
                if (draft.isLiked) {
                  draft.likes -= 1;
                  draft.isLiked = false;
                } else {
                  draft.likes += 1;
                  draft.isLiked = true;
                }
              }
            })
          );

          try {
            // 2. Chờ kết quả API phản hồi
            await queryFulfilled;
          } catch {
            // 3. Nếu xảy ra lỗi, thực hiện rollback (hoàn tác) về trạng thái cũ
            patchResult.undo();
          }
        }
      },
    }),
  }),
});

export const { useGetPostQuery, useToggleLikeMutation } = postsApi;
