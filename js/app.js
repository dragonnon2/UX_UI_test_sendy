/* ============================================
   SENZDY - Sensory Processing Assessment
   Main Application Logic
   ============================================ */

// ============== GLOBAL STATE ==============
let currentCategoryIndex = 0;
let radarChartInstance = null;
let currentPage = 1;
const ITEMS_PER_PAGE = 10;
let editingRecordId = null;
let resultsSortField = null;
let resultsSortAsc = true;

// ============== PROVINCES DATA ==============
const PROVINCES = [
    'กรุงเทพมหานคร','กระบี่','กาญจนบุรี','กาฬสินธุ์','กำแพงเพชร','ขอนแก่น','จันทบุรี','ฉะเชิงเทรา',
    'ชลบุรี','ชัยนาท','ชัยภูมิ','ชุมพร','เชียงราย','เชียงใหม่','ตรัง','ตราด','ตาก','นครนายก','นครปฐม',
    'นครพนม','นครราชสีมา','นครศรีธรรมราช','นครสวรรค์','นนทบุรี','นราธิวาส','น่าน','บึงกาฬ','บุรีรัมย์',
    'ปทุมธานี','ประจวบคีรีขันธ์','ปราจีนบุรี','ปัตตานี','พระนครศรีอยุธยา','พังงา','พัทลุง','พิจิตร',
    'พิษณุโลก','เพชรบุรี','เพชรบูรณ์','แพร่','พะเยา','ภูเก็ต','มหาสารคาม','มุกดาหาร','แม่ฮ่องสอน',
    'ยโสธร','ยะลา','ร้อยเอ็ด','ระนอง','ระยอง','ราชบุรี','ลพบุรี','ลำปาง','ลำพูน','เลย','ศรีสะเกษ',
    'สกลนคร','สงขลา','สตูล','สมุทรปราการ','สมุทรสงคราม','สมุทรสาคร','สระแก้ว','สระบุรี','สิงห์บุรี',
    'สุโขทัย','สุพรรณบุรี','สุราษฎร์ธานี','สุรินทร์','หนองคาย','หนองบัวลำภู','อ่างทอง','อุดรธานี',
    'อุทัยธานี','อุตรดิตถ์','อุบลราชธานี','อำนาจเจริญ'
];

// ============== ASSESSMENT DATA ==============
const ASSESSMENT_CATEGORIES = [
    {
        id: 'sight',
        name: 'Sight',
        nameTh: 'การมองเห็น',
        icon: 'fa-eye',
        questions: [
            'ชอบมองแสงสว่าง หรือวัตถุที่หมุนได้',
            'หลีกเลี่ยงการสบตากับผู้อื่น',
            'สนใจรายละเอียดเล็กๆ ของสิ่งของมากเป็นพิเศษ',
            'ไวต่อแสงจ้า หรือรู้สึกไม่สบายตาในที่สว่างมาก'
        ]
    },
    {
        id: 'auditory',
        name: 'Auditory',
        nameTh: 'การได้ยิน',
        icon: 'fa-ear-listen',
        questions: [
            'ตกใจง่ายเมื่อได้ยินเสียงดัง',
            'ปิดหู หรือร้องไห้เมื่ออยู่ในที่ที่มีเสียงดัง',
            'ชอบเล่นกับของที่มีเสียง หรือทำเสียงซ้ำๆ',
            'มีปัญหาในการแยกเสียงพูดจากเสียงรบกวน'
        ]
    },
    {
        id: 'olfactory',
        name: 'Olfactory & Gustation',
        nameTh: 'การดมกลิ่นและรับรส',
        icon: 'fa-nose',
        questions: [
            'เลือกกินอาหารมาก หรือปฏิเสธอาหารบางอย่าง',
            'ชอบดมกลิ่นสิ่งของ หรือคน',
            'รู้สึกไม่สบายกับกลิ่นที่คนอื่นไม่สังเกต',
            'มีความชอบเฉพาะเรื่องรสชาติ หรือเนื้อสัมผัสอาหาร'
        ]
    },
    {
        id: 'touch',
        name: 'Touch',
        nameTh: 'การสัมผัส',
        icon: 'fa-hand',
        questions: [
            'ไม่ชอบให้คนอื่นสัมผัส หรือหลีกเลี่ยงการถูกแตะตัว',
            'ไม่ชอบสวมเสื้อผ้าบางชนิด หรือป้ายเสื้อผ้า',
            'ชอบสัมผัสพื้นผิวต่างๆ หรือจับสิ่งของบ่อยๆ',
            'ไม่รู้สึกเจ็บเมื่อได้รับบาดเจ็บเล็กน้อย'
        ]
    },
    {
        id: 'vestibular',
        name: 'Vestibular',
        nameTh: 'การทรงตัว',
        icon: 'fa-person-walking',
        questions: [
            'กลัวการเคลื่อนไหว เช่น ชิงช้า บันไดเลื่อน',
            'ชอบหมุนตัว โยกตัว หรือแกว่งตัวไปมา',
            'มีปัญหาด้านการทรงตัว หรือล้มง่าย',
            'รู้สึกไม่สบายเมื่อนั่งรถ หรือเดินทางเป็นเวลานาน'
        ]
    },
    {
        id: 'proprioceptive',
        name: 'Proprioceptive',
        nameTh: 'การรับรู้ตำแหน่งร่างกาย',
        icon: 'fa-child-reaching',
        questions: [
            'ชอบกระโดด วิ่ง หรือปีนป่าย',
            'จับสิ่งของแรงเกินไป หรือเบาเกินไป',
            'ชอบกัดหรือเคี้ยวสิ่งของที่ไม่ใช่อาหาร',
            'มีปัญหาในการควบคุมแรงในการเขียนหนังสือ'
        ]
    }
];

