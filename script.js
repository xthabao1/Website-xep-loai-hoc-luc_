// ===== CONSTANTS =====
const SUBJECTS = {
    'Toán học': '🔢',
    'Ngữ Văn': '📖',
    'Tiếng Anh': '🌍',
    'Hóa Học': '⚗️',
    'Vật lí': '⚛️',
    'Tin học': '💻',
    'Lịch Sử': '🏛️',
    'Địa lí': '🌏'
};

// ===== STATE MANAGEMENT =====
let currentSemester = 1;
let semesterData = {
    1: [],
    2: []
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeSemester(1);
    initializeSemester(2);
    setupEventListeners();
    
    // Check for saved dark mode preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        updateDarkModeButton();
    }
});

function setupEventListeners() {
    // Semester buttons
    document.querySelectorAll('.semester-btn').forEach(btn => {
        btn.addEventListener('click', () => switchSemester(parseInt(btn.dataset.semester)));
    });
    
    // Add subject buttons
    document.querySelectorAll('.add-subject-btn').forEach(btn => {
        btn.addEventListener('click', () => addSubjectRow(parseInt(btn.dataset.semester)));
    });
    
    // Dark mode toggle
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
}

// ===== SEMESTER MANAGEMENT =====
function switchSemester(semester) {
    currentSemester = semester;
    
    // Update buttons
    document.querySelectorAll('.semester-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.semester) === semester);
    });
    
    // Show/hide content
    document.getElementById('semester1').style.display = semester === 1 ? 'block' : 'none';
    document.getElementById('semester2').style.display = semester === 2 ? 'block' : 'none';
    document.getElementById('summary1').style.display = semester === 1 ? 'grid' : 'none';
    document.getElementById('summary2').style.display = semester === 2 ? 'grid' : 'none';
}

function initializeSemester(semester) {
    addSubjectRow(semester);
}

// ===== ROW MANAGEMENT =====
function addSubjectRow(semester) {
    const tbody = document.getElementById(`gradeTableBody${semester}`);
    const rowId = `row_${semester}_${Date.now()}`;
    
    const row = document.createElement('tr');
    row.id = rowId;
    row.innerHTML = `
        <td>
            <select class="subject-select" onchange="updateSubjectIcon(this, '${rowId}')">
                <option value="">-- Chọn môn học --</option>
                ${Object.keys(SUBJECTS).map(subject => 
                    `<option value="${subject}">${SUBJECTS[subject]} ${subject}</option>`
                ).join('')}
            </select>
        </td>
        <td><input type="text" class="grade-input tx-input" data-index="0" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td><input type="text" class="grade-input tx-input" data-index="1" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td><input type="text" class="grade-input tx-input" data-index="2" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td><input type="text" class="grade-input tx-input" data-index="3" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td><input type="text" class="grade-input gk-input" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td><input type="text" class="grade-input ck-input" onkeypress="handleEnterKey(event, this, ${semester}, '${rowId}')"><div class="error-message">Nhập 0-10, 1 chữ số thập phân</div></td>
        <td class="average-cell">--</td>
    `;
    
    tbody.appendChild(row);
    
    // Initialize row data
    if (!semesterData[semester]) {
        semesterData[semester] = [];
    }
    semesterData[semester].push({
        rowId: rowId,
        subject: '',
        tx: [null, null, null, null],
        gk: null,
        ck: null,
        average: null
    });
}

function updateSubjectIcon(selectElement, rowId) {
    const subject = selectElement.value;
    
    if (subject && SUBJECTS[subject]) {
        const icon = SUBJECTS[subject];
        
        // Tạo lại toàn bộ options với môn đã chọn ở đầu và có icon
        const selectedOption = `<option value="${subject}" selected>${icon} ${subject}</option>`;
        const otherOptions = Object.keys(SUBJECTS)
            .filter(s => s !== subject)
            .map(s => `<option value="${s}">${SUBJECTS[s]} ${s}</option>`)
            .join('');
        
        selectElement.innerHTML = selectedOption + otherOptions;
        
        // Thêm hiệu ứng
        selectElement.style.transform = 'scale(1.05)';
        setTimeout(() => {
            selectElement.style.transform = 'scale(1)';
        }, 200);
    }
    
    // Update data
    const semester = rowId.split('_')[1];
    const rowData = semesterData[semester].find(r => r.rowId === rowId);
    if (rowData) {
        rowData.subject = subject;
    }
}

// ===== INPUT VALIDATION & HANDLING =====
function handleEnterKey(event, input, semester, rowId) {
    if (event.key === 'Enter') {
        event.preventDefault();
        validateAndRoundGrade(input, semester, rowId);
    }
}

