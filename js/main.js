/* ============================================================
   ATLAS CRM — shared interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Password show/hide toggle ---------- */
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-toggle-password'));
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.querySelector('.icon-eye').style.display = isHidden ? 'none' : 'block';
      btn.querySelector('.icon-eye-off').style.display = isHidden ? 'block' : 'none';
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- Generic field validation ---------- */
  function setError(field, message) {
    field.classList.add('has-error');
    const errEl = field.querySelector('.field-error');
    if (errEl && message) errEl.textContent = message;
  }
  function clearError(field) {
    field.classList.remove('has-error');
  }
  document.querySelectorAll('.input').forEach((input) => {
    input.addEventListener('input', () => {
      const field = input.closest('.field');
      if (field) clearError(field);
    });
  });

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  /* ---------- Login form ---------- */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const email = document.getElementById('login-email');
      const password = document.getElementById('login-password');

      const emailField = email.closest('.field');
      const passField = password.closest('.field');

      if (!email.value.trim()) {
        setError(emailField, 'Enter your work email.');
        valid = false;
      } else if (!isValidEmail(email.value)) {
        setError(emailField, 'That email address looks incomplete.');
        valid = false;
      } else {
        clearError(emailField);
      }

      if (!password.value) {
        setError(passField, 'Enter your password.');
        valid = false;
      } else {
        clearError(passField);
      }

      if (!valid) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Signing in…';
      btn.disabled = true;
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 650);
    });
  }

  /* ---------- Forgot password form ---------- */
  const forgotForm = document.getElementById('forgot-form');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email');
      const emailField = email.closest('.field');

      if (!email.value.trim()) {
        setError(emailField, 'Enter the email tied to your workspace.');
        return;
      }
      if (!isValidEmail(email.value)) {
        setError(emailField, 'That email address looks incomplete.');
        return;
      }
      clearError(emailField);

      document.getElementById('forgot-form-state').style.display = 'none';
      const successEl = document.getElementById('forgot-success');
      successEl.querySelector('#sent-to-email').textContent = email.value.trim();
      successEl.style.display = 'flex';
    });
  }

  /* ---------- Sidebar (mobile off-canvas) ---------- */
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  const menuToggle = document.querySelector('.menu-toggle');
  const sidebarClose = document.querySelector('.sidebar-close');

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  }
  if (menuToggle) menuToggle.addEventListener('click', openSidebar);
  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (overlay) overlay.addEventListener('click', closeSidebar);

  /* ---------- Dropdowns (notifications + profile) ---------- */
  const dropdowns = document.querySelectorAll('.dropdown');
  dropdowns.forEach((dd) => {
    const trigger = dd.querySelector('[data-dropdown-trigger]');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dd.classList.contains('open');
      dropdowns.forEach((other) => other.classList.remove('open'));
      if (!isOpen) dd.classList.add('open');
    });
  });
  document.addEventListener('click', () => {
    dropdowns.forEach((dd) => dd.classList.remove('open'));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdowns.forEach((dd) => dd.classList.remove('open'));
      closeSidebar();
    }
  });

  /* ---------- Revenue chart (UI only, animated, with period toggle) ---------- */
  const chartSvg = document.getElementById('revenue-chart');
  if (chartSvg) {
    const datasets = {
      weekly:  { labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], bars:[38,52,46,61,58,70,64], line:[44,48,50,55,57,62,63] },
      monthly: { labels:['Jan','Feb','Mar','Apr','May','Jun'],       bars:[42,55,49,68,61,78],     line:[46,50,52,58,60,67] },
      yearly:  { labels:['2021','2022','2023','2024','2025','2026'],bars:[30,44,53,62,71,82],      line:[33,40,47,54,62,70] }
    };

    const W = 640, H = 240, padL = 8, padR = 8, padB = 28, padT = 10;
    const barsGroup = chartSvg.querySelector('#chart-bars');
    const lineGroup = chartSvg.querySelector('#chart-line');
    const labelsGroup = chartSvg.querySelector('#chart-labels');
    const tooltip = document.getElementById('chart-tooltip');
    const wrap = chartSvg.closest('.chart-pos-wrap');

    function render(key) {
      const data = datasets[key];
      const n = data.labels.length;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const slot = plotW / n;
      const barW = Math.min(34, slot * 0.42);
      const max = 90;

      barsGroup.innerHTML = '';
      labelsGroup.innerHTML = '';
      const points = [];

      data.bars.forEach((v, i) => {
        const cx = padL + slot * i + slot / 2;
        const barH = (v / max) * plotH;
        const x = cx - barW / 2;
        const y = padT + plotH - barH;

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('class', 'bar-rect');
        rect.setAttribute('x', x.toFixed(1));
        rect.setAttribute('width', barW.toFixed(1));
        rect.setAttribute('rx', 6);
        rect.setAttribute('data-value', v);
        rect.setAttribute('data-label', data.labels[i]);
        rect.setAttribute('y', (padT + plotH).toFixed(1));
        rect.setAttribute('height', '0');
        barsGroup.appendChild(rect);
        requestAnimationFrame(() => {
          rect.style.transition = `y .6s var(--ease) ${i * 0.05}s, height .6s var(--ease) ${i * 0.05}s`;
          rect.setAttribute('y', y.toFixed(1));
          rect.setAttribute('height', barH.toFixed(1));
        });

        rect.addEventListener('mouseenter', () => showTip(rect, cx, y));
        rect.addEventListener('mouseleave', hideTip);

        const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        lbl.setAttribute('x', cx.toFixed(1));
        lbl.setAttribute('y', H - 6);
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('class', 'chart-axis-label');
        lbl.textContent = data.labels[i];
        labelsGroup.appendChild(lbl);

        const ly = padT + plotH - (data.line[i] / max) * plotH;
        points.push([cx, ly]);
      });

      const pathD = points.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
      lineGroup.innerHTML = `
        <path class="chart-line-path" d="${pathD}" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
        ${points.map((p) => `<circle class="chart-line-dot" cx="${p[0]}" cy="${p[1]}" r="4.5" stroke-width="2.5"></circle>`).join('')}
      `;
      const path = lineGroup.querySelector('path');
      const len = path.getTotalLength();
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      requestAnimationFrame(() => {
        path.style.transition = 'stroke-dashoffset 1s var(--ease) .15s';
        path.style.strokeDashoffset = '0';
      });
    }

    function showTip(rect, cx, y) {
      const value = rect.getAttribute('data-value');
      const label = rect.getAttribute('data-label');
      tooltip.textContent = `${label} · $${value}k`;
      const bounds = wrap.getBoundingClientRect();
      const svgBounds = chartSvg.getBoundingClientRect();
      const scale = svgBounds.width / W;
      tooltip.style.left = `${(cx * scale)}px`;
      tooltip.style.top = `${(y * (svgBounds.height / H))}px`;
      tooltip.classList.add('show');
    }
    function hideTip() {
      tooltip.classList.remove('show');
    }

    render('monthly');

    document.querySelectorAll('[data-chart-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-chart-period]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render(btn.getAttribute('data-chart-period'));
      });
    });
  }

});

