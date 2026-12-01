"""Packs data.json + app.html into: web/ (artifact page + data.json) and ../android/assets (index.html + data.js)."""
import json, os, collections
H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(H, '..', 'data-snapshot', 'data.json')))

# Demo shortcut list: customers with a unique mobile, most orders first; Ramdas Sales first.
mob = collections.Counter(str(c.get('mobile') or '')[-10:] for c in d['customers'])
n_orders = collections.Counter(o['c'] for o in d['orders'])
ok = [c for c in d['customers'] if c.get('mobile') and mob[str(c['mobile'])[-10:]] == 1]
ok.sort(key=lambda c: (c['code'] != 'CD1374', -n_orders[c['code']], c['name']))
d['demoPicks'] = [c['code'] for c in ok[:25]]
for c in d['customers']:
    c['shipTo'] = c.get('shipTo') or []

blob = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
app = open(os.path.join(H, 'app.html')).read()

web = os.path.join(H, 'web'); os.makedirs(web, exist_ok=True)
open(os.path.join(web, 'data.json'), 'w').write(blob)
open(os.path.join(web, 'index.html'), 'w').write(app.replace('<script src="data.js"></script>\n', ''))
# Phone page for the two-phone prototype (prototype/index.html loads it in each phone frame).
open(os.path.join(web, 'phone.html'), 'w').write(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    + app.replace('<script src="data.js"></script>\n', '') + '\n</html>\n')

assets = os.path.join(H, '..', 'android', 'assets'); os.makedirs(assets, exist_ok=True)
for f in os.listdir(assets): os.remove(os.path.join(assets, f))
open(os.path.join(assets, 'data.js'), 'w').write('window.RELISYS_DATA=' + blob + ';')
open(os.path.join(assets, 'index.html'), 'w').write(
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    + app + '\n</html>\n')
print('customers', len(d['customers']), 'orders', len(d['orders']), 'groups', len(d['groups']),
      'items', sum(len(g['items']) for g in d['groups']), 'picks', len(d['demoPicks']), 'data KB', len(blob) // 1024)
