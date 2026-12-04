// ============================================================
// OFFLINE DATA STORE (LocalStorage) - DOMPETKU KEUANGAN
// ============================================================

const STORAGE_KEY = 'dompetku_keuangan_v1';

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function monthBounds(dateObj = new Date(), cycleStartDay = 1) {
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth();
  const d = dateObj.getDate();

  let start, end;
  if (cycleStartDay === 1) {
    start = new Date(y, m, 1);
    end = new Date(y, m + 1, 0);
  } else {
    if (d >= cycleStartDay) {
      start = new Date(y, m, cycleStartDay);
      end = new Date(y, m + 1, cycleStartDay - 1);
    } else {
      start = new Date(y, m - 1, cycleStartDay);
      end = new Date(y, m, cycleStartDay - 1);
    }
  }
  const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  return { start: fmt(start), end: fmt(end) };
}

function defaultState() {
  const bounds = monthBounds(new Date(), 1);
  return {
    version: 1,
    settings: {
      theme: 'liquid-glass',
      cycleStartDay: 1,
      hideBalance: false,
      periodStart: bounds.start,
      periodEnd: bounds.end
    },
    wallets: [
      { id: 'w_cash', name: 'Uang Tunai (Cash)', type: 'Cash', balance: 500000, icon: '💵', color: '#22c55e' },
      { id: 'w_ewallet', name: 'E-Wallet (GoPay/OVO)', type: 'E-Wallet', balance: 350000, icon: '📱', color: '#38bdf8' },
      { id: 'w_bank', name: 'Rekening Bank', type: 'Bank', balance: 2500000, icon: '🏦', color: '#818cf8' }
    ],
    categories: [
      { id: 'cat_gaji', name: 'Gaji & Bonus', type: 'income', icon: '💼', color: '#22c55e' },
      { id: 'cat_usaha', name: 'Usaha / Freelance', type: 'income', icon: '🚀', color: '#10b981' },
      { id: 'cat_hadiah', name: 'Hadiah / Lainnya', type: 'income', icon: '🎁', color: '#06b6d4' },
      { id: 'cat_makan', name: 'Makan & Minum', type: 'expense', icon: '🍔', color: '#f43f5e' },
      { id: 'cat_transport', name: 'Transportasi', type: 'expense', icon: '🛵', color: '#f59e0b' },
      { id: 'cat_belanja', name: 'Belanja Harian', type: 'expense', icon: '🛒', color: '#ec4899' },
      { id: 'cat_tagihan', name: 'Tagihan & Listrik', type: 'expense', icon: '⚡', color: '#8b5cf6' },
      { id: 'cat_hiburan', name: 'Hiburan', type: 'expense', icon: '🎮', color: '#3b82f6' },
      { id: 'cat_kesehatan', name: 'Kesehatan', type: 'expense', icon: '💊', color: '#14b8a6' }
    ],
    transactions: [
      {
        id: 'tx_demo_1',
        type: 'income',
        amount: 2500000,
        categoryId: 'cat_gaji',
        walletId: 'w_bank',
        date: bounds.start,
        note: 'Saldo awal / Pemasukan bulan ini'
      },
      {
        id: 'tx_demo_2',
        type: 'expense',
        amount: 45000,
        categoryId: 'cat_makan',
        walletId: 'w_cash',
        date: todayStr(),
        note: 'Makan siang'
      }
    ],
    budgets: [
      {
        id: 'b_makan',
        categoryId: 'cat_makan',
        limit: 1200000,
        startDate: bounds.start,
        endDate: bounds.end,
        note: 'Anggaran makan bulanan'
      },
      {
        id: 'b_transport',
        categoryId: 'cat_transport',
        limit: 500000,
        startDate: bounds.start,
        endDate: bounds.end,
        note: 'Bensin & ojek online'
      }
    ],
    savings: [
      {
        id: 'sav_darurat',
        name: 'Dana Darurat',
        target: 10000000,
        current: 1500000,
        targetDate: '',
        icon: '🛡️',
        walletId: 'w_bank'
      }
    ]
  };
}

