import React from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  title?: string;
  description?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  children?: React.ReactNode;
}

export function Modal({ open, title, description, onConfirm, onCancel, confirmText = "Confirm", cancelText = "Cancel", children }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        {title && <h2 className="text-lg font-bold mb-2">{title}</h2>}
        {description && <p className="text-sm text-zinc-600 mb-4">{description}</p>}
        {children}
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel} className="px-4 py-2 rounded bg-zinc-200 text-zinc-800 hover:bg-zinc-300 font-medium">{cancelText}</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
