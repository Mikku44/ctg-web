import { Outlet, Link, useLocation } from 'react-router'
import { useAuthListener } from '~/lib/firebase/auth';
import { Sidebar } from './components/sidebar';
import { useState } from 'react';
import { LayoutDashboard, List, PlusCircle, LogOut } from 'lucide-react';
import { LuNotebookText } from 'react-icons/lu';
import { TbWriting } from 'react-icons/tb';



export function meta() {
  return [
    { title: "ADMIN - Creative Tour Guru" },
    // { name: "description", content: "PURVEYOR OF THE MOST BEAUTIFUL, CULTURALLY SIGNIFICANT CLASSIC AUTOMOBILES IN THAILAND." },
  ];
}


export default function AdminLayout() {
  const [isOpen, setIsOpen] = useState(false);
  useAuthListener();
  return (
    <div className="flex h-screen overflow-clip">
      <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />
      <div className="h-screen flex-1 flex flex-col overflow-hidden bg-gray-100">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2 font-bold tracking-wider">
            <span className="text-blue-600">CTG</span> <span>ADMIN</span>
          </div>
          <button onClick={() => setIsOpen(true)} className="p-2 -mr-2 text-slate-700">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4 pb-20 lg:pb-4">
          <Outlet />
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

function AdminBottomNav() {
  const location = useLocation();
  const currentPath = location.pathname;
  const items = [
    { icon: LayoutDashboard, label: 'Home', path: '/admin' },
    { icon: List, label: 'Tours', path: '/admin/tour/list' },
    { icon: PlusCircle, label: 'Add', path: '/admin/tour/add' },
    { icon: LuNotebookText, label: 'Bookings', path: '/admin/bookings' },
    { icon: TbWriting, label: 'Blogs', path: '/admin/blog/list' },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 flex justify-around items-center px-1 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
      {items.map((item) => {
        const active = currentPath === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[56px] transition-colors ${active ? 'text-blue-600 bg-blue-50' : 'text-slate-500'}`}
          >
            <item.icon size={20} strokeWidth={active ? 2.5 : 2} />
            <span className={`text-[10px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
