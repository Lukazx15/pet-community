// ═══════════════════════════════════════════════════════════════
//  MINI HOUSE — Frontend App (API-based, no Supabase SDK)
// ═══════════════════════════════════════════════════════════════

// The backend API URL. Replace the production URL with your actual backend URL after deploying it (e.g. on Render)
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3001'
  : 'https://pet-community-gek4.onrender.com';


// ─── State ───────────────────────────────────────────────────────────────────
const state = {
  currentFilter: 'all',
  searchTerm: '',
  page: 1,
  limit: 10,
  hasMore: false,
  isLoading: false,
  total: 0,
};

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('pet_token'); }
function getUser() { return JSON.parse(localStorage.getItem('pet_user') || 'null'); }
function isAdmin() { return getUser()?.role === 'admin'; }
function isLoggedIn() { return !!getToken(); }

function saveAuth(data) {
  localStorage.setItem('pet_token', data.access_token);
  localStorage.setItem('pet_user', JSON.stringify(data.user));
}
function clearAuth() {
  localStorage.removeItem('pet_token');
  localStorage.removeItem('pet_user');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── API wrapper ──────────────────────────────────────────────────────────────
async function apiCall(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const msg =
      body?.message ??
      (Array.isArray(body?.message) ? body.message.join(', ') : null) ??
      `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }

  return body;
}

// ─── XSS protection ──────────────────────────────────────────────────────────
function esc(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;',
  })[c]);
}

// ─── Toast notifications ──────────────────────────────────────────────────────
let toastTimer;
function showToast(message, type = 'default') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3500);
}

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const petListContainer = document.getElementById('petList');
const loadMoreContainer = document.getElementById('loadMoreContainer');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const emptyState = document.getElementById('emptyState');
const totalCountEl = document.getElementById('totalCount');
const searchInput = document.getElementById('searchInput');

// ─── Render Pets ──────────────────────────────────────────────────────────────
function renderSkeletons(count = 6) {
  petListContainer.innerHTML = Array.from({ length: count }, () => `
    <div class="pet-card skeleton">
      <div class="sk-img"></div>
      <div class="sk-line sk-title"></div>
      <div class="sk-line"></div>
      <div class="sk-line sk-short"></div>
    </div>
  `).join('');
}

function renderPets(pets, append = false) {
  if (!append) {
    petListContainer.innerHTML = '';
  }

  pets.forEach((pet) => {
    const card = document.createElement('div');
    card.className = 'pet-card';
    card.dataset.id = pet.id;

    const imageSection = pet.imageUrl
      ? `<div class="pet-image-container">
           <img src="${esc(pet.imageUrl)}" alt="รูปภาพ ${esc(pet.petName)}" loading="lazy" />
         </div>`
      : `<div class="no-photo-placeholder">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg" style="width: 48px; height: 48px; stroke: var(--text-light);"><circle cx="12" cy="5" r="2"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="7" r="2"/><path d="M12 21c4.5 0 6-3 6-6s-1.5-6-6-6-6 3-6 6 1.5 6 6 6z"/></svg>
           <small>ไม่มีรูปภาพ</small>
         </div>`;

    const adminActions = isAdmin()
      ? `<div class="admin-actions">
           <button class="btn btn-ghost btn-sm edit-btn" data-id="${esc(pet.id)}" title="แก้ไข"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> แก้ไข</button>
           <button class="btn btn-danger btn-sm delete-btn" data-id="${esc(pet.id)}" title="ลบ"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg> ลบ</button>
         </div>`
      : '';

    card.innerHTML = `
      <div class="pet-card-top-accent"></div>
      ${imageSection}
      <div class="pet-card-body">
        <div class="pet-card-header">
          <span class="pet-name">${esc(pet.petName)}</span>
          <span class="pet-type-badge">${esc(pet.petType)}</span>
        </div>
        <ul class="pet-info-list">
          <li><span class="pet-info-label">เจ้าของ:</span>${esc(pet.ownerName)}</li>
          <li><span class="pet-info-label">โซน:</span>${esc(pet.zone)}</li>
          <li><span class="pet-info-label">ติดต่อ:</span>${esc(pet.phone)}</li>
        </ul>
        ${pet.description ? `<p class="pet-description">"${esc(pet.description)}"</p>` : ''}
        ${adminActions}
      </div>
    `;

    petListContainer.appendChild(card);
  });
}

function showEmptyState(show) {
  emptyState.classList.toggle('hidden', !show);
}

// ─── Fetch Pets (with pagination) ────────────────────────────────────────────
async function fetchPets(append = false) {
  if (state.isLoading) return;
  state.isLoading = true;

  if (!append) {
    renderSkeletons();
    loadMoreContainer.classList.add('hidden');
    showEmptyState(false);
  } else {
    loadMoreBtn.textContent = 'กำลังโหลด...';
    loadMoreBtn.disabled = true;
  }

  try {
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit,
      type: state.currentFilter,
      ...(state.searchTerm ? { search: state.searchTerm } : {}),
    });

    const result = await apiCall(`/pets?${params}`);

    if (!append) {
      petListContainer.innerHTML = '';
    }

    if (result.data.length === 0 && !append) {
      showEmptyState(true);
    } else {
      renderPets(result.data, append);
      showEmptyState(false);
    }

    state.hasMore = result.meta.hasMore;
    state.total = result.meta.total;
    totalCountEl.textContent = result.meta.total.toLocaleString('th-TH');

    loadMoreContainer.classList.toggle('hidden', !result.meta.hasMore);

  } catch (err) {
    console.error('Fetch error:', err);
    petListContainer.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-muted);">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg" style="width:40px;height:40px;margin-bottom:12px;"><circle cx="12" cy="12" r="10"></circle><path d="M16 16s-1.5-2-4-2-4 2-4 2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
        <br>ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบว่า Backend API กำลังทำงาน
        <br><small style="font-size:12px; margin-top:8px; display:block;">ข้อผิดพลาด: ${esc(err.message)}</small>
      </div>`;
  } finally {
    state.isLoading = false;
    loadMoreBtn.textContent = 'โหลดเพิ่มเติม';
    loadMoreBtn.disabled = false;
  }
}