const LIKERT_OPTIONS = [
    { value: 1, label: 'ไม่เคย' },
    { value: 2, label: 'นานๆ ครั้ง' },
    { value: 3, label: 'บางครั้ง' },
    { value: 4, label: 'บ่อยครั้ง' },
    { value: 5, label: 'เป็นประจำ' }
];

// ============== INITIALIZATION ==============
document.addEventListener('DOMContentLoaded', function () {
    populateProvinces();
    buildAssessmentQuestions();
    buildProgressSteps();
    loadDataTable();

    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    // Basic info form
    document.getElementById('basicInfoForm').addEventListener('submit', handleBasicInfoSubmit);

    // Close dropdowns on outside click
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.navbar-user')) {
            document.getElementById('userDropdown').classList.remove('show');
        }
    });

    // Auto-calculate age from birthdate
    document.getElementById('birthdate').addEventListener('change', function () {
        const bd = new Date(this.value);
        if (!isNaN(bd)) {
            const today = new Date();
            let age = today.getFullYear() - bd.getFullYear();
            const m = today.getMonth() - bd.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < bd.getDate())) age--;
            document.getElementById('age').value = Math.max(0, age);
        }
    });
});

// ============== LOGIN ==============
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showToast('กรุณากรอกอีเมลและรหัสผ่าน', 'error');
        return;
    }

    // Demo login — accept any valid email format
    showToast('เข้าสู่ระบบสำเร็จ!', 'success');

    // Update username in navbar
    const userName = email.split('@')[0];
    document.getElementById('navUserName').textContent = userName;

    // Switch to app layout
    setTimeout(() => {
        document.getElementById('page-login').style.display = 'none';
        document.getElementById('app-layout').style.display = 'block';
    }, 400);
}

function handleLogout() {
    document.getElementById('app-layout').style.display = 'none';
    document.getElementById('page-login').style.display = 'block';
    document.getElementById('loginForm').reset();
    document.getElementById('userDropdown').classList.remove('show');
    showToast('ออกจากระบบเรียบร้อย', 'info');
}

