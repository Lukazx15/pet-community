import React, { useState } from 'react';
import { getErrorMessage } from '../utils/api';
import { PetsRepository } from '../infrastructure/repositories/PetsRepository';
import { ToastType, PET_TYPE_OPTIONS } from '../types';
import { useImageUpload } from '../hooks/useImageUpload';
import { FormField } from './shared/FormField';
import { ImageUploader } from './shared/ImageUploader';
import { ErrorAlert } from './shared/ErrorAlert';
import { SubmitButton } from './shared/SubmitButton';

interface PetFormProps {
  isLoggedIn: boolean;
  onOpenAuth: () => void;
  onSuccess: () => void;
  onShowToast: (msg: string, type: ToastType) => void;
}

const INPUT_CLS = 'px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs';

export const PetForm: React.FC<PetFormProps> = ({
  isLoggedIn,
  onOpenAuth,
  onSuccess,
  onShowToast,
}) => {
  const [petName, setPetName] = useState('');
  const [petType, setPetType] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [zone, setZone] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageUpload = useImageUpload();

  const resetForm = () => {
    setPetName('');
    setPetType('');
    setOwnerName('');
    setZone('');
    setPhone('');
    setDescription('');
    setLocationUrl('');
    imageUpload.reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      onOpenAuth();
      return;
    }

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
      if (locationUrl) formData.append('locationUrl', locationUrl);
      if (imageUpload.selectedFile) formData.append('image', imageUpload.selectedFile);

      await PetsRepository.createPet(formData);

      resetForm();
      onShowToast('บันทึกข้อมูลเรียบร้อย!', 'success');
      onSuccess();
    } catch (err) {
      setErrorMsg(getErrorMessage(err) || 'เกิดข้อผิดพลาดในการลงทะเบียน');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="spa-view active">
      {/* Guest banner */}
      {!isLoggedIn && (
        <div className="bg-peach-light/80 border border-peach/30 backdrop-blur-md rounded-2xl p-4 text-center mb-8 text-[14px] text-peach-dark flex items-center justify-center gap-2 shadow-xs">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 stroke-current shrink-0">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            กรุณา{' '}
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); onOpenAuth(); }}
              className="font-bold underline hover:text-peach-dark/80 transition-colors"
            >
              เข้าสู่ระบบ
            </a>{' '}
            เพื่อลงทะเบียนสัตว์เลี้ยงของคุณลงในระบบ
          </span>
        </div>
      )}

      <section className="glass-panel rounded-3xl max-w-2xl mx-auto overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.03)] border border-white/60 bg-white/70 backdrop-blur-md">
        <div className="bg-gradient-to-r from-peach-light/85 to-[#FFF0ED] px-8 py-6 border-b border-cream-border">
          <h2 className="text-[20px] font-bold text-neutral-800 tracking-tight">ลงทะเบียนสัตว์เลี้ยงใหม่</h2>
          <p className="text-neutral-500 text-[13.5px] mt-1">กรอกรายละเอียดเพื่อเพิ่มเพื่อนสัตว์เลี้ยงลงในชุมชน</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 space-y-5"
          style={{ opacity: isLoggedIn ? 1 : 0.45, pointerEvents: isLoggedIn ? 'auto' : 'none' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="ชื่อสัตว์เลี้ยง" htmlFor="petName" required>
              <input type="text" id="petName" value={petName} onChange={(e) => setPetName(e.target.value)} required maxLength={50} placeholder="เช่น ทองหยิบ, มิ้ว" className={INPUT_CLS} />
            </FormField>

            <FormField label="ประเภทสัตว์เลี้ยง" htmlFor="petType" required>
              <select id="petType" value={petType} onChange={(e) => setPetType(e.target.value)} required className={`${INPUT_CLS} cursor-pointer`}>
                <option value="" disabled>เลือกประเภท...</option>
                {PET_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>

            <FormField label="ชื่อเจ้าของ" htmlFor="ownerName" required>
              <input type="text" id="ownerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required maxLength={50} placeholder="ชื่อของคุณ" className={INPUT_CLS} />
            </FormField>

            <FormField label="โซนที่พักอาศัย" htmlFor="zone" required>
              <input type="text" id="zone" value={zone} onChange={(e) => setZone(e.target.value)} required placeholder="เช่น ซอย 2, ตึก A" className={INPUT_CLS} />
            </FormField>

            <FormField label="เบอร์ติดต่อ" htmlFor="phone" required className="md:col-span-2">
              <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required pattern="[0-9]{9,10}" placeholder="08X-XXX-XXXX" className={INPUT_CLS} />
            </FormField>

            <FormField label="รายละเอียดเพิ่มเติม" htmlFor="description" className="md:col-span-2">
              <textarea id="description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="เช่น ปลอกคอสีแดง, ขี้กลัวคนแปลกหน้า..." className={`${INPUT_CLS} resize-y min-h-[90px]`} />
            </FormField>

            <FormField label="ลิงก์พิกัดบ้าน (Google Maps)" htmlFor="locationUrl" className="md:col-span-2">
              <input type="url" id="locationUrl" value={locationUrl} onChange={(e) => setLocationUrl(e.target.value)} placeholder="เช่น https://goo.gl/maps/..." className={INPUT_CLS} />
            </FormField>

            <FormField label="อัปโหลดรูปภาพ" htmlFor="petImage" className="md:col-span-2">
              <ImageUploader
                id="petImage"
                selectedFile={imageUpload.selectedFile}
                previewUrl={imageUpload.previewUrl}
                dragOver={imageUpload.dragOver}
                fileInputRef={imageUpload.fileInputRef}
                onFileChange={imageUpload.handleFileChange}
                onDragOver={imageUpload.handleDragOver}
                onDragLeave={imageUpload.handleDragLeave}
                onDrop={imageUpload.handleDrop}
                previewHeight={220}
              />
            </FormField>
          </div>

          {errorMsg && <ErrorAlert message={errorMsg} />}

          <SubmitButton
            isLoading={isSubmitting}
            loadingLabel="กำลังบันทึกข้อมูล..."
            label="ลงทะเบียนสัตว์เลี้ยง"
            className="py-4 text-[15px]"
          />
        </form>
      </section>
    </div>
  );
};
