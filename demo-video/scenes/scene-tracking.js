const { seg, eo, lerp } = kit;
kit.scene('tracking', {
  init(kit) {
    const steps = [['Placed', '17 Nov 2026', 1], ['Under process', 'Delivery date 16 Dec 2026', 1], ['Shipped · DC 271002611', '17 Nov · invoice 271002617', 1], ['Shipped · DC 271002669', '20 Nov · invoice 271002668', 1], ['Shipped · DC 271002670', '20 Nov · invoice 271002669', 1], ['40 units still to ship', '8 sizes pending', 0]];
    const step = (s, i) => '<div class="tracking-step" style="display:flex;gap:12px"><div style="display:flex;flex-direction:column;align-items:center;width:18px"><span style="width:16px;height:16px;border-radius:8px;margin-top:3px;box-sizing:border-box;' + (s[2] ? 'background:var(--main)' : 'background:#ffffff;border:2px solid color-mix(in srgb, var(--second) 30%, #ffffff)') + '"></span>' + (i < 5 ? '<span style="width:2px;flex:1;min-height:10px;background:' + (steps[i + 1][2] ? 'var(--main)' : 'var(--line)') + '"></span>' : '') + '</div><div style="display:flex;flex-direction:column;gap:1px;padding-bottom:9px"><span style="font-size:17px;font-weight:600">' + s[0] + '</span><span class="ui-small" style="font-size:13px">' + s[1] + '</span></div></div>';
    const row = (n, c, q, col) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 2px;border-top:2px solid var(--line)"><div style="display:flex;flex-direction:column;gap:1px"><span style="font-size:17px;font-weight:600">Premier+ ' + n + ' mm</span><span class="ui-small" style="font-size:13px">' + c + '</span></div><span style="font-size:16px;font-weight:700;color:' + col + '">' + q + '</span></div>';
    const pend = row('3.00 × 24', 'FGSRS-PRP-30024', '6 to ship', '#92400E') + row('3.00 × 32', 'FGSRS-PRP-30032', '8 to ship', '#92400E') + row('3.50 × 48', 'FGSRS-PRP-35048', '5 to ship', '#92400E');
    const ship = row('3.00 × 20', 'FGSRS-PRP-30020 · DC 271002669', '15 shipped', '#166534') + row('3.00 × 13', 'FGSRS-PRP-30013 · DC 271002611', '6 shipped', '#166534') + row('3.50 × 32', 'DC 271002611 (4) · 271002670 (2)', '6 shipped', '#166534');
    const tab = (cls, label) => '<span class="' + cls + '" style="height:46px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600">' + label + '</span>';
    const screen = '<div class="ui-top" style="flex-direction:row;align-items:center;gap:10px"><span style="font-size:30px;color:var(--second)">‹</span><div style="display:flex;flex-direction:column"><span style="font-size:21px;font-weight:700">Order 271001032</span><span class="ui-small" style="font-size:14px">Placed 17 Nov 2026 · 20 sizes</span></div></div>' +
      '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px;flex:1"><div class="ui-card" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:19px;font-weight:700">Partly shipped</span><span class="ui-small" style="font-size:14px">65 of 105 units</span></div><div class="ui-bar"><span style="width:62%"></span></div><div style="display:flex;flex-direction:column;margin-top:4px">' + steps.map(step).join('') + '</div></div>' +
      '<div class="ui-card" style="flex-direction:column;align-items:stretch;gap:4px;padding:10px 12px"><div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:4px;background:var(--ground);border-radius:12px;padding:4px">' + tab('tracking-tp', 'Pending (8 · 40)') + tab('tracking-ts', 'Shipped (12 · 65)') + '</div><div style="position:relative;height:200px"><div class="tracking-lp" style="position:absolute;inset:0">' + pend + '</div><div class="tracking-ls" style="position:absolute;inset:0;opacity:0">' + ship + '</div></div></div></div>';
    kit.stage.append(kit.h('<div class="ground">' + W.phone('tracking-phone', screen) + W.caption('tracking-words', 'Step 5 · Inside an order', 'See what’s shipped and what’s pending', 'Every delivery challan and invoice, plus each size still to ship.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.tracking-phone'), scr: q('.tracking-phone .scr'), words: q('.tracking-words'), tp: q('.tracking-tp'), ts: q('.tracking-ts'), lp: q('.tracking-lp'), ls: q('.tracking-ls') });
    this.steps = [...kit.stage.querySelectorAll('.tracking-step')];
    this.pTab = W.at(this.ts, this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 8))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.steps.forEach((s, i) => { const p = eo(seg(t, 0.3 + i * 0.22, 0.7 + i * 0.22)); s.style.opacity = p; s.style.transform = 'translateX(' + lerp(-14, 0, p).toFixed(1) + 'px)'; });
    const sh = t >= 5.0;
    this.tp.style.background = sh ? 'transparent' : '#ffffff'; this.tp.style.color = sh ? 'var(--muted)' : 'var(--second)';
    this.ts.style.background = sh ? '#ffffff' : 'transparent'; this.ts.style.color = sh ? 'var(--second)' : 'var(--muted)';
    const sw = eo(seg(t, 5.0, 5.4));
    this.lp.style.opacity = 1 - sw; this.ls.style.opacity = sw;
    this.tap.render(t, this.pTab, 4.95);
  },
});