const { seg, eo, eob, lerp, TextFx } = kit;
kit.scene('end', {
  init(kit) {
    const steps = ['Sign in', 'Pick sizes', 'Place order', 'Track in My orders', 'Cancel while Placed', 'Frequent items', 'Notifications', 'Account & help'];
    kit.stage.append(kit.h('<div class="ground"><div class="end-mark" style="position:absolute;left:220px;top:240px;font-size:200px;font-weight:700;letter-spacing:-0.04em;color:var(--main)">Relisys</div>' +
      '<div class="words end-words" style="left:228px;top:510px;width:1460px"><h2 class="line end-line">Customer order portal</h2><p class="sub end-sub">Order in a few taps. Track every order straight from SAP.</p></div>' +
      '<div style="position:absolute;left:228px;top:760px;width:1480px;display:flex;flex-wrap:wrap;gap:14px">' + steps.map((s, i) => '<span class="end-step" style="font-size:26px;font-weight:600;padding:14px 22px;border-radius:14px;background:#ffffff;border:2px solid var(--line)">' + (i + 1) + ' · ' + s + '</span>').join('') + '</div>' +
      '<p class="end-note" style="position:absolute;left:228px;bottom:60px;margin:0;font-size:22px;color:var(--muted)">Concept mock · November 2026</p></div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { mark: q('.end-mark'), line: q('.end-line'), sub: q('.end-sub'), note: q('.end-note') });
    this.steps = [...kit.stage.querySelectorAll('.end-step')];
  },
  render(t) {
    const m = eob(seg(t, 0, 0.7), 1.5);
    this.mark.style.opacity = eo(seg(t, 0, 0.4));
    this.mark.style.transform = 'translateX(' + (lerp(-30, 0, m) + t * 2).toFixed(1) + 'px) scale(' + lerp(0.96, 1, m).toFixed(3) + ')';
    TextFx.fadeFromRight(this.line, t, 0.35);
    this.sub.style.opacity = eo(seg(t, 0.9, 1.4));
    this.steps.forEach((s, i) => { const p = eo(seg(t, 1.2 + i * 0.2, 1.7 + i * 0.2)); s.style.opacity = p; s.style.transform = 'translateY(' + lerp(20, 0, p).toFixed(1) + 'px)'; });
    this.note.style.opacity = eo(seg(t, 2.2, 2.7));
  },
});