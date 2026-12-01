// Captures a screenshot of each walk-through step from the public prototype (sample data).
// Usage: node tools/shots.mjs <base-url> <out-dir>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [BASE, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const prof = fs.mkdtempSync('/tmp/relshots-');
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs;
for (let i = 0; i < 50; i++) { try { tabs = await (await fetch('http://127.0.0.1:9333/json')).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (code) => { const r = await cdp('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(code.slice(0, 80) + ' :: ' + JSON.stringify(r.result.exceptionDetails.exception?.description)); return r.result?.result?.value; };
await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await cdp('Page.enable');
await cdp('Page.navigate', { url: BASE + 'phone.html' }); await sleep(2500);
await ev(`localStorage.clear();location.reload();`); await sleep(2500);
const shot = async (name) => { await sleep(350); const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('shot', name); };
// helpers available in page
const H = `const w=ms=>new Promise(r=>setTimeout(r,ms));const B=re=>[...document.querySelectorAll('button,a,[data-go],[data-act]')].find(b=>re.test(b.textContent.trim()));const Q=s=>document.querySelector(s);const typeIn=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};const top=()=>{const m=Q('.main');if(m)m.scrollTop=0;};`;
const run = (code) => ev(H + code);

await shot('01-signin');
await run(`typeIn(Q('#mob'),'6358699199');`); await shot('02-number');
await run(`B(/Send code/).click();await w(300);`); await shot('03-code');
await run(`[...document.querySelectorAll('[data-otp]')].forEach((i,k)=>typeIn(i,String(k+1)));await w(200);`); await shot('04-code-typed');
await run(`B(/Verify/).click();await w(500);`); await shot('05-home');
await run(`typeIn(Q('header input'),'3.00 x 24');await w(400);`); await shot('06-search');
await run(`typeIn(Q('header input'),'');await w(300);B(/^Premier\\+/).click();await w(400);[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='3.00').click();await w(300);`);
await run(`for(const n of [0,0,0,1,1,2]){[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='+')[n].click();await w(120);} top();`); await shot('07-sizes');
await run(`B(/View cart/).click();await w(400);`); await shot('08-cart');
await run(`const m=Q('.main');m.scrollTop=m.scrollHeight;await w(200);`); await shot('09-cart-shipto');
await run(`B(/Place order/).click();await w(600);top();`); await shot('10-orders');
await run(`B(/^Partly shipped/).click();await w(300);`); await shot('11-filter');
await run(`B(/^All/).click();await w(200);B(/^Order 271001032/).click();await w(400);`); await shot('12-order');
await run(`B(/^Pending/).scrollIntoView();B(/^Shipped \\(/).click();await w(300);`); await shot('13-order-shipped');
await run(`Q('[aria-label=Back]').click();await w(300);Q('[data-go=freq]').click();await w(400);`); await shot('14-frequent');
await run(`Q('[data-go=home]').click();await w(300);Q('[aria-label^=Notifications]').click();await w(400);`); await shot('15-notifications');
await run(`Q('[aria-label=Back]')?.click();await w(300);Q('[data-go=account]').click();await w(400);`); await shot('16-account');
await run(`B(/^Help & contact/).click();await w(400);`); await shot('17-help');
await run(`Q('[data-go=account]').click();await w(300);B(/^Sign out/).click();await w(400);Q('[data-go=slogin]').click();await w(400);`); await shot('18-staff-signin');
await run(`B(/Use this SAP user/).click();await w(500);`); await shot('19-customers');
await run(`Q('.srow').click();await w(400);`); await shot('20-customer-panel');
await run(`B(/^Open as customer/).click();await w(500);`); await shot('21-view-as-customer');
await run(`B(/^Premier\\+/).click();await w(400);[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='+')[0].click();await w(250);`); await shot('22-view-only');
await run(`await w(2800);B(/^Exit/).click();await w(400);Q('[data-go=svis]').click();await w(400);B(/^OEM-FG/).click();await w(300);const t=[...document.querySelectorAll('.toggle,[data-shide]')];t[0].click();await w(200);[...document.querySelectorAll('[data-shide]')][1].click();await w(300);top();`); await shot('23-products-shown');
await run(`B(/^Show everything/).click();await w(3000);Q('[data-go=shome]').click();await w(400);Q('.srow').click();await w(400);Q('[data-sblock]').click();await w(400);`); await shot('24-blocked');
await run(`B(/^Close/)?.click();Q('[aria-label=Close]')?.click();await w(300);B(/^Sign out/).click();await w(400);typeIn(Q('#mob'),'6358699199');B(/Send code/).click();await w(400);`); await shot('25-blocked-refused');
await run(`Q('[data-go=slogin]').click();await w(400);B(/Use this SAP user/).click();await w(500);Q('.srow').click();await w(400);Q('[data-sblock]').click();await w(300);Q('[aria-label=Close]')?.click();await w(200);Q('[data-go=sstaff]').click();await w(400);Q('[data-sacc=user03]').click();await w(300);`); await shot('26-staff-access');
await run(`B(/^Sign out/).click();await w(400);Q('[data-go=slogin]').click();await w(400);const s=Q('select');s.value='user03';s.dispatchEvent(new Event('change',{bubbles:true}));B(/Use this SAP user/).click();await w(500);Q('[data-go=sstaff]').click();await w(400);`); await shot('27-staff-access-readonly');
ws.close(); chrome.kill();
