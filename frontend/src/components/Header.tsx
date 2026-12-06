import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  GraduationCap,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AppView, CampusId, NotificationItem, StudentUser } from '../types';
import { BRAND_LOGO_URL, CAMPUS_OPTIONS, HEADER_AVATAR_URL } from '../data/mockListings';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCampus: CampusId | 'all';
  onCampusSelect: (campus: CampusId | 'all') => void;
  currentUser: StudentUser | null;
  onSignOut: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenListingById: (listingId: string) => void;
  favoritesCount: number;
  draftsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  searchQuery,
  onSearchChange,
  selectedCampus,
  onCampusSelect,
  currentUser,
  onSignOut,
  notifications,
  onMarkAllRead,
  onOpenListingById,
  favoritesCount,
  draftsCount,
}) => {
  const [campusMenuOpen, setCampusMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const campusRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (campusRef.current && !campusRef.current.contains(e.target as Node)) {
        setCampusMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeCampusLabel =
    selectedCampus === 'all'
      ? 'Progress Campus'
      : CAMPUS_OPTIONS.find((c) => c.id === selectedCampus)?.shortLabel || 'Progress Campus';

  const handleGlobalSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && currentView !== 'marketplace') {
      onNavigate('marketplace');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-md shadow-[0_1px_8px_rgba(0,46,86,0.06)]">
      <div className="h-20 max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-3 lg:gap-5">
        {/* Brand & Campus Selector */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg cursor-pointer"
          >
            {!logoError ? (
              <img
                src={BRAND_LOGO_URL}
                alt="ColtCart Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-primary text-secondary-container flex items-center justify-center font-display font-extrabold text-sm">
                CC
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-display text-[20px] leading-tight text-primary tracking-tight font-bold whitespace-nowrap">
                Colt<span className="text-verified-teal">Cart</span>
              </span>
              <span className="text-[10px] leading-none text-outline uppercase tracking-wider font-semibold whitespace-nowrap">
                Centennial College
              </span>
            </div>
          </button>

          <div className="h-6 w-px bg-outline-variant/40 ml-1 hidden xl:block" />

          {/* Campus Switcher Pill */}
          <div className="relative hidden xl:flex items-center" ref={campusRef}>
            <button
              type="button"
              onClick={() => setCampusMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-[18px] h-[18px] text-verified-teal" />
              <span className="text-xs text-on-surface font-medium">
                {selectedCampus === 'all' ? 'All Campuses' : activeCampusLabel}
              </span>
              <ChevronDown className="w-4 h-4 text-on-surface-variant" />
            </button>

            {campusMenuOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 py-1.5 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-outline">
                  Select Campus Hub
                </div>
                {CAMPUS_OPTIONS.map((campus) => (
                  <button
                    key={campus.id}
                    type="button"
                    onClick={() => {
                      onCampusSelect(campus.id);
                      setCampusMenuOpen(false);
                      if (currentView !== 'marketplace') {
                        onNavigate('marketplace');
                      }
                    }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-surface-container-low transition-colors ${
                      selectedCampus === campus.id
                        ? 'text-primary font-semibold bg-primary/5'
                        : 'text-on-surface'
                    }`}
                  >
                    <span>{campus.label}</span>
                    {selectedCampus === campus.id && (
                      <Check className="w-4 h-4 text-verified-teal" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Global Search */}
        <div className="flex-1 min-w-0 max-w-xs 2xl:max-w-sm mx-auto hidden lg:block">
          <div className="relative flex items-center">
            <Search className="w-[18px] h-[18px] absolute left-3.5 text-outline pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleGlobalSearchKeyDown}
              placeholder="Search course textbooks, tech, commuter gear..."
              className="w-full pl-10 pr-24 py-2 bg-surface-container-lowest rounded-full text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-[0_1px_3px_rgba(0,69,124,0.06)]"
            />
            <div className="absolute right-2 flex items-center gap-1.5">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="p-1 rounded-full hover:bg-surface-container text-outline hover:text-on-surface"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-semibold whitespace-nowrap">
                ISBN / Code
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden 2xl:flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className={`text-sm font-semibold transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'marketplace'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Browse Marketplace
          </button>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className={`text-sm font-semibold transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'categories'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className={`text-sm font-semibold transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'how-it-works'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            How it Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safe-zones')}
            className={`text-sm font-semibold transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'safe-zones'
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Campus Safety &amp; Meetups
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary font-display text-sm font-bold shadow-[0_1px_3px_rgba(0,69,124,0.08)] hover:shadow-md transition-all gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-[18px] h-[18px]" />
            <span>Post a Listing</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors relative cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger-alert" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-surface-container flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-primary">
                      Campus Alerts ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-xs font-semibold text-verified-teal hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-surface-container">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.listingId) {
                            onOpenListingById(n.listingId);
                          } else {
                            onNavigate('safe-zones');
                          }
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors ${
                          n.unread ? 'bg-primary/[0.03]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-on-surface">{n.title}</span>
                          <span className="text-[11px] text-outline shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-0.5 leading-snug">
                          {n.body}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Account / Auth Button */}
            <div className="relative pl-2 border-l border-outline-variant/50" ref={profileRef}>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 text-left hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={currentUser.avatarUrl || HEADER_AVATAR_URL}
                      alt={currentUser.fullName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-verified-teal/30"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-verified-teal border-2 border-surface flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-surface stroke-[3]" />
                    </span>
                  </div>
                  <div className="hidden md:flex flex-col">
                    <span className="text-xs text-on-surface font-bold leading-tight whitespace-nowrap">
                      {currentUser.fullName}
                    </span>
                    <span className="text-[11px] text-verified-teal font-semibold flex items-center gap-0.5 whitespace-nowrap">
                      <ShieldCheck className="w-3 h-3" />
                      myCentennial Verified
                    </span>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Student Login</span>
                </button>
              )}

              {profileMenuOpen && currentUser && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-surface-container">
                    <div className="text-sm font-bold text-primary">{currentUser.fullName}</div>
                    <div className="text-xs text-on-surface-variant truncate">
                      {currentUser.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('account');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-on-surface hover:bg-surface-container-low flex items-center gap-2.5"
                  >
                    <UserIcon className="w-4 h-4 text-primary" />
                    <span>My Account &amp; Listings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('account');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-on-surface hover:bg-surface-container-low flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-danger-alert" />
                      <span>Saved Favorites</span>
                    </span>
                    <span className="text-xs font-bold text-outline tabular-nums">
                      {favoritesCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('create');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-on-surface hover:bg-surface-container-low flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-verified-teal" />
                      <span>Drafts &amp; Post New</span>
                    </span>
                    {draftsCount > 0 && (
                      <span className="text-xs font-bold text-verified-teal tabular-nums">
                        {draftsCount}
                      </span>
                    )}
                  </button>
                  <div className="my-1 border-t border-surface-container" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-danger-alert hover:bg-error-container/30 flex items-center gap-2.5 font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out / Switch Account</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="2xl:hidden w-9 h-9 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Compact Sub-Drawer for Tablet/Mobile Nav */}
      {mobileMenuOpen && (
        <div className="2xl:hidden bg-surface-container-lowest border-t border-surface-container px-4 md:px-10 py-3 shadow-lg">
          <div className="max-w-[1280px] mx-auto flex flex-col gap-3">
            <div className="relative lg:hidden">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleGlobalSearchKeyDown}
                placeholder="Search textbooks, course codes, tech..."
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'marketplace', label: 'Browse Marketplace' },
                  { id: 'categories', label: 'Categories' },
                  { id: 'how-it-works', label: 'How it Works' },
                  { id: 'safe-zones', label: 'Campus Safety & Meetups' },
                  { id: 'create', label: '+ Post a Listing' },
                ] as { id: AppView; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    currentView === item.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('account');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-container-low text-primary flex items-center gap-1"
                >
                  <Package className="w-3.5 h-3.5" />
                  My Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('auth');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-on-primary"
                >
                  Student Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