// ─── Load More ────────────────────────────────────────────────────────────────
loadMoreBtn.addEventListener('click', () => {
  state.page += 1;
  fetchPets(true);
});

// ─── Search & Filter ─────────────────────────────────────────────────────────
let searchDebounce;
searchInput.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    state.searchTerm = searchInput.value.trim();
    state.page = 1;
    fetchPets(false);
  }, 350);
});

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.currentFilter = btn.dataset.type;
    state.page = 1;
    fetchPets(false);
  });
});

// ─── SPA Navigation ──────────────────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach((i) => i.classList.remove('active'));
    link.classList.add('active');
    const target = link.dataset.target;
    document.querySelectorAll('.spa-view').forEach((v) => v.classList.remove('active'));
    document.getElementById(target).classList.add('active');

    // Show login banner on form view if not logged in
    if (target === 'formView') {
      const banner = document.getElementById('loginBanner');
      const form = document.getElementById('petForm');
      if (!isLoggedIn()) {
        banner.classList.remove('hidden');
        form.style.opacity = '0.4';
        form.style.pointerEvents = 'none';
      } else {
        banner.classList.add('hidden');
        form.style.opacity = '';
        form.style.pointerEvents = '';
      }
    }
  });
});

// ─── Auth Modal ───────────────────────────────────────────────────────────────
const authModal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuthBtn');
const closeAuthBtn = document.getElementById('closeAuthModal');
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

function openAuthModal(tab = 'login') {
  authModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  switchAuthTab(tab);
}
function closeAuthModal() {
  authModal.classList.add('hidden');
  document.body.style.overflow = '';
  resetPasswordVisibility();
}

