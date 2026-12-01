"""Builds data-snapshot/data.json from the full live SAP extract in data-snapshot/live/.

Files (pipe-separated, one row per line, see README):
  groups.txt  ItmsGrpCod|ItmsGrpNam
  items.txt   ItemCode|ItemName|ItmsGrpCod
  cust.txt    CardCode|CardName|Group|City|Mobile|Contact|Email|GSTIN|Block|Street|City|Zip|State|SalesEmployee
  ship.txt    CardCode|Address|City|State
  ord.txt     DocEntry|DocNum|CardCode|DocDate|DocDueDate|DocStatus|CANCELED|ShipToCode
  lines.txt   DocEntry|ItemCode,Qty,OpenQty,LineNum;...
  dcs.txt     OrderDocEntry|DCDocNum|DCDate|ItemCode,Qty;...
  inv.txt     OrderDocEntry|InvDocNum|InvDate
  staff.txt   UserCode|UserName|Department|SUPERUSER(Y/N)|Locked
"""
import os, json, re, collections, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
SNAP = os.path.join(HERE, '..', 'data-snapshot')
LIVE = os.path.join(SNAP, 'live')


def rows(name, n=None):
    p = os.path.join(LIVE, name)
    if not os.path.exists(p):
        return []
    out = []
    for line in open(p, encoding='utf-8').read().split('\n'):
        line = line.rstrip('\r')
        if not line.strip():
            continue
        f = line.split('|')
        if n and len(f) < n:
            f += [''] * (n - len(f))
        out.append([x.strip() for x in f])
    return out


def num(x):
    v = float(x or 0)
    return int(v) if v == int(v) else round(v, 2)


def clean(s):
    return s.strip(' ,.-')


# ---------- catalogue ----------
SIZE_RE = re.compile(r'^(.*?)\s*(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)\s*(?:mm)?\s*$')
gname = {g[0]: g[1] for g in rows('groups.txt', 2)}
items = collections.defaultdict(list)
for code, name, gid in rows('items.txt', 3):
    if gid in gname:
        items[gid].append([code, name or code])

# ---------- customers ----------
cust = []
for f in rows('cust.txt', 14):
    code, name, grp, city, mob, contact, email, gst, block, street, city2, zipc, state, slp = f[:14]
    bill = ', '.join(clean(x) for x in [block, street] if clean(x))
    if clean(city2): bill += (', ' if bill else '') + clean(city2)
    if zipc: bill += ' ' + zipc
    if state: bill += ', ' + state
    digits = ''.join(ch for ch in mob if ch.isdigit())[-10:]
    cust.append(dict(code=code, name=name, group=grp, city=clean(city), mobile=digits, contact=contact,
                     email=email, gstin=gst, billTo=bill.strip(', '), shipTo=[], slp=slp or None))
C = {c['code']: c for c in cust}
for code, addr, city, st in rows('ship.txt', 4):
    if code in C:
        C[code]['shipTo'].append([clean(addr), clean(city), st])
for c in cust:
    if not c['shipTo']:
        c['shipTo'] = [[c['name'], c['city'], '']]

# ---------- orders ----------
lines = {}
for e, ls in rows('lines.txt', 2):
    out = []
    for x in ls.split(';'):
        p = x.split(',')
        if len(p) >= 4 and p[0]:
            out.append([p[0], num(p[1]), num(p[2]), int(float(p[3]))])
    lines[e] = out
dcs = collections.defaultdict(list)
for e, n, d, its in rows('dcs.txt', 4):
    il = []
    for x in its.split(';'):
        p = x.split(',')
        if len(p) >= 2 and p[0]:
            il.append([p[0], num(p[1])])
    dcs[e].append([n, d, il])
inv = collections.defaultdict(list)
for e, n, d in rows('inv.txt', 3):
    if [n, d] not in inv[e]:
        inv[e].append([n, d])
orders = []
for f in rows('ord.txt', 8):
    e, n, c, d, due, st, can = f[:7]
    if c in C and lines.get(e):
        orders.append(dict(e=int(e), n=n, c=c, d=d, due=due, st=st, can=can, lines=lines[e],
                           dcs=sorted(dcs.get(e, []), key=lambda x: (x[1], x[0])),
                           inv=sorted(inv.get(e, []), key=lambda x: (x[1], x[0]))))

# ---------- groups: product name from item names, most-ordered first ----------
ordered = collections.Counter()
code2g = {it[0]: gid for gid, v in items.items() for it in v}
for o in orders:
    for l in o['lines']:
        if l[0] in code2g:
            ordered[code2g[l[0]]] += l[1]
G = []
for gid, v in items.items():
    nm = gname[gid]
    prefixes = collections.Counter()
    for it in v:
        m = SIZE_RE.match(it[1])
        if m and m.group(1).strip():
            prefixes[m.group(1).strip()] += 1
    if prefixes and prefixes.most_common(1)[0][1] >= 0.6 * len(v):
        product = prefixes.most_common(1)[0][0].strip(' -')
    else:
        product = re.sub(r'^(OEM-FG|FG)\s*', '', nm).strip(' -') or nm
    kind = 'OEM' if nm.upper().startswith('OEM') else 'FG'
    G.append(dict(id=gid, name=nm, kind=kind, product=product, items=sorted(v)))
G.sort(key=lambda g: (-ordered[g['id']], g['name'].lower()))

# ---------- frequent items per customer ----------
freq = {}
for c in cust:
    cnt, qty = collections.Counter(), collections.Counter()
    for o in orders:
        if o['c'] == c['code'] and o['can'] == 'N':
            for code in {l[0] for l in o['lines']}:
                cnt[code] += 1
            for l in o['lines']:
                qty[l[0]] += l[1]
    if cnt:
        freq[c['code']] = [[k, cnt[k], qty[k]] for k, _ in
                           sorted(cnt.items(), key=lambda kv: (-kv[1], -qty[kv[0]]))[:12]]

# ---------- staff (SAP users) ----------
SYSTEM_USERS = {'B1I', 'WORKFLOW', 'ALERTSVC', 'EDSUSER'}  # SAP's own service accounts, not people
staff = [[f[0], f[1] or f[0], f[2], f[3] == 'Y'] for f in rows('staff.txt', 5) if f[0] and f[0].upper() not in SYSTEM_USERS]

as_of = max([o['d'] for o in orders] + [datetime.date.today().isoformat()])
data = dict(asOf=datetime.date.today().isoformat(), partial=False, groups=G, customers=cust,
            orders=orders, freq=freq, staff=staff)
json.dump(data, open(os.path.join(SNAP, 'data.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('groups', len(G), 'items', sum(len(g['items']) for g in G), 'customers', len(cust),
      'orders', len(orders), 'lines', sum(len(o['lines']) for o in orders),
      'orders with DC', sum(1 for o in orders if o['dcs']), 'DCs', sum(len(o['dcs']) for o in orders),
      'invoices', sum(len(o['inv']) for o in orders), 'staff', len(staff))
print('top groups', [(g['product'], len(g['items'])) for g in G[:6]])
