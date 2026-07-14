import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PetCard } from './components/PetCard';
import { PetForm } from './components/PetForm';
import { PetDetail } from './components/PetDetail';
import { AuthModal } from './components/AuthModal';
import { EditPetModal } from './components/EditPetModal';
import { ResetPasswordModal } from './components/ResetPasswordModal';
import { BottomTabBar } from './components/BottomTabBar';
import { Toast } from './components/Toast';
import { usePets } from './hooks/usePets';
import { getUser, clearAuth } from './utils/api';
import { User, Pet, AuthResponse, ToastType, ViewType, AuthTab, FILTER_TABS } from './types';

const PAW_PARTICLES = [
  { left: '8%',  delay: '0s',    dur: '7s'   },
  { left: '22%', delay: '1.3s',  dur: '9s'   },
  { left: '38%', delay: '2.5s',  dur: '6s'   },
  { left: '55%', delay: '0.8s',  dur: '8s'   },
  { left: '72%', delay: '3.2s',  dur: '7.5s' },
  { left: '88%', delay: '1.8s',  dur: '10s'  },
];

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // ── View & Modal state ──────────────────────────────────────────────────────
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);

  // ── Pets logic (extracted to hook) ─────────────────────────────────────────
  const {
    pets,
    totalCount,
    page,
    hasMore,
    isLoading,
    searchTerm,
    petTypeFilter,
    setSearchTerm,
    setPetTypeFilter,
    setPage,
    handleDeletePet,
    refetch,
    toastError,
    clearToastError,
  } = usePets();

  // Show API errors from the hook as toasts
  useEffect(() => {
    if (toastError) {
      showToast(toastError, 'error');
      clearToastError();
    }
  }, [toastError]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load saved user on mount & listen to session expiry
  useEffect(() => {
    const localUser = getUser();
    if (localUser) setUser(localUser);

    const handleSessionExpired = () => {
      setUser(null);
      navigate('/');
      showToast('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่', 'error');
    };
    window.addEventListener('auth_session_expired', handleSessionExpired);
    return () => window.removeEventListener('auth_session_expired', handleSessionExpired);
  }, [navigate]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const showToast = (message: string, type: ToastType = 'default') => {
    setToast({ message, type });
  };

  const handleOpenAuth = (tab: AuthTab) => {
    setAuthTab(tab);
    setIsAuthOpen(true);
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    showToast('ออกจากระบบเรียบร้อย', 'default');
    refetch();
  };

  const handleAuthSuccess = (data: AuthResponse) => {
    setUser(data.user);
    showToast(`ยินดีต้อนรับ, ${data.user.displayName}!`, 'success');
    refetch();
  };

  const handleViewPet = (pet: Pet) => {
    navigate(`/pets/${pet.id}`);
  };

  const handleDeleteFromDetail = async (id: string) => {
    await handleDeletePet(id);
    navigate('/');
  };

  // Derive currentView from location for legacy props
  let currentView: ViewType = 'dataView';
  if (location.pathname === '/pets/new') currentView = 'formView';
  if (location.pathname.startsWith('/pets/') && location.pathname !== '/pets/new') currentView = 'detailView';

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-screen bg-cream font-prompt text-neutral-800 overflow-x-hidden">

      {/* Ambient glow blobs */}
      <div className="pointer-events-none fixed top-[-15%] left-[-12%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-peach-light to-pastel-purple opacity-40 blur-[130px] animate-pulse-slow z-0" />
      <div className="pointer-events-none fixed bottom-[10%] right-[-12%] w-[600px] h-[600px] rounded-full bg-gradient-to-bl from-pastel-blue to-pastel-pink opacity-30 blur-[150px] animate-pulse-slow z-0" />

      <div className="relative z-10">
        {/* ── NAVBAR ─────────────────────────────────────────────────────── */}
        <Navbar
          currentView={currentView}
          setCurrentView={(v) => {
            if (v === 'dataView') navigate('/');
            if (v === 'formView') navigate('/pets/new');
          }}
          user={user}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          onResetPassword={() => setIsResetPasswordOpen(true)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {/* ── MOBILE SEARCH BAR (below navbar, md:hidden) ─────────────── */}
        {currentView === 'dataView' && (
          <div className="md:hidden sticky top-[60px] z-[199] bg-cream/90 backdrop-blur-xl border-b border-cream-border/60 px-4 py-2.5">
            <div className="relative group">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </span>
              <input
                type="text"
                placeholder="ค้นหาสัตว์เลี้ยง โซน หรือเจ้าของ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mobile-search-bar w-full pl-10 pr-10 py-2.5 rounded-full text-[14px] text-neutral-800 placeholder-neutral-400 font-prompt"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-neutral-200 hover:bg-neutral-300 flex items-center justify-center text-neutral-600 text-[11px] transition-colors"
                  style={{ minHeight: 'unset' }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        <Routes>
          <Route path="/" element={
            <div className="animate-fade-in pb-24 md:pb-0">
              {/* ── HERO ─────────────────────────────────────────────────── */}
              <header className="relative text-center py-10 px-4 max-w-2xl mx-auto hero-section overflow-hidden">
                {PAW_PARTICLES.map((p, i) => (
                  <span
                    key={i}
                    className="paw-particle"
                    style={{
                      left: p.left,
                      bottom: '-10px',
                      ['--delay' as any]: p.delay,
                      ['--duration' as any]: p.dur,
                    }}
                  >
                    🐾
                  </span>
                ))}
                <span className="hero-badge inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-peach-light text-peach-dark text-[11.5px] font-bold tracking-widest uppercase mb-3 border border-peach/15 shadow-sm">
                  🐾 Community Hub
                </span>
                <h1 className="hero-title text-[28px] md:text-[40px] font-black leading-tight tracking-tight mb-2 bg-gradient-to-r from-peach-dark via-pastel-purple-dark to-indigo-500 bg-clip-text text-transparent">
                  ฐานข้อมูลสัตว์เลี้ยงในชุมชน
                </h1>
                <p className="hero-subtitle text-neutral-500 text-[14px] md:text-[15px] leading-relaxed">
                  ค้นหารายชื่อ หรือขึ้นทะเบียนสัตว์เลี้ยงของคุณเพื่อการดูแลและความปลอดภัยร่วมกัน
                </p>
              </header>

              {/* ── FILTER CHIPS + COUNT ──────────────────────────────────── */}
              <div className="sticky top-[114px] md:top-[68px] z-50 bg-cream/80 backdrop-blur-xl border-b border-cream-border/60 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-2.5 flex items-center gap-3 overflow-x-auto no-scrollbar">
                  <div className="flex items-center gap-2 shrink-0">
                    {FILTER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setPetTypeFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-all duration-200 whitespace-nowrap cursor-pointer hover:-translate-y-[1px] active:translate-y-0 ${
                          petTypeFilter === tab.id
                            ? 'bg-neutral-800 text-white border-neutral-800 shadow-md'
                            : 'bg-white text-neutral-600 border-cream-border hover:border-neutral-300 hover:bg-neutral-50 shadow-sm'
                        }`}
                      >
                        <span>{tab.emoji}</span>
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="h-5 w-px bg-cream-border shrink-0 mx-1" />
                  <span className="shrink-0 text-[12px] text-neutral-400 font-medium whitespace-nowrap">
                    {isLoading && pets.length === 0 ? '...' : `${totalCount.toLocaleString('th-TH')} ตัว`}
                  </span>
                </div>
              </div>

              {/* ── MASONRY GRID ─────────────────────────────────────────── */}
              <main className="max-w-[1400px] mx-auto px-4 md:px-6 pt-6 pb-20 animate-fade-slide">
                {isLoading && pets.length === 0 ? (
                  <div className="masonry-grid">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div key={idx} className="masonry-item bg-white rounded-3xl overflow-hidden shadow-sm animate-pulse">
                        <div className="w-full bg-neutral-200/60" style={{ height: `${180 + (idx % 4) * 40}px` }} />
                        <div className="p-4 space-y-2.5">
                          <div className="h-4 bg-neutral-200/60 rounded-lg w-2/3" />
                          <div className="h-3 bg-neutral-200/60 rounded-lg w-full" />
                          <div className="h-3 bg-neutral-200/60 rounded-lg w-4/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pets.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-28 text-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-cream-dark flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-neutral-300">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-[16px] font-bold text-neutral-700">ไม่พบสัตว์เลี้ยงที่ตรงกัน</p>
                      <p className="text-[13px] text-neutral-400 mt-1">ลองเปลี่ยนคำค้นหา หรือใช้ตัวกรองอื่น</p>
                    </div>
                    {(searchTerm || petTypeFilter !== 'all') && (
                      <button
                        onClick={() => { setSearchTerm(''); setPetTypeFilter('all'); }}
                        className="mt-1 px-5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[13px] font-semibold transition-all cursor-pointer"
                      >
                        ล้างตัวกรอง
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="masonry-grid">
                      {pets.map((pet) => (
                        <div key={pet.id} className="masonry-item">
                          <PetCard
                            pet={pet}
                            isAdmin={user?.role === 'admin'}
                            onView={handleViewPet}
                            onEdit={setEditingPet}
                            onDelete={handleDeletePet}
                          />
                        </div>
                      ))}
                    </div>

                    {hasMore && (
                      <div className="flex justify-center pt-10">
                        <button
                          onClick={() => setPage((prev) => prev + 1)}
                          disabled={isLoading}
                          className="px-8 py-3 rounded-full border border-neutral-200 bg-white text-neutral-700 text-[14px] font-semibold hover:bg-neutral-50 hover:border-neutral-300 hover:-translate-y-[1px] active:translate-y-0 transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <span className="w-4 h-4 rounded-full border-2 border-neutral-300 border-t-neutral-600 animate-spin" />
                              กำลังโหลด...
                            </>
                          ) : (
                            <>โหลดเพิ่มเติม <span className="text-peach-dark">🐾</span></>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </main>
            </div>
          } />

          <Route path="/pets/new" element={
            <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-8 pb-24 sm:pb-8 animate-fade-slide">
              <PetForm
                isLoggedIn={!!user}
                onOpenAuth={() => handleOpenAuth('login')}
                onSuccess={() => {
                  navigate('/');
                  refetch();
                }}
                onShowToast={showToast}
              />
            </div>
          } />

          <Route path="/pets/:id" element={
            <PetDetail
              allPets={pets}
              isAdmin={user?.role === 'admin'}
              onBack={() => navigate('/')}
              onEdit={setEditingPet}
              onDelete={handleDeleteFromDetail}
              onSelectPet={handleViewPet}
            />
          } />
        </Routes>
      </div>

      {/* ── MODALS ───────────────────────────────────────────────────────── */}
      {isAuthOpen && (
        <AuthModal
          initialTab={authTab}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {editingPet && (
        <EditPetModal
          pet={editingPet}
          onClose={() => setEditingPet(null)}
          onSuccess={() => { refetch(); }}
          onShowToast={showToast}
        />
      )}

      {isResetPasswordOpen && (
        <ResetPasswordModal
          onClose={() => setIsResetPasswordOpen(false)}
          onShowToast={showToast}
        />
      )}

      {/* ── BOTTOM TAB BAR (mobile only) ─────────────────────────────── */}
      <BottomTabBar
        currentView={currentView}
        user={user}
        onNavigate={(v) => {
          if (v === 'dataView') navigate('/');
          if (v === 'formView') navigate('/pets/new');
        }}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onResetPassword={() => setIsResetPasswordOpen(true)}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
