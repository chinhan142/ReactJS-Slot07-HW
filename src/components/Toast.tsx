import React, { useEffect } from 'react';
import { useAppDispatch } from '../store';
import { removeNotification } from '../store/slices/notificationSlice';
import type { ToastMessage } from '../store/slices/notificationSlice';

interface ToastProps {
  toast: ToastMessage;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeNotification(toast.id));
    }, 4500); // Auto-dismiss after 4.5 seconds

    return () => clearTimeout(timer);
  }, [toast.id, dispatch]);

  const handleClose = () => {
    dispatch(removeNotification(toast.id));
  };

  return (
    <div className="toast-item">
      <div className="toast-header">
        <span className="toast-badge">HTTP {toast.status}</span>
        <button className="toast-close-btn" onClick={handleClose} aria-label="Close">
          &times;
        </button>
      </div>
      <div className="toast-body">
        {toast.message}
      </div>
    </div>
  );
};
