const { seg, eo, lerp } = kit;
kit.scene('sizes', {
  init(kit) {
    const dias = ['2.25', '2.50', '2.75', '3.00', '3.50', '4.00', '4.50', '5.00'];
    const rows = [['13', 0], ['15', 0], ['18', 0], ['20', 0], ['24', 6], ['28', 0]];
    const btn = 'width:48px;height:48px;border-radius:12px;border:2px solid var(--line);background:#ffffff;font-size:26px;display:flex;align-items:center;justify-content:center;flex-shrink:0';
    const row = (r) => '<div class="ui-card sizes-row" style="padding:8px 8px 8px 16px;gap:8px"><div style="display:flex;flex-direction:column;gap:3px;flex:1;min-width:0"><span style="font-size:20px;font-weight:600">3.00 × ' + r[0] + ' mm</span><span class="ui-small" style="font-size:13px">FGSRS-PRP-300' + r[0] + '</span>' + (r[1] ? '<span class="ui-badge b-amber sizes-pend" style="align-self:flex-start;font-size:13px">' + r[1] + ' already pending on open orders</span>' : '') + '</div><div style="' + btn + '">−</div><span class="sizes-q" style="width:34px;text-align:center;font-size:22px;font-weight:700">0</span><div class="sizes-plus" style="' + btn + '">+</div></div>';
    const screen = '<div class="ui-top"><span class="ui-strong" style="font-size:27px">Premier+</span><span class="ui-small" style="color:var(--second);font-weight:600">1 · Diameter (mm)</span><div style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:8px">' + dias.map((d) => '<div class="sizes-dia" style="height:50px;border-radius:12px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:600;background:#ffffff">' + d + '</div>').join('') + '</div></div>' +
      '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:8px;flex:1;overflow:hidden"><span class="ui-small" style="color:var(--second);font-weight:600">2 · Length &amp; quantity for Ø 3.00</span>' + rows.map(row).join('') + '</div>' +
      '<div style="background:#ffffff;border-top:2px solid var(--line);padding:14px 20px 24px;display:flex;align-items:center;gap:14px;flex-shrink:0"><div style="display:flex;flex-direction:column;flex:1"><span class="ui-small sizes-count">0 sizes selected</span><span class="sizes-units" style="font-size:24px;font-weight:700">0 units</span></div><div class="ui-btn sizes-add" style="height:60px">Add to cart</div></div>';
    kit.stage.append(kit.h('<div class="ground">' + W.phone('sizes-phone', screen) + W.caption('sizes-words', 'Step 2 · Sizes', 'Pick a diameter, then length and quantity', 'Sizes already pending on an open order are flagged, so nothing gets ordered twice.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.sizes-phone'), scr: q('.sizes-phone .scr'), words: q('.sizes-words'), count: q('.sizes-count'), units: q('.sizes-units'), add: q('.sizes-add'), pend: q('.sizes-pend') });
    this.dia = [...kit.stage.querySelectorAll('.sizes-dia')][3];
    this.rows = [...kit.stage.querySelectorAll('.sizes-row')];
    this.qs = [...kit.stage.querySelectorAll('.sizes-q')];
    const plus = [...kit.stage.querySelectorAll('.sizes-plus')];
    this.pDia = W.at(this.dia, this.scr); this.p15 = W.at(plus[1], this.scr); this.p20 = W.at(plus[3], this.scr); this.pAdd = W.at(this.add, this.scr);
    this.t15 = Array.from({ length: 10 }, (_, i) => 1.6 + i * 0.15);
    this.t20 = Array.from({ length: 5 }, (_, i) => 3.4 + i * 0.18);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 7))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    const on = t >= 0.85;
    this.dia.style.background = on ? 'var(--main)' : '#ffffff';
    this.dia.style.color = on ? '#ffffff' : 'var(--second)';
    this.dia.style.borderColor = on ? 'var(--main)' : 'var(--line)';
    this.rows.forEach((r, i) => { const p = eo(seg(t, 0.9 + i * 0.07, 1.3 + i * 0.07)); r.style.opacity = p; r.style.transform = 'translateY(' + lerp(16, 0, p).toFixed(1) + 'px)'; });
    const n15 = this.t15.filter((a) => t >= a + 0.05).length, n20 = this.t20.filter((a) => t >= a + 0.05).length;
    this.qs[1].textContent = String(n15); this.qs[3].textContent = String(n20);
    this.rows[1].style.borderColor = n15 ? 'var(--main)' : 'var(--line)';
    this.rows[3].style.borderColor = n20 ? 'var(--main)' : 'var(--line)';
    const sz = (n15 ? 1 : 0) + (n20 ? 1 : 0);
    this.count.textContent = sz + ' size' + (sz === 1 ? '' : 's') + ' selected';
    this.units.textContent = (n15 + n20) + ' units';
    const glow = seg(t, 4.5, 4.8) - seg(t, 5.6, 6.0);
    this.pend.style.boxShadow = '0 0 0 ' + (4 * glow).toFixed(1) + 'px color-mix(in srgb, #d99a1e 45%, transparent)';
    this.rows[4].style.borderColor = glow > 0.05 ? '#d99a1e' : 'var(--line)';
    let tp = [this.pDia, 0.8];
    if (t > 1.4) tp = [this.p15, this.t15.reduce((a, b) => (t >= b - 0.05 ? b : a), this.t15[0])];
    if (t > 3.25) tp = [this.p20, this.t20.reduce((a, b) => (t >= b - 0.05 ? b : a), this.t20[0])];
    if (t > 5.9) tp = [this.pAdd, 6.3];
    this.tap.render(t, tp[0], tp[1]);
    W.press(this.add, t, 6.3);
  },
});