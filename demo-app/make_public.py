"""Builds the PUBLIC prototype (for GitHub Pages) in ../../relisys-order-prototype/.

Products, item codes, order and shipment numbers, dates and quantities stay as in SAP.
Everything about people is replaced with sample data:
customer names, BP codes, mobiles, emails, GSTINs, contact names, addresses,
sales employees and SAP user names.
Run after build_live.py and pack.py. Prints a leak check at the end.
"""
import os, json, random, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
OUT = os.path.abspath(os.path.join(ROOT, '..', 'relisys-order-prototype'))
src = json.load(open(os.path.join(ROOT, 'data-snapshot', 'data.json')))
rng = random.Random(20261126)

A = ['Sunrise', 'Lotus', 'Sanjeevani', 'Apex', 'Shree', 'Vardhan', 'Nova', 'Prime', 'Aarogya', 'Unity', 'Silverline',
     'Medicare', 'Pulse', 'Harmony', 'Lifeline', 'Trinity', 'Crescent', 'Zenith', 'Ganga', 'Kaveri', 'Everest',
     'Orchid', 'Indus', 'Sahyadri', 'Nilgiri', 'Vedanta', 'Arogyam', 'Suraksha', 'Jeevan', 'Om Sai']
B = ['Cardiac Care', 'Medical Systems', 'Surgicals', 'Health Care', 'Meditech', 'Heart Institute', 'Hospital',
     'Pharma Distributors', 'Medical Devices', 'Lifesciences', 'Healthcare LLP', 'Multispeciality Hospital',
     'Cath Lab Supplies', 'Medical Agencies', 'Biomedicals']
C = ['Pvt Ltd', '', '', 'Enterprises', 'LLP', '']
FIRST = ['Anil', 'Priya', 'Rahul', 'Sneha', 'Vikram', 'Kavita', 'Suresh', 'Meena', 'Arjun', 'Pooja', 'Rakesh', 'Divya',
         'Manoj', 'Neha', 'Sanjay', 'Asha', 'Kiran', 'Ritu', 'Deepak', 'Swati', 'Naveen', 'Lakshmi', 'Ajay', 'Rekha']
LAST = ['Sharma', 'Patil', 'Iyer', 'Reddy', 'Nair', 'Gupta', 'Kulkarni', 'Das', 'Menon', 'Joshi', 'Rao', 'Verma',
        'Shah', 'Pillai', 'Mehta', 'Bose']


def person():
    return rng.choice(FIRST) + ' ' + rng.choice(LAST)


# Never reuse a real customer or ship-to name by chance.
used_names = {c['name'].strip(' .').lower() for c in src['customers']} | {x[0].strip(' .').lower() for c in src['customers'] for x in c['shipTo']}


def company():
    while True:
        n = ' '.join(x for x in [rng.choice(A), rng.choice(B), rng.choice(C)] if x)
        if n.lower() not in used_names:
            used_names.add(n.lower())
            return n


def gstin(orig):
    if not orig:
        return ''
    L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    return (orig[:2] if orig[:2].isdigit() else '27') + ''.join(rng.choice(L) for _ in range(5)) + \
        '%04d' % rng.randint(1000, 9999) + rng.choice(L) + '1Z' + rng.choice(L + '0123456789')


def clean_city(s):
    s = (s or '').strip(' ,.-')
    return s if s and len(s) <= 22 and not re.search(r'\d', s) else ''


reps = [person() for _ in range(6)]
code_map, mobiles = {}, set()
customers = []
for i, c in enumerate(sorted(src['customers'], key=lambda c: c['code'])):
    new = 'C%04d' % (1001 + i)
    code_map[c['code']] = new
    name = company()
    while True:
        mob = rng.choice('6789') + ''.join(rng.choice('0123456789') for _ in range(9))
        if mob not in mobiles:
            mobiles.add(mob)
            break
    city = clean_city(c['city']) or 'Mumbai'
    st = (c['shipTo'][0][2] if c['shipTo'] else '') or ''
    ship = []
    for j, s in enumerate(c['shipTo']):
        sname = name if s[0].strip(' .').lower() == c['name'].strip(' .').lower() else company()
        ship.append([sname, clean_city(s[1]) or city, s[2]])
    slug = re.sub(r'[^a-z]', '', name.lower())[:14]
    customers.append(dict(code=new, name=name, group=c['group'], city=city, mobile=mob, contact=person(),
                          email=('orders@' + slug + '.example.com') if c['email'] else '', gstin=gstin(c['gstin']),
                          billTo=('Plot %d, Industrial Area, %s' % (rng.randint(2, 180), city)) + (', ' + st if st else ''),
                          shipTo=ship, slp=rng.choice(reps) if c['slp'] else None))

