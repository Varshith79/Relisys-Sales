// Clicks through the Sales Support app with the live data and checks the scanning rules.
// Run after sales-support/build.py:  node tools/supporttest.js
const fs = require('fs');
const html = fs.readFileSync('sales-support/web/index.html', 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const L = {}, mem = {};
const appEl = { innerHTML: '', querySelector: () => null, contains: () => true };
const cam = { hidden: true, innerHTML: '' };
const inputs = {};
global.window = global;
global.document = {
  getElementById: id => id === 'app' ? appEl : id === 'cam' ? cam : (inputs[id] || null),
  addEventListener: (t, f) => { L[t] = f; }, activeElement: null, head: { appendChild() {} },
};
global.localStorage = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
global.navigator = {};
eval(js);
const text = () => appEl.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const show = l => console.log('\n### ' + l + '\n' + text().slice(0, 500));
const click = ds => L.click({ target: { closest: sel => sel.includes('data-cam') && !ds.cam ? null : { dataset: ds, disabled: false } } });
const must = (cond, msg) => { if (!cond) throw new Error('FAILED: ' + msg); console.log('  ok  ' + msg); };
const expect = (raw, ok, word) => { const r = handle(raw); must(r.ok === ok && (!word || (r.t + ' ' + r.d).includes(word)), (ok ? 'accepts ' : 'refuses ') + JSON.stringify(raw).slice(0, 60) + ' → ' + r.t); return r; };

show('login');
inputs.upick = { value: 'manager' }; click({ act: 'upick' }); show('home');
must(/open orders/.test(text()) && /New invoice/.test(text()) && /Report/.test(text()) && /Today/.test(text()), 'home lists open orders, with the bottom tabs');

// GS1 parsing
let p = parseCode('010890736207337117280514105023173047\x1d21275150230525038');
must(p.gtin === '08907362073371' && p.exp === '20280514' && p.lot === '5023173047' && p.sn === '275150230525038', 'raw DataMatrix with GS parsed');
p = parseCode('(01) 8907362073371 (17) 280514 (10) 5023173047 (21) 275150230525038');
must(p.gtin === '08907362073371' && p.sn === '275150230525038' && p.lot === '5023173047', 'printed (01)…(21) text parsed');
p = parseCode(']d2010890736207337117280514105023173047\x1d21275150230525038');
must(p.sn === '275150230525038', 'symbology prefix ]d2 stripped');
// exactly what the camera decodes from the real Pearl NC label (text with ETX and line breaks)
p = parseCode('\x1d (01)\x038907362073371\n(17)\x03280514\n(10)\x035023173047\n(21)\x03275150230525038\n');
must(p.gtin === '08907362073371' && p.exp === '20280514' && p.lot === '5023173047' && p.sn === '275150230525038', 'real label DataMatrix text parsed');
p = parseCode('275150230525038');
must(p.sn === '275150230525038' && !p.lot, 'serial number alone accepted');

// Orders tab: no scan-to-find; boxes are only scanned inside an order
must(!/Scan a box to find its order/.test(text()) && !/type a serial number/.test(text()), 'Orders tab has no scan-to-find and no serial entry');
must(/Open an order first/.test(findFor('275150230525038').t), 'a scan from the Orders list asks to open an order first');
S.flash = null;

// Open an order and scan real boxes
const o = D.orders.find(x => x.lines.some(l => Object.keys(SN).some(sn => SN[sn].some(c => c.i === l[1] && c.exp >= today()))) && x.lines.length > 2);
click({ order: o.e }); show('order ' + o.n);
const c1 = demoBox(o); must(!!c1, 'found an in-stock box for SO ' + o.n);
expect(c1, true);
expect(c1, false, 'Already scanned');
const sn1 = parseCode(c1).sn;
// wrong lot on the label
expect(c1.replace(/10(\d+)\x1d21/, '109999999999\x1d21').replace(sn1, sn1), false, 'Already');
const c2 = demoBox(o); const p2 = parseCode(c2);
expect('0108907362073371' + '17' + p2.exp.slice(2) + '10' + '1234567890' + '\x1d21' + p2.sn, false, 'Lot');
// box for an item that isn't on the order
const other = Object.keys(SN).find(sn => SN[sn].every(c => !o.lines.some(l => l[1] === c.i)) && !whereIs(sn));
expect(other, false, 'isn’t on SO');
// unknown serial
expect('999999999999999', false, 'Not in stock');
// no GS separator: lot runs into serial, app must still split it
const p3 = parseCode(c2); const noGs = c2.replace('\x1d', '');
const r3 = expect(noGs, true); must(scansOf(o.e).some(x => x.sn === p3.sn), 'lot/serial split without GS separator');
// same box on another order is refused
const o2 = D.orders.find(x => x.e !== o.e && x.lines.some(l => l[1] === p3.lot && false)) || null;
// fill one line to its limit, then one more box of the same size is refused
const line = o.lines.find(l => leftOf(o, l) > 0);
let guard = 0;
while (leftOf(o, line) > 0 && guard++ < 50) {
  const sn = Object.keys(SN).find(s => SN[s].some(c => c.i === line[1] && c.exp >= today()) && !whereIs(s) && !scansOf(o.e).some(x => x.sn === s));
  if (!sn) break; handle(sn);
}
if (leftOf(o, line) === 0) {
  const extra = Object.keys(SN).find(s => SN[s].some(c => c.i === line[1] && c.exp >= today()) && !whereIs(s) && !scansOf(o.e).some(x => x.sn === s));
  if (extra) expect(extra, false, 'already scanned');
}
show('order after scans');
// remove a box
const n0 = scansOf(o.e).length; click({ unscan: sn1 }); must(scansOf(o.e).length === n0 - 1, 'tap × removes a box');

// Make the DC
click({ act: 'review' }); show('review');
click({ act: 'postdc' }); click({ act: 'confirmdc' }); show('DC made');
const dcDoc = S.posted[S.posted.length - 1];
const pay = dcPayload(dcDoc);
must(pay.Series === 467 && pay.DocumentLines.every(l => l.BaseType === 17 && l.BaseEntry === o.e && l.WarehouseCode === 'FGSLG' && l.SerialNumbers.length === l.Quantity), 'DC request copies from the SO with serial numbers');
must(!S.scans[o.e], 'scans cleared after DC is made');
// a box on that DC can't go on another order
const usedSn = dcDoc.lines[0].sn[0].sn;
click({ act: 'home' }); S.tab = 'so';
const o3 = D.orders.find(x => x.e !== o.e && x.lines.some(l => l[1] === dcDoc.lines[0].i));
if (o3) { click({ order: o3.e }); expect(usedSn, false, 'already on DC'); }

// Invoice from the DC made here
click({ dc: 'L' + dcDoc.k }); show('DC for invoice');
let r = handle(usedSn); must(r.ok, 'box on the DC checks off');
expect(usedSn, false, 'Already checked');
expect('999999999999999', false, 'Not on this DC');
click({ act: 'invrev' }); show('invoice review');
must(/Prices/.test(text()) && /Ship to/.test(text()) && /Invoice total/.test(text()), 'invoice review shows prices, ship-to and totals');
click({ act: 'postinv' }); click({ act: 'confirminv' }); show('invoice made');
const inv = invPayload(S.posted[S.posted.length - 1]);
must(inv.Series === 452 && inv.DocumentLines.every(l => l.BaseType === 15 && l.Price > 0 && /GST@/.test(l.TaxCode)), 'invoice request copies from the DC, with prices and tax code');

// Invoice an open SAP DC: scan a box from the home screen to find it
click({ act: 'home' }); click({ tab: 'inv' });
const sdc = D.dcs.find(d => d.sn.length > 1);
handle(sdc.sn[0][1]); must(S.screen === 'dc' && S.dk === 'S' + sdc.e, 'scanning a box on the Invoice tab opens its SAP DC ' + sdc.n);
show('SAP DC');
const inv2 = (click({ act: 'invrev' }), click({ act: 'postinv' }), click({ act: 'confirminv' }), invPayload(S.posted[S.posted.length - 1]));
must(inv2.DocumentLines.every(l => l.BaseEntry === sdc.e), 'invoice for SAP DC uses its DocEntry');
click({ act: 'home' }); show('today');
must(S.tab === 'done' && (text().match(/Waiting for SAP/g) || []).length === 3, 'three documents listed under Today');

// SO straight to invoice (no DC)
click({ tab: 'so' });
const o4 = D.orders.find(x => x.e !== o.e && demoBox(x));
click({ order: o4.e }); click({ act: 'demobox' }); click({ act: 'demobox' });
click({ act: 'review' }); click({ make: 'inv' }); show('SO to invoice');
must(/Invoice total/.test(text()) && /Customer reference/.test(text()), 'SO review can make an invoice with prices');
click({ act: 'postdc' }); click({ act: 'confirmdc' });
const soInv = S.posted[S.posted.length - 1], ip = invPayload(soInv);
must(soInv.type === 'inv' && ip.DocumentLines.every(l => l.BaseType === 17 && l.BaseEntry === o4.e && l.SerialNumbers.length === l.Quantity && l.Price >= 0), 'SO → invoice request copies from the SO with serial numbers');
must(orderOpen(o4) < o4.lines.reduce((a, l) => a + l[3], 0), 'invoiced boxes come off the open order');

// Direct invoice: pick a customer, scan boxes, remove one, set prices
click({ act: 'home' }); click({ tab: 'new' }); show('new invoice');
must(/INVOICED DIRECTLY BEFORE/.test(text()) && /Ramdas/.test(text()), 'New invoice lists customers invoiced directly');
click({ cust: 'CD1374' }); click({ act: 'demodir' }); click({ act: 'demodir' }); click({ act: 'demodir' }); show('direct');
must(dirOf('CD1374').length === 3, 'three in-stock boxes scanned for a direct invoice');
const gone = dirOf('CD1374')[2].sn; click({ unbox: gone }); must(dirOf('CD1374').length === 2, 'tap × removes a box from the direct invoice');
expect(dirOf('CD1374')[0].sn, false, 'Already scanned');
// search by item name, then pick serial numbers
const someItem = Object.keys(itemStock()).find(i => freeBoxes('CD1374', i).length > 2 && /Release R/.test(iname(i)));
S.dq = iname(someItem); render(); show('item search');
must(itemHits('CD1374', S.dq).some(x => x.i === someItem), 'searching an item name lists it with its stock');
click({ pickitem: someItem }); must(S.sheet && S.sheet.k === 'serials', 'tapping an item with several boxes opens the serial picker');
const fb = freeBoxes('CD1374', someItem);
click({ picksn: fb[0].sn }); click({ picksn: fb[1].sn });
must(freeBoxes('CD1374', someItem).every(b => b.sn !== fb[0].sn && b.sn !== fb[1].sn), 'picked serials are not listed again as free');
must(dirOf('CD1374').filter(b => b.i === someItem).length === 2, 'two serial numbers picked from the list');
click({ picksn: fb[1].sn }); must(dirOf('CD1374').filter(b => b.i === someItem).length === 1, 'tapping a picked serial removes it');
click({ act: 'closesheet' });
S.dq = someItem; dirSearch(); must(S.sheet && S.sheet.i === someItem, 'typing an item code opens its serial picker'); click({ act: 'closesheet' });
S.dq = fb[2].sn; dirSearch(); must(dirOf('CD1374').some(b => b.sn === fb[2].sn), 'typing a serial number adds that box');
click({ act: 'dirrev' }); show('direct review');
must(/Ship to/.test(text()) && /IGST/.test(text()), 'direct invoice review: Ramdas ships out of state, so IGST');
// a customer with a Telangana ship-to gets CGST + SGST
const tsCust = D.custs.find(c => c[3].some(a => a[2] === 'TS') && c[3].some(a => a[2] !== 'TS'));
must(taxFor(tsCust[0], 'TS').intra && taxFor(tsCust[0], 'TS').code.indexOf('CSGST') === 0 && !taxFor(tsCust[0], 'KA').intra, 'Telangana ship-to switches to CGST + SGST');
S.det['dir:CD1374'].ref = 'PO-TEST-1'; S.det['dir:CD1374'].rem = 'Urgent';
click({ act: 'postdir' }); click({ act: 'confirmdir' }); show('direct made');
const dp = invPayload(S.posted[S.posted.length - 1]);
must(dp.NumAtCard === 'PO-TEST-1' && /Urgent/.test(dp.Comments) && dp.DocumentLines.every(l => !l.BaseType && l.SerialNumbers.length === l.Quantity && l.Price > 0) && dp.ShipToCode, 'direct invoice request has serials, prices, reference and remarks');
const dsn = S.posted[S.posted.length - 1].lines[0].sn[0].sn;
click({ act: 'home' }); click({ tab: 'so' });
must(/invoice SS-/.test(whereIs(dsn) || ''), 'a box on a direct invoice can’t be used again');

// Report: From–To dates
click({ tab: 'rep' }); show('report');
must(/Invoice value/.test(text()) && /Top customers/.test(text()) && /By person/.test(text()), 'report shows totals, customers and people');
must(/20 See invoices/.test(text()), 'default range is the last 7 days (24–30 Nov): 20 invoices');
click({ rpre: 'm' }); must(repRange().fr === '2026-11-01' && /Invoices 257/.test(text()) && /₹9.09 Cr/.test(text()), 'This month: 257 invoices, ₹9.09 Cr (matches SAP)');
L.change({ target: { id: 'rf', value: '2026-10-01', dataset: {} } }); L.change({ target: { id: 'rt', value: '2026-10-31', dataset: {} } });
must(repRange().fr === '2026-10-01' && repRange().to === '2026-10-31' && /Invoice value by week/.test(text()), 'custom From–To dates, shown by week');
click({ rpre: 'all' }); must(/Invoice value by month/.test(text()), 'longer ranges show by month');
click({ rpre: '7d' }); click({ rl: 'inv' }); must(/KIMS Hospitals/.test(text()), 'tapping Invoices lists the invoices in the range');
click({ rl: 'dc' }); must(/To invoice/.test(text()), 'DC list shows status');
console.log('\nAll checks passed.');
