const { seg, eo, lerp } = kit;
kit.scene('notifications', {
  init(kit) {
    const N = [
      [1, 'o', 'Order 271001055 is under process', 'Relisys set the delivery date to 23 Dec 2026.', 'Today'],
      [1, 'o', 'Order 271001028 partly shipped', 'DC 271002712 · 12 units shipped. 8 still to ship.', 'Today'],
      [1, 'o', 'Order received', 'Your order of 3 sizes · 23 units has been placed with Relisys.', 'Today'],
      [0, 'o', 'Order 271001004 shipped in full', 'All 170 units shipped.', '20 Nov 2026'],
      [0, 'n', 'Welcome to the Relisys Order portal', 'Place orders any time and follow them until they ship.', '20 Nov 2026']
    ];
    const row = (n, i) => '<div class="nt-row nt-row-' + i + '" style="display:flex;gap:14px;align-items:flex-start;padding:16px 20px;border-bottom:2px solid var(--line);background:' + (n[0] ? 'color-mix(in srgb, var(--main) 7%, #ffffff)' : '#ffffff') + '"><span style="width:44px;height:44px;border-radius:12px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;background:' + (n[1] === 'n' ? 'var(--amberbg);color:#92400E' : 'var(--soft);color:var(--main)') + '">' + (n[1] === 'n' ? 'i' : '▤') + '</span><span style="display:flex;flex-direction:column;gap:4px;flex:1"><span style="font-size:19px;font-weight:600">' + n[2] + '</span><span class="ui-small" style="font-size:15px;line-height:1.4">' + n[3] + '</span><span class="ui-small" style="font-size:13px">' + n[4] + '</span></span>' + (n[0] ? '<span class="nt-dot" style="width:11px;height:11px;border-radius:6px;background:var(--accent);margin-top:8px;flex-shrink:0"></span>' : '') + '</div>';
    const chip = (l, on) => '<span style="height:40px;padding:0 15px;border-radius:20px;font-size:15px;font-weight:600;display:flex;align-items:center;' + (on ? 'background:var(--second);color:#fff' : 'border:2px solid var(--line);background:#fff') + '">' + l + '</span>';
    const screen = '<div class="ui-top" style="gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="ui-strong" style="font-size:27px">Notifications</span><span style="font-size:16px;font-weight:600;color:var(--main)">Mark all read</span></div><div style="display:flex;gap:8px">' + chip('All · 3 new', 1) + chip('Orders', 0) + chip('From Relisys', 0) + '</div></div>' +
      '<div style="flex:1;overflow:hidden"><div style="padding:14px 20px 6px;font-size:14px;font-weight:600;color:var(--muted)">Today</div>' + N.slice(0, 3).map(row).join('') + '<div style="padding:14px 20px 6px;font-size:14px;font-weight:600;color:var(--muted)">Earlier</div>' + N.slice(3).map((n, i) => row(n, i + 3)).join('') + '</div>' + W.nav('');
    kit.stage.append(kit.h('<div class="ground">' + W.phone('nt-phone', screen) + W.caption('nt-words', 'Notifications', 'Told the moment an order moves', 'Under process, shipped with the DC number, and notices from Relisys. Also sent by SMS.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.nt-phone'), scr: q('.nt-phone .scr'), words: q('.nt-words'), target: q('.nt-row-1') });
    this.rows = [...kit.stage.querySelectorAll('.nt-row')];
    this.pT = W.at(this.target, this.scr);
    this.tap = W.tap(kit); this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 5))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.rows.forEach((r, i) => { const p = eo(seg(t, 0.2 + i * 0.15, 0.7 + i * 0.15)); r.style.opacity = p; r.style.transform = 'translateX(' + lerp(30, 0, p).toFixed(1) + 'px)'; });
    W.press(this.target, t, 3.4);
    if (t >= 3.5) this.target.style.background = '#ffffff';
    this.tap.render(t, this.pT, 3.3);
  },
});
