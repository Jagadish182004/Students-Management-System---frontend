let students = [];
let filteredStudents = [];
let currentTab = 'dashboard';

const courses = [
    'Computer Science', 'Business Administration', 'Engineering', 
    'Medicine', 'Arts & Design', 'Psychology', 'Mathematics', 
    'Physics', 'Chemistry', 'Biology'
];

const statusOptions = ['Active', 'Inactive', 'Graduated', 'On Leave'];

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    fetchStudents();
    showTab('dashboard');
}

function setupEventListeners() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
}

function showTab(tabName) {
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });

    const activeTab = document.getElementById(`${tabName}-content`);
    if (activeTab) {
        activeTab.classList.add('active');
    }

    updateNavigationButtons(tabName);
    currentTab = tabName;

    if (tabName === 'dashboard') {
        updateDashboard();
    }
}

function updateNavigationButtons(activeTab) {
    const navButtons = [
        { id: 'dashboard-tab', tab: 'dashboard' },
        { id: 'students-tab', tab: 'students' },
        { id: 'add-tab', tab: 'add' }
    ];

    navButtons.forEach(button => {
        const element = document.getElementById(button.id);
        if (element) {
            if (button.tab === activeTab) {
                element.className = 'nav-link btn btn-link text-decoration-none text-white fw-bold';
            } else {
                element.className = 'nav-link btn btn-link text-decoration-none text-light';
            }
        }
    });
}

async function fetchStudents() {
    const loadingSpinner = document.getElementById('loading-spinner');
    if (loadingSpinner) {
        loadingSpinner.classList.remove('d-none');
    }

    try {
        const response = await fetch('https://dummyjson.com/users');
        const data = await response.json();
        
        students = transformToStudents(data.users);
        filteredStudents = [...students];
        
        renderStudentsTable();
        updateDashboard();
        
    } catch (error) {
        console.error('Error fetching students:', error);
        showNotification('Error loading student data. Please try again.', 'error');
    } finally {
        if (loadingSpinner) {
            loadingSpinner.classList.add('d-none');
        }
    }
}

function transformToStudents(users) {
    return users.map((user, index) => ({
        id: `STU${String(user.id).padStart(4, '0')}`,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        course: courses[index % courses.length],
        status: statusOptions[index % statusOptions.length],
        age: user.age,
        phone: user.phone,
        address: `${user.address.city}, ${user.address.state}`
    }));
}

function renderStudentsTable() {
    const tableBody = document.getElementById('students-table-body');
    const noStudentsDiv = document.getElementById('no-students');
    
    if (!tableBody) return;

    if (filteredStudents.length === 0) {
        tableBody.innerHTML = '';
        if (noStudentsDiv) {
            noStudentsDiv.classList.remove('d-none');
        }
        return;
    }

    if (noStudentsDiv) {
        noStudentsDiv.classList.add('d-none');
    }

    tableBody.innerHTML = filteredStudents.map(student => `
        <tr class="align-middle">
            <td class="px-4 py-3">
                <span class="badge bg-light text-dark fw-bold">${student.id}</span>
            </td>
            <td class="py-3">
                <div class="d-flex align-items-center">
                    <div class="avatar-circle">
                        ${student.firstName[0]}${student.lastName[0]}
                    </div>
                    <div>
                        <div class="fw-semibold">${student.firstName} ${student.lastName}</div>
                        <small class="text-muted">Age: ${student.age}</small>
                    </div>
                </div>
            </td>
            <td class="py-3">
                <span class="text-primary">${student.email}</span>
            </td>
            <td class="py-3">
                <span class="fw-medium">${student.course}</span>
            </td>
            <td class="py-3">
                <span class="badge ${getStatusBadgeClass(student.status)} px-3 py-2">
                    ${student.status}
                </span>
            </td>
            <td class="py-3">
                <div class="small">
                    <div>${student.phone}</div>
                    <div class="text-muted">${student.address}</div>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStatusBadgeClass(status) {
    const badges = {
        'Active': 'bg-success',
        'Inactive': 'bg-secondary',
        'Graduated': 'bg-primary',
        'On Leave': 'bg-warning text-dark'
    };
    return badges[status] || 'bg-secondary';
}

function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    
    filteredStudents = students.filter(student => 
        student.firstName.toLowerCase().includes(searchTerm) ||
        student.lastName.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.course.toLowerCase().includes(searchTerm) ||
        student.id.toLowerCase().includes(searchTerm)
    );
    
    renderStudentsTable();
}

function updateDashboard() {
    const totalStudentsEl = document.getElementById('total-students');
    const activeStudentsEl = document.getElementById('active-students');
    const totalCoursesEl = document.getElementById('total-courses');

    if (totalStudentsEl) {
        totalStudentsEl.textContent = students.length;
    }
    
    if (activeStudentsEl) {
        const activeCount = students.filter(s => s.status === 'Active').length;
        activeStudentsEl.textContent = activeCount;
    }
    
    if (totalCoursesEl) {
        const uniqueCourses = new Set(students.map(s => s.course));
        totalCoursesEl.textContent = uniqueCourses.size;
    }
}

function addStudent() {
    const firstName = document.getElementById('firstName')?.value.trim();
    const lastName = document.getElementById('lastName')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const course = document.getElementById('course')?.value;
    const status = document.getElementById('status')?.value || 'Active';

    if (!firstName || !lastName || !email || !course) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    const emailExists = students.some(student => 
        student.email.toLowerCase() === email.toLowerCase()
    );
    if (emailExists) {
        showNotification('A student with this email already exists', 'error');
        return;
    }

    const newStudent = {
        id: `STU${String(students.length + 1).padStart(4, '0')}`,
        firstName,
        lastName,
        email,
        course,
        status,
        age: Math.floor(Math.random() * 10) + 18,
        phone: generatePhoneNumber(),
        address: 'Local Address'
    };

    students.unshift(newStudent);
    filteredStudents = [...students];

    renderStudentsTable();
    updateDashboard();
    clearForm();
    
    showNotification('Student added successfully!', 'success');
    
    showTab('students');
}

function generatePhoneNumber() {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const exchangeCode = Math.floor(Math.random() * 900) + 100;
    const number = Math.floor(Math.random() * 9000) + 1000;
    return `+1 ${areaCode}-${exchangeCode}-${number}`;
}

function clearForm() {
    const formFields = ['firstName', 'lastName', 'email', 'course'];
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = '';
        }
    });
    
    const statusField = document.getElementById('status');
    if (statusField) {
        statusField.value = 'Active';
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function formatStudentName(firstName, lastName) {
    return `${firstName} ${lastName}`;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getStatusBadgeClass,
        generatePhoneNumber,
              formatStudentName
    };
}