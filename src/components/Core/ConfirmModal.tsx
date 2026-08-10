import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isAlert?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isAlert = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl z-[101] animate-in fade-in zoom-in-95 duration-200 p-6 overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-rose-500" />
          </div>
          
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            {title}
          </h3>
          <p className="text-sm text-zinc-400 mb-6">
            {message}
          </p>

          <div className="flex w-full space-x-3">
            {!isAlert && (
              <button
                onClick={onClose}
                className="flex-1 py-2 px-4 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 font-medium transition-colors cursor-pointer"
              >
                {cancelText}
              </button>
            )}
            <button
              onClick={() => {
                onConfirm();
                if (isAlert) onClose();
              }}
              className="flex-1 py-2 px-4 rounded-lg bg-rose-600 text-white hover:bg-rose-500 font-medium transition-colors cursor-pointer"
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
