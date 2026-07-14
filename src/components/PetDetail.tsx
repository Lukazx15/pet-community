import React, { useRef, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Pet } from '../utils/api';
import { PetsRepository } from '../infrastructure/repositories/PetsRepository';

// ── Badge config (same as PetCard) ────────────────────────────────────────────
const BADGE: Record<string, { bg: string; text: string; emoji: string }> = {
  สุนัข: { bg: 'bg-pastel-blue  border-pastel-blue-dark/20',   text: 'text-pastel-blue-dark',   emoji: '🐶' },
  แมว:   { bg: 'bg-pastel-pink  border-pastel-pink-dark/20',   text: 'text-pastel-pink-dark',   emoji: '🐱' },
  นก:    { bg: 'bg-pastel-yellow border-pastel-yellow-dark/20', text: 'text-pastel-yellow-dark', emoji: '🦜' },
};
const DEFAULT_BADGE = { bg: 'bg-pastel-green border-pastel-green-dark/20', text: 'text-pastel-green-dark', emoji: '🐹' };

const PASTEL_BG = [
  'bg-pastel-blue', 'bg-pastel-pink', 'bg-pastel-yellow',
  'bg-pastel-green', 'bg-pastel-purple', 'bg-pastel-coral',
];
function nameToIndex(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h % PASTEL_BG.length;
}

// ── Strip mini-card ───────────────────────────────────────────────────────────
interface MiniCardProps {
  pet: Pet;
  isActive: boolean;
  onClick: () => void;
}

