-- Live extracts for the Sales Support app, run against RMDL_LIVE (Relisys SAP B1) through the RMDL connector.
-- Save each result (one value per row, no header) to data-snapshot/support/<file>.txt, then run sales-support/build.py.
-- Scope: open domestic Sales Orders (series SODM26) with lines in warehouse FGSLG, and open domestic DCs (series DCDM26).

-- orders.txt   DocEntry|DocNum|DocDate|DueDate|CardCode|CardName|ShipTo|CustRef|LineNum,ItemCode,Qty,OpenQty;...
SELECT CAST(R.DocEntry AS varchar)+'|'+CAST(R.DocNum AS varchar)+'|'+CONVERT(char(10),R.DocDate,23)+'|'+CONVERT(char(10),R.DocDueDate,23)+'|'+R.CardCode+'|'+REPLACE(R.CardName,'|',' ')+'|'+ISNULL(REPLACE(R.ShipToCode,'|',' '),'')+'|'+ISNULL(REPLACE(R.NumAtCard,'|',' '),'')+'|'
  +STRING_AGG(CAST(L.LineNum AS varchar)+','+L.ItemCode+','+CAST(CAST(L.Quantity AS int) AS varchar)+','+CAST(CAST(L.OpenQty AS int) AS varchar),';') WITHIN GROUP (ORDER BY L.LineNum)
FROM ORDR R JOIN RDR1 L ON L.DocEntry=R.DocEntry JOIN NNM1 N ON N.Series=R.Series
WHERE R.DocStatus='O' AND R.CANCELED='N' AND L.LineStatus='O' AND N.SeriesName='SODM26' AND L.WhsCode='FGSLG'
GROUP BY R.DocEntry,R.DocNum,R.DocDate,R.DocDueDate,R.CardCode,R.CardName,R.ShipToCode,R.NumAtCard ORDER BY R.DocEntry;

-- serials.txt  ItemCode|Lot|ExpYYYYMMDD|SerialPrefix|suffix ranges (serial = prefix + 3-digit suffix), boxes in stock in FGSLG
WITH OL AS (SELECT DISTINCT L.ItemCode FROM RDR1 L JOIN ORDR R ON R.DocEntry=L.DocEntry JOIN NNM1 N ON N.Series=R.Series WHERE R.DocStatus='O' AND R.CANCELED='N' AND L.LineStatus='O' AND N.SeriesName='SODM26' AND L.WhsCode='FGSLG'),
S AS (SELECT S.ItemCode, S.LotNumber, CONVERT(char(8),S.ExpDate,112) Exp, LEFT(S.DistNumber, LEN(S.DistNumber)-3) Pre, CAST(RIGHT(S.DistNumber,3) AS int) Suf FROM OSRN S JOIN OSRQ Q ON Q.ItemCode=S.ItemCode AND Q.SysNumber=S.SysNumber AND Q.Quantity>0 AND Q.WhsCode='FGSLG' JOIN OL ON OL.ItemCode=S.ItemCode),
I AS (SELECT *, Suf-ROW_NUMBER() OVER (PARTITION BY ItemCode,LotNumber,Pre ORDER BY Suf) Isl FROM S),
R AS (SELECT ItemCode, LotNumber, MAX(Exp) Exp, Pre, MIN(Suf) a, MAX(Suf) b FROM I GROUP BY ItemCode,LotNumber,Pre,Isl)
SELECT ItemCode+'|'+LotNumber+'|'+MAX(Exp)+'|'+Pre+'|'+STRING_AGG(CASE WHEN a=b THEN CAST(a AS varchar) ELSE CAST(a AS varchar)+'-'+CAST(b AS varchar) END,';') WITHIN GROUP (ORDER BY a)
FROM R GROUP BY ItemCode, LotNumber, Pre ORDER BY ItemCode, LotNumber, Pre;

-- dcs.txt      DocEntry|DocNum|DocDate|CardCode|CardName|SalesOrderNum|LineNum,ItemCode,Qty,OpenQty;...
SELECT CAST(D.DocEntry AS varchar)+'|'+CAST(D.DocNum AS varchar)+'|'+CONVERT(char(10),D.DocDate,23)+'|'+D.CardCode+'|'+REPLACE(D.CardName,'|',' ')+'|'
  +ISNULL((SELECT TOP 1 CAST(BaseRef AS varchar) FROM DLN1 X WHERE X.DocEntry=D.DocEntry AND X.BaseType=17),'')+'|'
  +STRING_AGG(CAST(L.LineNum AS varchar)+','+L.ItemCode+','+CAST(CAST(L.Quantity AS int) AS varchar)+','+CAST(CAST(L.OpenQty AS int) AS varchar),';') WITHIN GROUP (ORDER BY L.LineNum)
FROM ODLN D JOIN DLN1 L ON L.DocEntry=D.DocEntry JOIN NNM1 N ON N.Series=D.Series
WHERE D.DocStatus='O' AND D.CANCELED='N' AND N.SeriesName='DCDM26' AND L.LineStatus='O'
GROUP BY D.DocEntry,D.DocNum,D.DocDate,D.CardCode,D.CardName ORDER BY D.DocEntry;