orders = []
for o in src['orders']:
    o = dict(o)
    o['c'] = code_map[o['c']]
    orders.append(o)
freq = {code_map[k]: v for k, v in src['freq'].items() if k in code_map}

staff = []
for i, u in enumerate(src.get('staff', [])):
    code = 'manager' if u[0] == 'manager' else 'user%02d' % (i + 1)
    staff.append([code, 'Relisys Admin' if code == 'manager' else person(), u[2], u[3]])

# Demo shortcut list: busiest customers first (the real top customer stays first).
n_orders = collections.Counter(o['c'] for o in orders)
top = code_map.get('CD1374')
picks = sorted((c['code'] for c in customers), key=lambda k: (k != top, -n_orders[k], k))[:25]

data = dict(asOf=src['asOf'], partial=False, sample=True, groups=src['groups'], customers=customers,
            orders=orders, freq=freq, staff=staff, demoPicks=picks)

os.makedirs(OUT, exist_ok=True)
blob = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(OUT, 'data.json'), 'w').write(blob)

app = open(os.path.join(HERE, 'app.html')).read().replace('<script src="data.js"></script>\n', '')
app = app.replace('Relisys Order portal · prototype · SAP data as of', 'Relisys Order portal · prototype · sample customers · SAP products as of')
open(os.path.join(OUT, 'phone.html'), 'w').write(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n'
    + app + '\n</html>\n')

page = open(os.path.join(ROOT, 'prototype', 'index.html')).read()
page = page.replace('Real data from SAP Business One (Relisys). Tap or type in either phone; both phones stay in step. Nothing is sent back to SAP.',
                    'Products, orders and shipments from Relisys SAP; customer and staff details are sample data. Tap or type in either phone; both phones stay in step. '
                    '<a href="guide.html" target="_blank" rel="noopener" style="font-weight:600">Open the walk-through guide</a>')
open(os.path.join(OUT, 'guide.html'), 'w').write(open(os.path.join(ROOT, 'prototype', 'guide.html')).read())
open(os.path.join(OUT, 'index.html'), 'w').write(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex">\n'
    '</head>\n<body style="margin:0">\n' + page + '\n</body>\n</html>\n')
open(os.path.join(OUT, 'README.md'), 'w').write(
    '# Relisys order app prototype\n\nClickable prototype of the Relisys customer order app, on an Android and an iPhone frame.\n\n'
    'Open `index.html`, or the GitHub Pages link for this repository.\n\n'
    'Products, item codes, order numbers, delivery challans, invoices, dates and quantities come from Relisys SAP Business One. '
    'All customer and staff details (names, codes, mobile numbers, emails, GSTINs, addresses) are sample data.\n')

# ---------- leak check: no real personal value may appear in the public files ----------
text = ''.join(open(os.path.join(OUT, f), encoding='utf-8').read() for f in ['data.json', 'phone.html', 'index.html', 'README.md', 'guide.html'])
real = set()
for c in src['customers']:
    real.update(x for x in [c['name'], c['mobile'], c['email'], c['gstin'], c['contact'], c['code']] if x and len(x) >= 5)
    real.update(s[0] for s in c['shipTo'] if len(s[0]) >= 8)
    if c['slp']: real.add(c['slp'])
for u in src.get('staff', []):
    if u[1] not in ('manager', 'Support') and len(u[1]) >= 4: real.add(u[1])
    if u[0] not in ('manager', 'Support') and len(u[0]) >= 4: real.add(u[0])
leaks = sorted(x for x in real if x in text)
print('public folder:', OUT)
print('customers', len(customers), 'orders', len(orders), 'staff', len(staff), 'data KB', len(blob) // 1024)
print('leak check:', 'OK, none of %d real values found' % len(real) if not leaks else 'FOUND %d: %s' % (len(leaks), leaks[:15]))
