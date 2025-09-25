'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

const navItems = [
  { href: '/businesses', label: 'העסקים שלי', icon: '🏢' },
  { href: '/calculator', label: 'מחשבון מוצרים', icon: '🧮' },
];

export default function Navigation() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <nav className="bg-white/90 backdrop-blur-md shadow-soft border-b border-slate-200/50 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              NettoBiz
            </Link>
          </div>
          
          {session && (
            <div className="hidden md:flex space-x-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    pathname === item.href
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-medium'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <span className="ml-2 text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center space-x-4">
            {session ? (
              <>
                <span className="text-sm text-slate-600 font-medium">
                  שלום, {session.user?.name}
                </span>
                <button
                  onClick={() => signOut()}
                  className="bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
                >
                  התנתק
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="text-slate-600 hover:text-blue-600 px-4 py-2 text-sm font-medium transition-colors duration-200"
                >
                  התחבר
                </Link>
                <Link
                  href="/auth/signup"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
                >
                  הירשם
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
