import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data-snapshot'))
import json, collections
rd=lambda f:[r for r in open(f).read().split('\n') if r.strip()]
D=open('dict.txt').read().split('\n')
cust=[]
for r in rd('cust.txt'):
    p=r.split('|')
    code,name,grp,city,mob,contact,email,gst,block,street,city2,zipc,state,slp=p
    bill=', '.join(x.strip(' ,.') for x in [block,street] if x.strip(' ,.'))+(', '+city2.strip(' ,.-') if city2.strip(' ,.-') else '')+(' '+zipc if zipc else '')+(', '+state if state else '')
    cust.append(dict(code=code,name=name,group=grp,city=city.strip(' ,.-'),mobile=''.join(ch for ch in mob if ch.isdigit())[-10:],contact=contact,email=email,gstin=gst,billTo=bill,shipTo=[],slp=slp or None))
C={c['code']:c for c in cust}
for r in rd('ship.txt'):
    code,n,city,st=r.split('|')
    if code in C: C[code]['shipTo'].append([n.strip(' .'),city.strip(' ,.-'),st])
for c in cust:
    if not c['shipTo']: c['shipTo']=[[c['name'],c['city'],'']]
lines={}
for r in rd('lines1.txt'):
    e,l=r.split('|'); lines[e]=[[x.split(',')[0],float(x.split(',')[1]),float(x.split(',')[2]),int(x.split(',')[3])] for x in l.split(';') if x]
for r in rd('lines2.txt'):
    e,l=r.split('|'); lines[e]=[[D[int(x.split(',')[0])-1],float(x.split(',')[1]),float(x.split(',')[2]),int(x.split(',')[3])] for x in l.split(';') if x]
orders=[]
for r in rd('ord.txt'):
    e,n,c,d,due,st,can=r.split('|')
    if e in lines and c in C:
        ls=[[a,int(q) if q==int(q) else q,int(o) if o==int(o) else o,ln] for a,q,o,ln in lines[e]]
        orders.append(dict(e=int(e),n=n,c=c,d=d,due=due,st=st,can=can,lines=ls,dcs=[],inv=[]))
codes=set(D[:-1] if D[-1]=='' else D)|{l[0] for o in orders for l in o['lines']}
NAMES={'FGSRS-PRP':'Premier+','FGERS-PRP':'Pristine+','FGERS-PRI':'Pristine','FGSRS-RRS':'Release R'}
groups=collections.defaultdict(list)
for code in sorted(codes):
    if not (code.startswith('FG') or code.startswith('OEM')): continue
    pre='-'.join(code.split('-')[:2]); last=code.split('-')[-1]
    prod=NAMES.get(pre,pre)
    nm=prod+' '+last[0]+'.'+last[1:3]+'X'+last[3:5] if len(last)==5 and last.isdigit() else prod+' '+last
    groups[pre].append([code,nm])
G=[dict(id=pre,name=pre+(' · from order history' ),kind='OEM' if pre.startswith('OEM') else 'FG',product=NAMES.get(pre,pre),items=v) for pre,v in sorted(groups.items(),key=lambda kv:(kv[0] not in NAMES,-len(kv[1])))]
freq={}
for c in cust:
    cnt=collections.Counter(); qty=collections.Counter()
    for o in orders:
        if o['c']==c['code'] and o['can']=='N':
            for code in {l[0] for l in o['lines']}: cnt[code]+=1
            for l in o['lines']: qty[l[0]]+=l[1]
    if cnt: freq[c['code']]=[[k,cnt[k],qty[k]] for k,_ in sorted(cnt.items(),key=lambda kv:(-kv[1],-qty[kv[0]]))[:10]]
data=dict(asOf='2026-11-25',partial=True,groups=G,customers=cust,orders=orders,freq=freq)
json.dump(data,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
print('groups',len(G),'items',sum(len(g['items']) for g in G),'cust',len(cust),'orders',len(orders),'lines',sum(len(o['lines']) for o in orders))
print([ (g['id'],len(g['items'])) for g in G[:8]])
print('CD1374 orders',sum(o['c']=='CD1374' for o in orders), freq.get('CD1374',[])[:4])
