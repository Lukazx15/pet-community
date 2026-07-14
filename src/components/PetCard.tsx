import React from 'react';
import { Pet } from '../utils/api';

interface PetCardProps {
  pet: Pet;
  isAdmin: boolean;
  onView?: (pet: Pet) => void;
  onEdit: (pet: Pet) => void;
  onDelete: (id: string) => void;
}

const BADGE: Record<string, { emoji: string }> = {
  สุนัข: { emoji: '🐶' },
  แมว:   { emoji: '🐱' },
  นก:    { emoji: '🦜' },
};
const DEFAULT_BADGE = { emoji: '🐹' };

const PASTEL_BG = [
  '#DFF3FF', '#FDE8F4', '#FEF5D0',
  '#D3F9EC', '#EDE9FF', '#FFE4DC',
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

// ── Icons ──────────────────────────────────────────────────────────────────────

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>
  </svg>
);

const MoreIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <circle cx="12" cy="12" r="1.5"/><circle cx="6" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>
);

// ── Component ──────────────────────────────────────────────────────────────────

export const PetCard: React.FC<PetCardProps> = ({ pet, isAdmin, onView, onEdit, onDelete }) => {
  const badge = BADGE[pet.petType] ?? DEFAULT_BADGE;
  const placeholderBg = PASTEL_BG[nameToIndex(pet.petName)];
  const placeholderHeight = nameToHeight(pet.petName);

  return (
    <div
      className="pin-card group"
      onClick={() => onView?.(pet)}
      style={{ cursor: onView ? 'pointer' : 'default' }}
    >
      {/* ── IMAGE AREA ─────────────────────────────────────────────────── */}
      <div className="pin-img-wrapper relative">
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={`รูปภาพ ${pet.petName}`}
            loading="lazy"
            className="pin-img w-full object-cover"
            style={{ borderRadius: '16px' }}
          />
        ) : (
          <div
            className="w-full flex flex-col items-center justify-center gap-3"
            style={{ height: `${placeholderHeight}px`, backgroundColor: placeholderBg, borderRadius: '16px' }}
          >
            <span className="text-5xl select-none">{badge.emoji}</span>
            <span className="text-[12px] font-semibold tracking-wide text-neutral-400/80">ไม่มีรูปภาพ</span>
          </div>
        )}

        {/* Hover overlay — Pinterest style */}
        <div
          className="pin-overlay absolute inset-0 bg-black/40 flex flex-col justify-between p-3"
          style={{ borderRadius: '16px' }}
        >
          {/* Top row: Save button + admin actions */}
          <div className="flex items-start justify-between">
            <div />
            <div className="flex items-center gap-1.5">
              {isAdmin && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(pet); }}
                    className="pin-icon-btn"
                    title="แก้ไข"
                  >
                    <EditIcon />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(pet.id); }}
                    className="pin-icon-btn text-red-500 hover:text-red-600"
                    title="ลบ"
                  >
                    <DeleteIcon />
                  </button>
                </>
              )}
              {/* Save button */}
              <button
                onClick={(e) => { e.stopPropagation(); }}
                className="pin-save-btn"
              >
                บันทึก
              </button>
            </div>
          </div>

          {/* Bottom row: Share + More */}
          <div className="flex items-end justify-between">
            <div className="flex gap-1.5">
              <button
                onClick={(e) => { e.stopPropagation(); }}
                className="pin-icon-btn"
                title="แชร์"
              >
                <ShareIcon />
              </button>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); }}
              className="pin-icon-btn"
              title="เพิ่มเติม"
            >
              <MoreIcon />
            </button>
          </div>
        </div>
      </div>

      {/* ── BODY ───────────────────────────────────────────────────────── */}
      <div className="px-1 pt-2 pb-1">
        <h3 className="font-semibold text-[14px] text-[#111] leading-tight tracking-tight mb-1 line-clamp-2">
          {pet.petName}
        </h3>

        <div className="flex items-center gap-1.5">
          {/* Mini avatar */}
          <span className="w-5 h-5 rounded-full bg-[#E9E9E9] text-[9px] font-bold flex items-center justify-center text-[#767676] shrink-0">
            {pet.ownerName ? pet.ownerName.charAt(0).toUpperCase() : '?'}
          </span>
          <span className="text-[12px] text-[#767676] font-medium truncate">
            {pet.ownerName}
          </span>
        </div>
      </div>
    </div>
  );
};
