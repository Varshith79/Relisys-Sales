"""Builds the illustrated client walk-through PDF from screenshots made by tools/shots.mjs.
Usage: python3 tools/walkthrough_pdf.py <shots-dir> <out.pdf>
"""
import sys, os, subprocess, html, tempfile, shutil

SHOTS, OUT = sys.argv[1], sys.argv[2]
URL = 'https://varshith79.github.io/relisys-order-prototype/'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

def ui(t): return '<span class="ui">%s</span>' % t

# (part, number, title, [screenshots], [instructions], note)
S = [
 ('A', 1, 'Type the mobile number', ['01-signin', '02-number'],
  ['Open the prototype link. The first screen is the customer sign-in.',
   'Tap the <b>Mobile number</b> box and type the sample number <b>6358699199</b>. It belongs to the sample customer Harmony Hospital Pvt Ltd.',
   'Tap %s.' % ui('Send code')],
  'In the real app only mobile numbers saved on the customer in SAP can sign in. There are no usernames or passwords.'),
 ('A', 2, 'Enter the one-time code', ['03-code', '04-code-typed'],
  ['The app asks for the 6-digit code sent by SMS.',
   'No SMS is sent in the prototype, so type <b>any 6 digits</b>, for example 123456.',
   'Tap %s.' % ui('Verify &amp; sign in')],
  'Wrong number? Tap %s to go back.' % ui('Change number')),
 ('A', 3, 'The Products screen', ['05-home', '06-search'],
  ['<b>Ordering for</b> shows the company you are signed in as.',
   'The <b>bell</b> at the top right opens notifications.',
   '<b>Last order</b> shows the latest order. %s puts all of it in the cart again.' % ui('Reorder'),
   '<b>Your products</b> are the ranges this customer has ordered before. <b>All products</b> lists every range, split into Relisys products and OEM.',
   'Try the <b>search box</b>: type <i>3.00 x 24</i> to find that size in every range. Item codes and product names work too.'],
  'Prices and stock are not shown, by design. Relisys applies the agreed prices on the invoice.'),
 ('A', 4, 'Choose sizes and quantities', ['07-sizes'],
  ['Clear the search and tap <b>Premier+</b>.',
   'Under <b>1 · Diameter</b>, tap <b>3.00</b>.',
   'Under <b>2 · Length &amp; quantity</b>, tap %s next to a few lengths. Tap again to add more, %s to remove.' % (ui('+'), ui('−')),
   'Notice the orange notes such as “9 already pending on open orders”. They stop the customer ordering the same size twice.',
   'The bar at the bottom counts the sizes and units in the cart. Tap %s.' % ui('View cart')],
  'You can switch diameter or open another product; everything you added stays in the cart.'),
 ('A', 5, 'Cart and ship-to address', ['08-cart', '09-cart-shipto'],
  ['Check the sizes and quantities and change them with %s and %s.' % (ui('+'), ui('−')),
   'Scroll down to <b>Ship to</b> and choose one of the customer’s addresses. They come from SAP; this customer has 14.',
   'Tap %s.' % ui('Place order')],
  'In the real app the order goes straight into SAP as a Sales Order for this customer and address.'),
 ('A', 6, 'My orders', ['10-orders', '11-filter'],
  ['After placing the order, <b>My orders</b> opens. Your new order is at the top with status <b>Placed</b>.',
   'Below it are this customer’s orders from the last 90 days, from SAP.',
   'Tap the filters %s, %s, %s or %s to see only those orders. Tap %s to see all again.' % (ui('Placed'), ui('Under process'), ui('Partly shipped'), ui('Shipped'), ui('All')),
   'Optional: %s on your new order. A customer can cancel only until Relisys sets the delivery date.' % ui('Cancel order')],
  None),
 ('A', 7, 'Order details: shipments and invoices', ['12-order', '13-order-shipped'],
  ['Tap <b>Order 271001032</b> (Partly shipped).',
   'The timeline shows when it was placed, the delivery date Relisys set, every shipment with its <b>DC number</b> and units, and every <b>invoice number</b>.',
   'Tap %s to see what is still to ship and %s to see what has gone.' % (ui('Pending'), ui('Shipped')),
   '%s puts the same sizes in the cart. Tap the back arrow to return.' % ui('Reorder these 20 sizes')],
  'This answers the customer’s most common call, “where is my order?”, without phoning Relisys.'),
 ('A', 8, 'Frequent items', ['14-frequent'],
  ['Tap %s in the bottom bar.' % ui('Frequent items'),
   'These are the sizes this customer orders most, with how many orders they were in and the usual quantity.',
   'Tap %s once and it adds the <b>usual quantity</b> in one tap.' % ui('+'),
   'Tap the Save icon on a size to keep it in the %s list.' % ui('Saved')],
  None),
 ('A', 9, 'Notifications', ['15-notifications'],
  ['Go to %s and tap the <b>bell</b> at the top right.' % ui('Products'),
   'You see updates such as “Order received”, “Order … is under process” and “Order … partly shipped · DC … units shipped”.',
   'Tap %s.' % ui('Mark all read')],
  'In the real app these also arrive as phone notifications.'),
 ('A', 10, 'Account, Help and sign out', ['16-account', '17-help'],
  ['Tap %s. You see the company details from SAP: login mobile, contact, email, GSTIN, billing and ship-to addresses.' % ui('Account'),
   'Tap %s and open a question, for example “What do the order statuses mean?”.' % ui('Help &amp; contact Relisys'),
   'Go back to Account and tap %s.' % ui('Sign out')],
  'Customers can’t edit their details in the app. Relisys changes them in SAP, so SAP stays the single source of truth.'),
 ('B', 11, 'Staff sign in', ['18-staff-signin', '19-customers'],
  ['On the sign-in screen, tap %s at the bottom.' % ui('Relisys staff? Sign in with SAP'),
   'In the demo box, leave <b>Relisys Admin (manager)</b> selected and tap %s.' % ui('Use this SAP user'),
   'The staff screens open on the <b>Customers</b> list.'],
  'In the real app staff type their SAP Business One username and password. SAP checks the password; the app never stores it.'),
 ('B', 12, 'Customers', ['19-customers', '20-customer-panel'],
  ['The list shows every customer with a Mobile Phone in SAP, busiest first, with their orders and whether they can sign in.',
   'Type a name or code in the search box, and try the filters %s, %s and %s.' % (ui('Ordered in 90 days'), ui('Products hidden'), ui('Blocked')),
   'Tap <b>Harmony Hospital Pvt Ltd</b>. A panel opens with its mobile, contact, orders and products shown.'],
  None),
 ('B', 13, 'Open as customer (view only)', ['21-view-as-customer', '22-view-only'],
  ['In the panel, tap %s.' % ui('Open as customer'),
   'A dark bar says <b>“Staff view · view only”</b>. Below it is exactly what this customer sees.',
   'Open a product and tap %s: the app says “View only. Customers place their own orders.”' % ui('+'),
   'Tap %s in the dark bar to go back.' % ui('Exit')],
  'Useful when a customer calls: staff see the same screens and orders the customer sees.'),
 ('B', 14, 'Choose the products a customer sees', ['23-products-shown'],
  ['Tap %s in the bottom bar.' % ui('Products shown'),
   'Pick a customer in the <b>Customer</b> list.',
   'Tap %s and switch off one or two groups. They show “Hidden from customer” and the counts update.' % ui('OEM-FG'),
   'Tap %s to check they are gone for that customer, then %s.' % (ui('Open as customer'), ui('Exit')),
   'Tap %s to undo.' % ui('Show everything')],
  None),
 ('B', 15, 'Stop a customer signing in', ['24-blocked', '25-blocked-refused'],
  ['Tap %s, tap <b>Harmony Hospital Pvt Ltd</b> and switch off %s.' % (ui('Customers'), ui('Allow sign-in')),
   'Tap %s, type <b>6358699199</b> and tap %s. The app refuses and asks the customer to contact Relisys.' % (ui('Sign out'), ui('Send code')),
   'Sign in as staff again (step 11) and switch %s back on.' % ui('Allow sign-in')],
  None),
 ('B', 16, 'Staff access', ['26-staff-access', '27-staff-access-readonly'],
  ['Tap %s. Superusers show “Always”.' % ui('Staff access'),
   'As a superuser you can switch on access for another user, for example <b>Manoj Rao (user03)</b>.',
   'Optional: sign out, sign in as staff and pick <b>Manoj Rao (user03)</b>. His Staff access screen is view only, with no switches.'],
  'Only SAP superusers can give or remove staff access. Locking a user in SAP removes access straight away.'),
]

