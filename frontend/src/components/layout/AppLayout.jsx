import { Outlet } from 'react-router-dom';
import Sidebar, { BottomNav } from './Sidebar';
import TopBar from './TopBar';
import OfflineBanner from '../shared/OfflineBanner';
import { useSync } from '../../hooks/useSync';

export default function AppLayout() {
  const { isOnline } = useSync();

  return (
    <div className="min-h-screen bg-bg-light flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        <OfflineBanner isOnline={isOnline} />
        <TopBar />
        <main className="flex-1 p-4 pb-20 sm:pb-4 overflow-auto">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
