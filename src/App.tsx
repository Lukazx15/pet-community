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
    <div className="min-h-screen bg-cream font-prompt text-[#3D2B1F]">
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
        <header className="text-center py-12 md:py-16">
          <h1 className="text-[28px] md:text-[36px] font-semibold text-[#3D2B1F] mb-2 relative after:content-[''] after:block after:w-[60px] after:h-1 after:bg-gradient-to-r after:from-peach after:to-peach-dark after:rounded-full after:mx-auto after:mt-3">
            ฐานข้อมูลสัตว์เลี้ยงในชุมชน
          </h1>
          <p className="text-neutral-500 text-[16px] mt-4">
            ร่วมกันสร้างชุมชนรักสัตว์เลี้ยง — ค้นหาและลงทะเบียนเพื่อนสี่ขาของคุณ
          </p>
        </header>

        {/* View Router */}
        {currentView === 'dataView' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-7 items-start animate-fade-slide">
            {/* Sidebar Controls */}
            <aside className="bg-white rounded-[20px] p-6 shadow-[0_2px_12px_rgba(61,43,31,0.07)] border border-cream-border lg:sticky lg:top-20">
              {/* Search */}
              <div className="mb-6">
                <label className="block font-semibold text-[13px] uppercase tracking-wider text-neutral-500 mb-2.5">
                  ค้นหา
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="ชื่อสัตว์ โซน หรือเจ้าของ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-3.5 pr-9 py-2.5 rounded-[14px] border border-cream-border bg-[#FFFCF9] text-[14px] text-[#3D2B1F] focus:outline-none input-focus-ring"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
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
                <label className="block font-semibold text-[13px] uppercase tracking-wider text-neutral-500 mb-2.5">
                  ประเภทสัตว์เลี้ยง
                </label>
                <div className="flex flex-row flex-wrap lg:flex-col gap-1.5">
                  {[
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'สุนัข', label: 'สุนัข' },
                    { id: 'แมว', label: 'แมว' },
                    { id: 'นก', label: 'นก' },
                    { id: 'อื่นๆ', label: 'อื่นๆ' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setPetTypeFilter(btn.id)}
                      className={`text-left px-3.5 py-2.5 rounded-[14px] border cursor-pointer text-[14px] transition-all duration-200 w-auto flex-1 min-w-[80px] lg:w-full hover:translate-x-1 hover:bg-peach-light hover:text-peach-dark hover:border-peach-light ${
                        petTypeFilter === btn.id
                          ? 'bg-gradient-to-br from-peach-light to-[#fde8d8] text-peach-dark border-peach font-semibold'
                          : 'bg-cream text-neutral-500 border-transparent'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stats Card */}
              <div className="bg-gradient-to-br from-peach-light to-[#fde8d8] rounded-[14px] p-4 text-center border border-peach/30">
                <p className="text-[12px] text-peach-dark font-medium">สัตว์เลี้ยงทั้งหมด</p>
                <p className="text-[32px] font-bold text-peach-dark leading-tight mt-1">
                  {isLoading && pets.length === 0 ? '—' : totalCount.toLocaleString('th-TH')}
                </p>
              </div>
            </aside>

            {/* Main Content */}
            <main>
              {isLoading && pets.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-[20px] border border-cream-border overflow-hidden animate-pulse h-[350px] relative flex flex-col"
                    >
                      <div className="h-1 bg-cream-dark shrink-0" />
                      <div className="w-full h-[190px] bg-neutral-200 shrink-0" />
                      <div className="p-4.5 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="h-5 bg-neutral-200 rounded w-2/3" />
                          <div className="space-y-2">
                            <div className="h-3.5 bg-neutral-200 rounded w-full" />
                            <div className="h-3.5 bg-neutral-200 rounded w-5/6" />
                            <div className="h-3.5 bg-neutral-200 rounded w-4/5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : pets.length === 0 ? (
                <div className="text-center py-20 text-neutral-500">
                  <span className="text-[56px] block mb-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-12 h-12 stroke-current mx-auto"
                    >
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </span>
                  <p className="text-[17px] font-semibold text-[#3D2B1F] mb-1.5">ไม่พบสัตว์เลี้ยงที่ค้นหา</p>
                  <small className="text-[14px]">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</small>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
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
                    <div className="flex justify-center pt-8 pb-2">
                      <button
                        onClick={() => setPage((prev) => prev + 1)}
                        disabled={isLoading}
                        className="btn btn-outline border-2 border-peach text-peach-dark hover:bg-peach-light hover:-translate-y-[1px] bg-transparent rounded-full px-5 py-2.5 text-[14px] font-semibold transition-all duration-250 cursor-pointer disabled:opacity-50"
                      >
                        {isLoading ? 'กำลังโหลด...' : 'โหลดเพิ่มเติม'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        ) : (
          <div className="animate-fade-slide">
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
