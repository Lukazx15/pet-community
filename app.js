import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// เชื่อมต่อ Supabase
const supabaseUrl = 'https://tfbeuxtbgmidljjjonxy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmYmV1eHRiZ21pZGxqampvbnh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzY1MTAsImV4cCI6MjA5NjUxMjUxMH0.gQx5jvwd3hbZ_jhb_Ege8znjimcIP9UMMpQDLDpjWKc';
const supabase = createClient(supabaseUrl, supabaseKey);

// อ้างอิง DOM
const petForm = document.getElementById('petForm');
const submitBtn = document.getElementById('submitBtn');
const petListContainer = document.getElementById('petList');
const TABLE_NAME = 'pets'; 

// ตัวแปรส่วนกลางสำหรับระบบค้นหาและกรอง
let allPetsData = []; 
let currentFilter = 'all'; 

// ฟังก์ชันป้องกัน XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(match) {
        const masks = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' };
        return masks[match];
    });
}

// ----------------------------------------------------
// ระบบ SPA สลับหน้าจอ
// ----------------------------------------------------
document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        e.target.classList.add('active');
        
        const targetView = e.target.dataset.target;
        document.querySelectorAll('.spa-view').forEach(view => view.classList.remove('active'));
        document.getElementById(targetView).classList.add('active');
    });
});

// ----------------------------------------------------
// วาดการ์ดแสดงผลข้อมูล
// ----------------------------------------------------
function renderPets(pets) {
    petListContainer.innerHTML = '';
    if (pets.length === 0) {
        petListContainer.innerHTML = '<p style="text-align: center; width: 100%; color: var(--text-muted);">ไม่พบข้อมูลสัตว์เลี้ยงที่ค้นหา...</p>';
        return;
    }

    pets.forEach((petData) => {
        const card = document.createElement('div');
        card.className = 'pet-card';
        const safeImageUrl = (petData.imageUrl && petData.imageUrl.startsWith('https://')) ? petData.imageUrl : null;
        const imageHTML = safeImageUrl ? `<div class="pet-image-container"><img src="${safeImageUrl}" alt="Pet Image"></div>` : '';

        card.innerHTML = `
            ${imageHTML}
            <h3>${escapeHTML(petData.petName)} (${escapeHTML(petData.petType)})</h3>
            <p><strong>เจ้าของ:</strong> ${escapeHTML(petData.ownerName)}</p>
            <p><strong>โซนที่อยู่:</strong> ${escapeHTML(petData.zone)}</p>
            <p><strong>ติดต่อ:</strong> ${escapeHTML(petData.phone)}</p>
            <p style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed #ddd; color: var(--text-muted);">
                <strong>รายละเอียด:</strong> ${escapeHTML(petData.description) || '-'}
            </p>
        `;
        petListContainer.appendChild(card);
    });
}

// ----------------------------------------------------
// ระบบกรองและค้นหา
// ----------------------------------------------------
function applyFilterAndSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    const filteredPets = allPetsData.filter(pet => {
        const matchesType = currentFilter === 'all' || pet.petType === currentFilter;
        const matchesSearch = pet.petName.toLowerCase().includes(searchTerm) || 
                                pet.zone.toLowerCase().includes(searchTerm) ||
                                pet.ownerName.toLowerCase().includes(searchTerm);

        return matchesType && matchesSearch;
    });

    renderPets(filteredPets);
}

document.getElementById('searchInput').addEventListener('input', applyFilterAndSearch);

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.type;
        applyFilterAndSearch();
    });
});

// ----------------------------------------------------
// ดึงข้อมูลจากฐานข้อมูล
// ----------------------------------------------------
async function fetchPets() {
    try {
        const { data, error } = await supabase
            .from(TABLE_NAME)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error; 
        allPetsData = data; 
        applyFilterAndSearch(); 

    } catch (err) {
        console.error('Error fetching:', err);
        petListContainer.innerHTML = `<div style="color: #c62828; text-align: center;">ไม่สามารถดึงข้อมูลได้</div>`;
    }
}

// ----------------------------------------------------
// บันทึกข้อมูลสัตว์เลี้ยงใหม่
// ----------------------------------------------------
petForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังอัปโหลดและบันทึก...';

    try {
        let uploadedImageUrl = null;
        const imageFile = document.getElementById('petImage').files[0];
        
        if (imageFile) {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(imageFile.type)) {
                throw new Error('อัปโหลดได้เฉพาะไฟล์รูปภาพ (PNG, JPEG, WEBP) เท่านั้น');
            }

            const maxSize = 3 * 1024 * 1024; 
            if (imageFile.size > maxSize) {
                throw new Error('ขนาดรูปภาพต้องไม่เกิน 3MB');
            }

            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${Date.now()}.${fileExt}`;

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('pet-images')
                .upload(fileName, imageFile);

            if (uploadError) throw new Error(`อัปโหลดรูปไม่สำเร็จ: ${uploadError.message}`);

            const { data: publicUrlData } = supabase.storage
                .from('pet-images')
                .getPublicUrl(fileName);
                
            uploadedImageUrl = publicUrlData.publicUrl;
        }

        const petData = {
            petName: document.getElementById('petName').value,
            petType: document.getElementById('petType').value,
            ownerName: document.getElementById('ownerName').value,
            zone: document.getElementById('zone').value,
            phone: document.getElementById('phone').value,
            description: document.getElementById('description').value || '',
            imageUrl: uploadedImageUrl
        };

        const { error: insertError } = await supabase
            .from(TABLE_NAME)
            .insert([petData]);

        if (insertError) throw insertError; 

        alert("บันทึกข้อมูลเรียบร้อยแล้ว! 🐾");
        petForm.reset(); 
        
        // สลับหน้าจอกลับมาหน้าหลักอัตโนมัติ
        document.querySelector('[data-target="dataView"]').click();

    } catch (err) {
        console.error("เกิดข้อผิดพลาด: ", err);
        alert(`❌ ปฏิเสธการบันทึก!\nสาเหตุ: ${err.message}`);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'บันทึกข้อมูล';
    }
});

// ----------------------------------------------------
// เปิด Real-time Subscription และโหลดข้อมูลครั้งแรก
// ----------------------------------------------------
supabase
    .channel('public:pets')
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLE_NAME }, (payload) => {
        fetchPets(); 
    })
    .subscribe();

fetchPets();