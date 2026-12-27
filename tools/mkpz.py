import zstandard,io,random,collections,json,os,time,csv
random.seed(7);t0=time.time()
S='./'  # folder with lz/p.zst (lichess_db_puzzle.csv.zst)
core=json.load(open(W+'puzzles.json'));have={x.split('|')[0] for x in core['p']};TH=core['themes'];idx={t:i for i,t in enumerate(TH)}
KEY='fork pin skewer discoveredAttack doubleCheck sacrifice deflection attraction clearance interference xRayAttack trappedPiece hangingPiece quietMove zugzwang intermezzo capturingDefender exposedKing kingsideAttack queensideAttack attackingF2F7 defensiveMove promotion advancedPawn underPromotion mateIn1 mateIn2 mateIn3 mateIn4 mateIn5 backRankMate smotheredMate pawnEndgame rookEndgame bishopEndgame knightEndgame queenEndgame queenRookEndgame opening middlegame endgame castling enPassant'.split()
for k in KEY:
    if k not in idx:idx[k]=len(TH);TH.append(k)
B=5600;M=170
main=collections.defaultdict(list);mc=collections.Counter();th=collections.defaultdict(list);tc=collections.Counter()
def res(store,cnt,key,cap,v):
    cnt[key]+=1;n=cnt[key];L=store[key]
    if len(L)<cap:L.append(v)
    else:
        j=random.randrange(n)
        if j<cap:L[j]=v
f=open(S+'lz/p.zst','rb');r=io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f),encoding='utf8');next(r);n=k=0
for line in r:
    n+=1;a=line.rstrip('\n').split(',')
    rt=int(a[3]);rd=int(a[4]);pop=int(a[5]);pl=int(a[6])
    if rt<400 or pop<85 or a[0] in have:continue
    if rt<2500:
        if pl<400 or rd>90:continue
    elif pl<80 or rd>120:continue
    k+=1;b=min(rt//100,29);v=(a[0],a[1],a[2],rt,a[7])
    res(main,mc,b,B,v)
    for x in a[7].split():
        if x in idx and x in KEY:res(th,tc,(b,x),M,v)
print(n,k,round(time.time()-t0))
os.makedirs(W+'pz',exist_ok=True);tot=0;cnts={};tcount=collections.Counter()
for b in range(4,30):
    d={v[0]:v for v in main[b]}
    for x in KEY:
        for v in th[(b,x)]:d[v[0]]=v
    L=sorted(d.values(),key=lambda v:(v[3],v[0]))
    for v in L:
        for x in v[4].split():tcount[x]+=1
    with open(f'{W}pz/{b}.txt','w') as o:o.write('\n'.join('|'.join((v[0],' '.join(v[1].split()[:4]),v[2],str(v[3]),'.'.join(str(idx[x]) for x in v[4].split() if x in idx))) for v in L))
    cnts[b]=len(L);tot+=len(L)
for x in core['p']:
    a=x.split('|')
    for i in (a[4].split('.') if a[4] else []):tcount[TH[int(i)]]+=1
json.dump({'n':tot+len(core['p']),'themes':TH,'packs':cnts,'th':{x:tcount[x] for x in KEY}},open(W+'pz/index.json','w'),separators=(',',':'))
print(tot,cnts);print({x:tcount[x] for x in KEY})
