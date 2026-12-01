const { seg, eo, lerp } = kit;
kit.scene('account', {
  init(kit) {
    const kv = (k, v) => '<span class="ui-small" style="font-size:15px">' + k + '</span><span style="font-size:15px;font-weight:600">' + v + '</span>';
    const menu = (l, cls) => '<div class="' + (cls || '') + '" style="display:flex;align-items:center;gap:12px;min-height:62px;padding:0 18px;border-top:2px solid var(--line);font-size:19px;font-weight:500"><span style="flex:1">' + l + '</span><span style="color:#9CA3AF;font-size:22px">›</span></div>';
    const acct = '<div class="ui-top" style="padding-bottom:16px"><span class="ui-strong" style="font-size:27px">Account</span></div>' +
      '<div style="flex:1;padding:16px;display:flex;flex-direction:column;gap:14px;overflow:hidden">' +
      '<div class="ui-card acc-a" style="flex-direction:column;align-items:stretch;gap:14px;padding:18px"><div style="display:flex;gap:14px;align-items:center"><span style="width:58px;height:58px;border-radius:14px;background:var(--main);color:#fff;font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center">RS</span><span style="display:flex;flex-direction:column;gap:3px"><span style="font-size:19px;font-weight:700">Ramdas Sales India Private Limited</span><span class="ui-small" style="font-size:15px">CD1374 · Domestic · Mumbai</span></span></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div style="background:var(--ground);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column"><span style="font-size:24px;font-weight:700">137</span><span class="ui-small" style="font-size:14px">Orders since Feb 2026</span></div><div style="background:var(--ground);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column"><span style="font-size:24px;font-weight:700">17</span><span class="ui-small" style="font-size:14px">Open orders</span></div></div>' +
      '<div style="display:grid;grid-template-columns:auto 1fr;gap:8px 16px">' + kv('Login mobile', '+91 ••••• •••00') + kv('GSTIN', '27AANCR4919D1Z6') + kv('Ship-to', '14 addresses from SAP') + '</div></div>' +
      '<div class="ui-card acc-b" style="flex-direction:column;align-items:stretch;gap:0;padding:0;overflow:hidden">' + menu('Notifications').replace('border-top:2px solid var(--line);', '') + menu('Frequent items') + menu('Help &amp; contact Relisys', 'acc-help') + '</div>' +
      '<span class="acc-c" style="height:58px;border-radius:16px;border:2px solid #FCA5A5;color:#B91C1C;background:#fff;font-size:19px;font-weight:600;display:flex;align-items:center;justify-content:center">Sign out</span></div>' + W.nav('Account');
    const faq = (q, a) => '<div style="border-top:2px solid var(--line);padding:16px 18px;display:flex;flex-direction:column;gap:8px"><span style="font-size:18px;font-weight:600;display:flex;justify-content:space-between">' + q + '<span style="color:var(--muted)">' + (a ? '−' : '+') + '</span></span>' + (a ? '<span class="ui-small" style="font-size:15px;line-height:1.5">' + a + '</span>' : '') + '</div>';
    const help = '<div class="ui-top" style="padding-bottom:16px"><span class="ui-strong" style="font-size:27px">‹ Help &amp; contact</span></div>' +
      '<div style="flex:1;padding:16px;display:flex;flex-direction:column;gap:14px;overflow:hidden">' +
      '<div class="ui-card" style="flex-direction:column;align-items:stretch;gap:14px;padding:18px"><span class="ui-small" style="font-size:13px;font-weight:700;letter-spacing:.04em">YOUR RELISYS CONTACT</span><span style="font-size:21px;font-weight:700;margin-top:-8px">Relisys sales desk</span><div style="display:flex;gap:8px"><span class="ui-btn" style="flex:1;height:52px;font-size:18px">Call</span><span class="ui-ghost" style="flex:1;color:#166534;border-color:#86EFAC">WhatsApp</span><span class="ui-ghost" style="flex:1">Email</span></div></div>' +
      '<div class="ui-card" style="flex-direction:column;align-items:stretch;gap:0;padding:0;overflow:hidden"><span style="padding:16px 18px;font-size:19px;font-weight:700">Common questions</span>' +
      faq('What do the order statuses mean?', 'Placed: Relisys has your order. Under process: a delivery date is set. Partly shipped: some sizes are dispatched. Shipped: everything is dispatched.') + faq('Why are prices not shown?') + faq('Can I cancel an order?') + faq('How do I change my login mobile?') + '</div></div>' + W.nav('');
    const screen = '<div class="acc-s1" style="position:absolute;inset:0;display:flex;flex-direction:column">' + acct + '</div><div class="acc-s2" style="position:absolute;inset:0;display:flex;flex-direction:column;background:var(--ground)">' + help + '</div>';
    kit.stage.append(kit.h('<div class="ground">' + W.phone('acc-phone', screen) + W.caption('acc-words', 'Account & help', 'Their details, straight from SAP', 'Company, login mobile, GSTIN and every ship-to address. Help explains statuses and how to reach Relisys.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.acc-phone'), scr: q('.acc-phone .scr'), words: q('.acc-words'), s1: q('.acc-s1'), s2: q('.acc-s2'), helpRow: q('.acc-help') });
    this.parts = [q('.acc-a'), q('.acc-b'), q('.acc-c')];
    this.pHelp = W.at(this.helpRow, this.scr);
    this.tap = W.tap(kit); this.phone.append(this.tap.el);
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t);
    this.parts.forEach((p, i) => { const k = eo(seg(t, 0.2 + i * 0.2, 0.7 + i * 0.2)); p.style.opacity = k; p.style.transform = 'translateY(' + lerp(20, 0, k).toFixed(1) + 'px)'; });
    this.helpRow.style.background = t >= 3.0 && t < 3.4 ? 'var(--soft)' : '#ffffff';
    const sw = eo(seg(t, 3.3, 3.75));
    this.s2.style.transform = 'translateX(' + (100 * (1 - sw)).toFixed(2) + '%)';
    this.s2.style.opacity = t < 3.3 ? 0 : 1;
    this.s1.style.transform = 'translateX(' + (-25 * sw).toFixed(2) + '%)';
    this.tap.render(t, this.pHelp, 2.95);
  },
});