function switchAuthTab(tab) {
  resetPasswordVisibility();
  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.add('active');
    registerForm.classList.remove('active');
  } else {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.classList.add('active');
    loginForm.classList.remove('active');
  }
}

openAuthBtn.addEventListener('click', () => openAuthModal('login'));
closeAuthBtn.addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => { if (e.target === authModal) closeAuthModal(); });
tabLogin.addEventListener('click', () => switchAuthTab('login'));
tabRegister.addEventListener('click', () => switchAuthTab('register'));
document.getElementById('switchToRegister').addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('register'); });
document.getElementById('switchToLogin').addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('login'); });
document.getElementById('bannerLoginLink').addEventListener('click', (e) => { e.preventDefault(); openAuthModal('login'); });

// ─── Login ────────────────────────────────────────────────────────────────────
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const loginBtn = document.getElementById('loginBtn');
  const errorEl = document.getElementById('loginError');
  errorEl.classList.add('hidden');
  loginBtn.disabled = true;
  loginBtn.textContent = 'กำลังเข้าสู่ระบบ...';

  try {
    const data = await apiCall('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value,
      }),
    });

    saveAuth(data);
    closeAuthModal();
    updateNavAuth();
    loginForm.reset();
    showToast(`ยินดีต้อนรับ, ${data.user.displayName}!`, 'success');
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'เข้าสู่ระบบ';
  }
});

// ─── Register ─────────────────────────────────────────────────────────────────
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const registerBtn = document.getElementById('registerBtn');
  const errorEl = document.getElementById('registerError');
  errorEl.classList.add('hidden');
  registerBtn.disabled = true;
  registerBtn.textContent = 'กำลังสร้างบัญชี...';

  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errorEl.textContent = 'รูปแบบอีเมลไม่ถูกต้อง';
    errorEl.classList.remove('hidden');
    registerBtn.disabled = false;
    registerBtn.textContent = 'สร้างบัญชี';
    return;
  }

  if (password.length <= 8) {
    errorEl.textContent = 'รหัสผ่านต้องมากกว่า 8 ตัวอักษร';
    errorEl.classList.remove('hidden');
    registerBtn.disabled = false;
    registerBtn.textContent = 'สร้างบัญชี';
    return;
  }

  if (password !== confirmPassword) {
    errorEl.textContent = 'รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน';
    errorEl.classList.remove('hidden');
    registerBtn.disabled = false;
    registerBtn.textContent = 'สร้างบัญชี';
    return;
  }

  try {
    const data = await apiCall('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        password: password,
        displayName: document.getElementById('regDisplayName').value,
      }),
    });

    saveAuth(data);
    closeAuthModal();
    updateNavAuth();
    registerForm.reset();
    showToast(`สร้างบัญชีสำเร็จ! ยินดีต้อนรับ ${data.user.displayName}`, 'success');
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'สร้างบัญชี';
  }
});

// ─── Logout ───────────────────────────────────────────────────────────────────
document.getElementById('logoutBtn').addEventListener('click', () => {
  clearAuth();
  updateNavAuth();
  showToast('ออกจากระบบเรียบร้อย');
  // Re-render to remove admin buttons
  state.page = 1;
  fetchPets(false);
});

// ─── Update Navbar Auth State ─────────────────────────────────────────────────
function updateNavAuth() {
  const navAuth = document.getElementById('navAuth');
  const navUser = document.getElementById('navUser');
  const user = getUser();

  if (user) {
    navAuth.classList.add('hidden');
    navUser.classList.remove('hidden');
    document.getElementById('userName').textContent = user.displayName;
    document.getElementById('userAvatar').textContent = user.displayName.charAt(0).toUpperCase();
    const roleBadge = document.getElementById('roleBadge');
    if (user.role === 'admin') {
      roleBadge.classList.remove('hidden');
    } else {
      roleBadge.classList.add('hidden');
    }
  } else {
    navAuth.classList.remove('hidden');
    navUser.classList.add('hidden');
  }
}

