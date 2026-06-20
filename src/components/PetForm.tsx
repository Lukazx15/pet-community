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
        <div className="bg-[#EBF4E9] border border-[#A8C5A0] rounded-[14px] p-3.5 text-center mb-6 text-[14px] text-[#2e7d32]">
          <span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 stroke-current inline-block mr-1.5 align-middle"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>{' '}
            กรุณา{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onOpenAuth();
              }}
              className="text-[#E8845A] font-semibold hover:underline"
            >
              เข้าสู่ระบบ
            </a>{' '}
            เพื่อลงทะเบียนสัตว์เลี้ยง
          </span>
        </div>
      )}

      <section className="bg-white rounded-[28px] shadow-[0_4px_20px_rgba(61,43,31,0.10)] border border-cream-border max-w-[700px] mx-auto overflow-hidden">
        <div className="bg-gradient-to-r from-peach-light to-[#fde8d8] px-9 py-7 border-b border-cream-border">
          <h2 className="text-[22px] font-bold text-[#3D2B1F]">ลงทะเบียนสัตว์เลี้ยงใหม่</h2>
          <p className="text-neutral-500 text-[14px] mt-1">กรอกข้อมูลให้ครบถ้วนเพื่อเพิ่มสัตว์เลี้ยงของคุณในชุมชน</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-9 space-y-4.5"
          style={{
            opacity: isLoggedIn ? 1 : 0.4,
            pointerEvents: isLoggedIn ? 'auto' : 'none',
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="petName" className="text-[13px] font-bold text-[#3D2B1F]">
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
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="petType" className="text-[13px] font-bold text-[#3D2B1F]">
                ประเภทสัตว์เลี้ยง <span className="text-peach-dark">*</span>
              </label>
              <select
                id="petType"
                value={petType}
                onChange={(e) => setPetType(e.target.value)}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              >
                <option value="" disabled>เลือกประเภท...</option>
                <option value="สุนัข">สุนัข</option>
                <option value="แมว">แมว</option>
                <option value="นก">นก</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ownerName" className="text-[13px] font-bold text-[#3D2B1F]">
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
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="zone" className="text-[13px] font-bold text-[#3D2B1F]">
                โซนที่พักอาศัย <span className="text-peach-dark">*</span>
              </label>
              <input
                type="text"
                id="zone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                required
                placeholder="เช่น ซอย 2, ตึก A"
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="phone" className="text-[13px] font-bold text-[#3D2B1F]">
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
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="description" className="text-[13px] font-bold text-[#3D2B1F]">รายละเอียดเพิ่มเติม</label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="เช่น ปลอกคอสีแดง, ขี้กลัวคนแปลกหน้า..."
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring resize-y min-h-[80px]"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="petImage" className="text-[13px] font-bold text-[#3D2B1F]">อัปโหลดรูปภาพ</label>
              <div
                className={`relative border-2 border-dashed rounded-[14px] overflow-hidden transition-all duration-250 ease-out cursor-pointer ${
                  dragOver
                    ? 'border-peach bg-peach-light'
                    : 'border-cream-border hover:border-peach hover:bg-peach-light'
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
                <div className="p-5 text-center pointer-events-none">
                  <span className="text-[28px] block mb-1.5 text-neutral-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-7 h-7 stroke-current mx-auto"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </span>
                  <span className="text-[14px] text-neutral-500 font-medium block">
                    {selectedFile ? selectedFile.name : 'คลิกหรือลากไฟล์มาวางที่นี่'}
                  </span>
                  <small className="text-[12px] text-neutral-400 block mt-1">PNG, JPEG, WEBP — ไม่เกิน 5MB</small>
                </div>
              </div>
              
              {previewUrl && (
                <div className="mt-2.5 rounded-[14px] overflow-hidden max-h-[200px] border border-cream-border">
                  <img src={previewUrl} alt="Preview" className="w-full h-[200px] object-cover block" />
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-[14px] p-3 text-[13px]">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-[14px] py-3.5 text-[16px] font-semibold transition-all duration-250 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? 'กำลังอัปโหลด...' : 'บันทึกข้อมูล'}
          </button>
        </form>
      </section>
    </div>
  );
};
