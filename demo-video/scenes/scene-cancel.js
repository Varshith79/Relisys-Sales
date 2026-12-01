const { seg, eo, eob, lerp } = kit;
kit.scene('cancel', {
  init(kit) {
    const other = (num, date, badge, bcls, note) => '<div class="ui-card" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:19px;font-weight:700">' + num + '</span><span class="ui-small" style="font-size:14px">Placed ' + date + '</span></div><span class="ui-badge ' + bcls + '">' + badge + '</span></div><span class="ui-small" style="font-size:14px">' + note + '</span></div>';
    const first = '<div class="ui-card cancel-card" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:19px;font-weight:700">New order</span><span class="ui-small" style="font-size:14px">Placed 25 Nov 2026 · 3 sizes · 23 units</span></div><span class="ui-badge b-grey cancel-badge">Placed</span></div><span class="ui-small cancel-note" style="font-size:14px">Waiting for Relisys to confirm the delivery date</span>' +
      '<div class="cancel-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:8px;border-top:2px solid var(--line)"><span class="ui-small" style="font-size:13px;line-height:1.35">You can cancel until Relisys sets the delivery date.</span><span class="cancel-btn" style="flex-shrink:0;height:44px;padding:0 14px;border-radius:12px;border:2px solid color-mix(in srgb, #c0392b 45%, #ffffff);color:#B91C1C;font-size:16px;font-weight:600;display:flex;align-items:center;background:#ffffff">Cancel order</span></div></div>';
    const sheet = '<div class="cancel-dim" style="position:absolute;inset:0;background:rgba(17,24,39,0.45);opacity:0"></div><div class="cancel-sheet" style="position:absolute;left:0;right:0;bottom:0;background:#ffffff;border-radius:28px 28px 0 0;padding:28px 24px 36px;display:flex;flex-direction:column;gap:14px"><span style="font-size:25px;font-weight:700">Cancel this order?</span><span class="ui-small" style="font-size:17px;line-height:1.45">3 sizes · 23 units. The Sales Order is cancelled in SAP and nothing is shipped.</span><div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px;margin-top:6px"><div class="ui-ghost" style="height:58px">Keep order</div><div class="cancel-yes" style="height:58px;border-radius:14px;background:#B91C1C;color:#ffffff;font-size:19px;font-weight:600;display:flex;align-items:center;justify-content:center">Cancel order</div></div></div>';
    const screen = '<div class="ui-top" style="gap:6px"><span class="ui-strong" style="font-size:27px">My orders</span><span class="ui-small" style="font-size:15px">Ramdas Sales India Private Limited · CD1374</span></div>' +
      '<div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;flex:1">' + first + other('Order 271001055', '24 Nov 2026', 'Under process', 'b-amber', 'Delivery date 23 Dec 2026 · contact Relisys to change') + other('Order 271001032', '17 Nov 2026', 'Partly shipped', 'b-blue', '65 of 105 units shipped') + '</div>' + W.nav('My orders') + sheet;
    kit.stage.append(kit.h('<div class="ground">' + W.phone('cancel-phone', screen) + W.caption('cancel-words', 'Step 6 · Cancel', 'Changed your mind? Cancel while it’s Placed', 'Once Relisys sets the delivery date, the order is in process and customers contact Relisys instead.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.cancel-phone'), scr: q('.cancel-phone .scr'), words: q('.cancel-words'), card: q('.cancel-card'), badge: q('.cancel-badge'), note: q('.cancel-note'), row: q('.cancel-row'), btn: q('.cancel-btn'), dim: q('.cancel-dim'), sheet: q('.cancel-sheet'), yes: q('.cancel-yes') });
    this.pBtn = W.at(this.btn, this.scr);
    this.pYes = W.at(this.yes, this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    W.press(this.btn, t, 1.7);
    const open = eo(seg(t, 2.0, 2.4)) - eo(seg(t, 3.6, 3.9));
    this.dim.style.opacity = open;
    this.sheet.style.transform = 'translateY(' + (100 * (1 - open)).toFixed(1) + '%)';
    W.press(this.yes, t, 3.2);
    const done = t >= 3.8;
    this.badge.textContent = done ? 'Cancelled' : 'Placed';
    this.badge.className = 'ui-badge cancel-badge ' + (done ? 'b-red' : 'b-grey');
    this.note.textContent = done ? 'Cancelled by you · nothing was shipped' : 'Waiting for Relisys to confirm the delivery date';
    this.row.style.display = done ? 'none' : 'flex';
    const fl = seg(t, 3.8, 4.1) - seg(t, 4.6, 5.0);
    this.card.style.borderColor = fl > 0.05 ? 'color-mix(in srgb, #c0392b 45%, #ffffff)' : 'var(--line)';
    this.tap.render(t, t < 2.6 ? this.pBtn : this.pYes, t < 2.6 ? 1.7 : 3.2);
  },
});