function togglePassword() {
    const input = document.getElementById('loginPassword');
    const icon = document.querySelector('.toggle-password i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// ============== NAVIGATION ==============
function navigateTo(page) {
    // Hide all page contents
    document.querySelectorAll('.page-content').forEach(el => el.classList.remove('active'));

    // Show target page
    const target = document.getElementById('page-' + page);
    if (target) {
        target.classList.add('active');
        // Force re-animate
        target.style.animation = 'none';
        target.offsetHeight;
        target.style.animation = '';
    }

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Close mobile menu
    document.getElementById('navbarMenu').classList.remove('show');

    // If results page, render chart
    if (page === 'results') {
        setTimeout(() => renderRadarChart(), 100);
    }

    // If data management, refresh table
    if (page === 'data-management') {
        loadDataTable();
    }
}

function toggleMobileMenu() {
    document.getElementById('navbarMenu').classList.toggle('show');
}

function toggleUserMenu() {
    document.getElementById('userDropdown').classList.toggle('show');
}

// ============== PROVINCES DROPDOWN ==============
function populateProvinces() {
    const selects = [document.getElementById('currentProvince'), document.getElementById('birthProvince')];
    selects.forEach(sel => {
        if (!sel) return;
        PROVINCES.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p;
            opt.textContent = p;
            sel.appendChild(opt);
        });
    });
}

// ============== BASIC INFO (PAGE 2) ==============
function toggleChildSection() {
    const status = document.querySelector('input[name="status"]:checked');
    const section = document.getElementById('childInfoSection');
    if (status && status.value === 'guardian') {
        section.style.display = 'block';
        section.style.animation = 'fadeIn 0.3s ease-out';
    } else {
        section.style.display = 'none';
    }
}

function handleBasicInfoSubmit(e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const nickname = document.getElementById('nickname').value.trim();
    const age = document.getElementById('age').value;
    const birthdate = document.getElementById('birthdate').value;
    const gender = document.querySelector('input[name="gender"]:checked');
    const status = document.querySelector('input[name="status"]:checked');
    const phone = document.getElementById('phone').value.trim();

    if (!fullName || !age || !birthdate || !gender || !status || !phone) {
        showToast('กรุณากรอกข้อมูลที่จำเป็นให้ครบ', 'error');
        return;
    }

    // Build record
    const record = {
        id: Date.now(),
        fullName,
        nickname,
        age: parseInt(age),
        birthdate,
        gender: gender.value,
        status: status.value,
        phone,
        lineId: document.getElementById('lineId').value.trim(),
        currentProvince: document.getElementById('currentProvince').value,
        birthProvince: document.getElementById('birthProvince').value,
        date: new Date().toLocaleDateString('th-TH'),
        childName: '',
        childNickname: '',
        childBirthdate: '',
        childGender: ''
    };

    // If guardian, get child info
    if (status.value === 'guardian') {
        record.childName = document.getElementById('childName').value.trim();
        record.childNickname = document.getElementById('childNickname').value.trim();
        record.childBirthdate = document.getElementById('childBirthdate').value;
        const cg = document.querySelector('input[name="childGender"]:checked');
        record.childGender = cg ? cg.value : '';
    }

    // Save to localStorage
    const records = getRecords();
    records.push(record);
    saveRecords(records);

    showToast('บันทึกข้อมูลเรียบร้อยแล้ว!', 'success');

    // Ask to go to assessment
    setTimeout(() => {
        navigateTo('assessment');
    }, 800);
}

function confirmDeleteInfo() {
    showModal(
        'ยืนยันการลบข้อมูล',
        'คุณต้องการลบข้อมูลในฟอร์มทั้งหมดหรือไม่? การดำเนินการนี้ไม่สามารถยกเลิกได้',
        () => {
            document.getElementById('basicInfoForm').reset();
            document.getElementById('childInfoSection').style.display = 'none';
            showToast('ลบข้อมูลในฟอร์มเรียบร้อย', 'info');
        }
    );
}