def shot(name):
    return '<img src="%s/%s.jpg" alt="">' % (IMGDIR, name)

tmp = tempfile.mkdtemp()
IMGDIR = 'img'
os.makedirs(os.path.join(tmp, IMGDIR))
for f in os.listdir(SHOTS):
    if f.endswith('.png'):
        subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '78', '-Z', '1100',
                        os.path.join(SHOTS, f), '--out', os.path.join(tmp, IMGDIR, f[:-4] + '.jpg')], check=True, capture_output=True)

parts = {'A': ('Part A', 'A customer places an order', 'You are a hospital or distributor buying from Relisys. Sample customer: <b>Harmony Hospital Pvt Ltd</b>, sample mobile <b>6358699199</b>.'),
         'B': ('Part B', 'Relisys staff screens', 'Staff use the same app. They sign in with SAP and get extra screens. They can see the app as any customer sees it, but customers place their own orders.')}
body, cur = [], None
for part, n, title, imgs, steps, note in S:
    if part != cur:
        cur = part
        p = parts[part]
        body.append('<section class="part"><div class="kicker">%s</div><h2>%s</h2><p>%s</p></section>' % p)
    body.append('<section class="step"><div class="shots">%s</div><div class="text"><div class="num">Step %d</div><h3>%s</h3><ol>%s</ol>%s</div></section>' % (
        ''.join(shot(i) for i in imgs), n, title, ''.join('<li>%s</li>' % s for s in steps),
        '<p class="note">%s</p>' % note if note else ''))

