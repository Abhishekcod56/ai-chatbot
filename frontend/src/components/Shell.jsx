
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearToken } from '../lib/api';
import { bots } from '../lib/bots';

export default function Shell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const selectedBot = bots.find(
    (bot) => pathname === `/bots/${bot.id}`
  );

  const links = [
    { href: '/', icon: '⌂', label: 'Dashboard' },
    { href: '/profile', icon: '◉', label: 'My Profile' },
  ];

  function handleLogout() {
    clearToken();
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-[#080b16] text-white md:flex">

      <aside className="flex w-full flex-col border-b border-white/10 bg-[#0d1120] p-5 md:fixed md:inset-y-0 md:w-64 md:border-b-0 md:border-r">

        {/* Logo */}
        <Link href="/" className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 text-xl font-bold shadow-lg shadow-violet-500/20">
            S
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">
              SUPER AI
            </h1>
            <p className="text-xs text-slate-500">
              Your intelligent workspace
            </p>
          </div>
        </Link>

        {/* Main Menu */}
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Menu
        </p>

        <nav className="space-y-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                pathname === link.href
                  ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span className="text-sm font-medium">
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Only Currently Selected Bot */}
        {selectedBot && (
          <div className="mt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
              Active Assistant
            </p>

            <Link
              href={`/bots/${selectedBot.id}`}
              className="flex items-center gap-3 rounded-xl bg-violet-600/20 px-4 py-3 text-violet-300 ring-1 ring-violet-500/30"
            >
              <span className="text-xl">
                {selectedBot.icon || '✦'}
              </span>

              <span className="text-sm font-medium">
                {selectedBot.name}
              </span>

              <span className="ml-auto h-2 w-2 rounded-full bg-violet-400" />
            </Link>
          </div>
        )}

        {/* Logout at Bottom */}
        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="text-xl">↪</span>
            <span className="font-medium">Logout</span>
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 md:ml-64">

        <header className="sticky top-0 z-10 flex items-center border-b border-white/10 bg-[#080b16]/90 px-5 py-4 backdrop-blur-xl md:px-9">
          <div>
            <p className="text-sm text-slate-400">
              Super AI Workspace
            </p>

            <p className="font-semibold">
              {pathname === '/'
                ? 'Dashboard'
                : pathname === '/profile'
                ? 'Your Profile'
                : selectedBot?.name || 'AI Assistant'}
            </p>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 md:p-9">
          {children}
        </main>

      </div>
    </div>
  );
}