// ============== ASSESSMENT (PAGE 3) ==============
function buildAssessmentQuestions() {
    const container = document.getElementById('assessmentContainer');
    container.innerHTML = '';

    ASSESSMENT_CATEGORIES.forEach((cat, catIdx) => {
        const catDiv = document.createElement('div');
        catDiv.className = 'assessment-category' + (catIdx === 0 ? ' active' : '');
        catDiv.id = 'cat-' + cat.id;

        let questionsHTML = `
            <div class="category-header">
                <div class="category-icon"><i class="fas ${cat.icon}"></i></div>
                <div>
                    <h3>${cat.name} (${cat.nameTh})</h3>
                    <p>หมวดที่ ${catIdx + 1} จาก ${ASSESSMENT_CATEGORIES.length}</p>
                </div>
            </div>
        `;

        cat.questions.forEach((q, qIdx) => {
            const qNum = catIdx * 4 + qIdx + 1;
            questionsHTML += `
                <div class="question-card">
                    <div class="question-text">${qNum}. ${q}</div>

                    <div class="question-sub-label"><i class="fas fa-heart"></i> Preferences (ความชอบ)</div>
                    <div class="likert-scale">
                        ${LIKERT_OPTIONS.map(opt => `
                            <div class="likert-option">
                                <input type="radio" name="pref_${cat.id}_${qIdx}" id="pref_${cat.id}_${qIdx}_${opt.value}" value="${opt.value}">
                                <label for="pref_${cat.id}_${qIdx}_${opt.value}">${opt.label}</label>
                            </div>
                        `).join('')}
                    </div>

                    <div class="question-sub-label"><i class="fas fa-bolt"></i> Arousals (การตื่นตัว)</div>
                    <div class="likert-scale">
                        ${LIKERT_OPTIONS.map(opt => `
                            <div class="likert-option pink-theme">
                                <input type="radio" name="arou_${cat.id}_${qIdx}" id="arou_${cat.id}_${qIdx}_${opt.value}" value="${opt.value}">
                                <label for="arou_${cat.id}_${qIdx}_${opt.value}">${opt.label}</label>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        });

        catDiv.innerHTML = questionsHTML;
        container.appendChild(catDiv);
    });
}

function buildProgressSteps() {
    const container = document.getElementById('progressSteps');
    container.innerHTML = '';
    ASSESSMENT_CATEGORIES.forEach((cat, idx) => {
        const dot = document.createElement('div');
        dot.className = 'step-dot' + (idx === 0 ? ' active' : '');
        dot.title = cat.name;
        dot.onclick = () => goToCategory(idx);
        container.appendChild(dot);
    });
}

function goToCategory(idx) {
    currentCategoryIndex = idx;
    updateAssessmentUI();
}