/* ---------- Day 2: table search + filter (client-side demo) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  function wireCombinedFilter(table, searchIds, selectConfigs) {
    if (!table) return;
    const searchEls = searchIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const selects = selectConfigs
      .map((cfg) => ({ el: document.getElementById(cfg.id), col: cfg.col }))
      .filter((s) => s.el);

    function applyFilters(sourceEl) {
      const q = (sourceEl && sourceEl.value !== undefined ? sourceEl.value : (searchEls[0] ? searchEls[0].value : '')).trim().toLowerCase();
      // keep all search boxes for this table in sync
      searchEls.forEach((el) => { if (el !== sourceEl) el.value = q; });

      const rows = Array.from(table.querySelectorAll('tbody tr'));
      rows.forEach((row) => {
        const cells = row.querySelectorAll('td');
        let matches = true;

        if (q && !row.textContent.toLowerCase().includes(q)) matches = false;

        selects.forEach((s) => {
          const val = s.el.value.trim().toLowerCase();
          if (!val) return;
          const cellText = (cells[s.col] ? cells[s.col].textContent : '').trim().toLowerCase();
          if (cellText !== val) matches = false;
        });

        row.style.display = matches ? '' : 'none';
      });

      const visibleCount = Array.from(table.querySelectorAll('tbody tr')).filter((r) => r.style.display !== 'none').length;
      const info = table.closest('.table-card')?.querySelector('.pagination-info');
      if (info) {
        const noun = table.id === 'lead-table' ? 'leads' : 'customers';
        info.innerHTML = `Showing <b>${visibleCount}</b> matching ${noun} on this page`;
      }
    }

    searchEls.forEach((el) => el.addEventListener('input', () => applyFilters(el)));
    selects.forEach((s) => s.el.addEventListener('change', () => applyFilters()));
  }

  const customerSearchIds = ['customer-search'];
  const leadSearchIds = ['lead-search'];
  const topbarSearch = document.querySelector('.topbar .search-box input');
  if (topbarSearch) {
    if (document.getElementById('customer-table')) { topbarSearch.id = topbarSearch.id || 'topbar-search-customers'; customerSearchIds.push(topbarSearch.id); }
    if (document.getElementById('lead-table')) { topbarSearch.id = topbarSearch.id || 'topbar-search-leads'; leadSearchIds.push(topbarSearch.id); }
  }

  wireCombinedFilter(document.getElementById('customer-table'), customerSearchIds, [
    { id: 'filter-status', col: 4 },
    { id: 'filter-segment', col: 3 },
  ]);
  wireCombinedFilter(document.getElementById('lead-table'), leadSearchIds, [
    { id: 'filter-stage', col: 4 },
    { id: 'filter-owner', col: 5 },
  ]);

  /* select-all checkbox */
  const selectAll = document.getElementById('select-all-customers');
  if (selectAll) {
    selectAll.addEventListener('change', () => {
      document.querySelectorAll('#customer-table tbody .checkbox-cell input').forEach((cb) => {
        cb.checked = selectAll.checked;
      });
    });
  }

  /* tag input: add tag on enter */
  document.querySelectorAll('.tag-input').forEach((wrap) => {
    const input = wrap.querySelector('input');
    if (!input) return;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        e.preventDefault();
        const pill = document.createElement('span');
        pill.className = 'tag-pill';
        pill.innerHTML = `${input.value.trim()} <button type="button">×</button>`;
        pill.querySelector('button').addEventListener('click', () => pill.remove());
        wrap.insertBefore(pill, input);
        input.value = '';
      }
    });
  });
  document.querySelectorAll('.tag-pill button').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.tag-pill').remove());
  });

  /* filter chip remove */
  document.querySelectorAll('.filter-chip button').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.filter-chip').remove());
  });

  /* profile tabs (visual only) */
  document.querySelectorAll('.profile-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      tab.closest('.profile-tabs').querySelectorAll('.profile-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  /* pagination buttons (visual only) */
  document.querySelectorAll('.pagination-controls .page-btn:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bar = btn.closest('.pagination-controls');
      if (!/^\d+$/.test(btn.textContent.trim())) return;
      bar.querySelectorAll('.page-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});

/* ============================================================
   localStorage-backed "Add Customer" / "Add Lead" persistence
   (UI-only demo storage — simulates a real save without a backend)
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  const CUSTOMERS_KEY = 'atlas_crm_customers';
  const LEADS_KEY = 'atlas_crm_leads';

  function readStore(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
  function writeStore(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) { /* storage unavailable */ }
  }
  function initials(name) {
    return name.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '??';
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function gradientFor(seed) {
    const palettes = [
      ['var(--blue-500)', 'var(--violet-500)'],
      ['var(--teal-500)', 'var(--blue-500)'],
      ['var(--amber-500)', 'var(--coral-500)'],
      ['var(--violet-500)', 'var(--blue-600)'],
      ['var(--blue-600)', 'var(--teal-500)'],
      ['var(--coral-500)', 'var(--amber-500)'],
    ];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % palettes.length;
    const [a, b] = palettes[Math.abs(hash) % palettes.length];
    return `linear-gradient(135deg,${a},${b})`;
  }

  /* ---------- ADD CUSTOMER FORM ---------- */
  const addCustomerForm = document.getElementById('add-customer-form');
  if (addCustomerForm) {
    addCustomerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameField = document.getElementById('c-name');
      const emailField = document.getElementById('c-email');
      let valid = true;

      [nameField, emailField].forEach((input) => {
        const field = input.closest('.field');
        if (!input.value.trim()) {
          field.classList.add('has-error');
          const err = field.querySelector('.field-error');
          if (err) err.textContent = 'This field is required.';
          valid = false;
        } else {
          field.classList.remove('has-error');
        }
      });
      if (!valid) {
        nameField.closest('.form-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const name = nameField.value.trim();
      const company = document.getElementById('c-company').value.trim() || '—';
      const email = emailField.value.trim();
      const segment = document.getElementById('c-segment').value;
      const status = document.getElementById('c-status').value;
      const owner = document.getElementById('c-owner').value;
      const ltvRaw = parseFloat(document.getElementById('c-ltv').value);
      const ltv = isNaN(ltvRaw) ? 0 : ltvRaw;

      const customers = readStore(CUSTOMERS_KEY);
      customers.unshift({
        id: 'c_' + Date.now(),
        name, company, email, segment, status, owner, ltv,
        avatarInitials: initials(name),
        avatarGradient: gradientFor(name),
        createdAt: Date.now(),
      });
      writeStore(CUSTOMERS_KEY, customers);

      window.location.href = 'customer-list.html?added=1';
    });
  }

  /* ---------- ADD LEAD FORM ---------- */
  const addLeadForm = document.getElementById('add-lead-form');
  if (addLeadForm) {
    addLeadForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameField = document.getElementById('l-name');
      const emailField = document.getElementById('l-email');
      let valid = true;

      [nameField, emailField].forEach((input) => {
        const field = input.closest('.field');
        if (!input.value.trim()) {
          field.classList.add('has-error');
          const err = field.querySelector('.field-error');
          if (err) err.textContent = 'This field is required.';
          valid = false;
        } else {
          field.classList.remove('has-error');
        }
      });
      if (!valid) {
        nameField.closest('.form-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const name = nameField.value.trim();
      const company = document.getElementById('l-company').value.trim() || '—';
      const email = emailField.value.trim();
      const source = document.getElementById('l-source').value;
      const stage = document.getElementById('l-stage').value;
      const owner = document.getElementById('l-owner').value;
      const valueRaw = parseFloat(document.getElementById('l-value').value);
      const value = isNaN(valueRaw) ? 0 : valueRaw;

      const leads = readStore(LEADS_KEY);
      leads.unshift({
        id: 'l_' + Date.now(),
        name, company, email, source, stage, owner, value,
        avatarInitials: initials(name),
        avatarGradient: gradientFor(name),
        createdAt: Date.now(),
      });
      writeStore(LEADS_KEY, leads);

      window.location.href = 'lead-management.html?added=1';
    });
  }

  /* ---------- RENDER STORED CUSTOMERS INTO TABLE ---------- */
  const customerTable = document.getElementById('customer-table');
  if (customerTable) {
    const customers = readStore(CUSTOMERS_KEY);
    const tbody = customerTable.querySelector('tbody');
    const statusBadgeClass = { Active: 'badge-active', Inactive: 'badge-inactive' };

    customers.forEach((c) => {
      const tr = document.createElement('tr');
      tr.className = 'row-new-entry';
      tr.innerHTML = `
        <td class="checkbox-cell"><input type="checkbox"></td>
        <td>
          <a href="customer-profile.html" class="cell-person">
            <span class="cell-avatar" style="background:${c.avatarGradient};">${escapeHtml(c.avatarInitials)}</span>
            <span class="meta"><span class="name">${escapeHtml(c.name)}</span><span class="sub">${escapeHtml(c.email)}</span></span>
          </a>
        </td>
        <td>${escapeHtml(c.company)}</td>
        <td>${escapeHtml(c.segment)}</td>
        <td><span class="badge ${statusBadgeClass[c.status] || 'badge-active'}">${escapeHtml(c.status)}</span></td>
        <td class="cell-muted">${escapeHtml(c.owner)}</td>
        <td class="cell-mono">$${Number(c.ltv).toLocaleString()}</td>
        <td>
          <div class="row-actions">
            <a class="action-btn" href="customer-profile.html" title="View"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></a>
            <button class="action-btn" title="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></svg></button>
            <button class="action-btn danger" title="Delete" data-remove-customer="${c.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/></svg></button>
          </div>
        </td>
      `;
      tbody.insertBefore(tr, tbody.firstChild);
    });

    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-customer]');
      if (!btn) return;
      const id = btn.getAttribute('data-remove-customer');
      const remaining = readStore(CUSTOMERS_KEY).filter((c) => c.id !== id);
      writeStore(CUSTOMERS_KEY, remaining);
      btn.closest('tr').remove();
    });

    if (new URLSearchParams(window.location.search).get('added') === '1' && customers.length) {
      const banner = document.createElement('div');
      banner.className = 'alert alert-success';
      banner.style.marginBottom = '0';
      banner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg><div><strong>Customer added.</strong> ${escapeHtml(customers[0].name)} now appears at the top of the table.</div>`;
      customerTable.closest('.table-card').insertAdjacentElement('beforebegin', banner);
    }
  }

  /* ---------- RENDER STORED LEADS INTO TABLE ---------- */
  const leadTable = document.getElementById('lead-table');
  if (leadTable) {
    const leads = readStore(LEADS_KEY);
    const tbody = leadTable.querySelector('tbody');
    const stageBadgeClass = {
      New: 'badge-new', Qualified: 'badge-qualified', Negotiation: 'badge-negotiation',
      Won: 'badge-won', Lost: 'badge-lost',
    };

    leads.forEach((l) => {
      const tr = document.createElement('tr');
      tr.className = 'row-new-entry';
      tr.innerHTML = `
        <td class="checkbox-cell"><input type="checkbox"></td>
        <td>
          <div class="cell-person">
            <span class="cell-avatar" style="background:${l.avatarGradient};">${escapeHtml(l.avatarInitials)}</span>
            <span class="meta"><span class="name">${escapeHtml(l.name)}</span><span class="sub">${escapeHtml(l.email)}</span></span>
          </div>
        </td>
        <td>${escapeHtml(l.company)}</td>
        <td class="cell-muted">${escapeHtml(l.source)}</td>
        <td><span class="badge ${stageBadgeClass[l.stage] || 'badge-new'}">${escapeHtml(l.stage)}</span></td>
        <td class="cell-muted">${escapeHtml(l.owner)}</td>
        <td class="cell-mono">$${Number(l.value).toLocaleString()}</td>
        <td>
          <div class="row-actions">
            <button class="action-btn" title="View"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>
            <button class="action-btn" title="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></svg></button>
            <button class="action-btn danger" title="Delete" data-remove-lead="${l.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/></svg></button>
          </div>
        </td>
      `;
      tbody.insertBefore(tr, tbody.firstChild);
    });

    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-lead]');
      if (!btn) return;
      const id = btn.getAttribute('data-remove-lead');
      const remaining = readStore(LEADS_KEY).filter((l) => l.id !== id);
      writeStore(LEADS_KEY, remaining);
      btn.closest('tr').remove();
    });

    if (new URLSearchParams(window.location.search).get('added') === '1' && leads.length) {
      const banner = document.createElement('div');
      banner.className = 'alert alert-success';
      banner.style.marginBottom = '0';
      banner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg><div><strong>Lead added.</strong> ${escapeHtml(leads[0].name)} now appears at the top of the table.</div>`;
      leadTable.closest('.table-card').insertAdjacentElement('beforebegin', banner);
    }
  }

});