// ─── Add Pet Form ─────────────────────────────────────────────────────────────
const petForm = document.getElementById('petForm');
const submitBtn = document.getElementById('submitBtn');
const submitBtnText = document.getElementById('submitBtnText');
const formError = document.getElementById('formError');

// File upload preview
const petImageInput = document.getElementById('petImage');
const imagePreview = document.getElementById('imagePreview');
const fileUploadText = document.getElementById('fileUploadText');

petImageInput.addEventListener('change', () => {
  const file = petImageInput.files[0];
  if (!file) {
    imagePreview.classList.add('hidden');
    fileUploadText.textContent = 'คลิกหรือลากไฟล์มาวางที่นี่';
    return;
  }
  fileUploadText.textContent = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" />`;
    imagePreview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

// Drag & drop
const fileWrapper = document.getElementById('fileUploadWrapper');
fileWrapper.addEventListener('dragover', (e) => { e.preventDefault(); fileWrapper.classList.add('dragover'); });
fileWrapper.addEventListener('dragleave', () => fileWrapper.classList.remove('dragover'));
fileWrapper.addEventListener('drop', (e) => {
  e.preventDefault();
  fileWrapper.classList.remove('dragover');
  if (e.dataTransfer.files[0]) {
    petImageInput.files = e.dataTransfer.files;
    petImageInput.dispatchEvent(new Event('change'));
  }
});

petForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isLoggedIn()) {
    openAuthModal('login');
    return;
  }

  formError.classList.add('hidden');
  submitBtn.disabled = true;
  submitBtnText.textContent = 'กำลังอัปโหลด...';

  try {
    const formData = new FormData();
    formData.append('petName', document.getElementById('petName').value);
    formData.append('petType', document.getElementById('petType').value);
    formData.append('ownerName', document.getElementById('ownerName').value);
    formData.append('zone', document.getElementById('zone').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('description', document.getElementById('description').value);

    const imageFile = petImageInput.files[0];
    if (imageFile) formData.append('image', imageFile);

    await apiCall('/pets', { method: 'POST', body: formData });

    petForm.reset();
    imagePreview.classList.add('hidden');
    fileUploadText.textContent = 'คลิกหรือลากไฟล์มาวางที่นี่';
    showToast('บันทึกข้อมูลเรียบร้อย!', 'success');

    // Switch back to data view and reload
    document.querySelector('[data-target="dataView"]').click();
    state.page = 1;
    fetchPets(false);
  } catch (err) {
    formError.textContent = `${err.message}`;
    formError.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtnText.textContent = 'บันทึกข้อมูล';
  }
});

// ─── Admin: Edit & Delete (event delegation) ─────────────────────────────────
petListContainer.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('.edit-btn');
  const delBtn = e.target.closest('.delete-btn');

  if (editBtn) openEditModal(editBtn.dataset.id);
  if (delBtn) handleDelete(delBtn.dataset.id);
});

async function handleDelete(id) {
  if (!confirm('ยืนยันการลบ? การกระทำนี้ไม่สามารถย้อนกลับได้')) return;
  try {
    await apiCall(`/pets/${id}`, { method: 'DELETE' });
    // Remove card instantly from DOM
    const card = petListContainer.querySelector(`[data-id="${id}"]`);
    if (card) card.remove();
    state.total -= 1;
    totalCountEl.textContent = state.total.toLocaleString('th-TH');
    if (petListContainer.children.length === 0) showEmptyState(true);
    showToast('ลบข้อมูลสัตว์เลี้ยงเรียบร้อย', 'success');
  } catch (err) {
    showToast(`ลบไม่สำเร็จ: ${err.message}`, 'error');
  }
}

