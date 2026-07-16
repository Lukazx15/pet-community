import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PetCard } from './components/PetCard';
import { PetForm } from './components/PetForm';
import { PetDetail } from './components/PetDetail';
import { AuthModal } from './components/AuthModal';
import { EditPetModal } from './components/EditPetModal';
import { ResetPasswordModal } from './components/ResetPasswordModal';
import { VerifyEmailPage } from './components/VerifyEmailPage';
import { BottomTabBar } from './components/BottomTabBar';
import { Toast } from './components/Toast';
import { usePets } from './hooks/usePets';
import { getUser, clearAuth } from './utils/api';
import { User, Pet, AuthResponse, ToastType, ViewType, AuthTab, FILTER_TABS } from './types';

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
  const [colCount, setColCount] = useState(5);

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

  // Open auth modal when navigated with state (e.g. after email verification)
  useEffect(() => {
    const openAuth = (location.state as { openAuth?: AuthTab } | null)?.openAuth;
    if (openAuth) {
      setAuthTab(openAuth);
      setIsAuthOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Handle responsive column count for perfectly centered masonry
  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      if (w >= 1536) setColCount(5);
      else if (w >= 1200) setColCount(4);
      else if (w >= 900) setColCount(3);
      else if (w >= 540) setColCount(2);
      else setColCount(2);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  // Split pets into columns (avoids empty column white space on the right)
  const petColumns: Pet[][] = Array.from({ length: colCount }, () => []);
  pets.forEach((pet, i) => {
    petColumns[i % colCount].push(pet);
  });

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
    <div className="relative min-h-screen bg-white font-inter text-[#111] overflow-x-hidden">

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
          <div className="md:hidden sticky top-[56px] z-[199] bg-white px-3 py-2 border-b border-[#EFEFEF]">
            <div className="relative group">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767676] pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </span>
              <input
                type="text"
                placeholder="ค้นหาสัตว์เลี้ยง โซน หรือเจ้าของ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mobile-search-bar w-full pl-10 pr-10 py-2.5 text-[14px] text-[#111] placeholder-[#767676] font-inter"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#767676] hover:bg-[#111] flex items-center justify-center text-white text-[11px] transition-colors"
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

              {/* ── FILTER CHIPS + COUNT ──────────────────────────────────── */}
              <div className="sticky top-[56px] md:top-[64px] z-50 bg-white border-b border-[#EFEFEF]">
                <div className="max-w-[1400px] mx-auto px-3 md:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <div className="flex items-center gap-1.5 shrink-0">
                    {FILTER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setPetTypeFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                          petTypeFilter === tab.id
                            ? 'bg-[#111] text-white'
                            : 'bg-[#F0F0F0] text-[#111] hover:bg-[#E2E2E2]'
                        }`}
                      >
                        <span>{tab.emoji}</span>
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="h-5 w-px bg-[#EFEFEF] shrink-0 mx-1" />
                  <span className="shrink-0 text-[12px] text-[#767676] font-medium whitespace-nowrap">
                    {isLoading && pets.length === 0 ? '...' : `${totalCount.toLocaleString('th-TH')} ตัว`}
                  </span>
                </div>
              </div>

              {/* ── MASONRY GRID ─────────────────────────────────────────── */}
              <main className="max-w-[1400px] mx-auto px-3 md:px-6 pt-4 pb-20 animate-fade-slide">
                {isLoading && pets.length === 0 ? (
                  <div className="flex justify-center items-start gap-3 md:gap-4 max-w-full mx-auto">
                    {Array.from({ length: colCount }).map((_, colIdx) => (
                      <div key={colIdx} className="flex flex-col gap-3 md:gap-4 flex-1 max-w-[280px]">
                        {Array.from({ length: 3 }).map((_, idx) => (
                          <div key={idx} className="overflow-hidden animate-pulse">
                            <div
                              className="w-full bg-[#E9E9E9]"
                              style={{ height: `${180 + ((colIdx + idx) % 4) * 40}px`, borderRadius: '16px' }}
                            />
                            <div className="px-1 pt-2 space-y-1.5">
                              <div className="h-3.5 bg-[#E9E9E9] rounded-lg w-3/4" />
                              <div className="flex items-center gap-1.5">
                                <div className="w-5 h-5 rounded-full bg-[#E9E9E9]" />
                                <div className="h-3 bg-[#E9E9E9] rounded-lg w-1/2" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : pets.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-28 text-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-[#F0F0F0] flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-[#CDCDCD]">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-[16px] font-bold text-[#111]">ไม่พบสัตว์เลี้ยงที่ตรงกัน</p>
                      <p className="text-[13px] text-[#767676] mt-1">ลองเปลี่ยนคำค้นหา หรือใช้ตัวกรองอื่น</p>
                    </div>
                    {(searchTerm || petTypeFilter !== 'all') && (
                      <button
                        onClick={() => { setSearchTerm(''); setPetTypeFilter('all'); }}
                        className="mt-1 px-5 py-2.5 rounded-full bg-[#111] text-white text-[14px] font-semibold transition-all cursor-pointer hover:bg-[#333]"
                      >
                        ล้างตัวกรอง
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center items-start gap-3 md:gap-4 max-w-full mx-auto">
                      {petColumns.filter(c => c.length > 0).map((col, colIdx) => (
                        <div key={colIdx} className="flex flex-col gap-3 md:gap-4 flex-1 max-w-[280px]">
                          {col.map((pet) => (
                            <div key={pet.id} className="animate-cardIn">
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
                      ))}
                    </div>

                    {hasMore && (
                      <div className="flex justify-center pt-10">
                        <button
                          onClick={() => setPage((prev) => prev + 1)}
                          disabled={isLoading}
                          className="px-8 py-3 rounded-full bg-[#E60023] text-white text-[15px] font-bold hover:bg-[#AD081B] transition-all duration-150 shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                              กำลังโหลด...
                            </>
                          ) : (
                            'ดูเพิ่มเติม'
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </main>
            </div>
          } />

          <Route path="/verify-email" element={<VerifyEmailPage />} />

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
