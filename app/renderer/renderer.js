const views = {
  clientLogin: document.getElementById('viewClientLogin'),
  adminLogin: document.getElementById('viewAdminLogin'),
  adminDashboard: document.getElementById('viewAdminDashboard'),
  adminLicenses: document.getElementById('viewAdminLicenses'),
  adminLogs: document.getElementById('viewAdminLogs'),
  clientDashboard: document.getElementById('viewClientDashboard'),
  platform: document.getElementById('viewPlatform')
};

function showView(key) {
  Object.values(views).forEach((el) => el.classList.remove('active'));
  views[key].classList.add('active');
}

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
});

// Navigation
document.getElementById('navClientLogin').addEventListener('click', () => {
  showView('clientLogin');
});
document.getElementById('navAdminLogin').addEventListener('click', () => {
  showView('adminLogin');
});

// Client login
const clientLoginBtn = document.getElementById('clientLoginBtn');
clientLoginBtn.addEventListener('click', async () => {
  const licenseKey = document.getElementById('clientLicenseKey').value.trim();
  const email = document.getElementById('clientEmail').value.trim();
  const statusEl = document.getElementById('clientLoginStatus');
  statusEl.textContent = 'Authenticating...';
  statusEl.classList.remove('error');
  try {
    const { token, license } = await window.api.licenseLogin({ licenseKey, email });
    statusEl.textContent = 'Login successful.';
    setupClientUI(license);
    showView('clientDashboard');
  } catch (e) {
    statusEl.textContent = e?.response?.data?.error || 'Login failed';
    statusEl.classList.add('error');
  }
});

function setupClientUI(license) {
  document.getElementById('clientNav').style.display = 'block';
  const platformButtons = document.getElementById('platformButtons');
  platformButtons.innerHTML = '';
  const mapping = {
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    facebook: 'Facebook',
    linkedin: 'LinkedIn',
    instagram: 'Instagram',
    email: 'Email',
    gmap: 'Google Maps'
  };
  license.enabledPlatforms.forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.textContent = mapping[p] || p;
    btn.addEventListener('click', () => openPlatform(p));
    platformButtons.appendChild(btn);
  });

  const cards = document.getElementById('clientCards');
  cards.innerHTML = '';
  license.enabledPlatforms.forEach((p) => {
    const div = document.createElement('div');
    div.className = 'mini-card';
    div.innerHTML = `<h4>${mapping[p] || p}</h4><p>Click in sidebar to open module.</p>`;
    cards.appendChild(div);
  });
}

function openPlatform(platform) {
  showView('platform');
  const title = document.getElementById('platformTitle');
  const content = document.getElementById('platformContent');
  const pretty =
    {
      whatsapp: 'WhatsApp Blaster',
      telegram: 'Telegram Blaster',
      facebook: 'Facebook Blaster',
      linkedin: 'LinkedIn Blaster',
      instagram: 'Instagram Blaster',
      email: 'Email Blaster',
      gmap: 'Google Maps Blaster'
    }[platform] || platform;

  title.textContent = pretty;

  if (platform === 'whatsapp') {
    content.innerHTML = `
      <p>Bot Master–style WhatsApp blaster module (skeleton).</p>
      <div class="grid-2">
        <div>
          <label>Contacts (comma-separated numbers)</label>
          <textarea id="waContacts" rows="4" placeholder="+911234567890, +911234567891"></textarea>
          <label>Message</label>
          <textarea id="waMessage" rows="4"></textarea>
        </div>
        <div>
          <label>Media URL (optional)</label>
          <input id="waMediaUrl" type="text" placeholder="https://..." />
          <label>Random delay (ms)</label>
          <input id="waDelay" type="number" value="1500" />
          <button id="waSendBtn" class="primary">Queue Bulk Send</button>
          <div id="waStatus" class="status"></div>
        </div>
      </div>
    `;
    document.getElementById('waSendBtn').addEventListener('click', async () => {
      const contacts = document
        .getElementById('waContacts')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const message = document.getElementById('waMessage').value;
      const mediaUrl = document.getElementById('waMediaUrl').value.trim();
      const options = { delay: Number(document.getElementById('waDelay').value || '1500') };
      const status = document.getElementById('waStatus');
      status.textContent = 'Queuing...';
      try {
        const resp = await window.api.clientApi({
          method: 'post',
          url: '/api/client/whatsapp/bulk-send',
          data: { contacts, message, mediaUrl, options }
        });
        status.textContent = `Queued ${resp.total} messages.`;
      } catch (e) {
        status.textContent = e?.response?.data?.error || 'Failed';
        status.classList.add('error');
      }
    });
  } else {
    content.innerHTML = `
      <p>Skeleton for ${pretty}.</p>
      <p>Implement Playwright/Selenium-powered automation flows here (scraping, DM sender, schedulers, etc.).</p>
    `;
  }
}

