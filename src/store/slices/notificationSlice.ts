import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'error' | 'success' | 'info';
  status?: string | number;
}

interface NotificationState {
  toasts: ToastMessage[];
}

const initialState: NotificationState = {
  toasts: [],
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addNotification: (
      state,
      action: PayloadAction<Omit<ToastMessage, 'id'>>
    ) => {
      const newToast: ToastMessage = {
        ...action.payload,
        id: Math.random().toString(36).substring(2, 9),
      };
      state.toasts.push(newToast);
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    clearAllNotifications: (state) => {
      state.toasts = [];
    },
  },
});

export const { addNotification, removeNotification, clearAllNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
