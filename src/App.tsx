import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { PetCard } from './components/PetCard';
import { PetForm } from './components/PetForm';
import { AuthModal } from './components/AuthModal';
import { EditPetModal } from './components/EditPetModal';
import { Toast } from './components/Toast';
import { Pet, User, apiCall, getUser, clearAuth } from './utils/api';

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
  const [limit] = useState<number>(10);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [petTypeFilter, setPetTypeFilter] = useState<string>('all');

  // Debouncing search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load user status on mount
  useEffect(() => {
    const localUser = getUser();
    if (localUser) {
      setUser(localUser);
    }
  }, []);

  // Fetch pets whenever filter/search changes
  useEffect(() => {
    setPage(1);
    fetchPets(1, true);
  }, [petTypeFilter, debouncedSearchTerm]);

  // Fetch pets when page increments
  useEffect(() => {
    if (page > 1) {
      fetchPets(page, false);
    }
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

      if (replace) {
        setPets(response.data);
      } else {
        setPets((prev) => [...prev, ...response.data]);
      }

      setHasMore(response.meta.hasMore);
      setTotalCount(response.meta.total);
    } catch (err: any) {
      console.error(err);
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
    // Refresh pets (to clear admin edit/delete states)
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
    <div className="relative overflow-hidden min-h-screen bg-cream font-prompt text-neutral-800">
      {/* Decorative ambient glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-peach-light to-pastel-purple blur-[120px] opacity-40 pointer-events-none animate-pulse-slow z-0" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-pastel-blue to-pastel-pink blur-[140px] opacity-35 pointer-events-none animate-pulse-slow z-0" />

      <div className="relative z-10">
        {/* Navbar Component */}
        <Navbar
          currentView={currentView}
          setCurrentView={setCurrentView}
          user={user}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
        />

        {/* Main Container */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 pb-16">
          <header className="relative text-center py-16 md:py-24 max-w-3xl mx-auto px-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-peach-light text-peach-dark text-[12px] font-semibold tracking-wide uppercase mb-4 border border-peach/10 shadow-xs">
              🐾 Community Hub
            </span>
            <h1 className="text-[32px] md:text-[46px] font-black leading-tight tracking-tight text-neutral-800 mb-4 bg-gradient-to-r from-peach-dark via-indigo-400 to-indigo-500 bg-clip-text text-transparent">
              ฐานข้อมูลสัตว์เลี้ยงในชุมชน
            </h1>
            <p className="text-neutral-500 text-[16px] md:text-[17px] leading-relaxed max-w-2xl mx-auto">
              ร่วมสร้างชุมชนเพื่อนสี่ขาที่อบอุ่น ค้นหารายชื่อ หรือขึ้นทะเบียนสัตว์เลี้ยงของคุณเพื่อการดูแลและความปลอดภัยร่วมกัน
            </p>
          </header>

          {/* View Router */}
          {currentView === 'dataView' ? (
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-7 items-start animate-fade-slide">
              {/* Sidebar Controls */}
              <aside className="glass-panel rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-white/50 lg:sticky lg:top-24 z-20">
                {/* Search */}
                <div className="mb-6">
                  <label className="block font-bold text-[12px] uppercase tracking-wider text-neutral-400 mb-2.5">
                    ค้นหา
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      placeholder="ชื่อสัตว์ โซน หรือเจ้าของ..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 rounded-2xl border border-cream-border bg-white/70 text-[14px] text-neutral-800 focus:outline-none input-focus-ring shadow-xs placeholder-neutral-400/80"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none transition-colors group-focus-within:text-peach-dark">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 stroke-current"
                      >
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </span>
                  </div>
                </div>

                {/* Filters */}
                <div className="mb-6">
                  <label className="block font-bold text-[12px] uppercase tracking-wider text-neutral-400 mb-2.5">
                    ประเภทสัตว์เลี้ยง
                  </label>
                  <div className="flex flex-row flex-wrap lg:flex-col gap-2">
                    {[
                      { id: 'all', label: 'ทั้งหมด', emoji: '✨' },
                      { id: 'สุนัข', label: 'สุนัข', emoji: '🐶' },
                      { id: 'แมว', label: 'แมว', emoji: '🐱' },
                      { id: 'นก', label: 'นก', emoji: '🦜' },
                      { id: 'อื่นๆ', label: 'อื่นๆ', emoji: '🐹' },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setPetTypeFilter(btn.id)}
                        className={`text-left px-4 py-2.5 rounded-2xl border cursor-pointer text-[14px] transition-all duration-300 w-auto flex-1 min-w-[90px] lg:w-full hover:-translate-y-[1px] active:translate-y-0 flex items-center gap-2 shadow-xs ${
                          petTypeFilter === btn.id
                            ? 'bg-peach-light text-peach-dark border-peach/30 font-semibold shadow-[0_4px_12px_rgba(226,123,102,0.08)]'
                            : 'bg-white/40 text-neutral-500 border-transparent hover:bg-white/80 hover:text-neutral-700'
                        }`}
                      >
                        <span className="text-[15px]">{btn.emoji}</span>
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stats Card */}
                <div className="relative overflow-hidden bg-gradient-to-br from-peach-light/80 to-[#FFF0ED] rounded-2xl p-5 text-center border border-peach/25 shadow-xs">
                  <div className="absolute top-[-20%] right-[-10%] w-16 h-16 rounded-full bg-peach/10 blur-md pointer-events-none" />
                  <p className="text-[12px] text-peach-dark font-bold tracking-wide uppercase">สัตว์เลี้ยงทั้งหมด</p>
                  <p className="text-[34px] font-black text-peach-dark leading-none mt-2 tracking-tight">
                    {isLoading && pets.length === 0 ? (
                      <span className="inline-block w-8 h-8 rounded-full border-3 border-peach-dark/30 border-t-peach-dark animate-spin" />
                    ) : (
                      totalCount.toLocaleString('th-TH')
                    )}
                  </p>
                  <span className="text-[11px] text-neutral-400 mt-1.5 block">เพื่อนในชุมชนของเรา</span>
                </div>
              </aside>

              {/* Main Content */}
              <main className="z-10 flex-1">
                {isLoading && pets.length === 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="bg-white/60 rounded-3xl border border-cream-border overflow-hidden animate-pulse h-[360px] relative flex flex-col shadow-sm"
                      >
                        <div className="h-1 bg-neutral-200/50 shrink-0" />
                        <div className="w-full h-[190px] bg-neutral-200/50 shrink-0" />
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="h-5 bg-neutral-200/50 rounded-lg w-2/3" />
                            <div className="space-y-2">
                              <div className="h-3.5 bg-neutral-200/50 rounded-lg w-full" />
                              <div className="h-3.5 bg-neutral-200/50 rounded-lg w-5/6" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pets.length === 0 ? (
                  <div className="text-center py-24 text-neutral-400 glass-panel rounded-3xl border border-cream-border p-8 max-w-xl mx-auto shadow-sm">
                    <span className="text-[56px] block mb-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-14 h-14 stroke-current mx-auto text-neutral-300"
                      >
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </span>
                    <p className="text-[17px] font-bold text-neutral-700 mb-1.5">ไม่พบข้อมูลสัตว์เลี้ยง</p>
                    <small className="text-[14px] text-neutral-400">ลองเปลี่ยนคำค้นหา หรือใช้ตัวกรองประเภทอื่น</small>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {pets.map((pet) => (
                        <PetCard
                          key={pet.id}
                          pet={pet}
                          isAdmin={user?.role === 'admin'}
                          onEdit={setEditingPet}
                          onDelete={handleDeletePet}
                        />
                      ))}
                    </div>

                    {/* Load More Button */}
                    {hasMore && (
                      <div className="flex justify-center pt-10 pb-2">
                        <button
                          onClick={() => setPage((prev) => prev + 1)}
                          disabled={isLoading}
                          className="px-6 py-3 rounded-full border border-peach/40 text-peach-dark font-semibold text-[14px] bg-white/80 hover:bg-peach-light hover:-translate-y-[1px] active:translate-y-0 transition-all duration-300 shadow-sm cursor-pointer disabled:opacity-50"
                        >
                          {isLoading ? 'กำลังโหลด...' : 'โหลดเพิ่มเติม 🐾'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </main>
            </div>
          ) : (
            <div className="animate-fade-slide relative z-10">
              <PetForm
                isLoggedIn={!!user}
                onOpenAuth={() => handleOpenAuth('login')}
                onSuccess={() => {
                  // Switch back to pet directory view and reload
                  setCurrentView('dataView');
                  setPage(1);
                  fetchPets(1, true);
                }}
                onShowToast={showToast}
              />
            </div>
          )}
        </div>
      </div>

      {/* Auth Modal Overlay */}
      {isAuthOpen && (
        <AuthModal
          initialTab={authTab}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Edit Pet Modal Overlay */}
      {editingPet && (
        <EditPetModal
          pet={editingPet}
          onClose={() => setEditingPet(null)}
          onSuccess={() => {
            setPage(1);
            fetchPets(1, true);
          }}
          onShowToast={showToast}
        />
      )}

      {/* Toast Notification Component */}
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
