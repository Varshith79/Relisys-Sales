const { seg, eo, eob, lerp } = kit;
kit.scene('order', {
  init(kit) {
    const ln = (s, c, q) => '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:2px solid var(--line)"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:19px;font-weight:600">' + s + '</span><span class="ui-small" style="font-size:13px">' + c + '</span></div><span style="font-size:21px;font-weight:700">× ' + q + '</span></div>';
    const grp = (name, units, lines) => '<div class="ui-card order-grp" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:22px;font-weight:700">' + name + '</span><span class="ui-small">' + units + ' units</span></div>' + lines + '</div>';
    const screen = '<div class="ui-top"><span class="ui-strong" style="font-size:27px">Your cart</span></div>' +
      '<div style="padding:16px 18px;display:flex;flex-direction:column;gap:12px;flex:1">' + grp('Premier+', 15, ln('3.00 × 15 mm', 'FGSRS-PRP-30015', 10) + ln('3.00 × 20 mm', 'FGSRS-PRP-30020', 5)) + grp('Release R', 8, ln('2.75 × 18 mm', 'FGSRS-RRS-27518', 8)) +
      '<div class="ui-card order-grp" style="flex-direction:column;align-items:stretch;gap:8px"><span class="ui-small" style="color:var(--second);font-weight:600">Ship to</span><div class="ui-field" style="height:52px;color:var(--second);font-size:17px">Ramdas Sales India Pvt Ltd · Mumbai</div></div></div>' +
      '<div style="background:#ffffff;border-top:2px solid var(--line);padding:14px 20px 24px;display:flex;flex-direction:column;gap:12px;flex-shrink:0"><div style="display:flex;justify-content:space-between;font-size:21px;font-weight:700"><span>Total</span><span>3 sizes · 23 units</span></div><div class="ui-btn order-btn">Place order</div></div>' +
      '<div class="order-done" style="position:absolute;inset:0;background:#ffffff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:40px;text-align:center;opacity:0"><div class="order-check" style="width:110px;height:110px;border-radius:55px;background:var(--okbg);display:flex;align-items:center;justify-content:center"><svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#166534;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path class="order-tick" d="m5 12 5 5 9-10" style="stroke-dasharray:24;stroke-dashoffset:24"></path></svg></div><span style="font-size:31px;font-weight:700">Order placed</span><span class="ui-badge b-grey" style="font-size:17px">Status: Placed</span><span class="ui-small" style="font-size:19px;line-height:1.45">Relisys will confirm the delivery date. Track it any time in My orders.</span></div>';
    kit.stage.append(kit.h('<div class="ground">' + W.phone('order-phone', screen) + W.caption('order-words', 'Step 3 · Order', 'Place the order, no prices needed', 'It goes straight into SAP as a Sales Order for Relisys to confirm.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.order-phone'), scr: q('.order-phone .scr'), words: q('.order-words'), btn: q('.order-btn'), done: q('.order-done'), check: q('.order-check'), tick: q('.order-tick') });
    this.grps = [...kit.stage.querySelectorAll('.order-grp')];
    this.pBtn = W.at(this.btn, this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.grps.forEach((g, i) => { const p = eo(seg(t, 0.1 + i * 0.2, 0.6 + i * 0.2)); g.style.opacity = p; g.style.transform = 'translateY(' + lerp(22, 0, p).toFixed(1) + 'px)'; });
    W.press(this.btn, t, 2.6);
    this.tap.render(t, this.pBtn, 2.6);
    const d = eo(seg(t, 3.0, 3.4));
    this.done.style.opacity = d;
    this.done.style.transform = 'translateY(' + lerp(30, 0, d).toFixed(1) + 'px)';
    this.check.style.transform = 'scale(' + lerp(0.6, 1, eob(seg(t, 3.1, 3.6), 1.6)).toFixed(3) + ')';
    this.tick.style.strokeDashoffset = (24 * (1 - eo(seg(t, 3.3, 3.7)))).toFixed(2);
  },
});