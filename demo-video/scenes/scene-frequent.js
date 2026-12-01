const { seg, eo, lerp } = kit;
kit.scene('frequent', {
  init(kit) {
    // Ramdas Sales' most ordered sizes, last 12 months (SAP RDR1)
    const R = [['3.00 × 36 mm', 44, 4, 1], ['2.75 × 24 mm', 43, 4, 1], ['3.00 × 28 mm', 42, 4, 0], ['3.00 × 20 mm', 41, 5, 1], ['3.00 × 32 mm', 41, 5, 0], ['2.50 × 24 mm', 41, 4, 0]];
    const star = (on) => '<svg width="26" height="26" viewBox="0 0 24 24" fill="' + (on ? '#F59E0B' : 'none') + '" stroke="' + (on ? '#F59E0B' : '#9CA3AF') + '" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
    const row = (r, i) => '<div class="ui-card freq-row freq-row-' + i + '" style="padding:10px 10px 10px 8px;gap:8px">' + star(r[3]) + '<div style="display:flex;flex-direction:column;gap:3px;flex:1;min-width:0"><span style="font-size:19px;font-weight:600">Premier+ ' + r[0] + '</span><span class="ui-small" style="font-size:14px">in ' + r[1] + ' orders · usually ' + r[2] + '</span></div><div style="display:flex;align-items:center;gap:4px"><span style="width:46px;height:46px;border-radius:12px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:24px">−</span><span class="freq-q freq-q-' + i + '" style="width:34px;text-align:center;font-size:20px;font-weight:700">0</span><span class="freq-plus-' + i + '" style="width:46px;height:46px;border-radius:12px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:24px">+</span></div></div>';
    const screen = '<div class="ui-top" style="gap:8px"><span class="ui-strong" style="font-size:27px">Frequent items</span><span class="ui-small" style="font-size:15px">Sizes you order often, ready to add in one tap</span><div style="display:flex;gap:8px;margin-top:6px"><span style="height:40px;padding:0 16px;border-radius:20px;background:var(--second);color:#fff;font-size:15px;font-weight:600;display:flex;align-items:center">Frequently ordered</span><span style="height:40px;padding:0 16px;border-radius:20px;border:2px solid var(--line);background:#fff;font-size:15px;font-weight:600;display:flex;align-items:center">Saved (3)</span></div></div>' +
      '<div style="flex:1;padding:14px 16px;display:flex;flex-direction:column;gap:10px;overflow:hidden"><span class="ui-small" style="font-size:14px">From your orders in the last 12 months. The first + adds your usual quantity.</span>' + R.map(row).join('') + '</div>' +
      '<div style="background:#fff;border-top:2px solid var(--line);padding:14px 18px;display:flex;align-items:center;gap:12px"><div style="display:flex;flex-direction:column;flex:1"><span class="ui-small freq-sizes" style="font-size:15px">0 sizes</span><span class="freq-units" style="font-size:22px;font-weight:700">0 units</span></div><span class="ui-btn freq-add" style="height:58px">Add to cart</span></div>' +
      '<div class="freq-toast" style="position:absolute;left:20px;right:20px;bottom:190px;background:var(--second);color:#fff;border-radius:16px;padding:16px 18px;font-size:18px;font-weight:600;opacity:0">2 sizes · 8 units added to cart</div>' + W.nav('Frequent items');
    kit.stage.append(kit.h('<div class="ground">' + W.phone('freq-phone', screen) + W.caption('freq-words', 'Frequent items', 'Their usual sizes, one tap away', 'Built from each customer’s own SAP orders. The first + fills in the quantity they usually order.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.freq-phone'), scr: q('.freq-phone .scr'), words: q('.freq-words'), add: q('.freq-add'), toast: q('.freq-toast'), sizes: q('.freq-sizes'), units: q('.freq-units') });
    this.rows = [...kit.stage.querySelectorAll('.freq-row')];
    this.qs = [q('.freq-q-0'), q('.freq-q-1')];
    this.p0 = W.at(q('.freq-plus-0'), this.scr); this.p1 = W.at(q('.freq-plus-1'), this.scr); this.pAdd = W.at(this.add, this.scr);
    this.tap = W.tap(kit); this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.rows.forEach((r, i) => { const p = eo(seg(t, 0.2 + i * 0.12, 0.7 + i * 0.12)); r.style.opacity = p; r.style.transform = 'translateY(' + lerp(20, 0, p).toFixed(1) + 'px)'; });
    const a = t >= 2.0, b = t >= 3.0, done = t >= 4.4;
    this.qs[0].textContent = a && !done ? '4' : '0';
    this.qs[1].textContent = b && !done ? '4' : '0';
    this.rows[0].style.borderColor = a && !done ? 'var(--main)' : 'var(--line)';
    this.rows[1].style.borderColor = b && !done ? 'var(--main)' : 'var(--line)';
    const n = done ? 0 : (a ? 1 : 0) + (b ? 1 : 0);
    this.sizes.textContent = n + ' sizes'; this.units.textContent = n * 4 + ' units';
    W.press(this.add, t, 4.3);
    const tp = eo(seg(t, 4.5, 4.8)) * (1 - eo(seg(t, 5.7, 6)));
    this.toast.style.opacity = tp; this.toast.style.transform = 'translateY(' + (10 * (1 - tp)).toFixed(1) + 'px)';
    this.tap.render(t, t < 2.6 ? this.p0 : t < 3.7 ? this.p1 : this.pAdd, t < 2.6 ? 1.9 : t < 3.7 ? 2.9 : 4.25);
  },
});
