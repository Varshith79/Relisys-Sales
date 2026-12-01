"""Builds the Sales Support app from the live RMDL extracts (see extract.sql).

Reads   data-snapshot/support/{orders,serials,dcs,dcserials}.txt
        data-snapshot/live/{items,staff}.txt
Writes  sales-support/web/index.html   app with the data inlined (open in a browser or publish)
        docs/index.html                  the same file for GitHub Pages (phone testing over HTTPS)
        sales-support/web/data.json    the same data on its own
"""
import os, json, datetime

H = os.path.dirname(os.path.abspath(__file__))
SNAP = os.path.join(H, '..', 'data-snapshot')


def rows(path, n):
    out = []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding='utf-8').read().split('\n'):
        line = line.rstrip('\r')
        if not line.strip():
            continue
        f = [x.strip() for x in line.split('|')]
        f += [''] * (n - len(f))
        out.append(f[:n])
    return out


def lines(s):
    out = []
    for part in s.split(';'):
        p = part.split(',')
        if len(p) == 4:
            out.append([int(p[0]), p[1], int(p[2]), int(p[3])])
    return out


sup = os.path.join(SNAP, 'support')
orders = [{'e': int(f[0]), 'n': f[1], 'd': f[2], 'due': f[3], 'c': f[4], 'cn': f[5], 'ship': f[6], 'ref': f[7], 'lines': lines(f[8])}
          for f in rows(os.path.join(sup, 'orders.txt'), 9)]
dcs = [{'e': int(f[0]), 'n': f[1], 'd': f[2], 'c': f[3], 'cn': f[4], 'so': f[5], 'lines': lines(f[6]), 'sn': []}
       for f in rows(os.path.join(sup, 'dcs.txt'), 7)]
by_e = {d['e']: d for d in dcs}
for e, ln, sn, lot in rows(os.path.join(sup, 'dcserials.txt'), 4):
    if int(e) in by_e:
        by_e[int(e)]['sn'].append([int(ln), sn, lot])

# DC ship-to and customer reference (dcextra.txt: DocEntry|ShipToCode|NumAtCard)
for e, ship, ref in rows(os.path.join(sup, 'dcextra.txt'), 3):
    if int(e) in by_e:
        by_e[int(e)]['ship'] = ship
        by_e[int(e)]['ref'] = ref

# Stock: [item, lot, exp, prefix, ranges] kept compact; the app expands it.
# stockall.txt is every serial in stock in FGSLG (needed for direct invoices); serials.txt only covers items on open orders.
_sf = 'stockall.txt' if os.path.exists(os.path.join(sup, 'stockall.txt')) else 'serials.txt'
stock = [[f[0], f[1], f[2], f[3], f[4]] for f in rows(os.path.join(sup, _sf), 5)]

# Customers with their SAP ship-to addresses: [code, name, default ship-to, [[name, address, state, pin], ...]]
custs = []
for f in rows(os.path.join(sup, 'customers.txt'), 4):
    addrs = [a.split('^') + [''] * 3 for a in f[3].split('~') if a]
    custs.append([f[0], f[1], f[2], [[x[0], x[1], x[2], x[3]] for x in addrs]])

# Prices from each customer's last A/R invoices in 2026 (prices.txt: CardCode|last DocNum|last date|item,price,tax;...).
# Kept per product family (item code without the size) with exceptions per item, so the page stays small.
import collections
def fam(i):
    return i.rsplit('-', 1)[0]
prices, fam_all = {}, collections.defaultdict(collections.Counter)
for f in rows(os.path.join(sup, 'prices.txt'), 4):
    by_fam, taxes, its = collections.defaultdict(collections.Counter), collections.Counter(), {}
    for x in f[3].split(';'):
        p = x.split(',')
        if len(p) < 3:
            continue
        pr = float(p[1]); pr = int(pr) if pr == int(pr) else pr
        its[p[0]] = pr; by_fam[fam(p[0])][pr] += 1; taxes[p[2]] += 1; fam_all[fam(p[0])][pr] += 1
    fp = {k: v.most_common(1)[0][0] for k, v in by_fam.items()}
    ex = {k: v for k, v in its.items() if fp.get(fam(k)) != v}
    prices[f[0]] = {'last': [f[1], f[2]], 'tax': taxes.most_common(1)[0][0] if taxes else '', 'fam': fp, 'it': ex}