/* ===== GLOBAL TOPBAR SEARCH (non-table pages) ===== */
document.addEventListener('DOMContentLoaded', () => {
  const topbarInput = document.querySelector('.topbar .search-box input');
  if (!topbarInput) return;
  if (document.getElementById('customer-table') || document.getElementById('lead-table')) return;
  topbarInput.addEventListener('input', function() {
    const q = this.value.trim().toLowerCase();
    document.querySelectorAll('.emp-card,.task-card,.meeting-card,.notif-page-item,.timeline-item').forEach(el => {
      el.style.display = (!q || el.textContent.toLowerCase().includes(q)) ? '' : 'none';
    });
  });
});

/* ===== DAY 5 GLOBAL ENHANCEMENTS ===== */

/* Export to CSV */
function exportToCSV() {
  const table = document.querySelector('.data-table');
  if (!table) { alert('Nothing to export.'); return; }
  const rows = Array.from(table.querySelectorAll('tr'));
  const csv = rows.map(row =>
    Array.from(row.querySelectorAll('th,td'))
      .map(cell => '"' + cell.textContent.trim().replace(/"/g,'""') + '"')
      .join(',')
  ).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'atlas-crm-export.csv'; a.click();
}

/* Global topbar search for non-table pages */
document.addEventListener('DOMContentLoaded', () => {
  const ti = document.querySelector('.topbar .search-box input');
  if (!ti) return;
  const hasTable = document.getElementById('customer-table') || document.getElementById('lead-table');
  if (hasTable) return;
  ti.addEventListener('input', function() {
    const q = this.value.trim().toLowerCase();
    document.querySelectorAll('.emp-card,.task-card,.meeting-card,.notif-page-item').forEach(el => {
      el.style.display = (!q || el.textContent.toLowerCase().includes(q)) ? '' : 'none';
    });
  });
});

/* Settings tabs */
document.addEventListener('DOMContentLoaded', () => {
  const navItems = document.querySelectorAll('.settings-nav-item[data-tab]');
  if (!navItems.length) return;
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      navItems.forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      document.querySelectorAll('.settings-tab-content').forEach(t => t.style.display = 'none');
      const tab = document.getElementById('tab-' + this.dataset.tab);
      if (tab) tab.style.display = 'block';
    });
  });
});

