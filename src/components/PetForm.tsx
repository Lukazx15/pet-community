import React, { useState, useRef } from 'react';
import { apiCall, Pet } from '../utils/api';

interface PetFormProps {
  isLoggedIn: boolean;
  onOpenAuth: () => void;
  onSuccess: () => void;
  onShowToast: (msg: string, type: 'success' | 'error') => void;
}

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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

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

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      await apiCall<Pet>('/pets', {
        method: 'POST',
        body: formData,
      });

      // Reset form
      setPetName('');
      setPetType('');
      setOwnerName('');
      setZone('');
      setPhone('');
      setDescription('');
      setSelectedFile(null);
      setPreviewUrl(null);

      onShowToast('บันทึกข้อมูลเรียบร้อย!', 'success');
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการลงทะเบียน');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="spa-view active">
      {/* Guest banner (shown when not logged in) */}
      {!isLoggedIn && (
        <div className="bg-peach-light/80 border border-peach/30 backdrop-blur-md rounded-2xl p-4 text-center mb-8 text-[14px] text-peach-dark flex items-center justify-center gap-2 shadow-xs">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="w-4 h-4 stroke-current shrink-0"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            กรุณา{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onOpenAuth();
              }}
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
          style={{
            opacity: isLoggedIn ? 1 : 0.45,
            pointerEvents: isLoggedIn ? 'auto' : 'none',
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="petName" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                ชื่อสัตว์เลี้ยง <span className="text-peach-dark">*</span>
              </label>
              <input
                type="text"
                id="petName"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                required
                maxLength={50}
                placeholder="เช่น ทองหยิบ, มิ้ว"
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="petType" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                ประเภทสัตว์เลี้ยง <span className="text-peach-dark">*</span>
              </label>
              <select
                id="petType"
                value={petType}
                onChange={(e) => setPetType(e.target.value)}
                required
                className="px-4 py-3 border border-cream-border rounded-2xl bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring cursor-pointer shadow-xs"
              >
                <option value="" disabled>เลือกประเภท...</option>
                <option value="สุนัข">สุนัข</option>
                <option value="แมว">แมว</option>
                <option value="นก">นก</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ownerName" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                ชื่อเจ้าของ <span className="text-peach-dark">*</span>
              </label>
              <input
                type="text"
                id="ownerName"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                maxLength={50}
                placeholder="ชื่อของคุณ"
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="zone" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                โซนที่พักอาศัย <span className="text-peach-dark">*</span>
              </label>
              <input
                type="text"
                id="zone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                required
                placeholder="เช่น ซอย 2, ตึก A"
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="phone" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                เบอร์ติดต่อ <span className="text-peach-dark">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                pattern="[0-9]{9,10}"
                placeholder="08X-XXX-XXXX"
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="description" className="text-[13px] font-bold text-neutral-600 tracking-wide">รายละเอียดเพิ่มเติม</label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="เช่น ปลอกคอสีแดง, ขี้กลัวคนแปลกหน้า..."
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/80 text-[14.5px] text-neutral-800 w-full input-focus-ring resize-y min-h-[90px] placeholder-neutral-400/70 shadow-xs"
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="petImage" className="text-[13px] font-bold text-neutral-600 tracking-wide">อัปโหลดรูปภาพ</label>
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
                  id="petImage"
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
                    {selectedFile ? selectedFile.name : 'คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่'}
                  </span>
                  <span className="text-[12px] text-neutral-400 block">PNG, JPEG, WEBP — ไม่เกิน 5MB</span>
                </div>
              </div>
              
              {previewUrl && (
                <div className="mt-3 rounded-2xl overflow-hidden max-h-[220px] border border-cream-border shadow-xs animate-fade-in relative group">
                  <img src={previewUrl} alt="Preview" className="w-full h-[220px] object-cover block" />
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
            className="w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl py-4 text-[15px] font-bold transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(226,123,102,0.15)] hover:shadow-[0_12px_25px_rgba(226,123,102,0.25)] hover:-translate-y-[1px] active:translate-y-0"
          >
            {isSubmitting ? (
              <>
                <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-1.5" />
                กำลังบันทึกข้อมูล...
              </>
            ) : (
              'ลงทะเบียนสัตว์เลี้ยง'
            )}
          </button>
        </form>
      </section>
    </div>
  );
};