fam_price = {k: v.most_common(1)[0][0] for k, v in fam_all.items()}

# Report numbers from SAP (RMDL_LIVE, checked 1 Dec 2026): DCDM26 DCs and ARID26 invoices, not cancelled.
report = json.load(open(os.path.join(H, 'report.json'), encoding='utf-8')) if os.path.exists(os.path.join(H, 'report.json')) else None
boxes = 0
for s in stock:
    for r in s[4].split(';'):
        a, _, b = r.partition('-')
        boxes += (int(b) - int(a) + 1) if b else 1

used = set()
for o in orders:
    used.update(l[1] for l in o['lines'])
for d in dcs:
    used.update(l[1] for l in d['lines'])
used.update(s[0] for s in stock)
names = {f[0]: f[1] for f in rows(os.path.join(SNAP, 'live', 'items.txt'), 3)}
items = {c: names.get(c, c) for c in sorted(used)}

staff = [[f[0], f[1], f[2]] for f in rows(os.path.join(SNAP, 'live', 'staff.txt'), 5)
         if f[4] != 'Y' and f[0] not in ('B1i', 'Workflow')]

data = {
    'asOf': datetime.date.fromtimestamp(os.path.getmtime(os.path.join(sup, 'orders.txt'))).isoformat(),
    'scope': 'Open domestic Sales Orders (SODM26) from warehouse FGSLG; open domestic DCs (DCDM26)',
    'whs': 'FGSLG', 'dcSeries': ['DCDM26', 467], 'invSeries': ['ARID26', 452],
    # GTINs seen on real labels. SAP has no GTIN field, so the app learns new ones as boxes are scanned.
    'gtin': {'08907362073371': 'FGPOD-BPN-27515'},
    'items': items, 'orders': orders, 'dcs': dcs, 'stock': stock, 'staff': staff,
    'homeState': 'TS',  # Relisys is registered in Telangana: ship-to in TS gets CGST + SGST, any other state IGST
    'custs': custs, 'prices': prices, 'famPrice': fam_price, 'report': report,
    # Customers invoiced directly (no SO or DC) since Sep 2026, shown first under New invoice
    'directFirst': ['CD1374', 'CD10177', 'CD10061', 'CD10214', 'CD1190', 'CD10252'],
}
blob = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
web = os.path.join(H, 'web')
os.makedirs(web, exist_ok=True)
open(os.path.join(web, 'data.json'), 'w').write(blob)
app = open(os.path.join(H, 'app.html'), encoding='utf-8').read()
inline = '<script>window.SS_DATA=' + blob.replace('</', '<\\/') + ';</script>'
open(os.path.join(web, 'index.html'), 'w', encoding='utf-8').write(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    + app.replace('<script src="data.js"></script>', inline) + '\n</html>\n')
# GitHub Pages copy (served from /docs on main): the same app with data inlined, for testing the scanner on phones over HTTPS.
docs = os.path.join(H, '..', 'docs')
os.makedirs(docs, exist_ok=True)
open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8').write(open(os.path.join(web, 'index.html'), encoding='utf-8').read())
open(os.path.join(docs, '.nojekyll'), 'w').write('')
open(os.path.join(web, 'page.html'), 'w', encoding='utf-8').write(app.replace('<script src="data.js"></script>\n', ''))
print('orders', len(orders), 'open lines', sum(len(o['lines']) for o in orders),
      'DCs', len(dcs), 'DC boxes', sum(len(d['sn']) for d in dcs),
      'stock groups', len(stock), 'boxes', boxes, 'items', len(items), 'staff', len(staff), 'KB', len(blob) // 1024)
