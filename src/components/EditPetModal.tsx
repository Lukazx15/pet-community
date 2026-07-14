import React, { useState } from 'react';
import { Pet, getErrorMessage } from '../utils/api';
import { PetsRepository } from '../infrastructure/repositories/PetsRepository';
import { ToastType, PET_TYPE_OPTIONS } from '../types';
import { useImageUpload } from '../hooks/useImageUpload';
import { FormField } from './shared/FormField';
import { ImageUploader } from './shared/ImageUploader';
import { ErrorAlert } from './shared/ErrorAlert';
import { SubmitButton } from './shared/SubmitButton';

interface EditPetModalProps {
  pet: Pet;
  onClose: () => void;
  onSuccess: () => void;
  onShowToast: (msg: string, type: ToastType) => void;
}

const INPUT_CLS = 'px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs';

export const EditPetModal: React.FC<EditPetModalProps> = ({
  pet,
  onClose,
  onSuccess,
  onShowToast,
}) => {
  const [petName, setPetName] = useState(pet.petName);
  const [petType, setPetType] = useState(pet.petType);
  const [ownerName, setOwnerName] = useState(pet.ownerName);
  const [zone, setZone] = useState(pet.zone);
  const [phone, setPhone] = useState(pet.phone);
  const [description, setDescription] = useState(pet.description ?? '');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageUpload = useImageUpload();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('petName', petName);
      formData.append('petType', petType);
      formData.append('ownerName', ownerName);
      formData.append('zone', zone);
      formData.append('phone', phone);
      formData.append('description', description);
      // Fetch automatically sets Content-Type with boundary for FormData
      if (imageUpload.selectedFile) formData.append('image', imageUpload.selectedFile);

      await PetsRepository.updatePet(pet.id, formData);

      onShowToast('แก้ไขข้อมูลเรียบร้อย', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err) || 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/30 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-fade-in modal-sheet-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="glass-panel bg-white/80 backdrop-blur-xl rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-8 w-full max-w-[540px] max-h-[90vh] overflow-y-auto relative animate-slide-up border border-white/60 modal-sheet">
        {/* Mobile drag handle */}
        <div className="sm:hidden w-12 h-1.5 bg-neutral-300/60 rounded-full mx-auto mb-5 -mt-3.5" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/60 hover:bg-peach-light text-neutral-400 hover:text-peach-dark border border-cream-border rounded-full w-8 h-8 cursor-pointer text-[14px] flex items-center justify-center transition-all duration-300 shadow-xs z-10"
          aria-label="ปิด"
        >
          ✕
        </button>

        <h2 className="text-[20px] font-bold text-neutral-800 mb-6 flex items-center gap-2 justify-center tracking-tight">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-peach-dark">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          แก้ไขข้อมูลสัตว์เลี้ยง
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="ชื่อสัตว์เลี้ยง" htmlFor="editPetName">
              <input type="text" id="editPetName" value={petName} onChange={(e) => setPetName(e.target.value)} maxLength={50} required className={INPUT_CLS} />
            </FormField>

            <FormField label="ประเภท" htmlFor="editPetType">
              <select id="editPetType" value={petType} onChange={(e) => setPetType(e.target.value)} required className={`${INPUT_CLS} cursor-pointer`}>
                {PET_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>

            <FormField label="ชื่อเจ้าของ" htmlFor="editOwnerName">
              <input type="text" id="editOwnerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} maxLength={50} required className={INPUT_CLS} />
            </FormField>

            <FormField label="โซน / ที่อยู่" htmlFor="editZone">
              <input type="text" id="editZone" value={zone} onChange={(e) => setZone(e.target.value)} required className={INPUT_CLS} />
            </FormField>

            <FormField label="เบอร์ติดต่อ" htmlFor="editPhone" className="md:col-span-2">
              <input type="tel" id="editPhone" value={phone} onChange={(e) => setPhone(e.target.value)} pattern="[0-9]{9,10}" required className={INPUT_CLS} />
            </FormField>

            <FormField label="รายละเอียด" htmlFor="editDescription" className="md:col-span-2">
              <textarea id="editDescription" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={`${INPUT_CLS} resize-y min-h-[80px]`} />
            </FormField>

            <FormField label="เปลี่ยนรูปภาพ (ไม่บังคับ)" htmlFor="editPetImage" className="md:col-span-2">
              <ImageUploader
                id="editPetImage"
                selectedFile={imageUpload.selectedFile}
                previewUrl={imageUpload.previewUrl}
                dragOver={imageUpload.dragOver}
                fileInputRef={imageUpload.fileInputRef}
                onFileChange={imageUpload.handleFileChange}
                onDragOver={imageUpload.handleDragOver}
                onDragLeave={imageUpload.handleDragLeave}
                onDrop={imageUpload.handleDrop}
                previewHeight={180}
              />
            </FormField>
          </div>

          {errorMsg && <ErrorAlert message={errorMsg} />}

          <SubmitButton
            isLoading={isSubmitting}
            loadingLabel="กำลังบันทึก..."
            label="บันทึกการแก้ไข"
            className="py-3.5 text-[14px] mt-3"
          />
        </form>
      </div>
    </div>
  );
};
