import React from 'react';
import { Pet } from '../utils/api';

interface PetCardProps {
  pet: Pet;
  isAdmin: boolean;
  onEdit: (pet: Pet) => void;
  onDelete: (id: string) => void;
}

export const PetCard: React.FC<PetCardProps> = ({
  pet,
  isAdmin,
  onEdit,
  onDelete,
}) => {
  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'สุนัข':
        return 'bg-pastel-blue text-pastel-blue-dark border border-pastel-blue-dark/10';
      case 'แมว':
        return 'bg-pastel-pink text-pastel-pink-dark border border-pastel-pink-dark/10';
      case 'นก':
        return 'bg-pastel-yellow text-pastel-yellow-dark border border-pastel-yellow-dark/10';
      default:
        return 'bg-pastel-green text-pastel-green-dark border border-pastel-green-dark/10';
    }
  };

  return (
    <div className="group bg-white/70 backdrop-blur-md rounded-3xl border border-white/60 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(226,123,102,0.08)] hover:border-peach/40 relative flex flex-col h-full shadow-xs">
      {/* Top Accent line */}
      <div className="h-1 bg-gradient-to-r from-peach to-peach-dark/80 shrink-0 opacity-80" />

      {/* Image container */}
      <div className="w-full h-[200px] overflow-hidden bg-cream-dark relative shrink-0">
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={`รูปภาพ ${pet.petName}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-cream-dark to-[#FAF8F5] text-neutral-300 gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-12 h-12 stroke-current opacity-70"
            >
              <circle cx="12" cy="5" r="2" />
              <circle cx="8" cy="7" r="2" />
              <circle cx="16" cy="7" r="2" />
              <path d="M12 21c4.5 0 6-3 6-6s-1.5-6-6-6-6 3-6 6 1.5 6 6 6z" />
            </svg>
            <span className="text-[12px] font-semibold tracking-wide">ไม่มีรูปภาพ</span>
          </div>
        )}
        
        {/* Floating Pet Type Badge */}
        <span className={`absolute top-4 right-4 text-[11px] font-extrabold px-3 py-1 rounded-full whitespace-nowrap shadow-xs backdrop-blur-md ${getBadgeStyle(pet.petType)}`}>
          {pet.petType}
        </span>
      </div>

      {/* Body content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between mb-4 gap-2">
            <span className="text-[18px] font-bold text-neutral-800 leading-tight break-words tracking-tight">
              {pet.petName}
            </span>
          </div>

          {/* Info Details with Icons */}
          <div className="text-[13px] text-neutral-500 space-y-2.5">
            <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100/50">
              <span className="text-peach-dark shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </span>
              <span className="font-medium text-neutral-400 shrink-0">เจ้าของ:</span>
              <span className="text-neutral-700 font-semibold truncate">{pet.ownerName}</span>
            </div>
            
            <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100/50">
              <span className="text-peach-dark shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <span className="font-medium text-neutral-400 shrink-0">โซน:</span>
              <span className="text-neutral-700 font-semibold truncate">{pet.zone}</span>
            </div>
            
            <div className="flex items-center gap-2 pb-1.5">
              <span className="text-peach-dark shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </span>
              <span className="font-medium text-neutral-400 shrink-0">ติดต่อ:</span>
              <a 
                href={`tel:${pet.phone}`} 
                className="inline-flex items-center text-peach-dark hover:underline font-bold transition-all"
                title="โทรหาเจ้าของ"
              >
                {pet.phone}
              </a>
            </div>
          </div>

          {/* Description Block */}
          {pet.description && (
            <p className="mt-3 p-3 rounded-2xl bg-white/50 border border-neutral-100/50 text-[12.5px] text-neutral-500 leading-relaxed italic break-words">
              "{pet.description}"
            </p>
          )}
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="flex gap-2.5 mt-4 pt-3.5 border-t border-neutral-100/60 shrink-0">
            <button
              onClick={() => onEdit(pet)}
              className="flex-1 btn bg-white/80 hover:bg-peach-light text-neutral-600 hover:text-peach-dark border border-cream-border hover:border-peach/25 rounded-2xl py-2 text-[12.5px] font-semibold transition-all duration-300 cursor-pointer inline-flex items-center justify-center gap-1.5"
              title="แก้ไข"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5 stroke-current"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              แก้ไข
            </button>
            <button
              onClick={() => onDelete(pet.id)}
              className="flex-1 btn bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border border-transparent rounded-2xl py-2 text-[12.5px] font-semibold transition-all duration-300 cursor-pointer inline-flex items-center justify-center gap-1.5"
              title="ลบ"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5 stroke-current"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              ลบ
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