const MiniCard: React.FC<MiniCardProps> = ({ pet, isActive, onClick }) => {
  const badge = BADGE[pet.petType] ?? DEFAULT_BADGE;
  const placeholderBg = PASTEL_BG[nameToIndex(pet.petName)];

  return (
    <button
      onClick={onClick}
      className={`shrink-0 w-[120px] rounded-2xl overflow-hidden border-2 transition-all duration-200 cursor-pointer hover:-translate-y-1 active:translate-y-0 shadow-sm hover:shadow-md text-left ${
        isActive
          ? 'border-peach-dark shadow-md scale-[1.03]'
          : 'border-white/80 hover:border-peach/50'
      }`}
    >
      {/* image */}
      <div className="relative">
        {pet.imageUrl ? (
          <img src={pet.imageUrl} alt={pet.petName} className="w-full h-[80px] object-cover" loading="lazy" />
        ) : (
          <div className={`w-full h-[80px] flex items-center justify-center ${placeholderBg}`}>
            <span className="text-3xl">{badge.emoji}</span>
          </div>
        )}
        <span className={`absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border backdrop-blur-md ${badge.bg} ${badge.text}`}>
          {badge.emoji}
        </span>
      </div>
      {/* name */}
      <div className="bg-white px-2 py-1.5">
        <p className="text-[11px] font-bold text-neutral-800 truncate">{pet.petName}</p>
        <p className="text-[10px] text-neutral-400 truncate">{pet.zone}</p>
      </div>
    </button>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
interface PetDetailProps {
  allPets: Pet[];
  isAdmin: boolean;
  onBack: () => void;
  onEdit: (pet: Pet) => void;
  onDelete: (id: string) => void;
  onSelectPet: (pet: Pet) => void;
}

export const PetDetail: React.FC<PetDetailProps> = ({
  allPets,
  isAdmin,
  onBack,
  onEdit,
  onDelete,
  onSelectPet,
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPet() {
      if (!id) return;
      setLoading(true);
      // Try to find it in allPets first
      const found = allPets.find(p => p.id === id);
      if (found) {
        setPet(found);
        setLoading(false);
      } else {
        // Fetch from API
        try {
          const fetched = await PetsRepository.getPetById(id);
          setPet(fetched);
        } catch (error) {
          console.error("Failed to fetch pet", error);
        } finally {
          setLoading(false);
        }
      }
    }
    loadPet();
  }, [id, allPets]);

  const stripRef = useRef<HTMLDivElement>(null);

  if (loading) {
    return <div className="text-center py-20 text-neutral-500">กำลังโหลดข้อมูล...</div>;
  }

  if (!pet) {
    return (
      <div className="text-center py-20">
        <p className="text-neutral-500 mb-4">ไม่พบข้อมูลสัตว์เลี้ยง</p>
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-peach-dark text-white rounded-full">
          กลับหน้าหลัก
        </button>
      </div>
    );
  }

  const badge = BADGE[pet.petType] ?? DEFAULT_BADGE;
  const placeholderBg = PASTEL_BG[nameToIndex(pet.petName)];
  const relatedPets = allPets.filter((p) => p.id !== pet.id);

  // Scroll strip left/right
  const scrollStrip = (dir: 'left' | 'right') => {
    stripRef.current?.scrollBy({ left: dir === 'right' ? 300 : -300, behavior: 'smooth' });
  };

  const handleDownloadQR = () => {
    const canvas = document.getElementById('pet-qr-code') as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `qr-${pet.petName}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const petUrl = `${window.location.origin}/pets/${pet.id}`;

  return (
    <div className="max-w-[720px] mx-auto px-4 md:px-6 pt-6 pb-24 sm:pb-12 animate-fade-slide">

      {/* ── Back + Admin actions ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-full bg-white border border-cream-border flex items-center justify-center shadow-sm group-hover:bg-neutral-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
          </span>
          กลับ
        </button>

        {isAdmin && (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(pet)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-cream-border text-neutral-600 text-[12px] font-semibold hover:bg-neutral-50 hover:border-neutral-300 transition-all shadow-sm cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              แก้ไข
            </button>
            <button
              onClick={() => onDelete(pet.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-50 border border-red-200 text-red-500 text-[12px] font-semibold hover:bg-red-100 transition-all shadow-sm cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              ลบ
            </button>
          </div>
        )}
      </div>

      {/* ── Hero image ───────────────────────────────────────────────────── */}
      <div className={`relative rounded-3xl overflow-hidden mb-6 shadow-[0_8px_30px_rgba(0,0,0,0.10)] bg-cream-dark ${pet.imageUrl ? placeholderBg : ''}`}>
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={pet.petName}
            className="w-full max-h-[380px] object-cover min-h-[280px] md:min-h-[380px]"
          />
        ) : (
          <div className={`w-full h-[260px] md:h-[340px] flex flex-col items-center justify-center gap-3`}>
            <span className="text-7xl select-none">{badge.emoji}</span>
            <span className="text-[13px] font-semibold tracking-wide text-neutral-400/80">ไม่มีรูปภาพ</span>
          </div>
        )}

        {/* type badge overlay */}
        <span className={`absolute top-4 left-4 text-[12px] font-bold px-3 py-1 rounded-full border backdrop-blur-md shadow-sm ${badge.bg} ${badge.text}`}>
          {badge.emoji} {pet.petType}
        </span>
      </div>

      {/* ── Info card ────────────────────────────────────────────────────── */}
      <div className="glass-panel bg-white/80 backdrop-blur-md rounded-3xl border border-white/60 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-6 mb-5">

        {/* Name */}
        <h1 className="text-[28px] md:text-[32px] font-black text-neutral-800 tracking-tight leading-tight mb-4">
          {pet.petName}
        </h1>

        {/* Meta grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          {/* Owner */}
          <div className="flex items-center gap-3 bg-cream-dark/50 rounded-2xl px-4 py-3">
            <span className="w-8 h-8 rounded-full bg-peach-light flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-peach-dark">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">เจ้าของ</p>
              <p className="text-[13px] font-bold text-neutral-800 truncate">{pet.ownerName}</p>
            </div>
          </div>

          {/* Zone */}
          <div className="flex items-center gap-3 bg-cream-dark/50 rounded-2xl px-4 py-3">
            <span className="w-8 h-8 rounded-full bg-pastel-blue flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-pastel-blue-dark">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">โซน</p>
              <p className="text-[13px] font-bold text-neutral-800 truncate">{pet.zone}</p>
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-3 bg-cream-dark/50 rounded-2xl px-4 py-3">
            <span className="w-8 h-8 rounded-full bg-pastel-green flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-pastel-green-dark">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 11.9 19.79 19.79 0 0 1 1.04 3.26 2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">เบอร์ติดต่อ</p>
              <p className="text-[13px] font-bold text-neutral-800 truncate">{pet.phone}</p>
            </div>
          </div>
        </div>

        {/* Description */}
        {pet.description && (
          <div className="bg-cream-dark/40 rounded-2xl px-4 py-3.5 mb-5">
            <p className="text-[11px] text-neutral-400 font-semibold uppercase tracking-wider mb-1.5">รายละเอียด</p>
            <p className="text-[14px] text-neutral-600 leading-relaxed italic">"{pet.description}"</p>
          </div>
        )}

        {/* CTA — call button */}
        <a
          href={`tel:${pet.phone}`}
          className={`w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl py-3.5 text-[14px] font-bold transition-all duration-300 inline-flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(226,123,102,0.20)] hover:shadow-[0_10px_25px_rgba(226,123,102,0.30)] hover:-translate-y-[1px] active:translate-y-0 ${pet.locationUrl ? 'mb-3' : 'mb-6'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 11.9 19.79 19.79 0 0 1 1.04 3.26 2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          โทรหาเจ้าของ
        </a>

        {pet.locationUrl && (
          <a
            href={pet.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-neutral-100 text-neutral-700 rounded-2xl py-3.5 text-[14px] font-bold transition-all duration-300 inline-flex items-center justify-center gap-2 hover:bg-neutral-200 active:scale-[0.98] mb-6"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-500">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            ดูพิกัดบ้าน (Google Maps)
          </a>
        )}

        {/* ── QR Code Section ────────────────────────────────────────────────── */}
        <div className="bg-cream-dark/40 rounded-2xl px-4 py-5 flex flex-col sm:flex-row items-center gap-6">
          <div className="bg-white p-2 rounded-xl shadow-sm shrink-0 border border-cream-border">
            <QRCodeCanvas
              id="pet-qr-code"
              value={petUrl}
              size={120}
              level="H"
              includeMargin={true}
            />
          </div>
          <div className="flex-1 text-center sm:text-left flex flex-col items-center sm:items-start">
            <h3 className="text-[15px] font-bold text-neutral-800 mb-1">แชร์โปรไฟล์สัตว์เลี้ยง</h3>
            <p className="text-[12px] text-neutral-500 leading-relaxed mb-3">
              ดาวน์โหลด QR Code เพื่อแชร์ข้อมูลของ {pet.petName} ให้เพื่อนบ้าน หรือใช้ทำป้ายห้อยคอ
            </p>
            <button
              onClick={handleDownloadQR}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-peach text-peach-dark text-[12px] font-bold hover:bg-peach hover:text-white transition-all shadow-sm active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              ดาวน์โหลดรูปภาพ
            </button>
          </div>
        </div>

      </div>

      {/* ── Related pets strip ───────────────────────────────────────────── */}
      {relatedPets.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-neutral-700">
              สัตว์เลี้ยงอื่นๆ ในชุมชน <span className="text-base">🐾</span>
            </h2>
            {/* scroll arrows — visible on md+ */}
            <div className="hidden sm:flex gap-1.5">
              <button
                onClick={() => scrollStrip('left')}
                className="w-7 h-7 rounded-full border border-cream-border bg-white hover:bg-neutral-50 flex items-center justify-center shadow-sm transition-all cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-neutral-500">
                  <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                </svg>
              </button>
              <button
                onClick={() => scrollStrip('right')}
                className="w-7 h-7 rounded-full border border-cream-border bg-white hover:bg-neutral-50 flex items-center justify-center shadow-sm transition-all cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-neutral-500">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                </svg>
              </button>
            </div>
          </div>

          <div
            ref={stripRef}
            className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth"
          >
            {relatedPets.map((p) => (
              <MiniCard
                key={p.id}
                pet={p}
                isActive={false}
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  onSelectPet(p);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