function nextCategory() {
    // Validate current category
    if (!validateCurrentCategory()) {
        showToast('กรุณาตอบคำถามทุกข้อก่อนไปหน้าถัดไป', 'warning');
        return;
    }

    if (currentCategoryIndex < ASSESSMENT_CATEGORIES.length - 1) {
        currentCategoryIndex++;
        updateAssessmentUI();
        // Scroll to top of assessment
        document.getElementById('page-assessment').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function prevCategory() {
    if (currentCategoryIndex > 0) {
        currentCategoryIndex--;
        updateAssessmentUI();
        document.getElementById('page-assessment').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function validateCurrentCategory() {
    const cat = ASSESSMENT_CATEGORIES[currentCategoryIndex];
    for (let i = 0; i < cat.questions.length; i++) {
        const prefChecked = document.querySelector(`input[name="pref_${cat.id}_${i}"]:checked`);
        const arouChecked = document.querySelector(`input[name="arou_${cat.id}_${i}"]:checked`);
        if (!prefChecked || !arouChecked) return false;
    }
    return true;
}

function updateAssessmentUI() {
    const total = ASSESSMENT_CATEGORIES.length;
    const cat = ASSESSMENT_CATEGORIES[currentCategoryIndex];

    // Show/hide categories
    document.querySelectorAll('.assessment-category').forEach(el => el.classList.remove('active'));
    const activeCat = document.getElementById('cat-' + cat.id);
    if (activeCat) activeCat.classList.add('active');

    // Update progress
    const pct = Math.round(((currentCategoryIndex) / total) * 100);
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressPercent').textContent = pct + '%';
    document.getElementById('progressCategory').innerHTML =
        `หมวด: <strong>${cat.name} (${cat.nameTh})</strong>`;

    // Update step dots
    document.querySelectorAll('.step-dot').forEach((dot, idx) => {
        dot.className = 'step-dot';
        if (idx < currentCategoryIndex) dot.classList.add('completed');
        if (idx === currentCategoryIndex) dot.classList.add('active');
    });

    // Update buttons
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnSubmit = document.getElementById('btnSubmitAssessment');

    btnPrev.disabled = currentCategoryIndex === 0;

    if (currentCategoryIndex === total - 1) {
        btnNext.style.display = 'none';
        btnSubmit.style.display = 'inline-flex';
    } else {
        btnNext.style.display = 'inline-flex';
        btnSubmit.style.display = 'none';
    }
}

function submitAssessment() {
    if (!validateCurrentCategory()) {
        showToast('กรุณาตอบคำถามทุกข้อก่อนส่งแบบประเมิน', 'warning');
        return;
    }

    // Calculate scores
    const results = calculateResults();
    localStorage.setItem('senzdy_results', JSON.stringify(results));

    // Update progress to 100%
    document.getElementById('progressFill').style.width = '100%';
    document.getElementById('progressPercent').textContent = '100%';
    document.querySelectorAll('.step-dot').forEach(d => d.className = 'step-dot completed');

    showToast('ส่งแบบประเมินเรียบร้อย! กำลังแสดงผลลัพธ์...', 'success');

    setTimeout(() => {
        navigateTo('results');
    }, 1000);
}

function calculateResults() {
    const results = [];
    ASSESSMENT_CATEGORIES.forEach(cat => {
        let prefTotal = 0, arouTotal = 0;
        const qCount = cat.questions.length;

        for (let i = 0; i < qCount; i++) {
            const pref = document.querySelector(`input[name="pref_${cat.id}_${i}"]:checked`);
            const arou = document.querySelector(`input[name="arou_${cat.id}_${i}"]:checked`);
            prefTotal += pref ? parseInt(pref.value) : 3;
            arouTotal += arou ? parseInt(arou.value) : 3;
        }

        const maxScore = qCount * 5;
        const prefPct = Math.round((prefTotal / maxScore) * 100);
        const arouPct = Math.round((arouTotal / maxScore) * 100);

        let result = 'Relaxation';
        if (prefPct >= 70 || arouPct >= 70) result = 'High';
        else if (prefPct >= 50 || arouPct >= 50) result = 'Alert';

        results.push({
            system: cat.name,
            systemTh: cat.nameTh,
            preferences: prefPct,
            arousals: arouPct,
            result: result
        });
    });
    return results;
}

// ============== RESULTS (PAGE 4) ==============
function renderRadarChart() {
    let results = JSON.parse(localStorage.getItem('senzdy_results'));

    // Use demo data if no results
    if (!results || results.length === 0) {
        results = [
            { system: 'Sight', systemTh: 'การมองเห็น', preferences: 50, arousals: 30, result: 'Relaxation' },
            { system: 'Auditory', systemTh: 'การได้ยิน', preferences: 55, arousals: 50, result: 'Alert' },
            { system: 'Olfactory & Gustation', systemTh: 'การดมกลิ่นและรับรส', preferences: 45, arousals: 45, result: 'Relaxation' },
            { system: 'Touch', systemTh: 'การสัมผัส', preferences: 55, arousals: 40, result: 'Relaxation' },
            { system: 'Vestibular', systemTh: 'การทรงตัว', preferences: 45, arousals: 50, result: 'Alert' },
            { system: 'Proprioceptive', systemTh: 'การรับรู้ตำแหน่งร่างกาย', preferences: 40, arousals: 40, result: 'Relaxation' }
        ];
    }

    // Destroy old chart
    if (radarChartInstance) {
        radarChartInstance.destroy();
    }

    const ctx = document.getElementById('radarChart').getContext('2d');
    radarChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: results.map(r => r.system),
            datasets: [
                {
                    label: 'Preferences',
                    data: results.map(r => r.preferences),
                    borderColor: '#4A90D9',
                    backgroundColor: 'rgba(74, 144, 217, 0.15)',
                    borderWidth: 2.5,
                    pointBackgroundColor: '#4A90D9',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                },
                {
                    label: 'Arousals',
                    data: results.map(r => r.arousals),
                    borderColor: '#E91E8C',
                    backgroundColor: 'rgba(233, 30, 140, 0.12)',
                    borderWidth: 2.5,
                    pointBackgroundColor: '#E91E8C',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(45, 55, 72, 0.9)',
                    padding: 12,
                    titleFont: { family: 'Inter', size: 13 },
                    bodyFont: { family: 'Prompt', size: 13 },
                    callbacks: {
                        label: function (context) {
                            return ` ${context.dataset.label}: ${context.raw}%`;
                        }
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        font: { family: 'Inter', size: 11 },
                        backdropColor: 'transparent',
                        color: '#718096'
                    },
                    grid: {
                        color: 'rgba(226, 232, 240, 0.8)'
                    },
                    angleLines: {
                        color: 'rgba(226, 232, 240, 0.8)'
                    },
                    pointLabels: {
                        font: { family: 'Inter', size: 12, weight: '500' },
                        color: '#4A5568'
                    }
                }
            }
        }
    });

    // Build results table
    renderResultsTable(results);
}

function renderResultsTable(results) {
    if (!results) results = JSON.parse(localStorage.getItem('senzdy_results')) || [];
    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '';

    // Sort if needed
    if (resultsSortField) {
        results.sort((a, b) => {
            const valA = a[resultsSortField];
            const valB = b[resultsSortField];
            return resultsSortAsc ? valA - valB : valB - valA;
        });
    }

    results.forEach(r => {
        const badgeClass = r.result === 'Relaxation' ? 'relaxation' : r.result === 'Alert' ? 'alert' : 'high';
        tbody.innerHTML += `
            <tr>
                <td><strong>${r.system}</strong><br><small style="color:#718096">${r.systemTh}</small></td>
                <td><span style="color:#4A90D9;font-weight:600">${r.preferences}%</span></td>
                <td><span style="color:#E91E8C;font-weight:600">${r.arousals}%</span></td>
                <td><span class="result-badge ${badgeClass}">${r.result}</span></td>
            </tr>
        `;
    });
}

function sortResultsTable(field) {
    const key = field === 'pref' ? 'preferences' : 'arousals';
    if (resultsSortField === key) {
        resultsSortAsc = !resultsSortAsc;
    } else {
        resultsSortField = key;
        resultsSortAsc = true;
    }
    const results = JSON.parse(localStorage.getItem('senzdy_results'));
    renderResultsTable(results);
}

function exportResults() {
    showToast('กำลังเตรียม Export PDF... (ฟีเจอร์สำหรับ production)', 'info');
}

// ============== DATA MANAGEMENT (PAGE 5) ==============
function getRecords() {
    return JSON.parse(localStorage.getItem('senzdy_records') || '[]');
}

function saveRecords(records) {
    localStorage.setItem('senzdy_records', JSON.stringify(records));
}

function loadDataTable() {
    const records = getFilteredRecords();
    const tbody = document.getElementById('dataTableBody');
    const emptyState = document.getElementById('emptyState');
    const tableEl = document.querySelector('.data-table');

    // Pagination
    const total = records.length;
    const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = Math.min(start + ITEMS_PER_PAGE, total);
    const pageRecords = records.slice(start, end);

    tbody.innerHTML = '';

    if (total === 0) {
        emptyState.style.display = 'block';
        tableEl.style.display = 'none';
        document.getElementById('paginationContainer').style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    tableEl.style.display = 'table';
    document.getElementById('paginationContainer').style.display = 'flex';

    pageRecords.forEach((rec, idx) => {
        const statusBadge = rec.status === 'guardian'
            ? '<span class="status-badge guardian">ผู้ปกครอง</span>'
            : '<span class="status-badge child">เด็ก</span>';

        tbody.innerHTML += `
            <tr>
                <td>${start + idx + 1}</td>
                <td>${escapeHtml(rec.fullName)}</td>
                <td>${escapeHtml(rec.nickname || '-')}</td>
                <td>${statusBadge}</td>
                <td>${rec.date || '-'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-icon btn-edit" title="แก้ไข" onclick="openEditModal(${rec.id})">
                            <i class="fas fa-pen"></i>
                        </button>
                        <button class="btn btn-icon btn-delete" title="ลบ" onclick="confirmDeleteRecord(${rec.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    // Pagination info
    document.getElementById('paginationInfo').textContent =
        `แสดง ${total > 0 ? start + 1 : 0}-${end} จาก ${total} รายการ`;

    // Pagination buttons
    renderPagination(totalPages);
}

function getFilteredRecords() {
    let records = getRecords();
    const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const showGuardian = document.getElementById('filterGuardian')?.checked ?? true;
    const showChild = document.getElementById('filterChild')?.checked ?? true;

    if (searchTerm) {
        records = records.filter(r =>
            (r.fullName || '').toLowerCase().includes(searchTerm) ||
            (r.nickname || '').toLowerCase().includes(searchTerm)
        );
    }

    records = records.filter(r => {
        if (r.status === 'guardian' && !showGuardian) return false;
        if (r.status === 'child' && !showChild) return false;
        return true;
    });

    return records;
}

function filterData() {
    currentPage = 1;
    loadDataTable();
}

function renderPagination(totalPages) {
    const container = document.getElementById('pagination');
    container.innerHTML = '';

    // First / Prev
    addPageBtn(container, '«', 1, currentPage === 1);
    addPageBtn(container, '‹', currentPage - 1, currentPage === 1);

    // Page numbers (show max 5)
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    if (endPage - startPage < 4) startPage = Math.max(1, endPage - 4);

    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.className = 'page-btn' + (i === currentPage ? ' active' : '');
        btn.textContent = i;
        btn.onclick = () => { currentPage = i; loadDataTable(); };
        container.appendChild(btn);
    }

    // Next / Last
    addPageBtn(container, '›', currentPage + 1, currentPage === totalPages);
    addPageBtn(container, '»', totalPages, currentPage === totalPages);
}

function addPageBtn(container, text, page, disabled) {
    const btn = document.createElement('button');
    btn.className = 'page-btn';
    btn.textContent = text;
    btn.disabled = disabled;
    btn.onclick = () => { currentPage = page; loadDataTable(); };
    container.appendChild(btn);
}

function confirmDeleteRecord(id) {
    showModal(
        'ยืนยันการลบข้อมูล',
        'คุณต้องการลบข้อมูลนี้หรือไม่? การดำเนินการนี้ไม่สามารถยกเลิกได้',
        () => {
            let records = getRecords();
            records = records.filter(r => r.id !== id);
            saveRecords(records);
            loadDataTable();
            showToast('ลบข้อมูลเรียบร้อย', 'success');
        }
    );
}

function openEditModal(id) {
    const records = getRecords();
    const record = records.find(r => r.id === id);
    if (!record) return;

    editingRecordId = id;
    document.getElementById('editFullName').value = record.fullName || '';
    document.getElementById('editNickname').value = record.nickname || '';
    document.getElementById('editPhone').value = record.phone || '';
    document.getElementById('editLineId').value = record.lineId || '';

    // Set status radio
    const statusRadio = document.querySelector(`input[name="editStatus"][value="${record.status}"]`);
    if (statusRadio) statusRadio.checked = true;

    document.getElementById('editModalOverlay').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModalOverlay').classList.remove('show');
    editingRecordId = null;
}

function saveEdit() {
    if (!editingRecordId) return;

    const fullName = document.getElementById('editFullName').value.trim();
    if (!fullName) {
        showToast('กรุณากรอกชื่อ-นามสกุล', 'error');
        return;
    }

    let records = getRecords();
    const idx = records.findIndex(r => r.id === editingRecordId);
    if (idx === -1) return;

    records[idx].fullName = fullName;
    records[idx].nickname = document.getElementById('editNickname').value.trim();
    records[idx].phone = document.getElementById('editPhone').value.trim();
    records[idx].lineId = document.getElementById('editLineId').value.trim();

    const statusRadio = document.querySelector('input[name="editStatus"]:checked');
    if (statusRadio) records[idx].status = statusRadio.value;

    saveRecords(records);
    closeEditModal();
    loadDataTable();
    showToast('แก้ไขข้อมูลเรียบร้อย', 'success');
}

// ============== TOAST ==============
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };

    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info} toast-icon"></i>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    // Auto remove after 4s
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'slideOut 0.3s ease-out forwards';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

// ============== MODAL ==============
function showModal(title, message, onConfirm) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('modalOverlay').classList.add('show');

    const confirmBtn = document.getElementById('modalConfirmBtn');
    // Clone to remove old listeners
    const newBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
    newBtn.id = 'modalConfirmBtn';
    newBtn.onclick = () => {
        closeModal();
        if (onConfirm) onConfirm();
    };
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('show');
}

// ============== UTILITY ==============
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
