// ============================================================
// OFFLINE SVG CHARTS (Zero External Library)
// ============================================================

window.Charts = {
  donut(items, totalLabel = 'Total') {
    const total = items.reduce((s, i) => s + i.value, 0);
    if (total <= 0) {
      return `<div class="empty-state">Belum ada data pengeluaran pada periode ini.</div>`;
    }

    const size = 160;
    const stroke = 24;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = items.map((item) => {
      const pct = item.value / total;
      const dash = pct * circ;
      const seg = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${item.color}" stroke-width="${stroke}" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})" />`;
      offset += dash;
      return seg;
    }).join('');

    const legend = items.map((item) => {
      const pct = Math.round((item.value / total) * 100);
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:7px;">
            <span style="width:10px;height:10px;border-radius:3px;background:${item.color};display:inline-block;"></span>
            <span>${item.icon || ''} ${item.label}</span>
          </div>
          <div style="font-weight:700;">${pct}% · ${window.Store.formatRp(item.value)}</div>
        </div>
      `;
    }).join('');

    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;">
        <div style="position:relative;width:${size}px;height:${size}px;">
          <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
            <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg-card-alt)" stroke-width="${stroke}" />
            ${slices}
          </svg>
          <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;">
            <span style="font-size:10px;color:var(--text-secondary);">${totalLabel}</span>
            <span style="font-size:13px;font-weight:800;">${window.Store.formatRp(total)}</span>
          </div>
        </div>
        <div style="width:100%;">${legend}</div>
      </div>
    `;
  },

  compareBars(income, expense) {
    const max = Math.max(income, expense, 1);
    const incPct = Math.round((income / max) * 100);
    const expPct = Math.round((expense / max) * 100);
    return `
      <div>
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
            <span style="color:var(--income-color);">Pemasukan</span>
            <span>${window.Store.formatRp(income)}</span>
          </div>
          <div class="progress-track"><div class="progress-fill success" style="width:${incPct}%"></div></div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
            <span style="color:var(--expense-color);">Pengeluaran</span>
            <span>${window.Store.formatRp(expense)}</span>
          </div>
          <div class="progress-track"><div class="progress-fill danger" style="width:${expPct}%"></div></div>
        </div>
      </div>
    `;
  }
};
