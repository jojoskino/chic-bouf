import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import ErrorBoundary from './components/shared/ErrorBoundary';
import ToastContainer from './components/ui/Toast';
import ManagerPinModal from './components/shared/ManagerPinModal';
import { useUiStore } from './store/uiStore';
import { useAuthInit } from './hooks/useAuthInit';

function AppContent() {
  useAuthInit();
  const toasts = useUiStore((s) => s.toasts);
  const removeToast = useUiStore((s) => s.removeToast);

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
      <ManagerPinModal />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
