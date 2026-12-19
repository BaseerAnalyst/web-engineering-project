/* =========================================================================
       GLOBAL HELPERS, LOCALSTORAGE & NAVIGATION
       ========================================================================= */
    const STORAGE_KEYS = {
      appointments: 'we_s6_appointments_v1',
      cart: 'we_s6_cart_v1',
      attendance: 'we_s6_attendance_v1'
    };

    function getLocalDateYYYYMMDD() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function showToast(msg) {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = msg;
      container.appendChild(el);
      setTimeout(() => { el.remove(); }, 2800);
    }

    function setAlert(elId, type, html) {
      const el = document.getElementById(elId);
      if (!el) return;
      el.className = `alert alert-${type}`;
      el.innerHTML = html;
    }

    function clearAlert(elId) {
      const el = document.getElementById(elId);
      if (!el) return;
      el.className = 'hidden';
      el.innerHTML = '';
    }

    function formatPKR(num) {
      return `PKR ${Number(num || 0).toLocaleString('en-PK')}`;
    }

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, s => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[s]));
    }

    /* Navigation Tabs & Mobile Hamburger */
    const portalNav = document.getElementById('portal-nav');
    const hamburgerBtn = document.getElementById('hamburger-btn');

    function switchView(viewName) {
      document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
      const target = document.getElementById(`view-${viewName}`);
      if (target) target.classList.add('active');

      document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.nav === viewName);
      });

      portalNav.classList.remove('open');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (viewName === 'task2') updateViewportBadge();
    }

    document.addEventListener('click', (e) => {
      const navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        e.preventDefault();
        switchView(navTrigger.dataset.nav);
      }
    });

    hamburgerBtn.addEventListener('click', () => {
      const isOpen = portalNav.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    /* Reset Demo Data */
    function resetAllDemoData() {
      localStorage.removeItem(STORAGE_KEYS.appointments);
      localStorage.removeItem(STORAGE_KEYS.cart);
      localStorage.removeItem(STORAGE_KEYS.attendance);
      initTask1Data();
      initTask2Data();
      initTask3Data();
      showToast('Demo data reset to original seeded state.');
    }

    document.getElementById('btn-reset-demo').addEventListener('click', resetAllDemoData);
    document.getElementById('btn-reset-demo-inline').addEventListener('click', resetAllDemoData);

    /* =========================================================================
       TASK 1: ONLINE HOSPITAL APPOINTMENT SYSTEM
       ========================================================================= */
    const DOCTORS_BY_DEPT = {
      'Cardiology': ['Dr. Tariq Mehmood (09:00 AM – 01:00 PM)', 'Dr. Hina Javed (02:00 PM – 06:00 PM)'],
      'Neurology': ['Dr. Kamran Siddiqui (10:00 AM – 02:00 PM)', 'Dr. Sana Farooq (03:00 PM – 07:00 PM)'],
      'Orthopedics': ['Dr. Bilal Qureshi (09:30 AM – 01:30 PM)', 'Dr. Usman Anwar (04:00 PM – 08:00 PM)'],
      'Dermatology': ['Dr. Maham Raza (11:00 AM – 03:00 PM)', 'Dr. Nadia Khan (03:30 PM – 07:30 PM)'],
      'Pediatrics': ['Dr. Faisal Iqbal (08:30 AM – 12:30 PM)', 'Dr. Sadia Malik (02:00 PM – 06:00 PM)'],
      'General Medicine': ['Dr. Salman Ahmed (09:00 AM – 05:00 PM)', 'Dr. Ayesha Noor (10:00 AM – 04:00 PM)']
    };

    let appointments = [];

    function initTask1Data() {
      const today = getLocalDateYYYYMMDD();
      const dateInput = document.getElementById('appt-date');
      dateInput.min = today;
      if (!dateInput.value) dateInput.value = today;

      const saved = localStorage.getItem(STORAGE_KEYS.appointments);
      if (saved) {
        appointments = JSON.parse(saved);
      } else {
        appointments = [
          {
            ref: 'SC-1041',
            name: 'Zainab Fatima',
            phone: '0300-4521890',
            email: 'zainab.f@example.com',
            dept: 'Cardiology',
            doctor: 'Dr. Tariq Mehmood (09:00 AM – 01:00 PM)',
            date: today,
            history: 'Routine ECG follow-up and blood pressure review.'
          }
        ];
        localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
      }
      renderAppointments();
    }

    const deptSelect = document.getElementById('dept-select');
    const doctorSelect = document.getElementById('doctor-select');
    const historyInput = document.getElementById('medical-history');
    const historyCounter = document.getElementById('history-counter');

    deptSelect.addEventListener('change', () => {
      const dept = deptSelect.value;
      doctorSelect.innerHTML = '';
      if (!dept || !DOCTORS_BY_DEPT[dept]) {
        doctorSelect.disabled = true;
        doctorSelect.innerHTML = '<option value="">-- Select a department first --</option>';
      } else {
        doctorSelect.disabled = false;
        doctorSelect.innerHTML = '<option value="">-- Select Doctor --</option>' +
          DOCTORS_BY_DEPT[dept].map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      }
      validateT1Field('dept-select');
    });

    historyInput.addEventListener('input', () => {
      historyCounter.textContent = `${historyInput.value.length} / 400`;
    });

    function setFieldError(id, msg) {
      const input = document.getElementById(id);
      const err = document.getElementById(`err-${id}`);
      if (msg) {
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        if (err) err.textContent = msg;
        return false;
      } else {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        if (err) err.textContent = '';
        return true;
      }
    }

    function validateT1Field(id) {
      const val = document.getElementById(id).value.trim();
      const today = getLocalDateYYYYMMDD();

      if (id === 'patient-name') {
        if (!val) return setFieldError(id, 'Patient full name is required.');
        if (val.length < 3) return setFieldError(id, 'Name must be at least 3 characters.');
        if (!/^[A-Za-z\s.'-]+$/.test(val)) return setFieldError(id, 'Name may only contain letters and spaces.');
        return setFieldError(id, '');
      }
      if (id === 'patient-phone') {
        if (!val) return setFieldError(id, 'Contact number is required.');
        const phoneRegex = /^(\+923\d{9}|03\d{2}-?\d{7})$/;
        if (!phoneRegex.test(val)) {
          return setFieldError(id, 'Enter a valid Pakistani number (e.g., 0300-1234567, 03001234567, or +923001234567).');
        }
        return setFieldError(id, '');
      }
      if (id === 'patient-email') {
        if (!val) return setFieldError(id, 'Email address is required.');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(val)) return setFieldError(id, 'Enter a valid email address (e.g., name@domain.com).');
        return setFieldError(id, '');
      }
      if (id === 'dept-select') {
        return val ? setFieldError(id, '') : setFieldError(id, 'Please select a medical department.');
      }
      if (id === 'doctor-select') {
        return val ? setFieldError(id, '') : setFieldError(id, 'Please select a doctor.');
      }
      if (id === 'appt-date') {
        if (!val) return setFieldError(id, 'Appointment date is required.');
        if (val < today) return setFieldError(id, 'Appointment date cannot be in the past.');
        return setFieldError(id, '');
      }
      return true;
    }

    ['patient-name', 'patient-phone', 'patient-email', 'doctor-select', 'appt-date'].forEach(id => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => validateT1Field(id));
      el.addEventListener('change', () => validateT1Field(id));
    });

    document.getElementById('hospital-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = ['patient-name', 'patient-phone', 'patient-email', 'dept-select', 'doctor-select', 'appt-date'];
      const results = fields.map(f => validateT1Field(f));
      if (results.includes(false)) {
        setAlert('t1-alert', 'error', '<strong>Please fix the highlighted fields</strong> before confirming your appointment.');
        return;
      }

      const ref = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
      const booking = {
        ref,
        name: document.getElementById('patient-name').value.trim(),
        phone: document.getElementById('patient-phone').value.trim(),
        email: document.getElementById('patient-email').value.trim(),
        dept: deptSelect.value,
        doctor: doctorSelect.value,
        date: document.getElementById('appt-date').value,
        history: historyInput.value.trim() || 'None provided.'
      };

      appointments.unshift(booking);
      localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
      renderAppointments();

      setAlert('t1-alert', 'success', `<strong>Appointment Confirmed!</strong> Reference ID: <code>${ref}</code> for <strong>${escapeHtml(booking.name)}</strong> with ${escapeHtml(booking.doctor)} on <strong>${booking.date}</strong>.`);
      e.target.reset();
      doctorSelect.disabled = true;
      doctorSelect.innerHTML = '<option value="">-- Select a department first --</option>';
      document.getElementById('appt-date').value = getLocalDateYYYYMMDD();
      historyCounter.textContent = '0 / 400';
      showToast(`Appointment ${ref} booked!`);
    });

    document.getElementById('btn-clear-t1').addEventListener('click', () => {
      document.getElementById('hospital-form').reset();
      ['patient-name', 'patient-phone', 'patient-email', 'dept-select', 'doctor-select', 'appt-date'].forEach(id => setFieldError(id, ''));
      doctorSelect.disabled = true;
      doctorSelect.innerHTML = '<option value="">-- Select a department first --</option>';
      document.getElementById('appt-date').value = getLocalDateYYYYMMDD();
      historyCounter.textContent = '0 / 400';
      clearAlert('t1-alert');
    });

    function renderAppointments() {
      const list = document.getElementById('appointments-list');
      document.getElementById('appt-count').textContent = `${appointments.length} Booking${appointments.length === 1 ? '' : 's'}`;
      if (!appointments.length) {
        list.innerHTML = '<p style="font-size:0.86rem; color:var(--text-subtle);">No appointments booked yet. Fill the form to create one.</p>';
        return;
      }
      list.innerHTML = appointments.map(a => `
        <div class="appointment-item" data-ref="${escapeHtml(a.ref)}">
          <div class="appointment-item-head">
            <div>
              <strong>${escapeHtml(a.name)}</strong>
              <span class="badge badge-indigo mono" style="margin-left:0.3rem;">${escapeHtml(a.ref)}</span>
            </div>
            <button type="button" class="btn btn-danger-outline btn-sm" data-cancel-ref="${escapeHtml(a.ref)}">Cancel</button>
          </div>
          <div class="appointment-meta">
            <div><strong>${escapeHtml(a.dept)}</strong> · ${escapeHtml(a.doctor)}</div>
            <div>Date: <strong>${escapeHtml(a.date)}</strong> · Phone: ${escapeHtml(a.phone)}</div>
            <div>Email: ${escapeHtml(a.email)}</div>
            <div>Concerns: ${escapeHtml(a.history)}</div>
          </div>
        </div>
      `).join('');
    }

    // Event delegation for Cancel Appointment buttons
    document.getElementById('appointments-list').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cancel-ref]');
      if (!btn) return;
      const ref = btn.dataset.cancelRef;
      appointments = appointments.filter(a => a.ref !== ref);
      localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
      renderAppointments();
      showToast(`Cancelled booking ${ref}.`);
    });

    /* =========================================================================
       TASK 2: RESPONSIVE ONLINE SHOPPING WEBSITE ("BazaarGrid PK")
       ========================================================================= */
    const PRODUCTS = [
      {
        id: 'P1', title: 'Wireless Headphones', category: 'Electronics', price: 4850, rating: '4.8',
        bg: 'linear-gradient(135deg,#e0e7ff,#c7d2fe)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><path d="M40 68v-8a40 40 0 0 1 80 0v8" fill="none" stroke="#312e81" stroke-width="8" stroke-linecap="round"/><rect x="30" y="60" width="22" height="36" rx="8" fill="#4f46e5"/><rect x="108" y="60" width="22" height="36" rx="8" fill="#4f46e5"/><rect x="46" y="64" width="6" height="28" rx="3" fill="#a5b4fc"/><rect x="108" y="64" width="6" height="28" rx="3" fill="#a5b4fc"/></svg>`
      },
      {
        id: 'P2', title: 'Minimalist Backpack', category: 'Accessories', price: 3200, rating: '4.6',
        bg: 'linear-gradient(135deg,#ccfbf1,#99f6e4)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><path d="M64 30a16 16 0 0 1 32 0" fill="none" stroke="#0f766e" stroke-width="6"/><rect x="46" y="30" width="68" height="72" rx="16" fill="#0d9488"/><rect x="58" y="62" width="44" height="26" rx="6" fill="#5eead4"/><line x1="66" y1="48" x2="94" y2="48" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`
      },
      {
        id: 'P3', title: 'Mechanical Keyboard', category: 'Electronics', price: 6900, rating: '4.9',
        bg: 'linear-gradient(135deg,#f1f5f9,#cbd5e1)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="34" width="124" height="54" rx="10" fill="#1e293b"/><rect x="28" y="44" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="46" y="44" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="64" y="44" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="82" y="44" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="100" y="44" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="118" y="44" width="14" height="10" rx="2" fill="#6366f1"/><rect x="28" y="60" width="22" height="10" rx="2" fill="#0d9488"/><rect x="54" y="60" width="52" height="10" rx="2" fill="#f8fafc"/><rect x="110" y="60" width="22" height="10" rx="2" fill="#0d9488"/></svg>`
      },
      {
        id: 'P4', title: 'Ceramic Coffee Mug', category: 'Home', price: 950, rating: '4.7',
        bg: 'linear-gradient(135deg,#fef3c7,#fde68a)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><path d="M104 48h10a14 14 0 0 1 0 28h-10" fill="none" stroke="#92400e" stroke-width="7"/><path d="M46 38h58v44a18 18 0 0 1-18 18H64a18 18 0 0 1-18-18V38z" fill="#b45309"/><path d="M64 24c0-6 6-6 6-12M78 24c0-6 6-6 6-12" stroke="#d97706" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`
      },
      {
        id: 'P5', title: 'Running Sneakers', category: 'Apparel', price: 5400, rating: '4.7',
        bg: 'linear-gradient(135deg,#fee2e2,#fecaca)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><path d="M26 78c18 0 28-32 42-32 10 0 14 16 28 16h24c10 0 16 8 16 16v8H26v-8z" fill="#dc2626"/><rect x="26" y="80" width="110" height="10" rx="4" fill="#fff"/><line x1="68" y1="54" x2="80" y2="62" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`
      },
      {
        id: 'P6', title: 'Smart Watch', category: 'Electronics', price: 7800, rating: '4.8',
        bg: 'linear-gradient(135deg,#dbeafe,#bfdbfe)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect x="64" y="14" width="32" height="22" rx="4" fill="#1e3a8a"/><rect x="64" y="84" width="32" height="22" rx="4" fill="#1e3a8a"/><rect x="50" y="30" width="60" height="60" rx="14" fill="#0f172a"/><rect x="56" y="36" width="48" height="48" rx="10" fill="#2563eb"/><polyline points="80,46 80,60 92,66" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`
      },
      {
        id: 'P7', title: 'Cotton Hoodie', category: 'Apparel', price: 2950, rating: '4.5',
        bg: 'linear-gradient(135deg,#dcfce7,#bbf7d0)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><path d="M52 34l16-12h24l16 12 22 22-14 14-10-10v40H54V60L44 70 30 56l22-22z" fill="#15803d"/><circle cx="80" cy="36" r="10" fill="#86efac"/></svg>`
      },
      {
        id: 'P8', title: 'Desk LED Lamp', category: 'Home', price: 2450, rating: '4.6',
        bg: 'linear-gradient(135deg,#f3e8ff,#e9d5ff)',
        svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect x="52" y="92" width="56" height="10" rx="5" fill="#581c87"/><line x1="80" y1="92" x2="58" y2="56" stroke="#6b21a8" stroke-width="6" stroke-linecap="round"/><line x1="58" y1="56" x2="92" y2="36" stroke="#6b21a8" stroke-width="6" stroke-linecap="round"/><polygon points="82,28 112,42 96,52" fill="#9333ea"/></svg>`
      }
    ];

    let cart = [];
    let activeCategory = 'All';

    function initTask2Data() {
      const saved = localStorage.getItem(STORAGE_KEYS.cart);
      if (saved) {
        cart = JSON.parse(saved);
      } else {
        cart = [{ id: 'P1', qty: 1 }];
        localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
      }
      renderProducts();
      renderCart();
      updateViewportBadge();
    }

    function updateViewportBadge() {
      const badge = document.getElementById('viewport-badge');
      if (!badge) return;
      const w = window.innerWidth;
      if (w >= 1024) {
        badge.textContent = `Desktop (${w}px): 4 cols`;
        badge.className = 'badge badge-indigo';
      } else if (w >= 641) {
        badge.textContent = `Tablet (${w}px): 2 cols`;
        badge.className = 'badge badge-teal';
      } else {
        badge.textContent = `Mobile (${w}px): 1 col — Cart Below`;
        badge.className = 'badge badge-amber';
      }
    }
    window.addEventListener('resize', updateViewportBadge);

    function renderProducts() {
      const query = document.getElementById('shop-search').value.trim().toLowerCase();
      const filtered = PRODUCTS.filter(p => {
        const matchCat = activeCategory === 'All' || p.category === activeCategory;
        const matchQuery = !query || p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
        return matchCat && matchQuery;
      });

      document.getElementById('product-result-count').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
      const grid = document.getElementById('product-grid');
      if (!filtered.length) {
        grid.innerHTML = '<div class="card" style="grid-column:1/-1; text-align:center; color:var(--text-muted);">No matching products found.</div>';
        return;
      }
      grid.innerHTML = filtered.map(p => `
        <article class="product-card">
          <div class="product-thumb" style="background:${p.bg};">${p.svg}</div>
          <div class="product-body">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="badge badge-gray">${escapeHtml(p.category)}</span>
              <span class="product-rating">★ ${p.rating}</span>
            </div>
            <h3 class="product-title">${escapeHtml(p.title)}</h3>
            <div class="product-price">${formatPKR(p.price)}</div>
            <button type="button" class="btn-add-cart" data-add-id="${p.id}">Add to Cart</button>
          </div>
        </article>
      `).join('');
    }

    document.getElementById('shop-search').addEventListener('input', renderProducts);

    document.getElementById('category-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-category]');
      if (!btn) return;
      activeCategory = btn.dataset.category;
      document.querySelectorAll('#category-pills .pill-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderProducts();
    });

    document.getElementById('product-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-add-id]');
      if (!btn) return;
      const id = btn.dataset.addId;
      const existing = cart.find(c => c.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id, qty: 1 });
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
      renderCart();
      const prod = PRODUCTS.find(p => p.id === id);
      showToast(`Added ${prod.title} to cart.`);
    });

    function renderCart() {
      const itemsEl = document.getElementById('cart-items');
      let subtotal = 0;
      let count = 0;

      if (!cart.length) {
        itemsEl.innerHTML = '<p style="font-size:0.84rem; color:var(--text-subtle); margin:0;">Your cart is empty.</p>';
      } else {
        itemsEl.innerHTML = cart.map(item => {
          const p = PRODUCTS.find(pr => pr.id === item.id);
          if (!p) return '';
          subtotal += p.price * item.qty;
          count += item.qty;
          return `
            <div class="cart-item">
              <div>
                <strong>${escapeHtml(p.title)}</strong>
                <div style="font-size:0.78rem; color:var(--text-subtle);">${formatPKR(p.price)} each</div>
                <div class="qty-controls">
                  <button type="button" class="qty-btn" data-cart-action="dec" data-id="${p.id}" aria-label="Decrease quantity">−</button>
                  <span>${item.qty}</span>
                  <button type="button" class="qty-btn" data-cart-action="inc" data-id="${p.id}" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div style="text-align:right;">
                <div style="font-weight:700;">${formatPKR(p.price * item.qty)}</div>
                <button type="button" class="btn-danger-outline" style="font-size:0.72rem; padding:0.15rem 0.45rem; margin-top:0.25rem; border-radius:0.25rem; cursor:pointer;" data-cart-action="remove" data-id="${p.id}">Remove</button>
              </div>
            </div>
          `;
        }).join('');
      }

      const FREE_THRESHOLD = 10000;
      const shipping = subtotal === 0 || subtotal >= FREE_THRESHOLD ? 0 : 250;
      const total = subtotal + shipping;

      document.getElementById('nav-cart-count').textContent = count;
      document.getElementById('cart-item-count').textContent = `${count} item${count === 1 ? '' : 's'}`;
      document.getElementById('cart-subtotal').textContent = formatPKR(subtotal);
      document.getElementById('cart-shipping').textContent = shipping === 0 && subtotal > 0 ? 'FREE' : formatPKR(shipping);
      document.getElementById('cart-total').textContent = formatPKR(total);

      const pct = Math.min(100, Math.round((subtotal / FREE_THRESHOLD) * 100));
      document.getElementById('shipping-bar-fill').style.width = `${pct}%`;
      document.getElementById('shipping-text').textContent =
        subtotal >= FREE_THRESHOLD
          ? '🎉 You unlocked FREE shipping!'
          : `Add ${formatPKR(FREE_THRESHOLD - subtotal)} more for free shipping.`;
    }

    document.getElementById('cart-items').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cart-action]');
      if (!btn) return;
      const { cartAction, id } = btn.dataset;
      const item = cart.find(c => c.id === id);
      if (!item) return;
      if (cartAction === 'inc') item.qty += 1;
      if (cartAction === 'dec') {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
      }
      if (cartAction === 'remove') cart = cart.filter(c => c.id !== id);
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
      renderCart();
    });

    document.getElementById('btn-checkout').addEventListener('click', () => {
      const fb = document.getElementById('checkout-feedback');
      if (!cart.length) {
        fb.innerHTML = '<div class="alert alert-warning" style="margin:0;">Add at least one item before checking out.</div>';
        return;
      }
      fb.innerHTML = '<div class="alert alert-success" style="margin:0;">Order summary validated! Demo checkout completed (client-side only).</div>';
      showToast('Checkout validated!');
    });

    /* Customer Login Form Validation */
    document.getElementById('shop-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const pass = document.getElementById('login-password').value;
      const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
        ? setFieldError('login-email', '')
        : setFieldError('login-email', 'Please enter a valid email address.');
      const okPass = pass.length >= 6
        ? setFieldError('login-password', '')
        : setFieldError('login-password', 'Password must be at least 6 characters.');

      if (okEmail && okPass) {
        setAlert('login-feedback', 'success', `Welcome back, <strong>${escapeHtml(email)}</strong>! (Demo login successful.)`);
        e.target.reset();
      } else {
        setAlert('login-feedback', 'error', 'Please fix the invalid login fields below.');
      }
    });

    /* =========================================================================
       TASK 3: EMPLOYEE ATTENDANCE MANAGEMENT SYSTEM ("StaffPulse HR")
       ========================================================================= */
    const EMPLOYEES = [
      { id: 'EMP-101', name: 'Muhammad Hamza', dept: 'Engineering' },
      { id: 'EMP-102', name: 'Sana Tariq', dept: 'QA' },
      { id: 'EMP-103', name: 'Bilal Ahmed', dept: 'Design' },
      { id: 'EMP-104', name: 'Ayesha Khan', dept: 'Finance' },
      { id: 'EMP-105', name: 'Usman Ghani', dept: 'HR' },
      { id: 'EMP-106', name: 'Fatima Noor', dept: 'Support' },
      { id: 'EMP-107', name: 'Omer Farooq', dept: 'Operations' },
      { id: 'EMP-108', name: 'Hira Sohail', dept: 'Marketing' }
    ];

    let attendanceRecords = {}; // keyed by YYYY-MM-DD -> { EMP-101: { checkIn, checkOut, status, lateMinutes, penalty } }

    function timeToMinutes(hhmm) {
      if (!hhmm || !hhmm.includes(':')) return null;
      const [h, m] = hhmm.split(':').map(Number);
      return h * 60 + m;
    }

    function calculateLateAndPenalty(checkInTime) {
      const mins = timeToMinutes(checkInTime);
      if (mins === null) return { status: 'Absent', lateMinutes: 0, penalty: 0 };
      const OFFICIAL = 9 * 60;      // 09:00 AM = 540 min
      const GRACE_LIMIT = 9 * 60 + 10; // 09:10 AM = 550 min
      if (mins <= GRACE_LIMIT) {
        return { status: 'Present (On Time)', lateMinutes: 0, penalty: 0 };
      }
      const lateMinutes = mins - OFFICIAL;
      const intervals = Math.ceil(lateMinutes / 15);
      return { status: 'Present (Late)', lateMinutes, penalty: intervals * 100 };
    }

    function initTask3Data() {
      const today = getLocalDateYYYYMMDD();
      document.getElementById('hr-date').value = today;

      const saved = localStorage.getItem(STORAGE_KEYS.attendance);
      if (saved) {
        attendanceRecords = JSON.parse(saved);
      } else {
        attendanceRecords = {
          [today]: {
            'EMP-101': { checkIn: '08:55', checkOut: '17:05', ...calculateLateAndPenalty('08:55') },
            'EMP-102': { checkIn: '09:10', checkOut: '', ...calculateLateAndPenalty('09:10') },
            'EMP-103': { checkIn: '09:22', checkOut: '', ...calculateLateAndPenalty('09:22') },
            'EMP-105': { checkIn: '', checkOut: '', status: 'Absent', lateMinutes: 0, penalty: 0 },
            'EMP-106': { checkIn: '09:42', checkOut: '17:30', ...calculateLateAndPenalty('09:42') }
          }
        };
        localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendanceRecords));
      }
      renderAttendanceTable();
      updatePenaltyPreview();
    }

    function saveAttendance() {
      localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendanceRecords));
    }

    function getStatusBadge(status) {
      if (status === 'Present (On Time)') return '<span class="badge badge-green">Present (On Time)</span>';
      if (status === 'Present (Late)') return '<span class="badge badge-amber">Present (Late)</span>';
      if (status === 'Absent') return '<span class="badge badge-red">Absent</span>';
      return '<span class="badge badge-gray">Unmarked</span>';
    }

    function buildRowHtml(emp, date, rec) {
      const status = rec ? rec.status : 'Unmarked';
      const checkIn = rec && rec.checkIn ? rec.checkIn : '--';
      const checkOut = rec && rec.checkOut ? rec.checkOut : '--';
      const late = rec ? rec.lateMinutes : 0;
      const penalty = rec ? rec.penalty : 0;
      return `
        <td><strong class="mono">${emp.id}</strong></td>
        <td>${escapeHtml(emp.name)}</td>
        <td>${escapeHtml(emp.dept)}</td>
        <td class="mono">${date}</td>
        <td class="mono">${checkIn}</td>
        <td class="mono">${checkOut}</td>
        <td>${getStatusBadge(status)}</td>
        <td class="mono">${late}</td>
        <td class="mono"><strong>${formatPKR(penalty)}</strong></td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn btn-teal btn-sm" data-action="checkin" data-emp="${emp.id}">Check-In</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="checkout" data-emp="${emp.id}">Check-Out</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-action="absent" data-emp="${emp.id}">Absent</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="reset" data-emp="${emp.id}">Reset Row</button>
          </div>
        </td>
      `;
    }

    function renderAttendanceTable() {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      const dayMap = attendanceRecords[date] || {};
      const tbody = document.getElementById('attendance-tbody');
      tbody.innerHTML = EMPLOYEES.map(emp => `<tr data-emp-id="${emp.id}">${buildRowHtml(emp, date, dayMap[emp.id])}</tr>`).join('');
      updateKPIs();
    }

    function updateSingleRow(empId, flash = true) {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      const emp = EMPLOYEES.find(e => e.id === empId);
      const rec = (attendanceRecords[date] || {})[empId];
      const tr = document.querySelector(`#attendance-tbody tr[data-emp-id="${empId}"]`);
      if (tr && emp) {
        tr.innerHTML = buildRowHtml(emp, date, rec);
        if (flash) {
          tr.classList.remove('row-highlight');
          void tr.offsetWidth; // trigger reflow for animation replay
          tr.classList.add('row-highlight');
        }
      }
      updateKPIs();
    }

    function updateKPIs() {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      const dayMap = attendanceRecords[date] || {};
      let onTime = 0, late = 0, absent = 0, totalPenalty = 0;

      EMPLOYEES.forEach(emp => {
        const rec = dayMap[emp.id];
        if (!rec) return;
        if (rec.status === 'Present (On Time)') onTime++;
        if (rec.status === 'Present (Late)') late++;
        if (rec.status === 'Absent') absent++;
        totalPenalty += rec.penalty || 0;
      });

      document.getElementById('kpi-total').textContent = EMPLOYEES.length;
      document.getElementById('kpi-ontime').textContent = onTime;
      document.getElementById('kpi-late').textContent = late;
      document.getElementById('kpi-absent').textContent = absent;
      document.getElementById('kpi-penalty').textContent = formatPKR(totalPenalty);
    }

    function updatePenaltyPreview() {
      const ci = document.getElementById('hr-checkin').value;
      const preview = document.getElementById('live-penalty-preview');
      if (!ci) { preview.textContent = ''; return; }
      const res = calculateLateAndPenalty(ci);
      if (res.lateMinutes === 0) {
        preview.textContent = `${ci} → Within grace period (0 min late · PKR 0)`;
      } else {
        const intervals = Math.ceil(res.lateMinutes / 15);
        preview.textContent = `${ci} → ${res.lateMinutes} min late → ${intervals} started 15-min interval(s) × PKR 100 = ${formatPKR(res.penalty)}`;
      }
    }
    document.getElementById('hr-checkin').addEventListener('input', updatePenaltyPreview);
    document.getElementById('hr-date').addEventListener('change', () => {
      clearAlert('hr-alert');
      renderAttendanceTable();
    });

    function validateExactEmpId(raw) {
      const id = raw.trim().toUpperCase();
      if (!id) {
        setAlert('hr-alert', 'error', 'Employee ID is required (e.g., <code>EMP-104</code>).');
        return null;
      }
      if (!/^EMP-\d{3}$/.test(id)) {
        setAlert('hr-alert', 'error', `Invalid format <code>${escapeHtml(id)}</code>. Use exact format <code>EMP-101</code>.`);
        return null;
      }
      const emp = EMPLOYEES.find(e => e.id === id);
      if (!emp) {
        setAlert('hr-alert', 'error', `Employee ID <code>${escapeHtml(id)}</code> was not found in the roster.`);
        return null;
      }
      return emp;
    }

    function handleMarkPresent(empId) {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      const ci = document.getElementById('hr-checkin').value;
      if (!ci) {
        setAlert('hr-alert', 'error', 'Please select a Check-In time before marking Present.');
        return;
      }
      attendanceRecords[date] = attendanceRecords[date] || {};
      if (attendanceRecords[date][empId]) {
        setAlert('hr-alert', 'warning', `<strong>Duplicate Entry Blocked:</strong> <code>${empId}</code> already has an attendance record (<strong>${attendanceRecords[date][empId].status}</strong>) on ${date}. Use <em>Reset Row</em> first to re-mark.`);
        updateSingleRow(empId, true);
        return;
      }
      const calc = calculateLateAndPenalty(ci);
      attendanceRecords[date][empId] = { checkIn: ci, checkOut: '', ...calc };
      saveAttendance();
      updateSingleRow(empId, true);
      setAlert('hr-alert', 'success', `Marked <strong>${empId}</strong> as <strong>${calc.status}</strong> at ${ci} (Late: ${calc.lateMinutes} min · Penalty: ${formatPKR(calc.penalty)}).`);
    }

    function handleMarkAbsent(empId) {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      attendanceRecords[date] = attendanceRecords[date] || {};
      if (attendanceRecords[date][empId]) {
        setAlert('hr-alert', 'warning', `<strong>Duplicate Entry Blocked:</strong> <code>${empId}</code> already has a record on ${date}.`);
        updateSingleRow(empId, true);
        return;
      }
      attendanceRecords[date][empId] = { checkIn: '', checkOut: '', status: 'Absent', lateMinutes: 0, penalty: 0 };
      saveAttendance();
      updateSingleRow(empId, true);
      setAlert('hr-alert', 'info', `Marked <strong>${empId}</strong> as <strong>Absent</strong> on ${date} (Penalty: PKR 0).`);
    }

    function handleRecordCheckOut(empId) {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      const co = document.getElementById('hr-checkout').value;
      const rec = (attendanceRecords[date] || {})[empId];

      if (!rec || !rec.checkIn) {
        setAlert('hr-alert', 'error', `Cannot record Check-Out for <strong>${empId}</strong>: no Check-In record exists on ${date}.`);
        return;
      }
      if (!co) {
        setAlert('hr-alert', 'error', 'Please enter a valid Check-Out time.');
        return;
      }
      if (timeToMinutes(co) < timeToMinutes(rec.checkIn)) {
        setAlert('hr-alert', 'error', `<strong>Validation Error:</strong> Check-Out time (${co}) cannot be earlier than Check-In time (${rec.checkIn}).`);
        return;
      }
      rec.checkOut = co;
      saveAttendance();
      updateSingleRow(empId, true);
      setAlert('hr-alert', 'success', `Check-Out recorded for <strong>${empId}</strong> at <strong>${co}</strong>.`);
    }

    function handleResetRow(empId) {
      const date = document.getElementById('hr-date').value || getLocalDateYYYYMMDD();
      if (attendanceRecords[date]) delete attendanceRecords[date][empId];
      saveAttendance();
      updateSingleRow(empId, true);
      setAlert('hr-alert', 'info', `Reset attendance row for <strong>${empId}</strong> on ${date}.`);
    }

    /* Control Panel Buttons */
    document.getElementById('btn-find-emp').addEventListener('click', () => {
      const emp = validateExactEmpId(document.getElementById('hr-emp-id').value);
      if (!emp) return;
      const date = document.getElementById('hr-date').value;
      const rec = (attendanceRecords[date] || {})[emp.id];
      updateSingleRow(emp.id, true);
      setAlert('hr-alert', 'info', `Found <strong>${emp.id} — ${escapeHtml(emp.name)}</strong> (${escapeHtml(emp.dept)}). Current status on ${date}: <strong>${rec ? rec.status : 'Unmarked'}</strong>.`);
    });

    document.getElementById('btn-mark-present').addEventListener('click', () => {
      const emp = validateExactEmpId(document.getElementById('hr-emp-id').value);
      if (emp) handleMarkPresent(emp.id);
    });

    document.getElementById('btn-mark-absent').addEventListener('click', () => {
      const emp = validateExactEmpId(document.getElementById('hr-emp-id').value);
      if (emp) handleMarkAbsent(emp.id);
    });

    document.getElementById('btn-record-checkout').addEventListener('click', () => {
      const emp = validateExactEmpId(document.getElementById('hr-emp-id').value);
      if (emp) handleRecordCheckOut(emp.id);
    });

    document.getElementById('btn-clear-hr').addEventListener('click', () => {
      document.getElementById('hr-emp-id').value = '';
      clearAlert('hr-alert');
    });

    /* EVENT DELEGATION ON <tbody> FOR ALL DYNAMIC ROW BUTTONS */
    document.getElementById('attendance-tbody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, emp } = btn.dataset;
      document.getElementById('hr-emp-id').value = emp;
      if (action === 'checkin') handleMarkPresent(emp);
      if (action === 'checkout') handleRecordCheckOut(emp);
      if (action === 'absent') handleMarkAbsent(emp);
      if (action === 'reset') handleResetRow(emp);
    });

    /* Boot Application */
    window.addEventListener('DOMContentLoaded', () => {
      initTask1Data();
      initTask2Data();
      initTask3Data();
    });
  