/* Profile inline edit */
document.addEventListener('DOMContentLoaded', () => {
  const editBtn = document.getElementById('profile-edit-btn');
  const saveBtn = document.getElementById('profile-save-btn');
  const cancelBtn = document.getElementById('profile-cancel-btn');
  if (!editBtn) return;
  const fields = document.querySelectorAll('.profile-editable');
  editBtn.addEventListener('click', () => {
    fields.forEach(f => {
      const val = f.textContent.trim();
      const inp = document.createElement('input');
      inp.className = 'input'; inp.value = val; inp.style.marginTop = '4px';
      f.dataset.orig = val; f.textContent = ''; f.appendChild(inp);
    });
    editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'inline-flex';
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';
  });
  if (saveBtn) saveBtn.addEventListener('click', () => {
    fields.forEach(f => {
      const inp = f.querySelector('input');
      f.textContent = inp ? inp.value : f.textContent;
    });
    editBtn.style.display = 'inline-flex';
    saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';
    const b = document.createElement('div'); b.className = 'alert alert-success'; b.style.marginBottom='0';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg><div><strong>Profile updated.</strong></div>';
    document.querySelector('.page-content').insertAdjacentElement('afterbegin', b);
    setTimeout(() => b.remove(), 3000);
  });
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    fields.forEach(f => { f.textContent = f.dataset.orig || ''; });
    editBtn.style.display = 'inline-flex';
    saveBtn.style.display = 'none';
    cancelBtn.style.display = 'none';
  });
});
