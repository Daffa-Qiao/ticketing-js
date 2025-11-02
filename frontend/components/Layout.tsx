import Link from 'next/link';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { useKeycloakClient } from '../utils/keycloak';
import Button from './ui/Button';
import { io as socketio, Socket } from 'socket.io-client';
import { FiGrid, FiUser, FiList, FiLogOut, FiBell } from 'react-icons/fi';

const SIDEBAR_MENU = [
  { label: 'Dashboard', href: '/', icon: <FiGrid size={18} /> },
  { label: 'Tiket', href: '/tickets', icon: <FiList size={18} /> },
  { label: 'Pengguna', href: '/admin/users', icon: <FiUser size={18} /> },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { keycloak, ready } = useKeycloakClient();
  const isAuthed = ready && Boolean(keycloak?.authenticated);
  const isSuperAdmin = !!keycloak?.tokenParsed?.realm_access?.roles?.includes('super-admin');

  // Notifikasi real-time
  const socketRef = useRef<Socket | null>(null);
  const [notif, setNotif] = useState<{ message: string; key: string } | null>(null);
  useEffect(() => {
    if (isAuthed) {
      if (!socketRef.current) {
        socketRef.current = socketio('http://localhost:4000', { transports: ['websocket'] });
      }
      const socket = socketRef.current;
      const handler = (data: any) => {
        let message = '';
        if (data.type === 'ticket_created') message = `Tiket baru dibuat: ${data.ticket?.title || ''}`;
        if (data.type === 'ticket_assigned') message = `Tiket di-assign: ${data.ticket?.title || ''}`;
        if (data.type === 'ticket_closed') message = `Tiket ditutup: ${data.ticket?.title || ''}`;
        const key = `${data.type || ''}-${data.ticket?.id || ''}`;
        setNotif({ message, key });
        setTimeout(() => setNotif((n) => (n && n.key === key ? null : n)), 3200);
      };
      socket.on('ticket_notification', handler);
      return () => { socket.off('ticket_notification', handler); };
    }
  }, [isAuthed]);

  // Styling aktif path
  const path = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <div className="min-h-screen flex bg-slate-100 font-inter">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white fixed top-0 left-0 h-full shadow-xl z-30 flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-slate-800 text-xl font-bold tracking-wider">
          <span className="text-blue-500">Etikto</span> Admin
        </div>
        <nav className="flex-1 py-4">
          {SIDEBAR_MENU.map(menu => (
            <Link key={menu.href} href={menu.href} className={`flex items-center gap-3 px-6 py-3 my-1 rounded-lg mx-2 group transition-colors font-medium text-base ${path === menu.href ? 'bg-blue-600 text-white shadow' : 'hover:bg-slate-800 text-slate-300'}`}>{menu.icon} <span>{menu.label}</span></Link>
          ))}
        </nav>
        {isAuthed && (
          <div className="px-6 pb-6 mt-auto">
            <Button className="w-full flex gap-2 items-center justify-center bg-red-700 hover:bg-red-800" onClick={() => keycloak?.logout?.()}>
              <FiLogOut /> Keluar
            </Button>
          </div>
        )}
      </aside>
      {/* Main content area (digeser kanan 256px/64) */}
      <div className="flex flex-col flex-1 ml-64 min-h-screen">
        {/* Topbar */}
        <header className="h-16 flex items-center px-8 bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
          <div className="flex-1">&nbsp;</div>
          {isAuthed && (
            <button className="mx-3 rounded-full p-2 hover:bg-blue-100 relative">
              <FiBell size={22} />
              {/* Bubble notif jika ada */}
              {notif && <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-blue-500 border-2 border-white"></span>}
            </button>
          )}
          {isAuthed && (
            <div className="ml-2 flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg uppercase shadow">{keycloak?.tokenParsed?.preferred_username?.slice(0,2) || 'SA'}</div>
              <span className="text-slate-700 font-semibold text-base hidden md:inline">{keycloak?.tokenParsed?.name || keycloak?.tokenParsed?.preferred_username}</span>
            </div>
          )}
          {/* Tombol login jika belum login */}
          {!isAuthed && ready && (
            <a href="/auth/login" className="ml-4 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow transition text-base">Login</a>
          )}
        </header>
        {/* Toast notif */}
        {isAuthed && notif && notif.message && (
          <div className="fixed top-6 right-8 bg-blue-600 text-white rounded-xl px-5 py-3 z-40 shadow-xl animate-fade-in font-medium text-sm flex gap-2 items-center">
            <FiBell size={18} /> {notif.message}
          </div>
        )}
        {/* Main content (padding atas = topbar) */}
        <main className="p-8 min-h-[calc(100vh-4rem)] bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}



