const STORAGE_KEY = 'jobApplications';
const USERS_KEY = 'registeredUsers';
const CURRENT_USER_KEY = 'currentUser';

function getApplications() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveApplications(applications) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function getUsers() {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const user = localStorage.getItem(CURRENT_USER_KEY);
  return user ? JSON.parse(user) : null;
}

function isValidEmail(email) {
 return /^[^\s@]+@(gmail\.com|outlook\.com)$/i.test(email.trim());
}

const topNavbar = document.getElementById('topNavbar');

if (topNavbar) {
  const currentUser = getCurrentUser();

  if (currentUser) {
    topNavbar.innerHTML = `
      <span class="text-white-50 small me-2">Welcome, <strong class="text-white">${currentUser.fullName}</strong></span>
      <a href="add_application.html" class="btn btn-success btn-sm fw-semibold">+ Add Application</a>
      <button type="button" class="btn btn-outline-danger btn-sm" id="logoutBtn">Logout</button>
    `;

    document.getElementById('logoutBtn').addEventListener('click', function () {
      localStorage.removeItem(CURRENT_USER_KEY);
      window.location.href = 'login.html';
    });
  }
}

const applicationForm = document.getElementById('applicationForm');

if (applicationForm) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert('Please login first to add or edit job applications.');
    window.location.href = 'login.html';
  } else {
    const formTitle = document.getElementById('formTitle');
    const saveBtn = document.getElementById('saveBtn');
    const companyInput = document.getElementById('companyInput');
    const jobTitleInput = document.getElementById('jobTitleInput');
    const dateAppliedInput = document.getElementById('dateAppliedInput');
    const statusInput = document.getElementById('statusInput');
    const salaryInput = document.getElementById('salaryInput');
    const notesInput = document.getElementById('notesInput');

    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');

    if (editId) {
      const applications = getApplications();
      const existingApp = applications.find(app => app.id === Number(editId));

      if (existingApp) {
        formTitle.textContent = 'Edit Job Application';
        saveBtn.textContent = 'Update Application';
        companyInput.value = existingApp.company;
        jobTitleInput.value = existingApp.jobTitle;
        dateAppliedInput.value = existingApp.dateApplied;
        statusInput.value = existingApp.status;
        salaryInput.value = existingApp.salary || '';
        notesInput.value = existingApp.notes || '';
      }
    } else {
      dateAppliedInput.value = new Date().toISOString().split('T')[0];
    }

    applicationForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!getCurrentUser()) {
        alert('Session expired. Please login again.');
        window.location.href = 'login.html';
        return;
      }

      const applications = getApplications();

      const applicationData = {
        id: editId ? Number(editId) : Date.now(),
        userEmail: currentUser.email,
        company: companyInput.value.trim(),
        jobTitle: jobTitleInput.value.trim(),
        dateApplied: dateAppliedInput.value,
        status: statusInput.value,
        salary: salaryInput.value.trim(),
        notes: notesInput.value.trim()
      };

      if (editId) {
        const index = applications.findIndex(app => app.id === Number(editId));
        if (index !== -1) {
          applications[index] = applicationData;
        }
      } else {
        applications.push(applicationData);
      }

      saveApplications(applications);
      window.location.href = 'index.html';
    });
  }
}

const tableBody = document.getElementById('applicationsTableBody');

if (tableBody) {
  const totalCountEl = document.getElementById('totalCount');
  const appliedCountEl = document.getElementById('appliedCount');
  const interviewCountEl = document.getElementById('interviewCount');
  const offerCountEl = document.getElementById('offerCount');

  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const sidebarLinks = document.querySelectorAll('#sidebarMenu .nav-link');

  function getStatusBadge(status) {
    const badgeColors = {
      Applied: 'bg-primary',
      Interview: 'bg-warning text-dark',
      Offer: 'bg-success',
      Rejected: 'bg-danger'
    };
    const badgeClass = badgeColors[status] || 'bg-secondary';
    return `<span class="badge ${badgeClass}">${status}</span>`;
  }

  function updateKPICards(applications) {
    totalCountEl.textContent = applications.length;
    appliedCountEl.textContent = applications.filter(app => app.status === 'Applied').length;
    interviewCountEl.textContent = applications.filter(app => app.status === 'Interview').length;
    offerCountEl.textContent = applications.filter(app => app.status === 'Offer').length;
  }

  function renderTable(applications) {
    tableBody.innerHTML = '';

    if (applications.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-4">
            No job applications found. Click "+ Add Application" to get started.
          </td>
        </tr>
      `;
      return;
    }

    applications.forEach(app => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="fw-semibold">${app.company}</td>
        <td>${app.jobTitle}</td>
        <td>${app.dateApplied}</td>
        <td>${getStatusBadge(app.status)}</td>
        <td>${app.salary || '-'}</td>
        <td>
          <div class="d-flex gap-2">
            <a href="add_application.html?edit=${app.id}" class="btn btn-sm btn-outline-primary">
              Edit
            </a>
            <button type="button" class="btn btn-sm btn-outline-danger delete-btn" data-id="${app.id}">
              Delete
            </button>
          </div>
        </td>
      `;
      tableBody.appendChild(row);
    });
  }

  function applyFilters() {
    const allApps = getApplications();
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filteredApps = allApps.filter(app => {
      const matchesSearch =
        app.company.toLowerCase().includes(searchText) ||
        app.jobTitle.toLowerCase().includes(searchText);

      const matchesStatus =
        selectedStatus === 'All' || app.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

    updateKPICards(allApps);
    renderTable(filteredApps);
  }

  tableBody.addEventListener('click', function (e) {
    if (e.target.classList.contains('delete-btn')) {
      if (!getCurrentUser()) {
        alert('Please login first to delete job applications.');
        window.location.href = 'login.html';
        return;
      }

      const idToDelete = Number(e.target.getAttribute('data-id'));
      const confirmDelete = confirm('Are you sure you want to delete this application?');

      if (confirmDelete) {
        const updatedApps = getApplications().filter(app => app.id !== idToDelete);
        saveApplications(updatedApps);
        applyFilters();
      }
    }
  });

  searchInput.addEventListener('input', applyFilters);
  statusFilter.addEventListener('change', applyFilters);

  resetFilterBtn.addEventListener('click', function () {
    searchInput.value = '';
    statusFilter.value = 'All';
    applyFilters();
  });

  sidebarLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      const filterValue = link.getAttribute('data-filter');
      if (filterValue) {
        e.preventDefault();
        statusFilter.value = filterValue;

        sidebarLinks.forEach(item => {
          item.classList.remove('active', 'bg-secondary', 'text-white');
          item.classList.add('text-white-50');
        });
        link.classList.add('active', 'bg-secondary', 'text-white');
        link.classList.remove('text-white-50');

        applyFilters();
      }
    });
  });

  applyFilters();
}

