const { seg, eo, lerp } = kit;
kit.scene('myorders', {
  init(kit) {
    const card = (cls, num, date, badge, bcls, note, pct) => '<div class="ui-card ' + cls + '" style="flex-direction:column;align-items:stretch;gap:9px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:19px;font-weight:700">' + num + '</span><span class="ui-small" style="font-size:14px">Placed ' + date + '</span></div><span class="ui-badge ' + bcls + '">' + badge + '</span></div>' + (pct >= 0 ? '<div class="ui-bar"><span style="width:' + pct + '%"></span></div>' : '') + '<span class="ui-small" style="font-size:14px">' + note + '</span></div>';
    const all = card('myorders-c', 'New order', '25 Nov 2026', 'Placed', 'b-grey', 'Waiting for Relisys to confirm the delivery date', -1) +
      card('myorders-c', 'Order 271001055', '24 Nov 2026', 'Under process', 'b-amber', 'Delivery date 23 Dec 2026', -1) +
      card('myorders-c', 'Order 271001032', '17 Nov 2026', 'Partly shipped', 'b-blue', '65 of 105 units shipped', 62) +
      card('myorders-c', 'Order 271001004', '11 Nov 2026', 'Shipped', 'b-green', '170 of 170 units shipped', 100);
    const part = card('myorders-p myorders-target', 'Order 271001032', '17 Nov 2026', 'Partly shipped', 'b-blue', '65 of 105 units shipped', 62) +
      card('myorders-p', 'Order 271001030', '17 Nov 2026', 'Partly shipped', 'b-blue', '94 of 152 units shipped', 62) +
      card('myorders-p', 'Order 271001028', '17 Nov 2026', 'Partly shipped', 'b-blue', '225 of 296 units shipped', 76);
    const chips = [['All · 7', 'a'], ['Placed · 1', ''], ['Under process · 1', ''], ['Partly shipped · 3', 'p'], ['Shipped · 2', '']];
    const chip = (c) => '<span class="myorders-chip' + (c[1] ? ' myorders-chip-' + c[1] : '') + '" style="flex-shrink:0;height:40px;padding:0 14px;border-radius:20px;border:2px solid var(--line);background:#ffffff;font-size:15px;font-weight:600;display:flex;align-items:center;white-space:nowrap">' + c[0] + '</span>';
    const screen = '<div class="ui-top" style="gap:8px"><span class="ui-strong" style="font-size:27px">My orders</span><span class="ui-small" style="font-size:15px">Ramdas Sales India Private Limited · CD1374</span><div class="myorders-chips" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">' + chips.map(chip).join('') + '</div></div>' +
      '<div style="position:relative;flex:1"><div class="myorders-all" style="position:absolute;left:16px;right:16px;top:14px;display:flex;flex-direction:column;gap:10px">' + all + '</div><div class="myorders-part" style="position:absolute;left:16px;right:16px;top:14px;display:flex;flex-direction:column;gap:10px;opacity:0">' + part + '</div></div>' + W.nav('My orders');
    kit.stage.append(kit.h('<div class="ground">' + W.phone('myorders-phone', screen) + W.caption('myorders-words', 'Step 4 · My orders', 'Every order, with its live status', 'Placed, Under process, Partly shipped or Shipped, taken from SAP. Filter by any status.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.myorders-phone'), scr: q('.myorders-phone .scr'), words: q('.myorders-words'), all: q('.myorders-all'), part: q('.myorders-part'), chipA: q('.myorders-chip-a'), chipP: q('.myorders-chip-p'), chipRow: q('.myorders-chips'), target: q('.myorders-target') });
    this.cards = [...kit.stage.querySelectorAll('.myorders-c')];
    this.pChip = W.at(this.chipP, this.scr);
    this.pCard = W.at(this.target, this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 7))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.cards.forEach((c, i) => { const p = eo(seg(t, 0.2 + i * 0.2, 0.7 + i * 0.2)); c.style.opacity = p; c.style.transform = 'translateY(' + lerp(22, 0, p).toFixed(1) + 'px)'; });
    const f = t >= 3.0;
    const style = (el, on) => { el.style.background = on ? 'var(--main)' : '#ffffff'; el.style.color = on ? '#ffffff' : 'var(--second)'; el.style.borderColor = on ? 'var(--main)' : 'var(--line)'; };
    style(this.chipA, !f); style(this.chipP, f);
    const sw = eo(seg(t, 3.0, 3.4));
    this.all.style.opacity = 1 - sw;
    this.part.style.opacity = sw;
    this.part.style.transform = 'translateY(' + (16 * (1 - sw)).toFixed(1) + 'px)';
    const sel = seg(t, 6.2, 6.4);
    this.target.style.borderColor = sel > 0 ? 'var(--main)' : 'var(--line)';
    this.tap.render(t, t < 4.5 ? this.pChip : this.pCard, t < 4.5 ? 2.9 : 6.2);
  },
});