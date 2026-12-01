const { seg, eo, eob, lerp } = kit;
kit.scene('catalogue', {
  init(kit) {
    const prods = [['Premier+', '2.25–5.00', '8–48', 86], ['Pristine+', '2.25–5.00', '8–48', 107], ['Pristine', '2.25–5.00', '10–48', 84]];
    const card = (p) => '<div class="ui-card catalogue-card"><div style="width:64px;height:64px;border-radius:12px;background:var(--soft);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:var(--main);stroke-width:1.5;stroke-linecap:round"><rect x="3" y="9" width="18" height="6" rx="3"></rect><path d="M7 9l2 6M11 9l2 6M15 9l2 6"></path></svg></div><div style="display:flex;flex-direction:column;gap:4px;flex:1"><span style="font-size:23px;font-weight:700">' + p[0] + '</span><span class="ui-small" style="font-size:15px">Ø ' + p[1] + ' · L ' + p[2] + ' mm · ' + p[3] + ' sizes</span></div></div>';
    const bell = '<div style="position:relative;width:48px;height:48px;border-radius:12px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:var(--second);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg><span style="position:absolute;top:4px;right:4px;width:18px;height:18px;border-radius:9px;background:var(--accent);color:#ffffff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">2</span></div>';
    const screen = '<div class="ui-top"><div style="display:flex;justify-content:space-between;align-items:center"><span class="ui-brand">Relisys</span>' + bell + '</div><span class="ui-small">Ordering for · CD1374</span><span class="ui-strong" style="font-size:22px">Ramdas Sales India Private Limited</span><div class="ui-field catalogue-search" style="height:54px;font-size:18px">Search size, item code or product</div></div>' +
      '<div style="padding:16px 20px;display:flex;flex-direction:column;gap:12px"><div class="ui-card catalogue-last" style="gap:10px"><div style="flex:1;display:flex;flex-direction:column;gap:3px"><span class="ui-small" style="font-size:14px">Last order · 24 Nov 2026</span><span style="font-size:18px;font-weight:700">271001055 · 6 sizes · 18 units</span></div><div class="ui-ghost" style="height:46px">Reorder</div></div>' +
      '<span style="font-size:20px;font-weight:700">Frequently ordered</span>' + prods.map(card).join('') + '</div>' + W.nav('Products');
    kit.stage.append(kit.h('<div class="ground">' + W.phone('catalogue-phone', screen) + W.caption('catalogue-words', 'Step 1 · Catalogue', 'Every product they’re allowed to order', 'Search by size or item code, or reorder the last order in one tap.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.catalogue-phone'), scr: q('.catalogue-phone .scr'), words: q('.catalogue-words'), last: q('.catalogue-last') });
    this.cards = [...kit.stage.querySelectorAll('.catalogue-card')];
    this.pCard = W.at(this.cards[0], this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    const lp = eo(seg(t, 0.1, 0.6));
    this.last.style.opacity = lp; this.last.style.transform = 'translateY(' + (24 * (1 - lp)).toFixed(1) + 'px)';
    this.cards.forEach((c, i) => { const p = eob(seg(t, 0.4 + i * 0.25, 1.0 + i * 0.25), 1.5); c.style.opacity = Math.min(1, seg(t, 0.4 + i * 0.25, 0.7 + i * 0.25)); c.style.transform = 'translateY(' + lerp(36, 0, p).toFixed(1) + 'px)'; });
    const sel = seg(t, 4.9, 5.1);
    this.cards[0].style.borderColor = sel > 0 ? 'var(--main)' : 'var(--line)';
    this.cards[0].style.background = 'color-mix(in srgb, var(--soft) ' + Math.round(sel * 100) + '%, #ffffff)';
    this.tap.render(t, this.pCard, 4.9);
  },
});