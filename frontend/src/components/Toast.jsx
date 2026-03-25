import { useState, useCallback } from 'react';

let toastId = 0;
const listeners = new Set();

export function showToast(message, type = 'success') {
  const id = ++toastId;
  listeners.forEach(fn => fn({ id, message, type }));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    setToasts(prev => [...prev, toast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, 3000);
  }, []);

  // 注册监听
  useState(() => {
    listeners.add(addToast);
    return () => listeners.delete(addToast);
  });

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
      ))}
    </div>
  );
}
