import React, { useEffect, useState } from 'react';
import { Bell, CalendarDays, ClipboardList, FlaskConical, LayoutGrid, LogOut, Menu, ScanLine, UtensilsCrossed, X, } from 'lucide-react';
import { DOCTOR_PROFILE } from '../data/gastroData';
const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays },
    { id: 'lab-tests', label: 'Lab Tests', icon: FlaskConical },
    { id: 'imaging', label: 'Imaging', icon: ScanLine },
    { id: 'follow-ups', label: 'Follow-ups', icon: ClipboardList },
    { id: 'diet-planning', label: 'Diet Planning', icon: UtensilsCrossed },
];
export const AppShell = ({ activeTab, onSelectTab, children }) => {
    const [showNotifications, setShowNotifications] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    useEffect(() => {
        const onScroll = () => {
            setIsScrolled(window.scrollY > 80);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const renderNavPill = (compact = false) => (<nav aria-label="Primary Navigation" className={`soft-pill rounded-full px-2.5 py-1.5 flex items-center gap-1 overflow-x-auto max-w-full ${compact ? 'shadow-lg' : ''}`}>
      {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (<button key={item.id} onClick={() => onSelectTab(item.id)} className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer ${isActive
                    ? 'bg-[#e0f2fe] text-[#0284c7] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}>
            <Icon className={`w-4 h-4 ${isActive ? 'text-[#0284c7]' : 'text-slate-500'}`}/>
            <span>{item.label}</span>
          </button>);
        })}
    </nav>);
    return (<div className="min-h-screen bg-[#f4f7fb] flex flex-col pb-6 md:pb-24">
      {/* Mobile-only 3-line Hamburger Trigger + Brand Logo (replaces top & bottom headers on mobile) */}
      <div className="md:hidden sticky top-0 z-40 px-4 pt-3 pb-2 bg-[#f4f7fb]/90 backdrop-blur-sm flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="inline-flex flex-col items-start text-left cursor-pointer shrink-0"
        >
          <img src="/bloomlife-logo.png" alt="BloomLife Hospital" className="h-9 w-auto object-contain" />
          <p className="text-[11px] font-bold tracking-wide text-teal-800 mt-1 leading-none">
            Gastroenterology Dashboard
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 active:scale-95 transition cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Slide-out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white h-full shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex flex-col items-start text-left cursor-pointer"
                >
                  <img src="/bloomlife-logo.png" alt="BloomLife Hospital" className="h-9 w-auto object-contain" />
                  <p className="text-[11px] font-bold tracking-wide text-teal-800 mt-1 leading-none">
                    Gastroenterology Dashboard
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <nav aria-label="Mobile Navigation" className="mt-4 space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-[#e0f2fe] text-[#0284c7] font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-[#0284c7]' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                  VR
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{DOCTOR_PROFILE.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{DOCTOR_PROFILE.specialty}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}
      {/* Top Header (visible at top, scrolls out when scrolling down) */}
      <header className="hidden md:block relative z-30 bg-[#f4f7fb] px-4 md:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button onClick={() => onSelectTab('dashboard')} className="inline-flex flex-col items-center text-center cursor-pointer shrink-0">
            <img src="/bloomlife-logo.png" alt="BloomLife Hospital" className="h-11 w-auto object-contain"/>
            <p className="text-[11.5px] font-bold tracking-wide text-teal-800 mt-1 leading-none">
              Gastroenterology Dashboard
            </p>
          </button>

          {/* Center Floating Nav Pill */}
          <div className="hidden xl:flex justify-center flex-1">{renderNavPill()}</div>

          {/* Right Utilities */}
          <div className="flex items-center gap-3 shrink-0 relative">
            <button onClick={() => setShowNotifications((s) => !s)} className="relative w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition cursor-pointer shadow-xs" title="Clinical Alerts & Notifications">
              <Bell className="w-4.5 h-4.5"/>
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"/>
            </button>

            {showNotifications && (<div className="absolute right-0 top-12 w-80 soft-card p-4 z-50">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    GI Clinical Notifications
                  </span>
                  <button onClick={() => setShowNotifications(false)} className="text-xs text-sky-600 font-medium cursor-pointer">
                    Close
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100">
                    <p className="font-semibold text-rose-800">Emila · Calprotectin 640 µg/g</p>
                    <p className="text-rose-600 mt-0.5">Active Crohn’s flare — review in OPD now.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                    <p className="font-semibold text-amber-800">Emma Wilson · Pre-EGD Prep</p>
                    <p className="text-amber-700 mt-0.5">Confirm 8h NPO status before 18 Mar endoscopy.</p>
                  </div>
                </div>
              </div>)}

            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-white" title={`${DOCTOR_PROFILE.name} — ${DOCTOR_PROFILE.specialty}`}>
              VR
            </div>

            <button onClick={() => setShowLogoutModal(true)} className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-white transition cursor-pointer" title="Logout">
              <LogOut className="w-4.5 h-4.5"/>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-8 pt-1">{children}</main>

      {/* Bottom Floating Navigation Dock (shown only when scrolled down) */}
      <div className={`hidden md:block fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[96vw] transition-all duration-300 ${isScrolled
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-6 pointer-events-none'}`}>
        {renderNavPill(true)}
      </div>

      {/* Logout Confirmation Modal (matching HMS PDF Page 30) */}
      {showLogoutModal && (<div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-sm p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6"/>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Logout</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to logout from your account?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button onClick={() => setShowLogoutModal(false)} className="px-5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
                Cancel
              </button>
              <button onClick={() => {
                setShowLogoutModal(false);
                onSelectTab('dashboard');
            }} className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer">
                Yes, Logout
              </button>
            </div>
          </div>
        </div>)}
    </div>);
};
