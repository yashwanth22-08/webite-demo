import React, { useState, useEffect } from 'react';
import { Sparkles, User as UserIcon, LogIn, LogOut, Shield, LayoutDashboard, ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/agencyData';
import { useAuth } from '../context/AuthContext';
import PillNav, { PillNavItem } from './PillNav';

interface NavbarProps {
  currentPage?: string;
  onNavigate?: (page: string, params?: Record<string, string>) => void;
  onOpenContact: (prefillService?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage = 'home',
  onNavigate,
  onOpenContact,
}) => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      if (currentPage !== 'home') return;

      const sections = ['home', 'services', 'work', 'why-us', 'process', 'about', 'contact'];
      const scrollPosition = window.scrollY + 180;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  const handlePillClick = (item: PillNavItem, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (item.href === '#login') {
      onNavigate && onNavigate('login');
      return;
    }
    if (item.href === '#dashboard') {
      onNavigate && onNavigate('dashboard');
      return;
    }
    if (item.href === '#admin') {
      onNavigate && onNavigate('admin');
      return;
    }

    if (currentPage !== 'home' && onNavigate) {
      onNavigate('home');
      setTimeout(() => {
        const target = document.querySelector(item.href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
      return;
    }

    const target = document.querySelector(item.href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (currentPage !== 'home' && onNavigate) {
      onNavigate('home');
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Build nav items array for PillNav
  const pillNavItems: PillNavItem[] = [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'Work', href: '#work' },
    { label: 'Process', href: '#process' },
    { label: 'Why Us', href: '#why-us' },
    { label: 'Contact', href: '#contact' },
  ];

  if (user) {
    pillNavItems.push({ label: 'Dashboard', href: '#dashboard' });
    if (user.role === 'admin') {
      pillNavItems.push({ label: 'Admin', href: '#admin' });
    }
  } else {
    pillNavItems.push({ label: 'Sign In', href: '#login' });
  }

  const activeHref =
    currentPage === 'home'
      ? `#${activeSection}`
      : currentPage === 'dashboard'
      ? '#dashboard'
      : currentPage === 'admin'
      ? '#admin'
      : currentPage === 'login' || currentPage === 'signup'
      ? '#login'
      : '#home';

  const rightActionSlot = (
    <div className="flex items-center gap-2 pl-2">
      {user ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('dashboard')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
            title="User Dashboard"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
            <span className="max-w-[80px] truncate">{user.name.split(' ')[0]}</span>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            title="Sign Out"
            className="p-1.5 rounded-full bg-white/[0.04] hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 text-zinc-400 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => onOpenContact()}
          className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-lg shadow-indigo-500/25 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 border border-white/20"
        >
          <span>Start</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-3 sm:pt-4 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-center pointer-events-auto">
        <PillNav
          logo="/webcraft-logo.png"
          logoAlt="WEBCRAFT Digital Studio"
          items={pillNavItems}
          activeHref={activeHref}
          className="glass-pill shadow-2xl shadow-black/80"
          ease="power3.easeOut"
          baseColor="#6366f1"
          pillColor="rgba(255, 255, 255, 0.04)"
          hoveredPillTextColor="#ffffff"
          pillTextColor="rgba(255, 255, 255, 0.85)"
          initialLoadAnimation={true}
          onItemClick={handlePillClick}
          onLogoClick={handleLogoClick}
          rightSlot={rightActionSlot}
        />
      </div>
    </header>
  );
};

export default Navbar;
