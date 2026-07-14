import React from 'react';
import { Pet } from '../utils/api';

interface PetCardProps {
  pet: Pet;
  isAdmin: boolean;
  onView?: (pet: Pet) => void;
  onEdit: (pet: Pet) => void;
  onDelete: (id: string) => void;
}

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
function nameToHeight(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const heights = [200, 240, 260, 280, 320];
  return heights[h % heights.length];
}

export const PetCard: React.FC<PetCardProps> = ({ pet, isAdmin, onView, onEdit, onDelete }) => {
  const badge = BADGE[pet.petType] ?? DEFAULT_BADGE;
  const placeholderBg = PASTEL_BG[nameToIndex(pet.petName)];
  const placeholderHeight = nameToHeight(pet.petName);

  return (
    <div
      className="pin-card group relative rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition-all duration-300"
      onClick={() => onView?.(pet)}
      style={{ 
        cursor: onView ? 'pointer' : 'default',
        viewTransitionName: `card-${pet.id}` 
      } as any}
    >
      {/* ── IMAGE AREA ─────────────────────────────────────────────────── */}
      <div className={`relative overflow-hidden bg-cream-dark ${pet.imageUrl ? placeholderBg : ''}`}>
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={`รูปภาพ ${pet.petName}`}
            loading="lazy"
            className="pin-img w-full object-cover transition-transform duration-500 ease-out"
          />
        ) : (
          <div 
            className={`w-full flex flex-col items-center justify-center gap-3 ${placeholderBg}`}
            style={{ height: `${placeholderHeight}px` }}
          >
            <span className="text-5xl select-none">{badge.emoji}</span>
            <span className="text-[12px] font-semibold tracking-wide text-neutral-400/80">ไม่มีรูปภาพ</span>
          </div>
        )}

        {/* Type badge */}
        <span className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-0.5 rounded-full border backdrop-blur-md shadow-sm ${badge.bg} ${badge.text}`}>
          {badge.emoji} {pet.petType}
        </span>

        {/* Hover overlay */}
        <div className="pin-overlay absolute inset-0 bg-black/30 backdrop-blur-[2px] p-3 flex flex-col justify-between">
          
          {/* Top Actions */}
          <div className="flex justify-end gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(pet); }}
                  className="h-9 px-3.5 rounded-full bg-white/90 text-neutral-800 hover:bg-white text-[13px] font-bold flex items-center gap-1.5 transition-transform active:scale-95 shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  แก้ไข
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(pet.id); }}
                  className="h-9 w-9 rounded-full bg-red-500/90 text-white hover:bg-red-500 flex items-center justify-center transition-transform active:scale-95 shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-start">
            {onView && (
              <span className="text-white text-[12px] font-bold bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 shadow-sm">
                ดูรายละเอียด
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── BODY ───────────────────────────────────────────────────────── */}
      <div className="p-3.5 pt-3">
        <h3 className="font-extrabold text-[15px] text-neutral-800 leading-tight tracking-tight mb-1 truncate">
          {pet.petName}
        </h3>

        <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-neutral-500 mb-1.5">
          <span className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3 text-peach-dark shrink-0">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            <span className="font-medium text-neutral-700 truncate max-w-[90px]">{pet.ownerName}</span>
          </span>
          <span className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3 text-peach-dark shrink-0">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <span className="truncate max-w-[80px]">{pet.zone}</span>
          </span>
        </div>

        {pet.description && (
          <p className="text-[11.5px] text-neutral-500 leading-snug line-clamp-2 mt-1 mb-2">
            {pet.description}
          </p>
        )}

        <a
          href={`tel:${pet.phone}`}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-neutral-400 hover:text-peach-dark transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-2.5 h-2.5 shrink-0">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          {pet.phone}
        </a>
      </div>
    </div>
  );
};
