import React, { useState } from 'react';
import { Pet, apiCall } from '../utils/api';

interface EditPetModalProps {
  pet: Pet;
  onClose: () => void;
  onSuccess: () => void;
  onShowToast: (msg: string, type: 'success' | 'error') => void;
}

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
  const [description, setDescription] = useState(pet.description || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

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

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      await apiCall<Pet>(`/pets/${pet.id}`, {
        method: 'PATCH',
        body: formData,
        // Fetch automatically handles boundary and content-type for FormData if headers.Content-Type is omitted
      });

      onShowToast('แก้ไขข้อมูลเรียบร้อย', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/30 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel bg-white/80 backdrop-blur-xl rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-8 w-full max-w-[540px] max-h-[90vh] overflow-y-auto relative animate-slide-up border border-white/60">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/60 hover:bg-peach-light text-neutral-400 hover:text-peach-dark border border-cream-border rounded-full w-8 h-8 cursor-pointer text-[14px] flex items-center justify-center transition-all duration-300 shadow-xs"
          aria-label="ปิด"
        >
          ✕
        </button>

        <h2 className="text-[20px] font-bold text-neutral-800 mb-6 flex items-center gap-2 justify-center tracking-tight">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 stroke-current text-peach-dark"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          แก้ไขข้อมูลสัตว์เลี้ยง
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="editPetName" className="text-[13px] font-bold text-neutral-600 tracking-wide">ชื่อสัตว์เลี้ยง</label>
              <input
                type="text"
                id="editPetName"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                maxLength={50}
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editPetType" className="text-[13px] font-bold text-neutral-600 tracking-wide">ประเภท</label>
              <select
                id="editPetType"
                value={petType}
                onChange={(e) => setPetType(e.target.value)}
                required
                className="px-4 py-3 border border-cream-border rounded-2xl bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring cursor-pointer shadow-xs"
              >
                <option value="สุนัข">สุนัข</option>
                <option value="แมว">แมว</option>
                <option value="นก">นก</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editOwnerName" className="text-[13px] font-bold text-neutral-600 tracking-wide">ชื่อเจ้าของ</label>
              <input
                type="text"
                id="editOwnerName"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                maxLength={50}
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editZone" className="text-[13px] font-bold text-neutral-600 tracking-wide">โซน / ที่อยู่</label>
              <input
                type="text"
                id="editZone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editPhone" className="text-[13px] font-bold text-neutral-600 tracking-wide">เบอร์ติดต่อ</label>
              <input
                type="tel"
                id="editPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="[0-9]{9,10}"
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editDescription" className="text-[13px] font-bold text-neutral-600 tracking-wide">รายละเอียด</label>
              <textarea
                id="editDescription"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring resize-y min-h-[80px] placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editPetImage" className="text-[13px] font-bold text-neutral-600 tracking-wide">เปลี่ยนรูปภาพ (ไม่บังคับ)</label>
              <div
                className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-all duration-300 ease-out cursor-pointer p-6 text-center ${
                  dragOver
                    ? 'border-peach bg-peach-light shadow-xs scale-[0.99]'
                    : 'border-cream-border bg-white/40 hover:bg-white/90 hover:border-peach hover:shadow-xs'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  id="editPetImage"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                  <div className="w-10 h-10 rounded-full bg-peach-light flex items-center justify-center text-peach-dark mb-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="w-5 h-5 stroke-current"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </div>
                  <span className="text-[13.5px] text-neutral-600 font-bold block">
                    {selectedFile ? selectedFile.name : 'คลิกเพื่อเปลี่ยนไฟล์ หรือลากไฟล์มาวางที่นี่'}
                  </span>
                  <span className="text-[12px] text-neutral-400 block">PNG, JPEG, WEBP — ไม่เกิน 5MB</span>
                </div>
              </div>
              
              {previewUrl && (
                <div className="mt-3 rounded-2xl overflow-hidden max-h-[180px] border border-cream-border shadow-xs animate-fade-in relative group">
                  <img src={previewUrl} alt="Preview" className="w-full h-[180px] object-cover block" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFileChange(null);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center text-[12px] transition-colors cursor-pointer"
                    title="ลบรูปภาพ"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-2xl p-4 text-[13px] shadow-xs">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl py-3.5 text-[14px] font-bold transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 mt-3 shadow-[0_6px_20px_rgba(226,123,102,0.15)] hover:shadow-[0_10px_25px_rgba(226,123,102,0.25)] hover:-translate-y-[1px] active:translate-y-0"
          >
            {isSubmitting ? (
              <>
                <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-1.5" />
                กำลังบันทึก...
              </>
            ) : (
              'บันทึกการแก้ไข'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
