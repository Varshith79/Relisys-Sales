# Relisys apps

**Sales Support app (for Relisys staff): https://varshith79.github.io/Relisys-Sales/docs/**
Open it on a phone, pick a SAP user, and scan box labels to make DCs and invoices. Tabs at the bottom:

| Tab | What it does |
|---|---|
| Orders | Open Sales Orders. Scan boxes, then make a **DC** or an **invoice** straight from the order |
| DCs | Open DCs. Check the boxes by scanning, set prices, make the invoice |
| New invoice | Direct invoice: pick any customer, scan any in-stock box, set prices |
| Today | DCs and invoices made in the app (waiting for SAP) |
| Report | DCs and invoices from SAP for the last 7 days and November; tap a total to see the documents |

Every DC and invoice has Ship to (the customer's SAP addresses), Customer reference no. and Remarks. Invoice prices start from the customer's last invoice; tax is CGST + SGST when the ship-to is in Telangana, otherwise IGST. The app reads a snapshot of SAP (RMDL_LIVE); it can't post to SAP yet, so documents are saved in the phone with the exact Service Layer request.

The customer order portal (below) is a separate app for customers.

## Relisys order app (customer portal)

Customer order-placement app for Relisys Medical Devices Limited, connected to SAP Business One (Relisys database only). Customers order products and sizes without prices; Relisys staff process the Sales Order in SAP, and the app shows the status from dates alone (no UDF):

| Status | Rule in SAP |
|---|---|
| Placed | Delivery date (DocDueDate) still equals the order date |
| Under process | A SAP user changed the delivery date |
| Partly shipped / Shipped | A delivery challan or invoice was copied from the order |

## Folders

| Folder | What it holds |
|---|---|
| `demo-app/` | The clickable demo app (`app.html`) and the scripts that pack SAP data into it |
| `android/` | Android wrapper that turns the demo app into an APK, and `build.sh` to build it |
| `design-screens/` | Screen designs from the Design canvas (customer app + admin app) |
| `demo-video/scenes/` | Scenes of the customer demo video |
| `tools/apptest.js` | Script that clicks through every screen to check nothing breaks |
| `data-snapshot/` | SAP extracts and `data.json` (**not uploaded to Git**: has customer contact data) |
| `toolchain/` | Java and Android SDK used to build the APK (**not uploaded**: about 1 GB) |

Online copies:
- Design canvas: https://claude.ai/artifact/TbXL2dQZEjNzDEBYkizX49
- Demo web app: https://claude.ai/artifact/Jc8ZgCZswMcJNuuwVZrMAV
- Customer demo video: https://claude.ai/artifact/TnvTJ1eagJ8uBTxWHT5du3

## Rebuild the demo APK

Run from this folder:

```bash
python3 demo-app/build_data.py
```
```bash
python3 demo-app/pack.py
```
```bash
node tools/apptest.js
```
```bash
android/build.sh "$PWD/Relisys-Order-Demo.apk"
```

1. `build_data.py` turns the SAP extracts in `data-snapshot/` into `data.json`.
2. `pack.py` puts the data into the app for the web (`demo-app/web/`) and for Android (`android/assets/`).
3. `apptest.js` opens every screen with the data and fails if a screen breaks.
4. `build.sh` builds and signs `Relisys-Order-Demo.apk`.

## Demo limits

- Data is a snapshot taken on 25 Nov 2026: 158 customers with a Mobile Phone in SAP and 134 orders from the last 90 days. Delivery challan numbers and the full catalogue were not extracted.
- Orders placed or cancelled in the demo stay on that phone; nothing is sent to SAP.
- The sign-in code accepts any 6 digits.

## Sales Support app (`sales-support/`)

Phone app for the sales support team: scan the DataMatrix on each box against an open Sales Order to make a delivery challan (DCDM26, copied from the SO with serial numbers), then make the A/R invoice (ARID26) from the DC. Every scan is checked against live SAP (RMDL_LIVE): the box must be in stock in FGSLG, its lot and expiry must match SAP, its item must be on the order, and it can't already be on another order or DC.

1. Run the queries in `sales-support/extract.sql` through the RMDL connector and save the results to `data-snapshot/support/`.
2. `python3 sales-support/build.py` writes `sales-support/web/index.html` and the GitHub Pages copy `docs/index.html`.
3. `node tools/supporttest.js` checks the scanning rules, the DC, SO-to-invoice and direct-invoice flows, prices, tax and the report.

Testing the scanner on a phone: the camera only works over HTTPS, so turn on GitHub Pages for this repo (Settings → Pages → Deploy from a branch → `main`, folder `/docs`) and open the Pages link on the phone. Pick a SAP user, open a Sales Order, tap Scan and point the camera at a box label. If the live camera doesn't start, use "Take a photo of the label". The Pages site is public and includes customer names, SO and DC numbers and box serials from SAP.

Limits: the RMDL connector can only read SAP, so DCs and invoices are saved in the app with the exact Service Layer request and marked "Waiting for SAP". Scope is open domestic orders (SODM26) from FGSLG.