-- dcserials.txt  DCDocEntry|DCLineNum|Serial|Lot   (boxes on each open DC)
SELECT CAST(T.DocEntry AS varchar)+'|'+CAST(T.DocLine AS varchar)+'|'+S.DistNumber+'|'+ISNULL(S.LotNumber,'')
FROM OITL T JOIN ITL1 L ON L.LogEntry=T.LogEntry JOIN OSRN S ON S.ItemCode=L.ItemCode AND S.SysNumber=L.SysNumber
JOIN ODLN D ON D.DocEntry=T.DocEntry AND T.DocType=15 JOIN NNM1 N ON N.Series=D.Series
WHERE D.DocStatus='O' AND D.CANCELED='N' AND N.SeriesName='DCDM26' ORDER BY T.DocEntry, T.DocLine;

-- Item names come from data-snapshot/live/items.txt and SAP users from data-snapshot/live/staff.txt (same extracts as the order app).

-- ===== Added 1 Dec 2026: direct invoices, prices, ship-to, tax =====

-- stockall.txt  same format as serials.txt, but every serial in stock in FGSLG (direct invoices can use any box)
WITH S AS (SELECT S.ItemCode, S.LotNumber, CONVERT(char(8),S.ExpDate,112) Exp, LEFT(S.DistNumber, LEN(S.DistNumber)-3) Pre, CAST(RIGHT(S.DistNumber,3) AS int) Suf FROM OSRN S JOIN OSRQ Q ON Q.ItemCode=S.ItemCode AND Q.SysNumber=S.SysNumber AND Q.Quantity>0 AND Q.WhsCode='FGSLG' WHERE ISNUMERIC(RIGHT(S.DistNumber,3))=1 AND LEN(S.DistNumber)>3),
I AS (SELECT *, Suf-ROW_NUMBER() OVER (PARTITION BY ItemCode,LotNumber,Pre ORDER BY Suf) Isl FROM S),
R AS (SELECT ItemCode, LotNumber, MAX(Exp) Exp, Pre, MIN(Suf) a, MAX(Suf) b FROM I GROUP BY ItemCode,LotNumber,Pre,Isl)
SELECT ItemCode+'|'+ISNULL(LotNumber,'')+'|'+ISNULL(MAX(Exp),'')+'|'+Pre+'|'+STRING_AGG(CAST(CASE WHEN a=b THEN CAST(a AS varchar) ELSE CAST(a AS varchar)+'-'+CAST(b AS varchar) END AS varchar(max)),';') WITHIN GROUP (ORDER BY a)
FROM R GROUP BY ItemCode, LotNumber, Pre ORDER BY ItemCode, LotNumber, Pre;

-- customers.txt  CardCode|CardName|default ShipTo|name^address^state^pin~...   (active customers and their SAP ship-to addresses)
SELECT C.CardCode+'|'+REPLACE(C.CardName,'|',' ')+'|'+ISNULL(C.ShipToDef,'')+'|'+ISNULL((SELECT STRING_AGG(CAST(REPLACE(A.Address,'|',' ')+'^'+REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(CONCAT_WS(', ',NULLIF(LTRIM(RTRIM(CAST(A.Building AS nvarchar(400)))),''),NULLIF(LTRIM(RTRIM(A.Street)),''),NULLIF(LTRIM(RTRIM(A.Block)),''),NULLIF(LTRIM(RTRIM(A.City)),'')))),'|',' '),CHAR(13),' '),CHAR(10),' ')+'^'+ISNULL(A.State,'')+'^'+ISNULL(A.ZipCode,'') AS nvarchar(max)),'~') FROM CRD1 A WHERE A.CardCode=C.CardCode AND A.AdresType='S'),'')
FROM OCRD C WHERE C.CardType='C' AND C.validFor='Y' AND C.frozenFor='N' ORDER BY C.CardCode;

-- prices.txt  CardCode|last DocNum|last date|item,price,taxcode;...   (each customer's last invoice price per item in 2026)
WITH P AS (SELECT O.CardCode, L.ItemCode, L.Price, L.TaxCode, O.DocNum, O.DocDate, ROW_NUMBER() OVER (PARTITION BY O.CardCode, L.ItemCode ORDER BY O.DocDate DESC, O.DocEntry DESC) rn FROM OINV O JOIN INV1 L ON L.DocEntry=O.DocEntry WHERE O.CANCELED='N' AND O.DocDate>='20260101' AND L.Price>0)
SELECT P.CardCode+'|'+CAST(MAX(P.DocNum) AS varchar)+'|'+CONVERT(char(10),MAX(P.DocDate),23)+'|'+STRING_AGG(CAST(P.ItemCode+','+CAST(CAST(P.Price AS decimal(18,2)) AS varchar)+','+ISNULL(P.TaxCode,'') AS varchar(max)),';')
FROM P WHERE rn=1 GROUP BY P.CardCode ORDER BY P.CardCode;

-- dcextra.txt  DCDocEntry|ShipToCode|NumAtCard   (ship-to and customer reference on open DCs)
SELECT CAST(D.DocEntry AS varchar)+'|'+ISNULL(REPLACE(D.ShipToCode,'|',' '),'')+'|'+ISNULL(REPLACE(D.NumAtCard,'|',' '),'')
FROM ODLN D JOIN NNM1 N ON N.Series=D.Series WHERE D.DocStatus='O' AND D.CANCELED='N' AND N.SeriesName='DCDM26' ORDER BY D.DocEntry;

-- Tax: Relisys is registered in Telangana (TS). Ship-to in TS uses CSGST@<rate>, any other state IGST@<rate>.
-- sales-support/report.json holds the November DC and invoice numbers shown on the Report tab.
