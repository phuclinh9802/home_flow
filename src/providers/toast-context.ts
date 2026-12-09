
import { createContext } from "react";

export type ToastInput = {
  title: string;
  message?: string;
  tone?: "success" | "error" | "info";
  duration?: number;
};

export type ToastContextValue = {
  showToast: (input: ToastInput) => void;
  dismissToast: () => void;
};

export const ToastContext =
  createContext<ToastContextValue | null>(null);
