import React, { createContext, useContext, useState, useEffect } from 'react';
import { MdCheckCircle, MdError, MdInfo, MdClose } from 'react-icons/md';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-md w-full sm:w-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              flex items-center gap-3 p-4 rounded-2xl shadow-2xl animate-in slide-in-from-right-10 duration-300
              ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 
                toast.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-100' : 
                'bg-blue-50 text-blue-800 border-blue-100'}
              border border-white/50 backdrop-blur-xl
            `}
          >
            <div className={`text-xl ${toast.type === 'success' ? 'text-emerald-500' : toast.type === 'error' ? 'text-rose-500' : 'text-blue-500'}`}>
              {toast.type === 'success' && <MdCheckCircle />}
              {toast.type === 'error' && <MdError />}
              {toast.type === 'info' && <MdInfo />}
            </div>
            
            <p className="text-xs font-black uppercase tracking-widest flex-1">
              {toast.message}
            </p>

            <button 
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-black/5 rounded-full transition-colors"
            >
              <MdClose />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