const signupForm = document.getElementById('signupForm');

if (signupForm) {
  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const fullName = document.getElementById('signupName').value.trim();
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value.trim();

    if (fullName.length < 3) {
      alert('Wrong input: Full Name must be at least 3 characters long.');
      return;
    }

    if (username.length < 3 || username.includes('@') || username.includes(' ')) {
      alert('Wrong input: Username must be at least 3 characters with no spaces or @.');
      return;
    }

    if (!isValidEmail(email)) {
      alert('Wrong input: Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      alert('Wrong input: Password must be at least 6 characters long.');
      return;
    }

    const users = getUsers();
    const userExists = users.some(
      u => u.username.toLowerCase() === username.toLowerCase() || u.email === email
    );

    if (userExists) {
      alert('Wrong details: An account with this username or email already exists.');
      return;
    }

    users.push({ fullName, username, email, password });
    saveUsers(users);
    alert('Account created successfully! Please login.');
    window.location.href = 'login.html';
  });
}

const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const loginIdentifier = document.getElementById('loginUsername').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value.trim();

    if (!loginIdentifier || !password) {
      alert('Wrong input: Please enter both username/email and password.');
      return;
    }

    const users = getUsers();
    const matchedUser = users.find(
      u => (u.username.toLowerCase() === loginIdentifier || u.email === loginIdentifier) && u.password === password
    );

    if (!matchedUser) {
      alert('Wrong details: Invalid username/email or password.');
      return;
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matchedUser));
    window.location.href = 'index.html';
  });
}

const APP_KEY = 'applications'; // Match your existing localStorage key
const SETTINGS_KEY = 'trackerSettings';

function initSettings() {
  const nameInput = document.getElementById('settingName');
  const emailInput = document.getElementById('settingEmail');
  const statusSelect = document.getElementById('settingDefaultStatus');
  const darkToggle = document.getElementById('darkModeToggle');
  const saveBtn = document.getElementById('saveSettingsBtn');
  const exportBtn = document.getElementById('exportDataBtn');
  const importInput = document.getElementById('importDataInput');
  const clearBtn = document.getElementById('clearDataBtn');

  if (!saveBtn) return; // Exit safely if not on the Settings view

  // 1. Load saved settings on startup
  const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};

  if (nameInput) nameInput.value = saved.name || currentUser.name || '';
  if (emailInput) emailInput.value = currentUser.email || '';
  if (statusSelect && saved.defaultStatus) statusSelect.value = saved.defaultStatus;

  if (saved.darkMode) {
    document.documentElement.setAttribute('data-bs-theme', 'dark');
    if (darkToggle) darkToggle.checked = true;
  }

  // 2. Live Dark Mode toggle
  darkToggle?.addEventListener('change', () => {
    const theme = darkToggle.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', theme);
  });

  // 3. Save Preferences button
  saveBtn.addEventListener('click', () => {
    const settings = {
      name: nameInput?.value.trim() || '',
      defaultStatus: statusSelect?.value || 'Applied',
      darkMode: darkToggle?.checked || false
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    alert('Settings saved!');
  });

  // 4. Export Backup (JSON)
  exportBtn?.addEventListener('click', () => {
    const data = localStorage.getItem(APP_KEY) || '[]';
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'job-applications-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // 5. Import Backup (JSON)
  importInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        localStorage.setItem(APP_KEY, JSON.stringify(parsed));
        alert('Backup imported! Reloading...');
        location.reload();
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  });

  // 6. Clear All Applications
  clearBtn?.addEventListener('click', () => {
    if (confirm('Delete all job applications? This cannot be undone.')) {
      localStorage.removeItem(APP_KEY);
      alert('All applications cleared.');
      location.reload();
    }
  });
}

document.addEventListener('DOMContentLoaded', initSettings);