import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CarIcon, Search, Calendar, Settings, Sun, Moon, Wrench } from 'lucide-react';
import { useTheme } from '@/lib/ThemeContext';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'الرئيسية', path: '/' },
  { icon: CarIcon, label: 'السيارات', path: '/cars' },
  { icon: Search, label: 'البحث', path: '/search' },
  { icon: Calendar, label: 'الصيانة', path: '/maintenance' },
  { icon: Settings, label: 'الإعدادات', path: '/settings' },
];

export default function Layout() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 h-16 max-w-2xl mx-auto w-full">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary shadow-sm flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-foreground leading-tight truncate">مجموعة النور غير</p>
              <p className="text-[11px] text-muted-foreground leading-tight truncate">لخدمات السيارات</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl bg-card border border-border/80 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 pb-24 max-w-2xl mx-auto w-full">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="max-w-2xl mx-auto px-3 py-2">
          <div className="flex items-center justify-between rounded-2xl bg-card border border-border/80 p-1 shadow-sm">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex flex-1 flex-col items-center gap-1 px-1 py-2 rounded-xl transition-all min-w-0',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold truncate max-w-full">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
