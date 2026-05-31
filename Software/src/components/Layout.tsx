import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-bg-page">
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 relative">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
