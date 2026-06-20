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
  return (
    <div className="group bg-white rounded-[20px] shadow-[0_2px_12px_rgba(61,43,31,0.07)] border border-cream-border overflow-hidden transition-all duration-250 ease-out hover:-translate-y-1.5 hover:shadow-[0_10px_36px_rgba(61,43,31,0.16)] hover:border-peach-light relative flex flex-col h-full">
      {/* Top Accent bar */}
      <div className="h-1 bg-gradient-to-r from-peach to-peach-dark shrink-0" />

      {/* Image container */}
      <div className="w-full h-[190px] overflow-hidden bg-cream-dark relative shrink-0">
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={`รูปภาพ ${pet.petName}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-400 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-cream-dark to-[#f5e8df] text-[#B5A090] gap-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-12 h-12 stroke-current"
            >
              <circle cx="12" cy="5" r="2" />
              <circle cx="8" cy="7" r="2" />
              <circle cx="16" cy="7" r="2" />
              <path d="M12 21c4.5 0 6-3 6-6s-1.5-6-6-6-6 3-6 6 1.5 6 6 6z" />
            </svg>
            <span className="text-[12px] font-medium">ไม่มีรูปภาพ</span>
          </div>
        )}
      </div>

      {/* Body content */}
      <div className="p-4.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between mb-3 gap-2">
            <span className="text-[18px] font-bold text-[#3D2B1F] leading-tight break-words">
              {pet.petName}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-peach-light text-peach-dark whitespace-nowrap shrink-0">
              {pet.petType}
            </span>
          </div>

          {/* Info List */}
          <ul className="text-[13px] text-neutral-500 space-y-1">
            <li className="flex items-baseline gap-1.5 pb-1 border-b border-cream/10">
              <span className="font-bold text-[#3D2B1F] shrink-0">เจ้าของ:</span>
              <span className="break-all">{pet.ownerName}</span>
            </li>
            <li className="flex items-baseline gap-1.5 pb-1 border-b border-cream/10">
              <span className="font-bold text-[#3D2B1F] shrink-0">โซน:</span>
              <span className="break-all">{pet.zone}</span>
            </li>
            <li className="flex items-baseline gap-1.5 pb-1 border-b border-cream/10">
              <span className="font-bold text-[#3D2B1F] shrink-0">ติดต่อ:</span>
              <span className="break-all">{pet.phone}</span>
            </li>
          </ul>

          {/* Description */}
          {pet.description && (
            <p className="mt-2.5 pt-2.5 border-t border-dashed border-cream-border text-[12.5px] text-neutral-500 leading-relaxed italic break-words">
              "{pet.description}"
            </p>
          )}
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="flex gap-1.5 mt-3 pt-3 border-t border-cream-border shrink-0">
            <button
              onClick={() => onEdit(pet)}
              className="flex-1 btn bg-transparent text-neutral-500 border border-cream-border rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-250 cursor-pointer hover:bg-cream-dark hover:text-[#3D2B1F] hover:border-peach-light inline-flex items-center justify-center gap-1.5"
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
                className="w-4 h-4 stroke-current"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              แก้ไข
            </button>
            <button
              onClick={() => onDelete(pet.id)}
              className="flex-1 btn bg-gradient-to-r from-red-400 to-red-600 text-white rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-250 cursor-pointer hover:shadow-lg inline-flex items-center justify-center gap-1.5"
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
                className="w-4 h-4 stroke-current"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              ลบ
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
