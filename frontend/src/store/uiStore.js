import { create } from 'zustand';

const MAX_TOASTS = 3;

export const useUiStore = create((set, get) => ({
  sidebarOpen: false,
  theme: 'light',
  toasts: [],
  managerPinModal: { open: false, onSuccess: null, reason: '' },

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setTheme: (theme) => set({ theme }),

  addToast: (toast) => {
    const id = crypto.randomUUID();
    const newToast = { id, ...toast };
    set((s) => {
      const toasts = [...s.toasts, newToast];
      return { toasts: toasts.slice(-MAX_TOASTS) };
    });
    if (!toast.persistent) {
      setTimeout(() => get().removeToast(id), 4000);
    }
    return id;
  },

  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  toast: {
    success: (message, action) => get().addToast({ type: 'success', message, action }),
    error: (message, action) => get().addToast({ type: 'error', message, action }),
    warning: (message, action) => get().addToast({ type: 'warning', message, action }),
    info: (message, action) => get().addToast({ type: 'info', message, action }),
  },

  openManagerPinModal: (onSuccess, reason = '') =>
    set({ managerPinModal: { open: true, onSuccess, reason } }),
  closeManagerPinModal: () =>
    set({ managerPinModal: { open: false, onSuccess: null, reason: '' } }),
}));
