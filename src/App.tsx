import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PetCard } from './components/PetCard';
import { PetForm } from './components/PetForm';
import { AuthModal } from './components/AuthModal';
import { EditPetModal } from './components/EditPetModal';
import { Toast } from './components/Toast';
import { Pet, User, apiCall, getUser, clearAuth } from './utils/api';

const FILTER_TABS = [
  { id: 'all',   label: 'ทั้งหมด', emoji: '✨' },
  { id: 'สุนัข', label: 'สุนัข',   emoji: '🐶' },
  { id: 'แมว',   label: 'แมว',     emoji: '🐱' },
  { id: 'นก',    label: 'นก',      emoji: '🦜' },
  { id: 'อื่นๆ', label: 'อื่นๆ',   emoji: '🐹' },
];

export default function App() {
  // Views & Modals state
  const [currentView, setCurrentView] = useState<'dataView' | 'formView'>('dataView');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'default' } | null>(null);

  // Pets logic state
  const [pets, setPets] = useState<Pet[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(12);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [petTypeFilter, setPetTypeFilter] = useState<string>('all');

  // Debounce search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearchTerm(searchTerm), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Load saved user
  useEffect(() => {
    const localUser = getUser();
    if (localUser) setUser(localUser);
  }, []);

  // Re-fetch on filter/search change
  useEffect(() => {
    setPage(1);
    fetchPets(1, true);
  }, [petTypeFilter, debouncedSearchTerm]);

  useEffect(() => {
    if (page > 1) fetchPets(page, false);
  }, [page]);

  const fetchPets = async (targetPage: number, replace: boolean) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: String(limit),
        type: petTypeFilter,
        ...(debouncedSearchTerm ? { search: debouncedSearchTerm } : {}),
      });
      const response = await apiCall<{ data: Pet[]; meta: { hasMore: boolean; total: number } }>(
        `/pets?${params}`
      );
      if (replace) setPets(response.data);
      else setPets((prev) => [...prev, ...response.data]);
      setHasMore(response.meta.hasMore);
      setTotalCount(response.meta.total);
    } catch (err: any) {
      showToast(err.message || 'ไม่สามารถโหลดข้อมูลสัตว์เลี้ยงได้', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'default' = 'default') => {
    setToast({ message, type });
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    showToast('ออกจากระบบเรียบร้อย', 'default');
    setPage(1);
    fetchPets(1, true);
  };

  const handleDeletePet = async (id: string) => {
    if (!window.confirm('ยืนยันการลบ? การกระทำนี้ไม่สามารถย้อนกลับได้')) return;
    try {
      await apiCall(`/pets/${id}`, { method: 'DELETE' });
      setPets((prev) => prev.filter((p) => p.id !== id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      showToast('ลบข้อมูลสัตว์เลี้ยงเรียบร้อย', 'success');
    } catch (err: any) {
      showToast(err.message || 'ลบไม่สำเร็จ', 'error');
    }
  };

  const handleOpenAuth = (tab: 'login' | 'register') => {
    setAuthTab(tab);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = (data: any) => {
    setUser(data.user);
    showToast(`ยินดีต้อนรับ, ${data.user.displayName}!`, 'success');
    setPage(1);
    fetchPets(1, true);
  };

  return (
    <div className="relative min-h-screen bg-cream font-prompt text-neutral-800 overflow-x-hidden">

      {/* Subtle ambient glow blobs */}
      <div className="pointer-events-none fixed top-[-15%] left-[-12%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-peach-light to-pastel-purple opacity-40 blur-[130px] animate-pulse-slow z-0" />
      <div className="pointer-events-none fixed bottom-[10%] right-[-12%] w-[600px] h-[600px] rounded-full bg-gradient-to-bl from-pastel-blue to-pastel-pink opacity-30 blur-[150px] animate-pulse-slow z-0" />

      <div className="relative z-10">
        {/* ── NAVBAR ─────────────────────────────────── */}
        <Navbar
          currentView={currentView}
          setCurrentView={setCurrentView}
          user={user}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {currentView === 'dataView' ? (
          <div className="animate-fade-in">
            {/* ── HERO ─────────────────────────────────── */}
            <header className="relative text-center py-10 px-4 max-w-2xl mx-auto hero-section overflow-hidden">
              {/* Floating paw particles */}
              {[
                { left: '8%',  delay: '0s',    dur: '7s'  },
                { left: '22%', delay: '1.3s',  dur: '9s'  },
                { left: '38%', delay: '2.5s',  dur: '6s'  },
                { left: '55%', delay: '0.8s',  dur: '8s'  },
                { left: '72%', delay: '3.2s',  dur: '7.5s'},
                { left: '88%', delay: '1.8s',  dur: '10s' },
              ].map((p, i) => (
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

            {/* ── FILTER CHIPS + COUNT ─────────────────── */}
            <div className="sticky top-[68px] z-50 bg-cream/80 backdrop-blur-xl border-b border-cream-border/60 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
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

                {/* Divider */}
                <div className="h-5 w-px bg-cream-border shrink-0 mx-1" />

                {/* Count badge */}
                <span className="shrink-0 text-[12px] text-neutral-400 font-medium whitespace-nowrap">
                  {isLoading && pets.length === 0 ? '...' : `${totalCount.toLocaleString('th-TH')} ตัว`}
                </span>
              </div>
            </div>

            {/* ── MASONRY GRID ─────────────────────────── */}
            <main className="max-w-[1400px] mx-auto px-4 md:px-6 pt-6 pb-20 animate-fade-slide">

              {isLoading && pets.length === 0 ? (
                /* Skeleton masonry */
                <div className="masonry-grid">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="masonry-item bg-white rounded-3xl overflow-hidden shadow-sm animate-pulse"
                    >
                      <div
                        className="w-full bg-neutral-200/60"
                        style={{ height: `${180 + (idx % 4) * 40}px` }}
                      />
                      <div className="p-4 space-y-2.5">
                        <div className="h-4 bg-neutral-200/60 rounded-lg w-2/3" />
                        <div className="h-3 bg-neutral-200/60 rounded-lg w-full" />
                        <div className="h-3 bg-neutral-200/60 rounded-lg w-4/5" />
                      </div>
                    </div>
                  ))}
                </div>

              ) : pets.length === 0 ? (
                /* Empty state */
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
                          onEdit={setEditingPet}
                          onDelete={handleDeletePet}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Load more */}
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
                          <>
                            โหลดเพิ่มเติม
                            <span className="text-peach-dark">🐾</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>

        ) : (
          /* ── FORM VIEW ─────────────────────────────── */
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 animate-fade-slide">
            <PetForm
              isLoggedIn={!!user}
              onOpenAuth={() => handleOpenAuth('login')}
              onSuccess={() => {
                setCurrentView('dataView');
                setPage(1);
                fetchPets(1, true);
              }}
              onShowToast={showToast}
            />
          </div>
        )}
      </div>

      {/* Modals */}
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
          onSuccess={() => { setPage(1); fetchPets(1, true); }}
          onShowToast={showToast}
        />
      )}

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
