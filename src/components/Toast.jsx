import React from 'react';
import { useTasks } from '../context/TaskContext';
import { Info, CheckCircle, AlertTriangle, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useTasks();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        let Icon = Info;
        let iconClass = 'info';
        if (toast.type === 'success') {
          Icon = CheckCircle;
          iconClass = 'success';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          iconClass = 'warning';
        }

        return (
          <div key={toast.id} className="toast">
            <div className={`toast-icon ${iconClass}`}>
              <Icon size={16} />
            </div>
            <div className="toast-content">
              <div className="toast-title">{toast.title}</div>
              <div className="toast-msg">{toast.msg}</div>
            </div>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
