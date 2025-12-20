// lib/toast.ts
import { toast } from 'sonner';

// Success toast
export const toastSuccess = (
  message: string, 
  description?: string,
  options?: any
) => {
  toast.success(message, {
    description,
    duration: 3000,
    ...options,
  });
};

// Error toast
export const toastError = (
  message: string, 
  description?: string,
  options?: any
) => {
  toast.error(message, {
    description,
    duration: 5000,
    ...options,
  });
};

// Info toast
export const toastInfo = (
  message: string, 
  description?: string,
  options?: any
) => {
  toast.info(message, {
    description,
    duration: 3000,
    ...options,
  });
};

// Warning toast
export const toastWarning = (
  message: string, 
  description?: string,
  options?: any
) => {
  toast.warning(message, {
    description,
    duration: 4000,
    ...options,
  });
};

// Loading toast (returns dismiss function)
export const toastLoading = (
  message: string,
  description?: string
) => {
  return toast.loading(message, {
    description,
    duration: Infinity,
  });
};

// Promise toast (for async operations)
export const toastPromise = (
  promise: Promise<any>,
  loading: string,
  success: string,
  error: string
) => {
  return toast.promise(promise, {
    loading,
    success,
    error,
  });
};

// Custom toast with action
export const toastAction = (
  message: string,
  description: string,
  action: {
    label: string;
    onClick: () => void;
  }
) => {
  return toast(message, {
    description,
    action: {
      label: action.label,
      onClick: action.onClick,
    },
  });
};

// Dismiss specific toast
export const dismissToast = (toastId?: string) => {
  toast.dismiss(toastId);
};

// Dismiss all toasts
export const dismissAllToasts = () => {
  toast.dismiss();
};