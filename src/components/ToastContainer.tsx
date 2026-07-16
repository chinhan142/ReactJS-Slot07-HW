import React from 'react';
import { useAppSelector } from '../store';
import { Toast } from './Toast';

export const ToastContainer: React.FC = () => {
  const toasts = useAppSelector((state) => state.notification.toasts);

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
export default ToastContainer;
