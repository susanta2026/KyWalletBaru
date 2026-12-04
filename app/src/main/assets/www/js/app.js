// ============================================================
// DOMPETKU KEUANGAN - MAIN APP CONTROLLER
// ============================================================

(function () {
  const S = window.Store;
  S.init();

  let currentTab = 'home';
  let txFilter = {
    type: 'all',
    walletId: 'all',
    categoryId: 'all',
    startDate: S.state.settings.periodStart,
    endDate: S.state.settings.periodEnd,
    query: ''
  };
  let reportRange = {
    startDate: S.state.settings.periodStart,
    endDate: S.state.settings.periodEnd
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function formatDateIndo(dateStr) {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
  }

  function fmtMoneyInput(num) {
    if (num === '' || num === null || num === undefined) return '';
    const n = Number(num) || 0;
    const fixed = Math.abs(n).toFixed(2).split('.');
    const intPart = fixed[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-' : '') + intPart + ',' + fixed[1];
  }

  function liveFormatMoneyEl(el) {
    const allowNeg = el.dataset.allowNegative === '1';
    let raw = el.value;
    const isNeg = allowNeg && raw.startsWith('-');
    raw = raw.replace(/[^0-9,]/g, '');
    const commaIdx = raw.indexOf(',');
    let intRaw = commaIdx >= 0 ? raw.slice(0, commaIdx) : raw;
    let decRaw = commaIdx >= 0 ? raw.slice(commaIdx + 1).replace(/,/g, '').slice(0, 2) : null;
    intRaw = intRaw.replace(/^0+(?=\d)/, '');
    const intFormatted = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    el.value = (isNeg ? '-' : '') + intFormatted + (decRaw !== null ? ',' + decRaw : '');
  }

  // --- THEME ENGINE ---
  function applyTheme(themeId) {
    const theme = window.THEMES[themeId] || window.THEMES['liquid-glass'];
    S.state.settings.theme = theme.id;
    S.save();

    document.documentElement.setAttribute('data-theme', theme.id);
    const mascotEl = document.getElementById('header-mascot');
    if (mascotEl) mascotEl.innerHTML = theme.mascotSvg;

    const logoEl = document.getElementById('header-logo-inline');
    if (logoEl && window.KYWALLET_LOGO_SVG) logoEl.innerHTML = window.KYWALLET_LOGO_SVG;

    const subEl = document.getElementById('header-sub');
    if (subEl) subEl.textContent = `${theme.name} · Offline`;

    window.renderThemeWallpaper(theme.id);
    window.renderThemeAmbient(theme.id);
    renderBottomNav();

    if (window.AndroidBridge && window.AndroidBridge.setStatusBarColor) {
      window.AndroidBridge.setStatusBarColor(theme.statusBar, theme.isLightContent);
    }
  }

  function applyVisualPrefs() {
    const st = S.state.settings;
    document.body.classList.remove('font-small', 'font-normal', 'font-large', 'no-transitions', 'no-ambient', 'no-blur');
    document.body.classList.add('font-' + (st.fontSize || 'normal'));
    if (st.enableTransition === false) document.body.classList.add('no-transitions');
    if (st.enableAmbientIcons === false) document.body.classList.add('no-ambient');
    if (st.disableBlur) document.body.classList.add('no-blur');
    const topMap = { compact: '0px', normal: '6px', large: '16px' };
    document.documentElement.style.setProperty('--extra-top-pad', topMap[st.extraTopSpace || 'normal'] || '6px');

    const tr = window.TRANSITION_EFFECTS && window.TRANSITION_EFFECTS[st.transitionEffect || 'auto'];
    if (tr && tr.css) {
      document.documentElement.style.setProperty('--view-transition', tr.css);
      document.documentElement.style.setProperty('--modal-transition', tr.css);
    } else {
      document.documentElement.style.removeProperty('--view-transition');
      document.documentElement.style.removeProperty('--modal-transition');
    }
  }

  function showPinLockIfNeeded() {
    const pin = S.state.settings.pinCode;
    if (!pin || pin.length !== 4) return;
    let entered = '';
    const overlay = document.createElement('div');
    overlay.className = 'pin-overlay';
    overlay.innerHTML = `
      <div style="margin-bottom:10px;">${window.KYWALLET_LOGO_SVG || ''}</div>
      <div style="font-size:18px;font-weight:800;">KyWallet Terkunci</div>
      <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">Masukkan PIN 4 digit Anda</div>
      <div class="pin-dots" id="pin-dots">
        <span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span>
      </div>
      <div class="pin-pad">
        ${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k =>
          k === '' ? '<div></div>' : `<button class="pin-key" data-pk="${k}">${k}</button>`
        ).join('')}
      </div>
    `;
    document.body.appendChild(overlay);

    const dots = overlay.querySelectorAll('.pin-dot');
    function updateDots() {
      dots.forEach((d, i) => d.classList.toggle('filled', i < entered.length));
    }
    overlay.querySelectorAll('[data-pk]').forEach(btn => {
      btn.onclick = () => {
        const val = btn.dataset.pk;
        if (val === '⌫') {
          entered = entered.slice(0, -1);
          updateDots();
          return;
        }
        if (entered.length < 4) {
          entered += val;
          updateDots();
          if (entered.length === 4) {
            if (entered === pin) {
              overlay.remove();
            } else {
              toast('PIN salah, coba lagi');
              entered = '';
              setTimeout(updateDots, 150);
            }
          }
        }
      };
    });
  }

  // --- MODAL ENGINE ---
  function upgradeSelects(container) {
    if (!container) return;
    container.querySelectorAll('select').forEach(sel => {
      if (sel.dataset.upgraded === '1') return;
      sel.dataset.upgraded = '1';
      sel.style.display = 'none';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'form-control custom-select-btn';
      if (sel.style.width) btn.style.width = sel.style.width;
      if (sel.style.maxWidth) btn.style.maxWidth = sel.style.maxWidth;
      if (sel.style.padding) btn.style.padding = sel.style.padding;
      if (sel.style.fontSize) btn.style.fontSize = sel.style.fontSize;

      const selectedOpt = sel.options[sel.selectedIndex];
      btn.innerHTML = `<span class="csb-text">${esc(selectedOpt ? selectedOpt.textContent : 'Pilih...')}</span><span class="csb-arrow">▾</span>`;

      sel.parentNode.insertBefore(btn, sel.nextSibling);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openThemedPicker(sel, btn);
      });
    });
  }

  function openModal(title, bodyHtml) {
    const backdrop = document.getElementById('modal-backdrop');
    document.getElementById('modal-title').textContent = title;
    const bodyEl = document.getElementById('modal-body');
    bodyEl.innerHTML = bodyHtml;
    upgradeSelects(bodyEl);
    backdrop.classList.add('open');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.remove('open');
  }

  window.handleAndroidBack = function () {
    const picker = document.getElementById('picker-backdrop');
    if (picker && picker.classList.contains('open')) {
      picker.classList.remove('open');
      return true;
    }
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop.classList.contains('open')) {
      closeModal();
      return true;
    }
    if (currentTab !== 'home') {
      switchTab('home');
      return true;
    }
    return false;
  };

  // --- NAVIGATION ---
  function renderBottomNav() {
    const theme = window.THEMES[S.state.settings.theme] || window.THEMES['liquid-glass'];
    const icons = theme.navIcons;
    const tabs = [
      { id: 'home', label: 'Beranda', icon: icons.home },
      { id: 'transactions', label: 'Transaksi', icon: icons.transactions },
      { id: 'budget', label: 'Anggaran', icon: icons.budget },
      { id: 'savings', label: 'Tabungan', icon: icons.savings },
      { id: 'settings', label: 'Tema & Atur', icon: icons.settings }
    ];
    const nav = document.getElementById('bottom-nav');
    nav.innerHTML = tabs.map(t => `
      <button class="nav-item ${currentTab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.icon}
        <span>${t.label}</span>
      </button>
    `).join('');
    nav.querySelectorAll('.nav-item').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });
  }

  function switchTab(tab) {
    currentTab = tab;
    renderBottomNav();
    renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- PERIOD HELPERS ---
  function getPeriodTotals(startDate, endDate) {
    let income = 0;
    let expense = 0;
    S.state.transactions.forEach(t => {
      if (t.date >= startDate && t.date <= endDate) {
        if (t.type === 'income') income += Number(t.amount);
        else if (t.type === 'expense') expense += Number(t.amount);
      }
    });
    return { income, expense, net: income - expense };
  }

  // --- RENDER TRANSACTION ITEM ---
  function renderTxItem(t) {
    const cat = S.getCategory(t.categoryId);
    const w = S.getWallet(t.walletId);
    const toW = S.getWallet(t.toWalletId);

    let icon = '💸';
    let bg = 'var(--bg-card-alt)';
    let title = esc(t.note || 'Transaksi');
    let meta = `${formatDateIndo(t.date)}`;
    let amtClass = 'amount-expense';
    let sign = '-';

    if (t.type === 'income') {
      icon = cat ? cat.icon : '💰';
      bg = 'var(--income-bg)';
      title = esc(t.note || (cat ? cat.name : 'Pemasukan'));
      meta = `${cat ? esc(cat.name) : 'Pemasukan'} · ${w ? esc(w.name) : '-'} · ${formatDateIndo(t.date)}`;
      amtClass = 'amount-income';
      sign = '+';
    } else if (t.type === 'expense') {
      icon = cat ? cat.icon : '🛍️';
      bg = 'var(--expense-bg)';
      title = esc(t.note || (cat ? cat.name : 'Pengeluaran'));
      meta = `${cat ? esc(cat.name) : 'Pengeluaran'} · ${w ? esc(w.name) : '-'} · ${formatDateIndo(t.date)}`;
      amtClass = 'amount-expense';
      sign = '-';
    } else if (t.type === 'transfer') {
      icon = '⇄';
      bg = 'var(--transfer-bg)';
      const fromName = t.walletId.startsWith('SAVINGS_') ? 'Tabungan' : (w ? w.name : '-');
      const toName = t.toWalletId.startsWith('SAVINGS_') ? 'Tabungan' : (toW ? toW.name : '-');
      title = esc(t.note || `Pindah Dana: ${fromName} → ${toName}`);
      meta = `${esc(fromName)} → ${esc(toName)} · ${formatDateIndo(t.date)}`;
      amtClass = 'amount-transfer';
      sign = '';
    }

    return `
      <div class="tx-item" data-tx-id="${t.id}">
        <div class="tx-left">
          <div class="tx-icon" style="background:${bg}">${icon}</div>
          <div class="tx-info">
            <div class="tx-title">${title}</div>
            <div class="tx-meta">${meta}</div>
          </div>
        </div>
        <div class="tx-amount ${amtClass}">${sign}${S.formatRp(t.amount)}</div>
      </div>
    `;
  }

  // --- VIEW: BERANDA ---
  function renderHome(root) {
    const totalBal = S.state.wallets.reduce((sum, w) => sum + Number(w.balance), 0);
    const hide = S.state.settings.hideBalance;
    const { periodStart, periodEnd } = S.state.settings;
    const totals = getPeriodTotals(periodStart, periodEnd);
    const totalSav = S.state.savings.reduce((sum, s) => sum + Number(s.current), 0);

    const walletsHtml = S.state.wallets.map(w => {
      const isNeg = w.balance < 0;
      return `
        <div class="wallet-pill ${isNeg ? 'is-negative' : ''}" data-wallet-edit="${w.id}">
          <div class="wallet-top">
            <span style="font-size:20px;">${w.icon}</span>
            <span class="wallet-type">${esc(w.type)}</span>
          </div>
          <div class="wallet-name">${esc(w.name)}</div>
          <div class="wallet-bal ${isNeg ? 'negative' : ''}">${hide ? 'Rp ••••••' : S.formatRp(w.balance)}</div>
          ${isNeg ? '<div style="font-size:10px;color:var(--expense-color);font-weight:700;margin-top:2px;">Saldo Minus</div>' : ''}
        </div>
      `;
    }).join('');

    const recentTx = S.state.transactions.slice(0, 6);

    const uName = (S.state.settings.userName || '').trim();
    const greetingHtml = uName
      ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 2px;">
           <div>
             <div style="font-size:12px;color:var(--text-secondary);">Selamat datang kembali,</div>
             <div style="font-size:17px;font-weight:800;">Halo, ${esc(uName)}! 👋</div>
           </div>
         </div>`
      : '';

    root.innerHTML = `
      <div class="view-animate">
        ${greetingHtml}
        <div class="card hero-card">
          <div class="hero-top">
            <span>Total Saldo (${formatDateIndo(periodStart)} - ${formatDateIndo(periodEnd)})</span>
            <button id="toggle-hide-bal" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:4px 9px;border-radius:99px;font-size:11px;font-weight:700;cursor:pointer;">
              ${hide ? '👁️ Tampilkan' : '🙈 Sembunyikan'}
            </button>
          </div>
          <div class="hero-balance ${totalBal < 0 ? 'negative' : ''}">
            ${hide ? 'Rp ••••••••' : S.formatRp(totalBal)}
          </div>
          <div class="hero-stats">
            <div class="hero-stat-box" id="hero-open-income-total" style="cursor:pointer;">
              <div class="hero-stat-label">↙ Total Pemasukan ▸</div>
              <div class="hero-stat-val">${hide ? '••••••' : S.formatRp(totals.income)}</div>
            </div>
            <div class="hero-stat-box" id="hero-open-expense-list" style="cursor:pointer;">
              <div class="hero-stat-label">↗ Total Pengeluaran ▸</div>
              <div class="hero-stat-val">${hide ? '••••••' : S.formatRp(totals.expense)}</div>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <button class="quick-btn" id="qa-income">
            <div class="quick-icon" style="background:var(--income-bg);color:var(--income-color);">↙</div>
            <span>Pemasukan</span>
          </button>
          <button class="quick-btn" id="qa-expense">
            <div class="quick-icon" style="background:var(--expense-bg);color:var(--expense-color);">↗</div>
            <span>Pengeluaran</span>
          </button>
          <button class="quick-btn" id="qa-split">
            <div class="quick-icon" style="background:var(--transfer-bg);color:var(--transfer-color);">💸</div>
            <span>Bagi Gaji</span>
          </button>
          <button class="quick-btn" id="qa-income-total">
            <div class="quick-icon" style="background:var(--bg-card-alt);color:var(--accent-primary);">💰</div>
            <span>Total Masuk</span>
          </button>
        </div>

        <div class="section-head">
          <span class="section-title">Sumber Dana (Dompet)</span>
          <button class="link-btn" id="btn-add-wallet-home">+ Tambah Sumber</button>
        </div>
        <div class="wallet-strip">${walletsHtml}</div>

        <div class="card" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;" id="home-sav-banner">
          <div>
            <div style="font-size:12px;color:var(--text-secondary);font-weight:700;">Total Tabungan Impian</div>
            <div style="font-size:18px;font-weight:800;margin-top:2px;">${hide ? 'Rp ••••••' : S.formatRp(totalSav)}</div>
          </div>
          <span class="btn btn-sm btn-secondary">Kelola Tabungan →</span>
        </div>

        <div class="section-head">
          <span class="section-title">Transaksi Terbaru</span>
          <button class="link-btn" id="btn-see-all-tx">Lihat Semua →</button>
        </div>
        <div class="card">
          ${recentTx.length ? recentTx.map(renderTxItem).join('') : '<div class="empty-state">Belum ada transaksi. Tekan tombol + untuk mencatat.</div>'}
        </div>
      </div>
    `;

    root.querySelector('#toggle-hide-bal').onclick = () => {
      S.state.settings.hideBalance = !S.state.settings.hideBalance;
      S.save();
      renderMain();
    };
    root.querySelector('#hero-open-income-total').onclick = () => openIncomeSummaryModal();
    root.querySelector('#hero-open-expense-list').onclick = () => { txFilter.type = 'expense'; switchTab('transactions'); };
    root.querySelector('#qa-income').onclick = () => openTxModal('income');
    root.querySelector('#qa-expense').onclick = () => openTxModal('expense');
    root.querySelector('#qa-split').onclick = () => openSplitFundsModal();
    root.querySelector('#qa-income-total').onclick = () => openIncomeSummaryModal();
    root.querySelector('#btn-add-wallet-home').onclick = () => openWalletModal();
    root.querySelector('#home-sav-banner').onclick = () => switchTab('savings');
    root.querySelector('#btn-see-all-tx').onclick = () => switchTab('transactions');
    root.querySelectorAll('[data-wallet-edit]').forEach(el => {
      el.onclick = () => openWalletModal(el.dataset.walletEdit);
    });
    root.querySelectorAll('[data-tx-id]').forEach(el => {
      el.onclick = () => openTxModal(null, el.dataset.txId);
    });
  }

  // --- VIEW: TRANSAKSI ---
  function renderTransactions(root) {
    const filtered = S.state.transactions.filter(t => {
      if (txFilter.type !== 'all' && t.type !== txFilter.type) return false;
      if (txFilter.walletId !== 'all' && t.walletId !== txFilter.walletId && t.toWalletId !== txFilter.walletId) return false;
      if (txFilter.categoryId !== 'all' && t.categoryId !== txFilter.categoryId) return false;
      if (txFilter.startDate && t.date < txFilter.startDate) return false;
      if (txFilter.endDate && t.date > txFilter.endDate) return false;
      if (txFilter.query) {
        const q = txFilter.query.toLowerCase();
        const cat = S.getCategory(t.categoryId);
        const hay = `${t.note || ''} ${cat ? cat.name : ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sumIn = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const sumOut = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

    root.innerHTML = `
      <div class="view-animate">
        <div class="card">
          <div class="section-head" style="margin-top:0;">
            <span class="section-title">Filter Transaksi & Tanggal</span>
            <button class="link-btn" id="btn-reset-filter">Reset</button>
          </div>
          <div class="filter-row">
            ${[
              ['all', 'Semua'],
              ['income', 'Pemasukan'],
              ['expense', 'Pengeluaran'],
              ['transfer', 'Pindah Dana']
            ].map(([val, lbl]) => `<button class="chip ${txFilter.type === val ? 'active' : ''}" data-ftype="${val}">${lbl}</button>`).join('')}
          </div>
          <div class="grid-2" style="margin-bottom:8px;">
            <div>
              <label class="form-label">Tanggal Mulai</label>
              <input type="date" class="form-control" id="f-start" value="${txFilter.startDate}">
            </div>
            <div>
              <label class="form-label">Tanggal Akhir</label>
              <input type="date" class="form-control" id="f-end" value="${txFilter.endDate}">
            </div>
          </div>
          <div class="grid-2" style="margin-bottom:8px;">
            <select class="form-control" id="f-wallet">
              <option value="all">Semua Sumber Dana</option>
              ${S.state.wallets.map(w => `<option value="${w.id}" ${txFilter.walletId === w.id ? 'selected' : ''}>${w.icon} ${esc(w.name)}</option>`).join('')}
            </select>
            <select class="form-control" id="f-cat">
              <option value="all">Semua Kategori</option>
              ${S.state.categories.map(c => `<option value="${c.id}" ${txFilter.categoryId === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}
            </select>
          </div>
          <input type="text" class="form-control" id="f-query" placeholder="Cari catatan atau kategori..." value="${esc(txFilter.query)}">
        </div>

        <div class="card" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
          <div>
            <div style="font-size:11px;color:var(--text-secondary);">Masuk</div>
            <div style="font-size:13px;font-weight:800;color:var(--income-color);">${S.formatRp(sumIn)}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-secondary);">Keluar</div>
            <div style="font-size:13px;font-weight:800;color:var(--expense-color);">${S.formatRp(sumOut)}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-secondary);">Selisih</div>
            <div style="font-size:13px;font-weight:800;">${S.formatRp(sumIn - sumOut)}</div>
          </div>
        </div>

        <div class="card">
          ${filtered.length ? filtered.map(renderTxItem).join('') : '<div class="empty-state">Tidak ada transaksi pada filter ini.</div>'}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-ftype]').forEach(btn => {
      btn.onclick = () => { txFilter.type = btn.dataset.ftype; renderMain(); };
    });
    root.querySelector('#f-start').onchange = (e) => { txFilter.startDate = e.target.value; renderMain(); };
    root.querySelector('#f-end').onchange = (e) => { txFilter.endDate = e.target.value; renderMain(); };
    root.querySelector('#f-wallet').onchange = (e) => { txFilter.walletId = e.target.value; renderMain(); };
    root.querySelector('#f-cat').onchange = (e) => { txFilter.categoryId = e.target.value; renderMain(); };
    root.querySelector('#f-query').oninput = (e) => { txFilter.query = e.target.value; };
    root.querySelector('#f-query').onchange = () => renderMain();
    root.querySelector('#btn-reset-filter').onclick = () => {
      txFilter = {
        type: 'all',
        walletId: 'all',
        categoryId: 'all',
        startDate: S.state.settings.periodStart,
        endDate: S.state.settings.periodEnd,
        query: ''
      };
      renderMain();
    };
    root.querySelectorAll('[data-tx-id]').forEach(el => {
      el.onclick = () => openTxModal(null, el.dataset.txId);
    });
  }

  // --- VIEW: ANGGARAN BULANAN ---
  function renderBudget(root) {
    const budgets = S.state.budgets;
    const totalLimit = budgets.reduce((s, b) => s + Number(b.limit), 0);
    const totalSpent = budgets.reduce((s, b) => s + S.getBudgetSpent(b), 0);
    const overallPct = totalLimit > 0 ? Math.min(100, Math.round((totalSpent / totalLimit) * 100)) : 0;

    root.innerHTML = `
      <div class="view-animate">
        <div class="card">
          <div class="section-head" style="margin-top:0;">
            <span class="section-title">Periode Anggaran Aktif</span>
            <button class="link-btn" id="btn-open-report-from-budget">📊 Laporan Bulanan</button>
          </div>
          <div class="grid-2" style="margin-bottom:8px;">
            <div>
              <label class="form-label">Tanggal Mulai</label>
              <input type="date" class="form-control" id="global-p-start" value="${S.state.settings.periodStart}">
            </div>
            <div>
              <label class="form-label">Tanggal Akhir</label>
              <input type="date" class="form-control" id="global-p-end" value="${S.state.settings.periodEnd}">
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;">
            Total Terpakai: <b>${S.formatRp(totalSpent)}</b> dari <b>${S.formatRp(totalLimit)}</b> (${overallPct}%)
          </div>
          <div class="progress-track">
            <div class="progress-fill ${overallPct >= 100 ? 'danger' : overallPct >= 80 ? 'warn' : ''}" style="width:${overallPct}%"></div>
          </div>
        </div>

        <div class="section-head">
          <span class="section-title">Daftar Anggaran (${budgets.length})</span>
          <button class="btn btn-sm btn-primary" id="btn-add-budget">+ Tambah Anggaran</button>
        </div>

        ${budgets.length ? budgets.map(b => {
          const cat = S.getCategory(b.categoryId);
          const spent = S.getBudgetSpent(b);
          const rem = b.limit - spent;
          const pct = b.limit > 0 ? Math.min(100, Math.round((spent / b.limit) * 100)) : 0;
          const barCls = pct >= 100 ? 'danger' : pct >= 80 ? 'warn' : '';
          return `
            <div class="card" data-budget-edit="${b.id}" style="cursor:pointer;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:20px;">${cat ? cat.icon : '📌'}</span>
                  <div>
                    <div style="font-weight:800;font-size:14px;">${cat ? esc(cat.name) : 'Kategori Dihapus'}</div>
                    <div style="font-size:11px;color:var(--text-secondary);">${formatDateIndo(b.startDate)} – ${formatDateIndo(b.endDate)}</div>
                  </div>
                </div>
                <span class="badge ${rem < 0 ? 'badge-danger' : pct >= 80 ? 'badge-warn' : 'badge-success'}">
                  ${rem < 0 ? 'Over ' + S.formatRp(Math.abs(rem)) : 'Sisa ' + S.formatRp(rem)}
                </span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary);">
                <span>Terpakai: ${S.formatRp(spent)}</span>
                <span>Batas: ${S.formatRp(b.limit)} (${pct}%)</span>
              </div>
            </div>
          `;
        }).join('') : '<div class="card"><div class="empty-state">Belum ada anggaran. Tekan "+ Tambah Anggaran" untuk mulai mengatur batas pengeluaran.</div></div>'}
      </div>
    `;

    root.querySelector('#global-p-start').onchange = (e) => {
      S.state.settings.periodStart = e.target.value;
      S.save();
      renderMain();
    };
    root.querySelector('#global-p-end').onchange = (e) => {
      S.state.settings.periodEnd = e.target.value;
      S.save();
      renderMain();
    };
    root.querySelector('#btn-add-budget').onclick = () => openBudgetModal();
    root.querySelector('#btn-open-report-from-budget').onclick = () => openReportModal();
    root.querySelectorAll('[data-budget-edit]').forEach(el => {
      el.onclick = () => openBudgetModal(el.dataset.budgetEdit);
    });
  }

  // --- VIEW: TABUNGAN ---
  function renderSavings(root) {
    const savings = S.state.savings;
    const totalSaved = savings.reduce((s, x) => s + Number(x.current), 0);

    root.innerHTML = `
      <div class="view-animate">
        <div class="card hero-card">
          <div class="hero-top">
            <span>Total Tabungan Terkumpul</span>
            <span>${savings.length} Target</span>
          </div>
          <div class="hero-balance">${S.formatRp(totalSaved)}</div>
          <div style="font-size:12px;opacity:0.9;">
            Setor & tarik tabungan langsung terhubung ke Sumber Dana (Cash, E-Wallet, Bank).
          </div>
        </div>

        <div class="section-head">
          <span class="section-title">Target Tabungan (Impian)</span>
          <button class="btn btn-sm btn-primary" id="btn-add-saving">+ Target Baru</button>
        </div>

        ${savings.length ? savings.map(s => {
          const pct = s.target > 0 ? Math.min(100, Math.round((s.current / s.target) * 100)) : 0;
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="font-size:24px;">${s.icon}</span>
                  <div>
                    <div style="font-weight:800;font-size:15px;">${esc(s.name)}</div>
                    <div style="font-size:11px;color:var(--text-secondary);">
                      ${s.targetDate ? 'Target: ' + formatDateIndo(s.targetDate) : 'Tanpa batas waktu'}
                    </div>
                  </div>
                </div>
                <button class="btn btn-sm btn-secondary" data-sav-edit="${s.id}">Edit</button>
              </div>
              <div class="progress-track">
                <div class="progress-fill success" style="width:${pct}%"></div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;">
                <span><b>${S.formatRp(s.current)}</b> terkumpul</span>
                <span>Target ${S.formatRp(s.target)} (${pct}%)</span>
              </div>
              <div class="grid-2">
                <button class="btn btn-sm btn-primary" data-sav-deposit="${s.id}">+ Setor</button>
                <button class="btn btn-sm btn-secondary" data-sav-withdraw="${s.id}">- Tarik</button>
              </div>
            </div>
          `;
        }).join('') : '<div class="card"><div class="empty-state">Belum ada target tabungan. Buat target pertamamu!</div></div>'}
      </div>
    `;

    root.querySelector('#btn-add-saving').onclick = () => openSavingModal();
    root.querySelectorAll('[data-sav-edit]').forEach(b => {
      b.onclick = () => openSavingModal(b.dataset.savEdit);
    });
    root.querySelectorAll('[data-sav-deposit]').forEach(b => {
      b.onclick = () => openSavingMutateModal(b.dataset.savDeposit, true);
    });
    root.querySelectorAll('[data-sav-withdraw]').forEach(b => {
      b.onclick = () => openSavingMutateModal(b.dataset.savWithdraw, false);
    });
  }

  // --- VIEW: PENGATURAN LENGKAP & 8 TEMA ---
  function renderSettings(root) {
    const st = S.state.settings;
    const activeTheme = st.theme;
    const appVer = (window.AndroidBridge && window.AndroidBridge.getAppVersion)
      ? window.AndroidBridge.getAppVersion()
      : '1.0.0 (Offline)';

    root.innerHTML = `
      <div class="view-animate">
        <div class="section-head" style="margin-top:0;">
          <span class="section-title">🎨 Pilih 8 Tema & Wallpaper Unik</span>
        </div>
        <div class="theme-grid" style="margin-bottom:14px;">
          ${Object.values(window.THEMES).map(t => `
            <button class="theme-card ${activeTheme === t.id ? 'active' : ''}" data-pick-theme="${t.id}">
              <div class="theme-swatch" style="background:${t.swatch};">
                <span>${t.mascotSvg}</span>
                ${activeTheme === t.id ? '<span style="background:#fff;color:#000;padding:2px 7px;border-radius:99px;font-size:10px;font-weight:800;">Aktif</span>' : ''}
              </div>
              <div style="font-weight:800;font-size:13px;">${t.name}</div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${t.desc}</div>
            </button>
          `).join('')}
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">👤 Profil Pengguna</div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Nama Pengguna</div>
              <div class="setting-desc">Ditampilkan sebagai sapaan di halaman utama</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <input type="text" class="form-control" id="set-user-name" placeholder="Masukkan nama Anda..." value="${esc(st.userName || '')}">
            <button class="btn btn-primary btn-sm" id="btn-save-name">Simpan</button>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">⚡ Tampilan, Transisi & Performa 60 FPS</div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Efek Transisi (8 Pilihan)</div>
              <div class="setting-desc">Pilih gaya animasi perpindahan halaman & modal</div>
            </div>
            <select class="form-control" id="set-transition" style="width:auto;max-width:165px;padding:7px 10px;font-size:12px;">
              ${Object.values(window.TRANSITION_EFFECTS || {}).map(tr =>
                `<option value="${tr.id}" ${(st.transitionEffect || 'auto') === tr.id ? 'selected' : ''}>${tr.name}</option>`
              ).join('')}
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Jarak Atas Tambahan</div>
              <div class="setting-desc">Beri ruang kosong ekstra di bawah bar baterai/notif</div>
            </div>
            <select class="form-control" id="set-top-space" style="width:auto;padding:7px 10px;font-size:12px;">
              <option value="compact" ${st.extraTopSpace === 'compact' ? 'selected' : ''}>Rapat</option>
              <option value="normal" ${(st.extraTopSpace || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="large" ${st.extraTopSpace === 'large' ? 'selected' : ''}>Ekstra Lega</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Ukuran Teks</div>
              <div class="setting-desc">Sesuaikan kenyamanan baca di layar HP</div>
            </div>
            <select class="form-control" id="set-font-size" style="width:auto;padding:7px 10px;font-size:12px;">
              <option value="small" ${st.fontSize === 'small' ? 'selected' : ''}>Kecil</option>
              <option value="normal" ${(st.fontSize || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="large" ${st.fontSize === 'large' ? 'selected' : ''}>Besar</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Aktifkan Efek Transisi</div>
              <div class="setting-desc">ON untuk animasi perpindahan, OFF untuk pindah instan</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-enable-transition" ${st.enableTransition !== false ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Aktifkan Ikon Bergerak</div>
              <div class="setting-desc">ON/OFF ikon dan partikel bergerak di wallpaper tema</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-enable-ambient" ${st.enableAmbientIcons !== false ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Matikan Efek Kaca (Blur)</div>
              <div class="setting-desc">Direkomendasikan jika scroll terasa berat di HP lama</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-disable-blur" ${st.disableBlur ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">💰 Preferensi Keuangan & Periode</div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Tanggal Awal Siklus Bulanan</div>
              <div class="setting-desc">Contoh: Tgl 25 untuk siklus gajian (1–28)</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="number" min="1" max="28" class="form-control" id="set-cycle-day" value="${st.cycleStartDay || 1}" style="width:64px;padding:7px 8px;text-align:center;">
              <button class="btn btn-primary btn-sm" id="btn-save-cycle">OK</button>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Simbol Mata Uang</div>
              <div class="setting-desc">Tampilan mata uang di seluruh laporan</div>
            </div>
            <select class="form-control" id="set-currency" style="width:auto;padding:7px 10px;font-size:12px;">
              <option value="Rp" ${(st.currencySymbol || 'Rp') === 'Rp' ? 'selected' : ''}>Rp (IDR)</option>
              <option value="$" ${st.currencySymbol === '$' ? 'selected' : ''}>$ (USD)</option>
              <option value="RM" ${st.currencySymbol === 'RM' ? 'selected' : ''}>RM (MYR)</option>
              <option value="S$" ${st.currencySymbol === 'S$' ? 'selected' : ''}>S$ (SGD)</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Sembunyikan Saldo Saat Buka</div>
              <div class="setting-desc">Otomatis samarkan nominal saldo demi privasi</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-auto-hide" ${st.autoHideBalance ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Peringatan Anggaran</div>
              <div class="setting-desc">Tandai kuning saat pemakaian mencapai persentase ini</div>
            </div>
            <select class="form-control" id="set-budget-warn" style="width:auto;padding:7px 10px;font-size:12px;">
              <option value="70" ${Number(st.budgetAlertPct) === 70 ? 'selected' : ''}>70%</option>
              <option value="80" ${(Number(st.budgetAlertPct) || 80) === 80 ? 'selected' : ''}>80%</option>
              <option value="90" ${Number(st.budgetAlertPct) === 90 ? 'selected' : ''}>90%</option>
            </select>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:10px;">🗂️ Kelola Data Master</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-secondary btn-block" id="btn-manage-cats">🏷️ Kelola Kategori Transaksi (Tambah/Edit/Hapus)</button>
            <button class="btn btn-secondary btn-block" id="btn-manage-wallets">💳 Kelola Sumber Dana (Cash, E-Wallet, Bank, dll)</button>
            <button class="btn btn-secondary btn-block" id="btn-open-report-set">📊 Buka Laporan Bulanan & Ekspor CSV</button>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">🔒 Keamanan Aplikasi (Offline)</div>
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-title">Kunci PIN 4-Digit</div>
              <div class="setting-desc">${st.pinCode ? 'PIN Aktif — aplikasi terkunci saat dibuka' : 'Belum aktif — lindungi catatan keuangan Anda'}</div>
            </div>
            <button class="btn btn-sm ${st.pinCode ? 'btn-danger' : 'btn-primary'}" id="btn-manage-pin">
              ${st.pinCode ? 'Ubah / Matikan' : 'Pasang PIN'}
            </button>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">💾 Backup, Restore & Reset</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">
            Ekspor seluruh data ke file JSON sebelum update APK atau pindah HP.
          </div>
          <div class="grid-2" style="margin-bottom:8px;">
            <button class="btn btn-primary btn-sm" id="btn-export-json">⬇ Backup JSON</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ⬆ Restore JSON
              <input type="file" id="input-import-json" accept=".json,application/json" style="display:none;">
            </label>
          </div>
          <button class="btn btn-danger btn-sm btn-block" id="btn-reset-all">🗑️ Reset Semua Data (Mulai dari Rp 0)</button>
        </div>

        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span style="display:inline-flex;">${window.KYWALLET_LOGO_SVG || ''}</span>
            <div>
              <div class="section-title" style="margin:0;">KyWallet</div>
              <div style="font-size:11px;color:var(--text-secondary);">Versi ${esc(appVer)}</div>
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);">
            Status: <b>100% Gratis · Bebas Iklan · 100% Offline</b><br>
            Pembaruan: Mendukung update APK langsung melalui rilis GitHub tanpa menghapus data tersimpan.
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-pick-theme]').forEach(btn => {
      btn.onclick = () => {
        applyTheme(btn.dataset.pickTheme);
        renderSettings(root);
        toast(`Tema diubah ke ${window.THEMES[btn.dataset.pickTheme].name}`);
      };
    });

    root.querySelector('#btn-save-name').onclick = () => {
      S.state.settings.userName = root.querySelector('#set-user-name').value.trim();
      S.save();
      toast(S.state.settings.userName ? `Nama "${S.state.settings.userName}" disimpan` : 'Nama pengguna dikosongkan');
    };
    root.querySelector('#set-transition').onchange = (e) => {
      S.state.settings.transitionEffect = e.target.value;
      S.save();
      applyVisualPrefs();
      renderMain();
      toast('Efek transisi diubah');
    };
    root.querySelector('#set-top-space').onchange = (e) => {
      S.state.settings.extraTopSpace = e.target.value;
      S.save();
      applyVisualPrefs();
      toast('Jarak atas diperbarui');
    };
    root.querySelector('#set-font-size').onchange = (e) => {
      S.state.settings.fontSize = e.target.value;
      S.save();
      applyVisualPrefs();
      toast('Ukuran teks diperbarui');
    };
    root.querySelector('#set-enable-transition').onchange = (e) => {
      S.state.settings.enableTransition = e.target.checked;
      S.save();
      applyVisualPrefs();
      toast(e.target.checked ? 'Efek transisi diaktifkan' : 'Efek transisi dimatikan');
    };
    root.querySelector('#set-enable-ambient').onchange = (e) => {
      S.state.settings.enableAmbientIcons = e.target.checked;
      S.save();
      applyVisualPrefs();
      toast(e.target.checked ? 'Ikon bergerak diaktifkan' : 'Ikon bergerak dimatikan');
    };
    root.querySelector('#set-disable-blur').onchange = (e) => {
      S.state.settings.disableBlur = e.target.checked;
      S.save();
      applyVisualPrefs();
      toast(e.target.checked ? 'Efek blur dimatikan (60 FPS maksimal)' : 'Efek kaca aktif');
    };
    root.querySelector('#set-currency').onchange = (e) => {
      S.state.settings.currencySymbol = e.target.value;
      S.save();
      toast(`Mata uang diubah ke ${e.target.value}`);
    };
    root.querySelector('#set-auto-hide').onchange = (e) => {
      S.state.settings.autoHideBalance = e.target.checked;
      if (e.target.checked) S.state.settings.hideBalance = true;
      S.save();
      toast('Pengaturan privasi disimpan');
    };
    root.querySelector('#set-budget-warn').onchange = (e) => {
      S.state.settings.budgetAlertPct = Number(e.target.value);
      S.save();
      toast(`Peringatan anggaran diatur di ${e.target.value}%`);
    };

    root.querySelector('#btn-manage-pin').onclick = () => {
      openModal('Keamanan PIN 4-Digit', `
        <form id="pin-form">
          <div class="form-group">
            <label class="form-label">Masukkan PIN Baru (4 Angka)</label>
            <input type="password" inputmode="numeric" maxlength="4" pattern="\d{4}" class="form-control" id="new-pin-input" placeholder="Contoh: 1234" value="${esc(st.pinCode || '')}">
          </div>
          <button type="submit" class="btn btn-primary btn-block">Simpan PIN</button>
          ${st.pinCode ? `<button type="button" class="btn btn-danger btn-block" id="btn-disable-pin" style="margin-top:8px;">Matikan Kunci PIN</button>` : ''}
        </form>
      `);
      document.getElementById('pin-form').onsubmit = (e) => {
        e.preventDefault();
        const val = document.getElementById('new-pin-input').value.trim();
        if (!/^\d{4}$/.test(val)) {
          toast('PIN harus tepat 4 angka');
          return;
        }
        S.state.settings.pinCode = val;
        S.save();
        closeModal();
        renderSettings(root);
        toast('PIN 4-digit aktif');
      };
      const disBtn = document.getElementById('btn-disable-pin');
      if (disBtn) {
        disBtn.onclick = () => {
          S.state.settings.pinCode = '';
          S.save();
          closeModal();
          renderSettings(root);
          toast('Kunci PIN dimatikan');
        };
      }
    };

    root.querySelector('#btn-manage-cats').onclick = () => openCategoryManager();
    root.querySelector('#btn-manage-wallets').onclick = () => openWalletManager();
    root.querySelector('#btn-open-report-set').onclick = () => openReportModal();
    root.querySelector('#btn-save-cycle').onclick = () => {
      let day = parseInt(root.querySelector('#set-cycle-day').value, 10) || 1;
      day = Math.max(1, Math.min(28, day));
      const b = window.monthBounds(new Date(), day);
      S.state.settings.cycleStartDay = day;
      S.state.settings.periodStart = b.start;
      S.state.settings.periodEnd = b.end;
      S.save();
      toast(`Siklus diatur mulai tanggal ${day}`);
    };
    root.querySelector('#btn-export-json').onclick = () => {
      const data = S.exportJSON();
      const fname = `kywallet-backup-${window.todayStr()}.json`;
      if (window.AndroidBridge && window.AndroidBridge.exportFile) {
        window.AndroidBridge.exportFile(fname, 'application/json', data);
      } else {
        const blob = new Blob([data], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
      }
      toast('Backup JSON siap!');
    };
    root.querySelector('#btn-reset-all').onclick = () => {
      openModal('Reset Semua Data?', `
        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
          Semua transaksi, anggaran, tabungan, dan saldo dompet akan dikembalikan ke <b>0</b>. Pastikan sudah Backup JSON jika masih diperlukan.
        </div>
        <div class="grid-2">
          <button class="btn btn-secondary" id="btn-cancel-reset">Batal</button>
          <button class="btn btn-danger" id="btn-confirm-reset">Ya, Reset ke 0</button>
        </div>
      `);
      document.getElementById('btn-cancel-reset').onclick = closeModal;
      document.getElementById('btn-confirm-reset').onclick = () => {
        localStorage.removeItem('dompetku_keuangan_v1');
        S.init();
        closeModal();
  applyTheme(S.state.settings.theme || 'liquid-glass');
        applyVisualPrefs();
        renderMain();
        toast('Semua data direset ke 0');
      };
    };
    root.querySelector('#input-import-json').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          S.importJSON(reader.result);
          applyTheme(S.state.settings.theme || 'liquid-glass');
          applyVisualPrefs();
          renderMain();
          toast('Data berhasil di-restore!');
        } catch (err) {
          toast('Gagal restore: ' + err.message);
        }
      };
      reader.readAsText(file);
    };
    upgradeSelects(root);
  }

  // --- MODAL: TAMBAH / EDIT TRANSAKSI (+ Kategori Baru Inline) ---
  function openTxModal(defaultType = 'expense', editId = null) {
    const existing = editId ? S.state.transactions.find(t => t.id === editId) : null;
    if (existing && existing.type === 'transfer') {
      openTransferModal(existing);
      return;
    }

    let activeType = existing ? existing.type : (defaultType || 'expense');

    function renderForm() {
      const cats = S.state.categories.filter(c => c.type === activeType);
      const selectedCat = existing ? existing.categoryId : (cats[0] ? cats[0].id : '');
      const selectedWallet = existing ? existing.walletId : (S.state.wallets[0] ? S.state.wallets[0].id : '');

      openModal(existing ? 'Edit Transaksi' : 'Catat Transaksi', `
        <div class="seg-tabs">
          <button type="button" class="seg-tab ${activeType === 'expense' ? 'active' : ''}" id="m-tab-exp">↗ Pengeluaran</button>
          <button type="button" class="seg-tab ${activeType === 'income' ? 'active' : ''}" id="m-tab-inc">↙ Pemasukan</button>
        </div>
        <form id="tx-form">
          <div class="form-group">
            <label class="form-label">Nominal (Rp)</label>
            <input type="text" inputmode="decimal" class="form-control money-input" id="tx-amount" required placeholder="Contoh: 50.000,00" value="${existing ? fmtMoneyInput(existing.amount) : ''}">
          </div>
          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <label class="form-label" style="margin:0;">Kategori</label>
              <button type="button" class="link-btn" id="btn-inline-add-cat">+ Kategori Baru</button>
            </div>
            <select class="form-control" id="tx-cat" required>
              ${cats.map(c => `<option value="${c.id}" ${c.id === selectedCat ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Sumber Dana (Boleh Saldo Minus)</label>
            <select class="form-control" id="tx-wallet" required>
              ${S.state.wallets.map(w => `<option value="${w.id}" ${w.id === selectedWallet ? 'selected' : ''}>${w.icon} ${esc(w.name)} (${S.formatRp(w.balance)})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Tanggal</label>
            <input type="date" class="form-control" id="tx-date" required value="${existing ? existing.date : window.todayStr()}">
          </div>
          <div class="form-group">
            <label class="form-label">Catatan</label>
            <input type="text" class="form-control" id="tx-note" placeholder="Keterangan singkat..." value="${existing ? esc(existing.note) : ''}">
          </div>
          <button type="submit" class="btn btn-primary btn-block">${existing ? 'Simpan Perubahan' : 'Simpan Transaksi'}</button>
          ${existing ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-tx" style="margin-top:8px;">Hapus Transaksi</button>` : ''}
        </form>
      `);

      document.getElementById('m-tab-exp').onclick = () => { activeType = 'expense'; renderForm(); };
      document.getElementById('m-tab-inc').onclick = () => { activeType = 'income'; renderForm(); };
      document.getElementById('btn-inline-add-cat').onclick = () => {
        openCategoryModal(null, activeType, () => openTxModal(activeType, editId));
      };
      document.getElementById('tx-form').onsubmit = (e) => {
        e.preventDefault();
        const payload = {
          type: activeType,
          amount: S.parseMoney(document.getElementById('tx-amount').value),
          categoryId: document.getElementById('tx-cat').value,
          walletId: document.getElementById('tx-wallet').value,
          date: document.getElementById('tx-date').value,
          note: document.getElementById('tx-note').value
        };
        if (existing) {
          S.updateTransaction(existing.id, payload);
          toast('Transaksi diperbarui');
        } else {
          S.addTransaction(payload);
          toast('Transaksi tersimpan');
        }
        closeModal();
        renderMain();
      };
      if (existing) {
        document.getElementById('btn-del-tx').onclick = () => {
          S.deleteTransaction(existing.id);
          closeModal();
          renderMain();
          toast('Transaksi dihapus');
        };
      }
    }
    renderForm();
  }

  // --- MODAL: PINDAH DANA ---
  function openTransferModal(existing = null) {
    const wallets = S.state.wallets;
    if (wallets.length < 2) {
      toast('Minimal butuh 2 sumber dana untuk pindah dana');
      return;
    }
    const fromId = existing ? existing.walletId : wallets[0].id;
    const toId = existing ? existing.toWalletId : wallets[1].id;

    openModal(existing ? 'Edit Pindah Dana' : 'Pindah Dana Antar Sumber', `
      <form id="trf-form">
        <div class="form-group">
          <label class="form-label">Dari Sumber Dana</label>
          <select class="form-control" id="trf-from">
            ${wallets.map(w => `<option value="${w.id}" ${w.id === fromId ? 'selected' : ''}>${w.icon} ${esc(w.name)} (${S.formatRp(w.balance)})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Ke Sumber Dana Tujuan</label>
          <select class="form-control" id="trf-to">
            ${wallets.map(w => `<option value="${w.id}" ${w.id === toId ? 'selected' : ''}>${w.icon} ${esc(w.name)} (${S.formatRp(w.balance)})</option>`).join('')}
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Nominal (Rp)</label>
            <input type="text" inputmode="decimal" class="form-control money-input" id="trf-amount" required placeholder="0,00" value="${existing ? fmtMoneyInput(existing.amount) : ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Biaya Admin (Opsional)</label>
            <input type="text" inputmode="decimal" class="form-control money-input" id="trf-fee" placeholder="0,00" value="${existing ? fmtMoneyInput(existing.fee) : '0,00'}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Tanggal</label>
          <input type="date" class="form-control" id="trf-date" required value="${existing ? existing.date : window.todayStr()}">
        </div>
        <div class="form-group">
          <label class="form-label">Catatan</label>
          <input type="text" class="form-control" id="trf-note" placeholder="Contoh: Top up GoPay" value="${existing ? esc(existing.note) : ''}">
        </div>
        <button type="submit" class="btn btn-primary btn-block">${existing ? 'Simpan Perubahan' : 'Proses Pindah Dana'}</button>
        ${existing ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-trf" style="margin-top:8px;">Hapus Riwayat Pindah Dana</button>` : ''}
      </form>
    `);

    document.getElementById('trf-form').onsubmit = (e) => {
      e.preventDefault();
      const f = document.getElementById('trf-from').value;
      const t = document.getElementById('trf-to').value;
      if (f === t) {
        toast('Sumber dan tujuan tidak boleh sama');
        return;
      }
      const payload = {
        type: 'transfer',
        walletId: f,
        toWalletId: t,
        amount: S.parseMoney(document.getElementById('trf-amount').value),
        fee: S.parseMoney(document.getElementById('trf-fee').value) || 0,
        date: document.getElementById('trf-date').value,
        note: document.getElementById('trf-note').value
      };
      if (existing) S.updateTransaction(existing.id, payload);
      else S.addTransaction(payload);
      closeModal();
      renderMain();
      toast('Pemindahan dana berhasil');
    };
    if (existing) {
      document.getElementById('btn-del-trf').onclick = () => {
        S.deleteTransaction(existing.id);
        closeModal();
        renderMain();
        toast('Pindah dana dihapus');
      };
    }
  }

  // --- MODAL: ANGGARAN ---
  function openBudgetModal(editId = null) {
    const existing = editId ? S.state.budgets.find(b => b.id === editId) : null;
    const expCats = S.state.categories.filter(c => c.type === 'expense');

    openModal(existing ? 'Edit Anggaran' : 'Tambah Anggaran', `
      <form id="budget-form">
        <div class="form-group">
          <label class="form-label">Kategori Pengeluaran</label>
          <select class="form-control" id="b-cat" required>
            ${expCats.map(c => `<option value="${c.id}" ${existing && existing.categoryId === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Batas Anggaran (Rp)</label>
          <input type="text" inputmode="decimal" class="form-control money-input" id="b-limit" required value="${existing ? fmtMoneyInput(existing.limit) : ''}" placeholder="Contoh: 1.000.000,00">
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tanggal Mulai</label>
            <input type="date" class="form-control" id="b-start" required value="${existing ? existing.startDate : S.state.settings.periodStart}">
          </div>
          <div class="form-group">
            <label class="form-label">Tanggal Akhir</label>
            <input type="date" class="form-control" id="b-end" required value="${existing ? existing.endDate : S.state.settings.periodEnd}">
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">${existing ? 'Simpan Anggaran' : 'Buat Anggaran'}</button>
        ${existing ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-b" style="margin-top:8px;">Hapus Anggaran</button>` : ''}
      </form>
    `);

    document.getElementById('budget-form').onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        categoryId: document.getElementById('b-cat').value,
        limit: S.parseMoney(document.getElementById('b-limit').value),
        startDate: document.getElementById('b-start').value,
        endDate: document.getElementById('b-end').value
      };
      if (existing) S.updateBudget(existing.id, payload);
      else S.addBudget(payload);
      closeModal();
      renderMain();
      toast('Anggaran disimpan');
    };
    if (existing) {
      document.getElementById('btn-del-b').onclick = () => {
        S.deleteBudget(existing.id);
        closeModal();
        renderMain();
        toast('Anggaran dihapus');
      };
    }
  }

  // --- MODAL: TABUNGAN ---
  function openSavingModal(editId = null) {
    const existing = editId ? S.state.savings.find(s => s.id === editId) : null;
    const icons = ['🎯', '🛡️', '📱', '🏍️', '🏠', '✈️', '💍', '🎓', '💻'];

    openModal(existing ? 'Edit Target Tabungan' : 'Target Tabungan Baru', `
      <form id="sav-form">
        <div class="form-group">
          <label class="form-label">Nama Target Tabungan</label>
          <input type="text" class="form-control" id="sav-name" required placeholder="Contoh: Dana Darurat" value="${existing ? esc(existing.name) : ''}">
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Target Nominal (Rp)</label>
            <input type="text" inputmode="decimal" class="form-control money-input" id="sav-target" required placeholder="0,00" value="${existing ? fmtMoneyInput(existing.target) : ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Saldo Awal Terkumpul</label>
            <input type="text" inputmode="decimal" class="form-control money-input" id="sav-cur" placeholder="0,00" value="${existing ? fmtMoneyInput(existing.current) : '0,00'}">
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Target Tanggal</label>
            <input type="date" class="form-control" id="sav-date" value="${existing ? existing.targetDate : ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Ikon</label>
            <select class="form-control" id="sav-icon">
              ${icons.map(ic => `<option value="${ic}" ${existing && existing.icon === ic ? 'selected' : ''}>${ic}</option>`).join('')}
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan Target</button>
        ${existing ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-sav" style="margin-top:8px;">Hapus Target Tabungan</button>` : ''}
      </form>
    `);

    document.getElementById('sav-form').onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('sav-name').value,
        target: S.parseMoney(document.getElementById('sav-target').value),
        current: S.parseMoney(document.getElementById('sav-cur').value),
        targetDate: document.getElementById('sav-date').value,
        icon: document.getElementById('sav-icon').value
      };
      if (existing) S.updateSaving(existing.id, payload);
      else S.addSaving(payload);
      closeModal();
      renderMain();
      toast('Target tabungan disimpan');
    };
    if (existing) {
      document.getElementById('btn-del-sav').onclick = () => {
        S.deleteSaving(existing.id);
        closeModal();
        renderMain();
        toast('Target tabungan dihapus');
      };
    }
  }

  function openSavingMutateModal(id, isDeposit) {
    const s = S.state.savings.find(x => x.id === id);
    if (!s) return;
    openModal(isDeposit ? `Setor ke ${s.name}` : `Tarik dari ${s.name}`, `
      <form id="sav-mut-form">
        <div class="form-group">
          <label class="form-label">Nominal (Rp)</label>
          <input type="text" inputmode="decimal" class="form-control money-input" id="sm-amt" required placeholder="Contoh: 200.000,00">
        </div>
        <div class="form-group">
          <label class="form-label">${isDeposit ? 'Ambil dari Sumber Dana' : 'Masukkan ke Sumber Dana'}</label>
          <select class="form-control" id="sm-wallet">
            ${S.state.wallets.map(w => `<option value="${w.id}">${w.icon} ${esc(w.name)} (${S.formatRp(w.balance)})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Catatan</label>
          <input type="text" class="form-control" id="sm-note" placeholder="${isDeposit ? 'Nabung rutin' : 'Keperluan mendadak'}">
        </div>
        <button type="submit" class="btn btn-primary btn-block">${isDeposit ? '+ Setor Sekarang' : '- Tarik Sekarang'}</button>
      </form>
    `);
    document.getElementById('sav-mut-form').onsubmit = (e) => {
      e.preventDefault();
      S.mutateSaving(
        id,
        S.parseMoney(document.getElementById('sm-amt').value),
        isDeposit,
        document.getElementById('sm-wallet').value,
        document.getElementById('sm-note').value
      );
      closeModal();
      renderMain();
      toast(isDeposit ? 'Berhasil setor tabungan' : 'Berhasil tarik tabungan');
    };
  }

  // --- MODAL: KELOLA KATEGORI ---
  function openCategoryManager() {
    openModal('Kelola Kategori Transaksi', `
      <button class="btn btn-primary btn-block" id="btn-new-cat-mgr" style="margin-bottom:12px;">+ Tambah Kategori Baru</button>
      <div style="max-height:55vh;overflow-y:auto;">
        ${S.state.categories.map(c => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border-color);">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:20px;">${c.icon}</span>
              <div>
                <div style="font-weight:700;font-size:14px;">${esc(c.name)}</div>
                <div style="font-size:11px;color:var(--text-secondary);">${c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</div>
              </div>
            </div>
            <button class="btn btn-sm btn-secondary" data-edit-cat="${c.id}">Edit</button>
          </div>
        `).join('')}
      </div>
    `);
    document.getElementById('btn-new-cat-mgr').onclick = () => openCategoryModal(null, 'expense', openCategoryManager);
    document.querySelectorAll('[data-edit-cat]').forEach(btn => {
      btn.onclick = () => openCategoryModal(btn.dataset.editCat, null, openCategoryManager);
    });
  }

  function openCategoryModal(editId = null, defaultType = 'expense', onDone = null) {
    const existing = editId ? S.getCategory(editId) : null;
    const type = existing ? existing.type : defaultType;
    const icons = ['🍔', '🛒', '🛵', '⚡', '🎮', '💊', '💼', '🚀', '🎁', '📚', '🏠', '👕', '☕', '🐶', '🏷️'];
    const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#38bdf8', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1'];

    openModal(existing ? 'Edit Kategori' : 'Tambah Kategori Baru', `
      <form id="cat-form">
        <div class="form-group">
          <label class="form-label">Nama Kategori</label>
          <input type="text" class="form-control" id="c-name" required value="${existing ? esc(existing.name) : ''}" placeholder="Contoh: Kopi & Nongkrong">
        </div>
        <div class="form-group">
          <label class="form-label">Jenis</label>
          <select class="form-control" id="c-type">
            <option value="expense" ${type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
            <option value="income" ${type === 'income' ? 'selected' : ''}>Pemasukan</option>
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Ikon</label>
            <select class="form-control" id="c-icon">
              ${icons.map(i => `<option value="${i}" ${existing && existing.icon === i ? 'selected' : ''}>${i}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Warna Grafik</label>
            <select class="form-control" id="c-color">
              ${colors.map(cl => `<option value="${cl}" ${existing && existing.color === cl ? 'selected' : ''}>${cl}</option>`).join('')}
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan Kategori</button>
        ${existing ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-cat" style="margin-top:8px;">Hapus Kategori</button>` : ''}
      </form>
    `);

    document.getElementById('cat-form').onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('c-name').value,
        type: document.getElementById('c-type').value,
        icon: document.getElementById('c-icon').value,
        color: document.getElementById('c-color').value
      };
      if (existing) S.updateCategory(existing.id, payload);
      else S.addCategory(payload);
      toast('Kategori disimpan');
      if (onDone) onDone();
      else { closeModal(); renderMain(); }
    };
    if (existing) {
      document.getElementById('btn-del-cat').onclick = () => {
        S.deleteCategory(existing.id);
        toast('Kategori dihapus');
        if (onDone) onDone();
        else { closeModal(); renderMain(); }
      };
    }
  }

  // --- MODAL: KELOLA SUMBER DANA (Cash, E-Wallet, Bank, Lainnya) ---
  function openWalletManager() {
    openModal('Kelola Sumber Dana', `
      <button class="btn btn-primary btn-block" id="btn-new-w-mgr" style="margin-bottom:12px;">+ Tambah Sumber Dana</button>
      <div style="max-height:55vh;overflow-y:auto;">
        ${S.state.wallets.map(w => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border-color);">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:22px;">${w.icon}</span>
              <div>
                <div style="font-weight:700;font-size:14px;">${esc(w.name)}</div>
                <div style="font-size:11px;color:${w.balance < 0 ? 'var(--expense-color)' : 'var(--text-secondary)'};">
                  ${esc(w.type)} · ${S.formatRp(w.balance)}
                </div>
              </div>
            </div>
            <button class="btn btn-sm btn-secondary" data-edit-w="${w.id}">Edit</button>
          </div>
        `).join('')}
      </div>
    `);
    document.getElementById('btn-new-w-mgr').onclick = () => openWalletModal(null, openWalletManager);
    document.querySelectorAll('[data-edit-w]').forEach(btn => {
      btn.onclick = () => openWalletModal(btn.dataset.editW, openWalletManager);
    });
  }

  function openWalletModal(editId = null, onDone = null) {
    const existing = editId ? S.getWallet(editId) : null;
    const types = ['Cash', 'E-Wallet', 'Bank', 'Kartu Kredit / Paylater', 'Lainnya'];
    const icons = ['💵', '📱', '🏦', '💳', '🪙', '💎', '🧾'];

    openModal(existing ? 'Edit Sumber Dana' : 'Tambah Sumber Dana', `
      <form id="w-form">
        <div class="form-group">
          <label class="form-label">Nama Sumber Dana</label>
          <input type="text" class="form-control" id="w-name" required value="${existing ? esc(existing.name) : ''}" placeholder="Contoh: BCA / DANA / Dompet Saku">
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tipe Sumber</label>
            <select class="form-control" id="w-type">
              ${types.map(tp => `<option value="${tp}" ${existing && existing.type === tp ? 'selected' : ''}>${tp}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Ikon</label>
            <select class="form-control" id="w-icon">
              ${icons.map(ic => `<option value="${ic}" ${existing && existing.icon === ic ? 'selected' : ''}>${ic}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Saldo Saat Ini (Boleh Minus, misal -50000)</label>
          <input type="text" inputmode="decimal" class="form-control money-input" data-allow-negative="1" id="w-bal" required value="${existing ? fmtMoneyInput(existing.balance) : '0,00'}">
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan Sumber Dana</button>
        ${existing && S.state.wallets.length > 1 ? `<button type="button" class="btn btn-danger btn-block" id="btn-del-w" style="margin-top:8px;">Hapus Sumber Dana</button>` : ''}
      </form>
    `);

    document.getElementById('w-form').onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('w-name').value,
        type: document.getElementById('w-type').value,
        icon: document.getElementById('w-icon').value,
        balance: S.parseMoney(document.getElementById('w-bal').value)
      };
      if (existing) S.updateWallet(existing.id, payload);
      else S.addWallet(payload);
      toast('Sumber dana disimpan');
      if (onDone) onDone();
      else { closeModal(); renderMain(); }
    };
    if (existing && S.state.wallets.length > 1) {
      document.getElementById('btn-del-w').onclick = () => {
        S.deleteWallet(existing.id);
        toast('Sumber dana dihapus');
        if (onDone) onDone();
        else { closeModal(); renderMain(); }
      };
    }
  }

  // --- MODAL: TOTAL PEMASUKAN & DISTRIBUSI ---
  function openIncomeSummaryModal() {
    let start = S.state.settings.periodStart;
    let end = S.state.settings.periodEnd;

    function renderIncView() {
      const incTxs = S.state.transactions.filter(t => t.type === 'income' && t.date >= start && t.date <= end);
      const totalInc = incTxs.reduce((s, t) => s + Number(t.amount), 0);

      const byWallet = {};
      incTxs.forEach(t => {
        byWallet[t.walletId] = (byWallet[t.walletId] || 0) + Number(t.amount);
      });

      openModal('Menu Total Pemasukan', `
        <div class="grid-2" style="margin-bottom:10px;">
          <div>
            <label class="form-label">Dari Tanggal</label>
            <input type="date" class="form-control" id="inc-start" value="${start}">
          </div>
          <div>
            <label class="form-label">Sampai Tanggal</label>
            <input type="date" class="form-control" id="inc-end" value="${end}">
          </div>
        </div>

        <div class="card hero-card" style="margin-bottom:12px;">
          <div class="hero-top"><span>Total Pemasukan Periode</span><span>${incTxs.length} Transaksi</span></div>
          <div class="hero-balance" style="margin-bottom:4px;">${S.formatRp(totalInc)}</div>
          <div style="font-size:11px;opacity:0.9;">Dari bank/sumber masuk, langsung bagi ke Cash & E-Wallet di bawah.</div>
        </div>

        <div class="grid-2" style="margin-bottom:12px;">
          <button class="btn btn-primary btn-sm" id="btn-inc-add">+ Catat Pemasukan</button>
          <button class="btn btn-secondary btn-sm" id="btn-inc-split">💸 Bagi Dana (Bank → Cash/E-Wallet)</button>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">Pemasukan Masuk per Sumber Dana</div>
          ${Object.keys(byWallet).length ? Object.entries(byWallet).map(([wId, amt]) => {
            const w = S.getWallet(wId);
            return `
              <div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-bottom:1px solid var(--border-color);">
                <span>${w ? w.icon + ' ' + esc(w.name) : 'Sumber Dana'}</span>
                <b style="color:var(--income-color);">${S.formatRp(amt)}</b>
              </div>
            `;
          }).join('') : '<div class="empty-state" style="padding:12px;">Belum ada pemasukan di periode ini.</div>'}
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:6px;">Riwayat Pemasukan</div>
          ${incTxs.length ? incTxs.map(renderTxItem).join('') : '<div class="empty-state" style="padding:12px;">Kosong.</div>'}
        </div>
      `);

      document.getElementById('inc-start').onchange = (e) => { start = e.target.value; renderIncView(); };
      document.getElementById('inc-end').onchange = (e) => { end = e.target.value; renderIncView(); };
      document.getElementById('btn-inc-add').onclick = () => openTxModal('income');
      document.getElementById('btn-inc-split').onclick = () => openSplitFundsModal();
      document.querySelectorAll('#modal-body [data-tx-id]').forEach(el => {
        el.onclick = () => openTxModal(null, el.dataset.txId);
      });
    }
    renderIncView();
  }

  // --- MODAL: BAGI DANA GAJI (BANK -> CASH, E-WALLET, DLL) ---
  function openSplitFundsModal() {
    const wallets = S.state.wallets;
    if (wallets.length < 2) {
      toast('Minimal butuh 2 sumber dana');
      return;
    }
    const defaultBank = wallets.find(w => w.type === 'Bank') || wallets[0];
    let fromId = defaultBank.id;

    function renderSplitForm() {
      const fromW = S.getWallet(fromId) || wallets[0];
      const targets = wallets.filter(w => w.id !== fromW.id);

      openModal('Bagi Dana (Alokasi Gaji)', `
        <form id="split-form">
          <div class="form-group">
            <label class="form-label">Sumber Dana Asal (Misal: Rekening Bank)</label>
            <select class="form-control" id="sp-from">
              ${wallets.map(w => `<option value="${w.id}" ${w.id === fromW.id ? 'selected' : ''}>${w.icon} ${esc(w.name)} (${S.formatRp(w.balance)})</option>`).join('')}
            </select>
          </div>

          <div class="card" style="padding:12px;margin-bottom:12px;">
            <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">
              Isi nominal yang ingin dibagikan ke masing-masing dompet (kosongkan jika tidak perlu):
            </div>
            ${targets.map(t => `
              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label">${t.icon} Ke ${esc(t.name)} (Saldo: ${S.formatRp(t.balance)})</label>
                <input type="text" inputmode="decimal" class="form-control money-input sp-target-amt" data-to-id="${t.id}" placeholder="0,00">
              </div>
            `).join('')}
          </div>

          <div class="card" style="padding:10px 12px;margin-bottom:12px;display:flex;justify-content:space-between;font-size:13px;">
            <span>Total Dibagikan: <b id="sp-total-out">Rp 0</b></span>
            <span>Sisa Asal: <b id="sp-remain">${S.formatRp(fromW.balance)}</b></span>
          </div>

          <div class="form-group">
            <label class="form-label">Tanggal & Catatan</label>
            <div class="grid-2">
              <input type="date" class="form-control" id="sp-date" value="${window.todayStr()}">
              <input type="text" class="form-control" id="sp-note" placeholder="Bagi gaji bulanan" value="Bagi dana dari ${esc(fromW.name)}">
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block">💸 Proses Bagi Dana</button>
          <button type="button" class="btn btn-secondary btn-block" id="btn-single-trf" style="margin-top:8px;">⇄ Pindah Dana Satuan (dengan Biaya Admin)</button>
        </form>
      `);

      function updateTotals() {
        let total = 0;
        document.querySelectorAll('.sp-target-amt').forEach(inp => {
          total += S.parseMoney(inp.value);
        });
        document.getElementById('sp-total-out').textContent = S.formatRp(total);
        const remEl = document.getElementById('sp-remain');
        const rem = fromW.balance - total;
        remEl.textContent = S.formatRp(rem);
        remEl.style.color = rem < 0 ? 'var(--expense-color)' : 'var(--income-color)';
      }

      document.getElementById('sp-from').onchange = (e) => { fromId = e.target.value; renderSplitForm(); };
      document.querySelectorAll('.sp-target-amt').forEach(inp => {
        inp.oninput = updateTotals;
      });
      document.getElementById('btn-single-trf').onclick = () => openTransferModal();

      document.getElementById('split-form').onsubmit = (e) => {
        e.preventDefault();
        const date = document.getElementById('sp-date').value || window.todayStr();
        const note = document.getElementById('sp-note').value;
        let count = 0;
        document.querySelectorAll('.sp-target-amt').forEach(inp => {
          const amt = S.parseMoney(inp.value);
          if (amt > 0) {
            const toW = S.getWallet(inp.dataset.toId);
            S.addTransaction({
              type: 'transfer',
              walletId: fromW.id,
              toWalletId: inp.dataset.toId,
              amount: amt,
              fee: 0,
              date,
              note: note || `Bagi dana ke ${toW ? toW.name : ''}`
            });
            count++;
          }
        });
        if (count === 0) {
          toast('Isi minimal satu nominal tujuan');
          return;
        }
        closeModal();
        renderMain();
        toast(`Berhasil membagi dana ke ${count} tujuan`);
      };
    }
    renderSplitForm();
  }

  // --- MODAL: LAPORAN BULANAN ---
  function openReportModal() {
    function renderReport() {
      const txs = S.state.transactions.filter(t => t.date >= reportRange.startDate && t.date <= reportRange.endDate);
      const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
      const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
      const net = income - expense;
      const saveRate = income > 0 ? Math.round((net / income) * 100) : 0;

      const byCatMap = {};
      txs.filter(t => t.type === 'expense').forEach(t => {
        byCatMap[t.categoryId] = (byCatMap[t.categoryId] || 0) + Number(t.amount);
      });
      const chartItems = Object.entries(byCatMap)
        .map(([catId, val]) => {
          const c = S.getCategory(catId);
          return {
            label: c ? c.name : 'Lainnya',
            icon: c ? c.icon : '📌',
            color: c ? c.color : '#94a3b8',
            value: val
          };
        })
        .sort((a, b) => b.value - a.value);

      openModal('Laporan Keuangan Bulanan', `
        <div class="grid-2 no-print" style="margin-bottom:12px;">
          <div>
            <label class="form-label">Dari Tanggal</label>
            <input type="date" class="form-control" id="rep-start" value="${reportRange.startDate}">
          </div>
          <div>
            <label class="form-label">Sampai Tanggal</label>
            <input type="date" class="form-control" id="rep-end" value="${reportRange.endDate}">
          </div>
        </div>

        <div class="card">
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">
            Periode: <b>${formatDateIndo(reportRange.startDate)} – ${formatDateIndo(reportRange.endDate)}</b>
          </div>
          ${window.Charts.compareBars(income, expense)}
          <div style="display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-color);font-size:13px;">
            <span>Arus Kas Bersih: <b style="color:${net >= 0 ? 'var(--income-color)' : 'var(--expense-color)'}">${S.formatRp(net)}</b></span>
            <span>Rasio Hemat: <b>${saveRate}%</b></span>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:10px;">Pengeluaran per Kategori</div>
          ${window.Charts.donut(chartItems, 'Total Keluar')}
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">Posisi Saldo Sumber Dana</div>
          ${S.state.wallets.map(w => `
            <div style="display:flex;justify-content:space-between;font-size:13px;padding:5px 0;">
              <span>${w.icon} ${esc(w.name)}</span>
              <b style="color:${w.balance < 0 ? 'var(--expense-color)' : 'inherit'}">${S.formatRp(w.balance)}</b>
            </div>
          `).join('')}
        </div>

        <div class="grid-2 no-print">
          <button class="btn btn-primary btn-sm" id="btn-export-csv">📄 Ekspor CSV</button>
          <button class="btn btn-secondary btn-sm" id="btn-print-rep">🖨️ Cetak / PDF</button>
        </div>
      `);

      document.getElementById('rep-start').onchange = (e) => { reportRange.startDate = e.target.value; renderReport(); };
      document.getElementById('rep-end').onchange = (e) => { reportRange.endDate = e.target.value; renderReport(); };
      document.getElementById('btn-export-csv').onclick = () => {
        const rows = [['Tanggal', 'Jenis', 'Kategori', 'Sumber Dana', 'Nominal', 'Catatan']];
        txs.forEach(t => {
          const cat = S.getCategory(t.categoryId);
          const w = S.getWallet(t.walletId);
          rows.push([
            t.date,
            t.type,
            cat ? cat.name : '-',
            w ? w.name : t.walletId,
            t.amount,
            (t.note || '').replace(/"/g, '""')
          ]);
        });
        const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
        const fname = `laporan-keuangan-${reportRange.startDate}_sd_${reportRange.endDate}.csv`;
        if (window.AndroidBridge && window.AndroidBridge.exportFile) {
          window.AndroidBridge.exportFile(fname, 'text/csv', csv);
        } else {
          const blob = new Blob([csv], { type: 'text/csv' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = fname;
          a.click();
        }
        toast('Laporan CSV diekspor');
      };
      document.getElementById('btn-print-rep').onclick = () => {
        if (window.AndroidBridge && window.AndroidBridge.printReport) {
          window.AndroidBridge.printReport(`Laporan_${reportRange.startDate}`);
        } else {
          window.print();
        }
      };
    }
    renderReport();
  }

  // --- MAIN RENDER DISPATCH ---
  function renderMain() {
    const root = document.getElementById('main-content');
    if (currentTab === 'home') renderHome(root);
    else if (currentTab === 'transactions') renderTransactions(root);
    else if (currentTab === 'budget') renderBudget(root);
    else if (currentTab === 'savings') renderSavings(root);
    else if (currentTab === 'settings') renderSettings(root);
    upgradeSelects(root);
  }

        document.addEventListener('input', (e) => {
    if (e.target && e.target.classList && e.target.classList.contains('money-input')) {
      liveFormatMoneyEl(e.target);
    }
  });

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el && el.classList && el.classList.contains('money-input')) {
      if (el.value === '0,00' || el.value === '0') el.value = '';
      else if (el.value.endsWith(',00')) el.value = el.value.slice(0, -3);
    }
    if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 260);
    }
  });

  document.addEventListener('focusout', (e) => {
    const el = e.target;
    if (el && el.classList && el.classList.contains('money-input') && el.value.trim() !== '') {
      el.value = fmtMoneyInput(S.parseMoney(el.value));
    }
  });


  function openThemedPicker(selectEl, btnEl) {
    const picker = document.getElementById('picker-backdrop');
    const titleEl = document.getElementById('picker-title');
    const bodyEl = document.getElementById('picker-body');

    let labelText = 'Pilih Opsi';
    const grp = selectEl.closest('.form-group, .setting-row');
    if (grp) {
      const lbl = grp.querySelector('.form-label, .setting-title');
      if (lbl && lbl.textContent.trim()) labelText = lbl.textContent.trim();
    }
    titleEl.textContent = labelText;

    const opts = Array.from(selectEl.options);
    bodyEl.innerHTML = opts.map((o, idx) => `
      <button type="button" class="picker-item ${o.value === selectEl.value ? 'selected' : ''}" data-opt-idx="${idx}">
        <span>${esc(o.textContent)}</span>
        <span class="picker-radio"></span>
      </button>
    `).join('');

    bodyEl.querySelectorAll('.picker-item').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.optIdx);
        selectEl.value = opts[idx].value;
        if (btnEl) {
          const txt = btnEl.querySelector('.csb-text');
          if (txt) txt.textContent = opts[idx].textContent;
        }
        picker.classList.remove('open');
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      };
    });

    picker.classList.add('open');
  }

  document.getElementById('picker-close').onclick = () => {
    document.getElementById('picker-backdrop').classList.remove('open');
  };
  document.getElementById('picker-backdrop').onclick = (e) => {
    if (e.target.id === 'picker-backdrop') {
      document.getElementById('picker-backdrop').classList.remove('open');
    }
  };




  // --- BOOTSTRAP ---
  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  };
  document.getElementById('fab-add').onclick = () => openTxModal('expense');
  document.getElementById('btn-quick-theme').onclick = () => switchTab('settings');
  document.getElementById('btn-quick-report').onclick = () => openReportModal();

  applyTheme(S.state.settings.theme || 'liquid-glass');
  applyVisualPrefs();
  renderMain();
  showPinLockIfNeeded();
})();