// Admin login and admin views
document.getElementById('adminLoginBtn').addEventListener('click', async () => {
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;
  const statusEl = document.getElementById('adminLoginStatus');
  statusEl.textContent = 'Authenticating...';
  statusEl.classList.remove('error');
  try {
    await window.api.adminLogin({ email, password });
    statusEl.textContent = 'Login successful.';
    document.getElementById('adminNav').style.display = 'block';
    loadAdminDashboard();
    showView('adminDashboard');
  } catch (e) {
    statusEl.textContent = e?.response?.data?.error || 'Login failed';
    statusEl.classList.add('error');
  }
});

// Admin nav buttons within section
document.querySelectorAll('#adminNav .nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = btn.getAttribute('data-view');
    if (view === 'admin-dashboard') {
      loadAdminDashboard();
      showView('adminDashboard');
    } else if (view === 'admin-licenses') {
      loadLicenses();
      showView('adminLicenses');
    } else if (view === 'admin-logs') {
      loadLogs();
      showView('adminLogs');
    }
  });
});

async function loadAdminDashboard() {
  const statsEl = document.getElementById('adminStats');
  statsEl.innerHTML = 'Loading...';
  try {
    const data = await window.api.adminApi({
      method: 'get',
      url: '/api/admin/dashboard'
    });
    statsEl.innerHTML = '';
    const cards = [
      { label: 'Total Licenses', value: data.totalLicenses },
      { label: 'Active Licenses', value: data.activeLicenses },
      { label: 'Expired Licenses', value: data.expiredLicenses }
    ];
    cards.forEach((c) => {
      const div = document.createElement('div');
      div.className = 'stat-card';
      div.innerHTML = `<div class="stat-label">${c.label}</div><div class="stat-value">${c.value}</div>`;
      statsEl.appendChild(div);
    });
  } catch (e) {
    statsEl.innerHTML = 'Failed to load.';
  }
}

// License creation
const licensePillsContainer = document.getElementById('licensePlatforms');
licensePillsContainer.addEventListener('click', (e) => {
  const pill = e.target.closest('.pill');
  if (!pill) return;
  pill.classList.toggle('selected');
});

document.getElementById('createLicenseBtn').addEventListener('click', async () => {
  const selected = Array.from(document.querySelectorAll('#licensePlatforms .pill.selected')).map(
    (el) => el.getAttribute('data-platform')
  );
  const validityDays = Number(document.getElementById('validityDays').value || '0');
  const dailyMessageLimit = Number(document.getElementById('dailyLimit').value || '0');
  const totalMessageLimit = Number(document.getElementById('totalLimit').value || '0');
  const statusEl = document.getElementById('createLicenseResult');
  statusEl.textContent = 'Generating...';
  statusEl.classList.remove('error');
  try {
    const resp = await window.api.adminApi({
      method: 'post',
      url: '/api/license/generate',
      data: { enabledPlatforms: selected, validityDays, dailyMessageLimit, totalMessageLimit }
    });
    statusEl.textContent = `License created. Key: ${resp.licenseKey}`;
    await loadLicenses();
  } catch (e) {
    statusEl.textContent = e?.response?.data?.error || 'Failed';
    statusEl.classList.add('error');
  }
});

async function loadLicenses() {
  const tbody = document.querySelector('#licensesTable tbody');
  tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
  try {
    const { licenses } = await window.api.adminApi({
      method: 'get',
      url: '/api/admin/licenses'
    });
    tbody.innerHTML = '';
    licenses.forEach((l) => {
      const tr = document.createElement('tr');
      const platforms = (l.enabledPlatforms || [])
        .map((p) => `<span class="pill-small">${p}</span>`)
        .join(' ');
      tr.innerHTML = `
        <td>${l.plainId}</td>
        <td>${platforms}</td>
        <td>${l.expiresAt ? new Date(l.expiresAt).toLocaleDateString() : 'Lifetime'}</td>
        <td>${l.isActive ? 'Yes' : 'No'}</td>
        <td><button data-id="${l.plainId}" class="deactivate-btn">Deactivate</button></td>
      `;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.deactivate-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        await window.api.adminApi({
          method: 'post',
          url: `/api/admin/licenses/${id}/deactivate`
        });
        await loadLicenses();
      });
    });
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="5">Failed to load</td></tr>';
  }
}

async function loadLogs() {
  const container = document.getElementById('logsContainer');
  container.textContent = 'Loading...';
  try {
    const { logs } = await window.api.adminApi({
      method: 'get',
      url: '/api/admin/logs'
    });
    container.innerHTML = '';
    logs.forEach((log) => {
      const div = document.createElement('div');
      div.className = 'status';
      div.textContent = `[${new Date(log.createdAt).toLocaleString()}] ${log.action} (${
        log.licensePlainId || '-'
      })`;
      container.appendChild(div);
    });
  } catch (e) {
    container.textContent = 'Failed to load.';
  }
}

// Restore session if exists
(async () => {
  try {
    const session = await window.api.getSession();
    if (session.license) {
      setupClientUI(session.license);
      showView('clientDashboard');
    }
    if (session.adminToken) {
      document.getElementById('adminNav').style.display = 'block';
      loadAdminDashboard();
    }
  } catch {}
})();