function validateAndRoundGrade(input, semester, rowId) {
    const value = input.value.trim();
    
    // Clear previous error
    input.classList.remove('error');
    
    if (value === '') {
        updateRowData(input, semester, rowId, null);
        calculateAverage(semester, rowId);
        return;
    }
    
    // Validate number
    const num = parseFloat(value);
    
    if (isNaN(num) || num < 0 || num > 10) {
        input.classList.add('error');
        return;
    }
    
    // Check decimal places
    const decimalPart = value.split('.')[1];
    if (decimalPart && decimalPart.length > 1) {
        input.classList.add('error');
        return;
    }
    
    // Round to nearest 0.5
    const rounded = Math.round(num * 2) / 2;
    input.value = rounded.toFixed(1);
    
    // Add success animation
    input.style.transform = 'scale(1.1)';
    input.style.borderColor = '#10b981';
    setTimeout(() => {
        input.style.transform = 'scale(1)';
        input.style.borderColor = '';
    }, 300);
    
    // Update data
    updateRowData(input, semester, rowId, rounded);
    calculateAverage(semester, rowId);
}

function updateRowData(input, semester, rowId, value) {
    const rowData = semesterData[semester].find(r => r.rowId === rowId);
    if (!rowData) return;
    
    if (input.classList.contains('tx-input')) {
        const index = parseInt(input.dataset.index);
        rowData.tx[index] = value;
    } else if (input.classList.contains('gk-input')) {
        rowData.gk = value;
    } else if (input.classList.contains('ck-input')) {
        rowData.ck = value;
    }
}

// ===== CALCULATION =====
function calculateAverage(semester, rowId) {
    const rowData = semesterData[semester].find(r => r.rowId === rowId);
    if (!rowData) return;
    
    const row = document.getElementById(rowId);
    const averageCell = row.querySelector('.average-cell');
    
    // Check if GK and CK are available
    if (rowData.gk === null || rowData.ck === null) {
        averageCell.textContent = 'Chưa đủ thông tin';
        averageCell.style.fontSize = '0.9rem';
        rowData.average = null;
        calculateSemesterSummary(semester);
        return;
    }
    
    // Calculate TX sum
    const txSum = rowData.tx.reduce((sum, score) => {
        return sum + (score !== null ? score : 0);
    }, 0);
    
    // Count number of scores
    const txCount = rowData.tx.filter(score => score !== null).length;
    const totalCount = txCount + 2; // GK + CK
    
    // Calculate average: (TX + GK*2 + CK*3) / totalCount
    const average = (txSum + rowData.gk * 2 + rowData.ck * 3) / totalCount;
    const roundedAverage = Math.round(average * 2) / 2;
    
    rowData.average = roundedAverage;
    averageCell.textContent = roundedAverage.toFixed(1);
    averageCell.style.fontSize = '1.15rem';
    
    // Add animation
    averageCell.style.transform = 'scale(1.2)';
    setTimeout(() => {
        averageCell.style.transform = 'scale(1)';
    }, 300);
    
    calculateSemesterSummary(semester);
}

function calculateSemesterSummary(semester) {
    const rows = semesterData[semester];
    const validAverages = rows
        .map(r => r.average)
        .filter(avg => avg !== null);
    
    const totalCard = document.getElementById(`totalCard${semester}`);
    const ratingCard = document.getElementById(`ratingCard${semester}`);
    const totalScore = document.getElementById(`totalScore${semester}`);
    const rating = document.getElementById(`rating${semester}`);
    
    if (validAverages.length === 0) {
        totalScore.textContent = '--';
        rating.textContent = '--';
        totalCard.className = 'summary-card total-card';
        ratingCard.className = 'summary-card rating-card';
        return;
    }
    
    // Calculate overall average
    const sum = validAverages.reduce((a, b) => a + b, 0);
    const overallAverage = sum / validAverages.length;
    const roundedOverall = Math.round(overallAverage * 2) / 2;
    
    totalScore.textContent = roundedOverall.toFixed(1);
    
    // Determine rating
    let ratingText = '';
    let ratingClass = '';
    
    if (roundedOverall < 7) {
        ratingText = 'Trung Bình';
        ratingClass = 'rating-low';
    } else if (roundedOverall < 8.5) {
        ratingText = 'Khá';
        ratingClass = 'rating-medium';
    } else {
        ratingText = 'Giỏi';
        ratingClass = 'rating-high';
    }
    
    rating.textContent = ratingText;
    totalCard.className = `summary-card total-card ${ratingClass}`;
    ratingCard.className = `summary-card rating-card ${ratingClass}`;
    
    // Add animation to cards
    totalCard.style.transform = 'scale(1.05) rotate(2deg)';
    ratingCard.style.transform = 'scale(1.05) rotate(-2deg)';
    setTimeout(() => {
        totalCard.style.transform = '';
        ratingCard.style.transform = '';
    }, 400);
}

// ===== DARK MODE =====
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('darkMode', 'enabled');
    } else {
        localStorage.setItem('darkMode', 'disabled');
    }
    
    updateDarkModeButton();
}

function updateDarkModeButton() {
    const btn = document.getElementById('darkModeToggle');
    if (document.body.classList.contains('dark-mode')) {
        btn.textContent = '☀️ Light Mode';
    } else {
        btn.textContent = '🌙 Dark Mode';
    }
}

// ===== UTILITY FUNCTIONS =====
function roundToHalf(num) {
    return Math.round(num * 2) / 2;
}
