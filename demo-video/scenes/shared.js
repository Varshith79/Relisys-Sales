// The Relisys desk: a phone with the real customer app on it, captions to its right. Scenes stage these.
window.W = {
  phone(cls, screen) {
    return '<div class="phone ' + cls + '" style="left:300px;top:65px"><div class="scr">' + screen + '</div></div>';
  },
  caption(cls, kicker, line, sub) {
    return '<div class="words ' + cls + '" style="left:900px;top:320px;width:880px"><span class="kicker">' + kicker + '</span><h2 class="line">' + line + '</h2><p class="sub">' + sub + '</p></div>';
  },
  nav(active) {
    const it = (n) => '<span class="' + (n === active ? 'on' : '') + '">' + n + '</span>';
    return '<div class="ui-nav">' + it('Products') + it('Frequent items') + it('My orders') + it('Account') + '</div>';
  },
  // Centre of an element inside the phone, in phone coordinates (the screen sits 20px in).
  at(el, scr) {
    let x = 0, y = 0, n = el;
    while (n && n !== scr) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return [x + el.offsetWidth / 2 + 20, y + el.offsetHeight / 2 + 20];
  },
  // A finger tap ring at time t0.
  tap(kit) {
    const el = kit.el('div', { class: 'tap' });
    return {
      el,
      render(t, p, t0) {
        const k = (t - t0) / 0.55;
        el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px';
        if (k < -0.4 || k > 1) { el.style.opacity = 0; return; }
        const q = Math.max(0, k);
        el.style.opacity = k < 0 ? (k + 0.4) / 0.4 * 0.9 : 0.9 * (1 - q);
        el.style.transform = 'scale(' + (k < 0 ? 0.7 : 0.7 + q * 0.9) + ')';
      },
    };
  },
  // Caption entrance: kicker, then the line word by word, then the sub.
  words(kit, box, t) {
    const k = box.querySelector('.kicker'), l = box.querySelector('.line'), s = box.querySelector('.sub');
    k.style.opacity = kit.eo(kit.seg(t, 0, 0.4));
    kit.TextFx.fadeFromRight(l, t, 0.1);
    const p = kit.eo(kit.seg(t, 1.0, 1.6));
    s.style.opacity = p; s.style.transform = 'translateY(' + (16 * (1 - p)).toFixed(1) + 'px)';
  },
  // Button press dip.
  press(el, t, t0) {
    const d = Math.max(0, Math.min(1, (t - t0) / 0.12)) - Math.max(0, Math.min(1, (t - t0 - 0.2) / 0.18));
    el.style.transform = 'scale(' + (1 - 0.04 * d).toFixed(3) + ')';
  },
};