window.Store = {
  state: null,

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
        if (!this.state.settings) this.state.settings = defaultState().settings;
        if (!this.state.wallets) this.state.wallets = defaultState().wallets;
        if (!this.state.categories) this.state.categories = defaultState().categories;
        if (!this.state.transactions) this.state.transactions = [];
        if (!this.state.budgets) this.state.budgets = [];
        if (!this.state.savings) this.state.savings = [];
      } else {
        this.state = defaultState();
        this.save();
      }
    } catch (e) {
      this.state = defaultState();
    }
    return this.state;
  },

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  },

  uid(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  },

  formatRp(num) {
    const n = Number(num) || 0;
    const abs = Math.abs(Math.round(n));
    const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return n < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
  },

  // --- WALLETS (Bisa Minus!) ---
  getWallet(id) {
    return this.state.wallets.find(w => w.id === id);
  },

  addWallet({ name, type, balance, icon, color }) {
    const w = {
      id: this.uid('w'),
      name: name.trim(),
      type: type || 'Lainnya',
      balance: Number(balance) || 0,
      icon: icon || '💳',
      color: color || '#38bdf8'
    };
    this.state.wallets.push(w);
    this.save();
    return w;
  },

  updateWallet(id, data) {
    const w = this.getWallet(id);
    if (!w) return;
    Object.assign(w, {
      name: data.name !== undefined ? data.name.trim() : w.name,
      type: data.type !== undefined ? data.type : w.type,
      balance: data.balance !== undefined ? Number(data.balance) : w.balance,
      icon: data.icon !== undefined ? data.icon : w.icon,
      color: data.color !== undefined ? data.color : w.color
    });
    this.save();
  },

  deleteWallet(id) {
    if (this.state.wallets.length <= 1) return false;
    this.state.wallets = this.state.wallets.filter(w => w.id !== id);
    this.save();
    return true;
  },

  // --- CATEGORIES ---
  getCategory(id) {
    return this.state.categories.find(c => c.id === id);
  },

  addCategory({ name, type, icon, color }) {
    const c = {
      id: this.uid('cat'),
      name: name.trim(),
      type,
      icon: icon || '🏷️',
      color: color || '#38bdf8'
    };
    this.state.categories.push(c);
    this.save();
    return c;
  },

  updateCategory(id, data) {
    const c = this.getCategory(id);
    if (!c) return;
    Object.assign(c, data);
    this.save();
  },

  deleteCategory(id) {
    this.state.categories = this.state.categories.filter(c => c.id !== id);
    this.save();
  },

  // --- TRANSACTIONS (Connect ke Sumber Dana & Saldo Bisa Minus) ---
  _applyTxEffect(tx, reverse = false) {
    const sign = reverse ? -1 : 1;
    const amt = Number(tx.amount) || 0;

    if (tx.type === 'income') {
      const w = this.getWallet(tx.walletId);
      if (w) w.balance += sign * amt;
    } else if (tx.type === 'expense') {
      const w = this.getWallet(tx.walletId);
      if (w) w.balance -= sign * amt; // Saldo boleh minus!
    } else if (tx.type === 'transfer') {
      const fromW = this.getWallet(tx.walletId);
      const toW = this.getWallet(tx.toWalletId);
      const fee = Number(tx.fee) || 0;
      if (fromW) fromW.balance -= sign * (amt + fee);
      if (toW) toW.balance += sign * amt;
    }
  },

  addTransaction(txData) {
    const tx = {
      id: this.uid('tx'),
      type: txData.type,
      amount: Number(txData.amount) || 0,
      categoryId: txData.categoryId || '',
      walletId: txData.walletId,
      toWalletId: txData.toWalletId || '',
      fee: Number(txData.fee) || 0,
      date: txData.date || todayStr(),
      note: (txData.note || '').trim()
    };
    this._applyTxEffect(tx, false);
    this.state.transactions.unshift(tx);
    this.save();
    return tx;
  },

  updateTransaction(id, newData) {
    const idx = this.state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return;
    const oldTx = this.state.transactions[idx];
    this._applyTxEffect(oldTx, true); // Batalkan efek saldo lama

    const updated = {
      ...oldTx,
      ...newData,
      amount: Number(newData.amount !== undefined ? newData.amount : oldTx.amount) || 0,
      fee: Number(newData.fee !== undefined ? newData.fee : oldTx.fee) || 0
    };
    this._applyTxEffect(updated, false); // Terapkan efek saldo baru
    this.state.transactions[idx] = updated;
    this.save();
  },

  deleteTransaction(id) {
    const idx = this.state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return;
    const tx = this.state.transactions[idx];
    this._applyTxEffect(tx, true);
    this.state.transactions.splice(idx, 1);
    this.save();
  },

  // --- BUDGETS (Tanggal Mulai & Akhir Fleksibel) ---
  addBudget({ categoryId, limit, startDate, endDate, note }) {
    const b = {
      id: this.uid('b'),
      categoryId,
      limit: Number(limit) || 0,
      startDate: startDate || this.state.settings.periodStart,
      endDate: endDate || this.state.settings.periodEnd,
      note: (note || '').trim()
    };
    this.state.budgets.push(b);
    this.save();
    return b;
  },

  updateBudget(id, data) {
    const b = this.state.budgets.find(x => x.id === id);
    if (!b) return;
    Object.assign(b, {
      ...data,
      limit: data.limit !== undefined ? Number(data.limit) : b.limit
    });
    this.save();
  },

  deleteBudget(id) {
    this.state.budgets = this.state.budgets.filter(b => b.id !== id);
    this.save();
  },

  getBudgetSpent(budget) {
    return this.state.transactions
      .filter(t =>
        t.type === 'expense' &&
        t.categoryId === budget.categoryId &&
        t.date >= budget.startDate &&
        t.date <= budget.endDate
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);
  },

  // --- SAVINGS (Tabungan & Impian) ---
  addSaving({ name, target, current, targetDate, icon, walletId }) {
    const s = {
      id: this.uid('sav'),
      name: name.trim(),
      target: Number(target) || 0,
      current: Number(current) || 0,
      targetDate: targetDate || '',
      icon: icon || '🎯',
      walletId: walletId || (this.state.wallets[0] && this.state.wallets[0].id) || ''
    };
    this.state.savings.push(s);
    this.save();
    return s;
  },

  updateSaving(id, data) {
    const s = this.state.savings.find(x => x.id === id);
    if (!s) return;
    Object.assign(s, {
      ...data,
      target: data.target !== undefined ? Number(data.target) : s.target,
      current: data.current !== undefined ? Number(data.current) : s.current
    });
    this.save();
  },

  deleteSaving(id) {
    this.state.savings = this.state.savings.filter(s => s.id !== id);
    this.save();
  },

  mutateSaving(id, amount, isDeposit, walletId, note) {
    const s = this.state.savings.find(x => x.id === id);
    if (!s) return;
    const amt = Math.abs(Number(amount) || 0);
    const w = this.getWallet(walletId);

    if (isDeposit) {
      s.current += amt;
      if (w) w.balance -= amt; // Bisa minus jika saldo dompet kurang
      this.state.transactions.unshift({
        id: this.uid('tx'),
        type: 'transfer',
        amount: amt,
        categoryId: '',
        walletId: walletId,
        toWalletId: 'SAVINGS_' + s.id,
        fee: 0,
        date: todayStr(),
        note: note || `Setor ke Tabungan: ${s.name}`
      });
    } else {
      s.current = Math.max(0, s.current - amt);
      if (w) w.balance += amt;
      this.state.transactions.unshift({
        id: this.uid('tx'),
        type: 'transfer',
        amount: amt,
        categoryId: '',
        walletId: 'SAVINGS_' + s.id,
        toWalletId: walletId,
        fee: 0,
        date: todayStr(),
        note: note || `Tarik dari Tabungan: ${s.name}`
      });
    }
    this.save();
  },

  // --- BACKUP / RESTORE ---
  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  },

  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
      throw new Error('Format file backup tidak valid.');
    }
    this.state = parsed;
    this.save();
  }
};

window.todayStr = todayStr;
window.monthBounds = monthBounds;