doc = '''<!doctype html><html><head><meta charset="utf-8"><title>Relisys order app: walk-through</title>
<style>
@page{size:A4;margin:14mm 14mm 16mm}
*{box-sizing:border-box}
body{font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;color:#111827;font-size:10.5pt;line-height:1.5;margin:0}
.cover{height:262mm;display:flex;flex-direction:column;gap:5mm;page-break-after:always}
.brand{color:#0F4C9A;font-weight:700;font-size:30pt;letter-spacing:-.02em;margin-top:22mm}
h1{font-size:22pt;margin:0;line-height:1.2}
.lead{font-size:12pt;color:#4B5563;margin:0 0 4mm}
.box{border:1px solid #E5E7EB;border-radius:4mm;padding:5mm 6mm;background:#F8FAFC}
.box h4{margin:0 0 2mm;font-size:11pt}
.box ul{margin:0;padding-left:5mm}.box li{margin:1mm 0}
a{color:#0F4C9A}
.link{font-size:12pt;font-weight:700;word-break:break-all}
.part{page-break-before:always;padding:2mm 0 4mm;border-bottom:2px solid #0F4C9A;margin-bottom:6mm}
.kicker{font-size:9pt;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#0F4C9A}
h2{font-size:18pt;margin:1mm 0 2mm}
.part p{margin:0;color:#4B5563}
.step{display:flex;gap:7mm;align-items:flex-start;page-break-inside:avoid;margin:0 0 8mm;padding-bottom:6mm;border-bottom:1px solid #E5E7EB}
.shots{display:flex;gap:3mm;flex:none}
.shots img{width:44mm;border:1px solid #D1D5DB;border-radius:3mm;display:block}
.text{flex:1;min-width:0}
.num{font-size:9pt;font-weight:700;color:#0F4C9A;text-transform:uppercase;letter-spacing:.06em}
h3{font-size:13pt;margin:.5mm 0 2mm}
ol{margin:0;padding-left:5mm}ol li{margin:1.4mm 0}
.ui{font-weight:600;background:#EEF2F7;border:1px solid #D7DEE8;border-radius:1.2mm;padding:0 1.2mm;white-space:nowrap}
.note{margin:3mm 0 0;padding:2.5mm 3.5mm;background:#EEF4FC;border-left:1mm solid #0F4C9A;border-radius:1mm;font-size:9.5pt;color:#1F2937}
table{width:100%;border-collapse:collapse;font-size:10pt;margin:2mm 0 6mm}
th,td{border:1px solid #E5E7EB;padding:2mm 3mm;text-align:left;vertical-align:top}th{background:#F3F4F6}
.ref{page-break-before:always}
</style></head><body>
<section class="cover">
<div class="brand">Relisys</div>
<h1>Order app prototype: step-by-step walk-through</h1>
<p class="lead">Follow these 16 steps in order (about 20 minutes) to see every screen customers and Relisys staff will use. No help needed: each step shows exactly what to tap and what you should see.</p>
<div class="box"><h4>Open the prototype</h4>
<p style="margin:0 0 2mm">On a laptop or desktop (recommended):</p><p class="link" style="margin:0 0 3mm"><a href="URL">URL</a></p>
<p style="margin:0 0 2mm">On a mobile phone, full screen:</p><p class="link" style="margin:0"><a href="URLphone.html">URLphone.html</a></p></div>
<div class="box"><h4>Before you start</h4><ul>
<li>Nothing to install and no sign-up. Nothing you do is sent to SAP or to any customer.</li>
<li>On a laptop you see an Android phone and an iPhone side by side: the same app runs on both. Tap or type on either phone; the other follows.</li>
<li>The buttons at the top of the page jump to any screen. <b>Start over</b> (right side) clears everything and returns to sign-in.</li>
<li>Products, item codes, order numbers, delivery challans (DCs), invoices, dates and quantities come from Relisys SAP Business One. <b>Customer and staff names, codes, mobile numbers, emails, GSTINs and addresses are sample data.</b></li>
</ul></div>
<div class="box"><h4>The two sample logins</h4><ul>
<li><b>Customer:</b> mobile <b>6358699199</b>, then any 6 digits as the code.</li>
<li><b>Relisys staff:</b> tap “Relisys staff? Sign in with SAP”, then pick <b>Relisys Admin (manager)</b>.</li></ul></div>
</section>
BODY
<section class="ref"><div class="kicker">Reference</div><h2>What the order statuses mean</h2>
<table><tr><th>Status</th><th>Meaning</th><th>Comes from SAP</th></tr>
<tr><td><b>Placed</b></td><td>Relisys has the order.</td><td>Sales Order created</td></tr>
<tr><td><b>Under process</b></td><td>Relisys has set a delivery date.</td><td>Delivery date on the Sales Order</td></tr>
<tr><td><b>Partly shipped</b></td><td>Some sizes have been dispatched.</td><td>Delivery (DC) for part of the order</td></tr>
<tr><td><b>Shipped</b></td><td>Everything has been dispatched.</td><td>Deliveries cover the whole order</td></tr></table>
<h2>Prototype compared with the finished app</h2>
<table><tr><th>In this prototype</th><th>In the finished app</th></tr>
<tr><td>Type a sample mobile; no SMS is sent and any 6-digit code works</td><td>Real SMS one-time code to the mobile saved in SAP</td></tr>
<tr><td>Pick a staff user; no password is checked</td><td>SAP checks the staff username and password</td></tr>
<tr><td>Orders are saved only in your browser</td><td>Orders go into SAP as Sales Orders</td></tr>
<tr><td>SAP data as of 26 Nov 2026</td><td>Live data from SAP, always up to date</td></tr>
<tr><td>Sample customer and staff names</td><td>Real customers and staff</td></tr>
<tr><td>Call, WhatsApp and Email buttons do nothing</td><td>They open the phone, WhatsApp and email</td></tr>
<tr><td>Runs in a web browser</td><td>One app on Google Play and the Apple App Store</td></tr></table>
<h2>If something looks wrong</h2><ul>
<li><b>Lost or stuck:</b> click <b>Start over</b>, or use the buttons at the top of the page.</li>
<li><b>Only one phone shows:</b> widen the browser window or zoom out (Ctrl and minus, or Cmd and minus on a Mac).</li>
<li><b>Page looks out of date:</b> hold Shift and click reload, or open the link in a private window.</li>
<li><b>Your changes disappeared:</b> the prototype saves in your browser only, so a private window starts fresh. This is expected.</li></ul>
<h2>Sending feedback</h2>
<p>For each point, mention the <b>step number</b> from this guide, and add a screenshot if you can. Useful questions to think about:</p><ul>
<li>Are products, sizes and groups shown the way your customers think about them?</li>
<li>Is anything missing on the cart or order screens (for example a PO number or remarks)?</li>
<li>Are the four order statuses clear for customers?</li>
<li>Which products should be hidden for which customers?</li>
<li>Which Relisys staff should get access to the staff screens?</li>
<li>Which notifications should customers get, and by app, SMS or both?</li></ul>
</section>
</body></html>'''.replace('URL', URL).replace('BODY', '\n'.join(body))
open(os.path.join(tmp, 'w.html'), 'w').write(doc)
subprocess.run([CHROME, '--headless=new', '--no-pdf-header-footer', '--print-to-pdf=' + os.path.abspath(OUT),
                'file://' + os.path.join(tmp, 'w.html')], check=True, capture_output=True)
shutil.copy(os.path.join(tmp, 'w.html'), os.path.join(os.path.dirname(os.path.abspath(OUT)), '.walkthrough-preview.html')) if os.environ.get('KEEP') else None
print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')
