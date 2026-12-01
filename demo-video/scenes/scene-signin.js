const { seg, eo, lerp } = kit;
kit.scene('signin', {
  init(kit) {
    const head = '<div style="display:flex;flex-direction:column;gap:12px"><span style="font-size:48px;font-weight:700;letter-spacing:-0.03em;color:var(--main)">Relisys</span><span style="font-size:30px;font-weight:700">Order portal</span><span class="ui-small" style="font-size:19px;line-height:1.45">Sign in with your registered mobile number.</span></div>';
    const mob = '<div class="signin-a" style="position:absolute;left:34px;right:34px;top:330px;display:flex;flex-direction:column;gap:16px"><span class="ui-small" style="color:var(--second);font-weight:600">Mobile number</span><div style="display:flex;gap:10px"><div class="ui-field" style="color:var(--second)">+91</div><div class="ui-field" style="flex:1;color:var(--second)"><span class="signin-typed"></span><span class="signin-caret" style="display:inline-block;width:2px;height:26px;background:var(--main);margin-left:2px"></span></div></div><div class="ui-btn signin-send" style="margin-top:10px">Send code</div></div>';
    const otp = '<div class="signin-b" style="position:absolute;left:34px;right:34px;top:330px;display:flex;flex-direction:column;gap:16px;opacity:0"><span class="ui-small" style="color:var(--second);font-weight:600">Enter the 6-digit code</span><span class="ui-small">Sent by SMS to +91 ••••• •••00</span><div style="display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:8px">' + [0, 1, 2, 3, 4, 5].map(() => '<div class="ui-field signin-box" style="padding:0;justify-content:center;font-size:28px;font-weight:700;color:var(--second)"></div>').join('') + '</div><div class="ui-btn signin-verify" style="margin-top:10px">Verify &amp; sign in</div></div>';
    const screen = '<div style="position:relative;flex:1;background:#ffffff;padding:110px 34px 0">' + head + mob + otp + '</div>';
    kit.stage.append(kit.h('<div class="ground">' + W.phone('signin-phone', screen) + W.caption('signin-words', 'Relisys customer app', 'Sign in with a one-time code', 'Customers use their registered mobile number. No passwords to remember.') + '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { phone: q('.signin-phone'), scr: q('.signin-phone .scr'), words: q('.signin-words'), a: q('.signin-a'), b: q('.signin-b'), typed: q('.signin-typed'), caret: q('.signin-caret'), send: q('.signin-send'), verify: q('.signin-verify') });
    this.boxes = [...kit.stage.querySelectorAll('.signin-box')];
    this.pSend = W.at(this.send, this.scr);
    this.b.style.display = 'flex';
    this.pVerify = W.at(this.verify, this.scr);
    this.tap = W.tap(kit);
    this.phone.append(this.tap.el);
    this.num = '90000 00000';
    this.code = '482916';
  },
  render(t) {
    this.phone.style.transform = 'scale(' + lerp(1, 1.025, eo(seg(t, 0, 6))).toFixed(4) + ')';
    W.words(kit, this.words, t + 0.4);
    this.typed.textContent = this.num.slice(0, Math.max(0, Math.min(this.num.length, Math.floor((t - 0.6) * 11))));
    this.caret.style.opacity = t < 1.8 ? (Math.floor(t / 0.53) % 2 ? 0.2 : 1) : 0;
    W.press(this.send, t, 2.2);
    const sw = eo(seg(t, 2.5, 2.9));
    this.a.style.opacity = 1 - sw;
    this.b.style.opacity = sw;
    this.b.style.transform = 'translateX(' + (30 * (1 - sw)).toFixed(1) + 'px)';
    this.boxes.forEach((bx, i) => { const on = t >= 3.0 + i * 0.16; bx.textContent = on ? this.code[i] : ''; bx.style.borderColor = on ? 'var(--main)' : 'var(--line)'; });
    W.press(this.verify, t, 4.7);
    this.tap.render(t, t < 3.5 ? this.pSend : this.pVerify, t < 3.5 ? 2.2 : 4.7);
  },
});