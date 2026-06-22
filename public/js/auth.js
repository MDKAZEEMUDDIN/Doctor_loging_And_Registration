const API = '/api';

function showMessage(el, text, type) {
  el.textContent = text;
  el.className = `message ${type}`;
  el.style.display = 'block';
}

function hideMessage(el) {
  el.style.display = 'none';
  el.className = 'message';
}

async function apiPost(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.message)
      ? data.message.join(', ')
      : data.message || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

function saveSession(data, role) {
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data.user));
  localStorage.setItem('role', role);
}

function setupLoginForm(formId, role) {
  const form = document.getElementById(formId);
  const msg = document.getElementById('message');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(msg);
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const data = await apiPost(`${API}/auth/${role}/login`, {
        email,
        password,
      });
      saveSession(data, role);
      showMessage(msg, 'Login successful! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = '/dashboard.html';
      }, 800);
    } catch (err) {
      showMessage(msg, err.message, 'error');
    }
  });
}

function setupRegisterForm(formId, role) {
  const form = document.getElementById(formId);
  const msg = document.getElementById('message');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(msg);

    const body = {
      email: form.email.value.trim(),
      password: form.password.value,
      name: form.name.value.trim(),
    };

    if (role === 'doctor') {
      body.specialty = form.specialty.value.trim();
    } else {
      body.dateOfBirth = form.dateOfBirth.value;
    }

    try {
      const data = await apiPost(`${API}/auth/${role}/register`, body);
      saveSession(data, role);
      showMessage(msg, 'Registration successful! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = '/dashboard.html';
      }, 800);
    } catch (err) {
      showMessage(msg, err.message, 'error');
    }
  });
}

function setupDashboard() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const role = localStorage.getItem('role');

  if (!token || !user) {
    window.location.href = '/index.html';
    return;
  }

  document.getElementById('userName').textContent = user.name;
  document.getElementById('userEmail').textContent = user.email;
  document.getElementById('userRole').textContent =
    role === 'doctor' ? 'Doctor' : 'Patient';

  const extra = document.getElementById('extraInfo');
  if (role === 'doctor' && user.specialty) {
    extra.innerHTML = `<strong>Specialty:</strong> ${user.specialty}`;
  } else if (role === 'patient' && user.dateOfBirth) {
    extra.innerHTML = `<strong>Date of birth:</strong> ${user.dateOfBirth}`;
  }

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = '/index.html';
  });

  loadDashboardData(role, token);
}

async function loadDashboardData(role, token) {
  const el = document.getElementById('dashboardData');
  try {
    const res = await fetch(`${API}/${role}/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      el.textContent = JSON.stringify(data, null, 2);
    } else {
      el.textContent = data.message || 'Could not load dashboard';
    }
  } catch {
    el.textContent = 'Could not load dashboard data';
  }
}
