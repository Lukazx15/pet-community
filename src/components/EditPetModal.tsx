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
  
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      className="fixed inset-0 bg-[#3D2B1F]/45 backdrop-blur-[6px] z-[500] flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-[20px] shadow-[0_8px_40px_rgba(61,43,31,0.14)] p-9 w-full max-w-[560px] max-h-[90vh] overflow-y-auto relative animate-slide-up">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-cream-dark border-none rounded-full w-8 h-8 cursor-pointer text-[13px] text-neutral-500 flex items-center justify-center transition-all hover:bg-cream-border hover:text-[#3D2B1F]"
          aria-label="ปิด"
        >
          ✕
        </button>

        <h2 className="text-[20px] font-bold text-[#3D2B1F] mb-6 flex items-center gap-2 justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 stroke-current"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          แก้ไขข้อมูลสัตว์เลี้ยง
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="editPetName" className="text-[13px] font-bold text-[#3D2B1F]">ชื่อสัตว์เลี้ยง</label>
              <input
                type="text"
                id="editPetName"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                maxLength={50}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editPetType" className="text-[13px] font-bold text-[#3D2B1F]">ประเภท</label>
              <select
                id="editPetType"
                value={petType}
                onChange={(e) => setPetType(e.target.value)}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              >
                <option value="สุนัข">สุนัข</option>
                <option value="แมว">แมว</option>
                <option value="นก">นก</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editOwnerName" className="text-[13px] font-bold text-[#3D2B1F]">ชื่อเจ้าของ</label>
              <input
                type="text"
                id="editOwnerName"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                maxLength={50}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="editZone" className="text-[13px] font-bold text-[#3D2B1F]">โซน / ที่อยู่</label>
              <input
                type="text"
                id="editZone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editPhone" className="text-[13px] font-bold text-[#3D2B1F]">เบอร์ติดต่อ</label>
              <input
                type="tel"
                id="editPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="[0-9]{9,10}"
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editDescription" className="text-[13px] font-bold text-[#3D2B1F]">รายละเอียด</label>
              <textarea
                id="editDescription"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring resize-y min-h-[80px]"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="editPetImage" className="text-[13px] font-bold text-[#3D2B1F]">เปลี่ยนรูปภาพ (ไม่บังคับ)</label>
              <input
                type="file"
                id="editPetImage"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[13px] file:font-semibold file:bg-peach-light file:text-peach-dark hover:file:bg-peach/30"
              />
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
            className="btn btn-primary w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-full py-3.5 text-[14px] font-semibold transition-all duration-250 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 mt-3"
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
          </button>
        </form>
      </div>
    </div>
  );
};