// ─── Admin: Edit Modal ────────────────────────────────────────────────────────
const editModal = document.getElementById('editModal');
const closeEditBtn = document.getElementById('closeEditModal');
const editPetForm = document.getElementById('editPetForm');
const editError = document.getElementById('editError');
const editSubmitBtn = document.getElementById('editSubmitBtn');

closeEditBtn.addEventListener('click', () => {
  editModal.classList.add('hidden');
  document.body.style.overflow = '';
});
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    editModal.classList.add('hidden');
    document.body.style.overflow = '';
  }
});

async function openEditModal(id) {
  editError.classList.add('hidden');
  editModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  // Pre-fill from DOM card (fast UX — no extra API call)
  const card = petListContainer.querySelector(`[data-id="${id}"]`);
  if (card) {
    document.getElementById('editPetId').value = id;
    const infos = card.querySelectorAll('.pet-info-list li');
    document.getElementById('editPetName').value =
      card.querySelector('.pet-name')?.textContent.trim() || '';
    document.getElementById('editPetType').value =
      card.querySelector('.pet-type-badge')?.textContent.trim() || '';
    document.getElementById('editOwnerName').value =
      infos[0]?.textContent.replace('เจ้าของ:', '').trim() || '';
    document.getElementById('editZone').value =
      infos[1]?.textContent.replace('โซน:', '').trim() || '';
    document.getElementById('editPhone').value =
      infos[2]?.textContent.replace('ติดต่อ:', '').trim() || '';
    document.getElementById('editDescription').value =
      card.querySelector('.pet-description')?.textContent.replace(/^"|"$/g, '').trim() || '';
  }
}

editPetForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  editError.classList.add('hidden');
  editSubmitBtn.disabled = true;
  editSubmitBtn.textContent = 'กำลังบันทึก...';

  const id = document.getElementById('editPetId').value;

  try {
    const formData = new FormData();
    formData.append('petName', document.getElementById('editPetName').value);
    formData.append('petType', document.getElementById('editPetType').value);
    formData.append('ownerName', document.getElementById('editOwnerName').value);
    formData.append('zone', document.getElementById('editZone').value);
    formData.append('phone', document.getElementById('editPhone').value);
    formData.append('description', document.getElementById('editDescription').value);

    const imageFile = document.getElementById('editPetImage').files[0];
    if (imageFile) formData.append('image', imageFile);

    await apiCall(`/pets/${id}`, { method: 'PATCH', body: formData });

    editModal.classList.add('hidden');
    document.body.style.overflow = '';
    showToast('แก้ไขข้อมูลเรียบร้อย', 'success');
    state.page = 1;
    fetchPets(false);
  } catch (err) {
    editError.textContent = `${err.message}`;
    editError.classList.remove('hidden');
  } finally {
    editSubmitBtn.disabled = false;
    editSubmitBtn.textContent = 'บันทึกการแก้ไข';
  }
});

// ─── Password Visibility Toggle ───────────────────────────────────────────────
const EYE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
const EYE_OFF_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

function resetPasswordVisibility() {
  document.querySelectorAll('.password-input-wrapper input').forEach((input) => {
    input.type = 'password';
  });
  document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
    btn.innerHTML = EYE_SVG;
    btn.setAttribute('aria-label', 'แสดงรหัสผ่าน');
  });
}

document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
  btn.innerHTML = EYE_SVG; // Initialize SVG
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    if (input && (input.type === 'password' || input.type === 'text')) {
      if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = EYE_OFF_SVG;
        btn.setAttribute('aria-label', 'ซ่อนรหัสผ่าน');
      } else {
        input.type = 'password';
        btn.innerHTML = EYE_SVG;
        btn.setAttribute('aria-label', 'แสดงรหัสผ่าน');
      }
    }
  });
});

// ─── Init ─────────────────────────────────────────────────────────────────────
updateNavAuth();
fetchPets(false);