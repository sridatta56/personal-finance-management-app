const NOW=require("./clock.js");
const {chromium}=require('playwright');let P;const S=__dirname+'/out/';
const mock=()=>{const st=JSON.parse(sessionStorage.st||'{}');let cb;const merge=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]=='object'&&a[k]&&typeof a[k]=='object'?merge({...a[k]},b[k]):b[k];return a};
const fire=()=>{sessionStorage.st=JSON.stringify(st);cb({docs:Object.keys(st).map(id=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(st[id]))})),metadata:{fromCache:false}})};
window.claude={use:async n=>n=='user'?{id:async()=>'u1'}:n=='assets'?{upload:async f=>({id:'file12345678'}),delete:async i=>{window.gone=i;return{deleted:true}}}:n=='downloads'?{save:async f=>{window.saved=f}}:{collection:p=>({onSnapshot(f){cb=f;setTimeout(fire,20)},doc:k=>({async set(d){st[k]=d;fire()},async update(d){if(!st[k])throw{code:'invalid_argument'};st[k]=merge({...st[k]},d);fire()},async delete(){delete st[k];fire()}})})}}};
(async()=>{const b=await chromium.launch(),ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,c?'':x);
const c=await b.newContext({viewport:{width:1200,height:900},locale:'en-US'});const p=await c.newPage();await p.clock.setFixedTime(new Date(NOW));P=p;p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',e.message));
const go=async v=>{await p.evaluate(v=>location.hash=v,v);await p.waitForTimeout(60)};await p.addInitScript(mock);await p.goto('http://localhost:8765/index.html');await p.waitForSelector('#e1');await p.screenshot({path:S+'empty.png'});

const h=()=>p.textContent('h1'),txt=()=>p.textContent('#v-main');
const fill=async o=>{for(const [a,v] of Object.entries(o)){const e=p.locator('#f_'+a);if(await e.evaluate(e=>e.tagName)=='SELECT')await e.selectOption(v);else await e.fill(v)}};
const save=async()=>{await p.click('#ok');await p.waitForFunction(()=>!document.querySelector('dialog').open)};


const T=(d,a,n,b='',c='Other',t='e',o={})=>({t,d,a,n,c,o:'',b,...o});
const bill=(n,a,day,c,o={})=>({t:'e',n,a,day,yearly:false,mon:0,c,from:'2026-10',...o});
const loan=(n,by,bal,rate,emi,day,k='Car loan',o={})=>({n,by,k,bal,orig:0,rate,emi,day,limit:0,asof:'2026-11-20',...o});
const seed=async(D,X={})=>{const st={};for(const k in D)st[k]={items:D[k]};for(const [k,x] of Object.entries(X)){(st['m-'+x.d.slice(0,7)]??={items:{}}).items[k]=x}await p.evaluate(s=>{sessionStorage.st=JSON.stringify(s)},st);await p.reload();await go('transactions')};
const imp=async t=>{const [f]=await Promise.all([p.waitForEvent('filechooser'),p.click('#impb')]);await f.setFiles({name:'b.csv',mimeType:'text/csv',buffer:Buffer.from('Date,Description,Amount\n'+t)});await p.waitForSelector('#prev p');return p.textContent('#prev')};
const raw=()=>p.evaluate(()=>JSON.parse(sessionStorage.st));
const db=async()=>Object.entries(await raw()).filter(e=>/^m-/.test(e[0])).flatMap(e=>Object.values(e[1].items)).filter(Boolean);
const run=async()=>{await p.click('#ok');await p.waitForFunction(()=>!document.querySelector('dialog').open);await p.waitForTimeout(80);return db()};
const close=()=>p.click('dialog [data-act=close]');
const bills={rent:bill('Rent',145000,2,'Housing'),net:bill('Internet',5500,9,'Utilities'),pow:bill('Electricity',9200,17,'Utilities'),mus:bill('Music streaming',1200,20,'Subscriptions'),gym:bill('Gym',3000,12,'Health')};
const loans={car:loan('Car loan','City Bank',820000,12,34000,5),card:loan('Rewards card','Zenith',148000,36,12000,27,'Credit card')};
const policies={hp:{n:'Family health plan',by:'Guardian Mutual',k:'Health',prem:61000,freq:1,due:'2026-12-20',cover:1,num:'',nom:'',end:'',asset:''}};
await seed({bills,loans,policies});
let t=await imp(['2026-12-02,LANDLORD RENT DEC,-1450.00','2026-12-09,COMCAST 8831,-55.00','2026-12-18,CITY ELECTRICITY BOARD,-104.30','2026-12-20,SPOTIFY P1,-12.00','2026-11-05,CITY BANK EMI 0042,-340.00','2026-12-05,CITY BANK EMI 0043,-340.00','2026-12-06,CITY BANK ATM WITHDRAWAL,-300.00','2026-12-22,ZENITH CREDIT CARD PAYMENT,-500.00','2026-12-18,GUARDIAN MUTUAL 7781,-610.00','2026-12-12,Corner supermarket,-30.00','2026-12-13,Car wash,-34.00'].join('\n'));
await p.screenshot({path:S+'omatch.png'});
ok('effects shown',/Car loan: owed goes from \$8,200 to \$7,942/.test(t)&&/don’t change it/.test(t)&&/next premium moves to Dec 20, 2027/.test(t),t);
let R=await run(),by=n=>R.find(x=>x.n.includes(n)),D=await raw();
ok('bills',by('RENT').b=='rent'&&by('COMCAST').b=='net'&&by('ELECTRICITY').b=='pow'&&by('SPOTIFY').b=='mus',JSON.stringify(R.map(x=>[x.n,x.b])));
ok('EMIs',R.filter(x=>x.b=='car').length==2&&by('0043').c=='Loan payments'&&by('0043').t=='e');ok('ATM, grocery, car wash not matched',by('ATM').b===''&&by('supermarket').b===''&&by('Car wash').b==='',JSON.stringify(R.map(x=>[x.n,x.b])));
ok('card is transfer',by('ZENITH').b=='card'&&by('ZENITH').t=='x');ok('premium',by('GUARDIAN').b=='hp'&&D.policies.items.hp.due=='2027-12-20');
ok('balance: one EMI only',D.loans.items.car.bal==794200&&D.loans.items.car.lp=='2026-12',JSON.stringify(D.loans.items.car));ok('card balance less payment',D.loans.items.card.bal==98000);
await p.click('#undo');await p.waitForFunction(()=>JSON.parse(sessionStorage.st).policies.items.hp.due=='2026-12-20');D=await raw();ok('import undo restores all',D.loans.items.car.bal==820000&&D.loans.items.card.bal==148000&&(await db()).length==0);
// hand-paid with an estimate, bank has the real amount
await seed({bills},{h1:T('2026-12-17',9200,'Electricity','pow','Utilities')});t=await imp('2026-12-18,CITY ELECTRICITY BOARD,-104.30');ok('estimate offered as fix',/0 to import/.test(t)&&/amount will change from \$92\.00/.test(t),t);R=await run();ok('estimate corrected once',R.length==1&&R[0].a==10430&&R[0].b=='pow',JSON.stringify(R));
await p.click('#undo');await p.waitForFunction(()=>JSON.parse(sessionStorage.st)['m-2026-12'].items.h1.a==9200);ok('fix undo',true);
// loan payment recorded by hand, then imported
await seed({loans});await go('loans');await p.locator('.cat',{hasText:'Car loan'}).getByText('Record payment').click();await p.fill('#d','2026-12-05');await p.click('#ok');await p.waitForTimeout(80);D=await raw();const b1=D.loans.items.car.bal;await go('transactions');t=await imp('2026-12-06,CITY BANK EMI 0043,-340.00\n2026-12-07,Tea,-2.00');ok('hand EMI skipped',/1 to import/.test(t)&&/Skipping/.test(t),t);await run();ok('balance not cut twice',(await raw()).loans.items.car.bal==b1);
// recorded without a transaction
await seed({loans});await go('loans');await p.locator('.cat',{hasText:'Car loan'}).getByText('Record payment').click();await p.fill('#d','2026-12-05');await p.selectOption('#as','');await p.click('#ok');await p.waitForTimeout(80);await go('transactions');await imp('2026-12-06,CITY BANK EMI 0043,-340.00');R=await run();ok('unrecorded EMI linked, balance once',R[0].b=='car'&&(await raw()).loans.items.car.bal==b1);
// two EMIs compound, untick
await seed({loans:{car:{...loans.car,asof:'2026-10-20'}}});await imp('2026-11-05,CITY BANK EMI 1,-340.00\n2026-12-05,CITY BANK EMI 2,-340.00');R=await run();ok('two EMIs',(await raw()).loans.items.car.bal==Math.round(794200*1.01)-34000);
await seed({loans});await imp('2026-12-05,CITY BANK EMI 1,-340.00');await p.click('.hit input');await run();ok('untick leaves balance',(await raw()).loans.items.car.bal==820000);
// older loan without a balance date: new id made today, so past payments do not touch it
await seed({loans:{[Date.now().toString(36)+'abcde']:{...loans.car,asof:undefined}}});await imp('2026-12-05,CITY BANK EMI 1,-340.00');await run();ok('old-format loan safe',Object.values((await raw()).loans.items)[0].bal==820000);
// past transactions
await seed({bills,loans},{a1:T('2026-12-02',145000,'LANDLORD RENT <b>'),a2:T('2026-12-05',34000,'CITY BANK EMI 9'),a3:T('2026-12-12',3000,'Lunch','','Eating out'),a4:T('2026-11-28',3000,'Lunch','','Eating out')});
await go('bills');t=await txt();ok('bills page suggests',/2 payments look like your bills and loans/.test(t)&&/RENT <b>/.test(t)&&!/Lunch/.test(t),t.slice(0,900));await p.screenshot({path:S+'oloose.png'});
await go('loans');ok('loans page suggests only loans',/1 payment looks like loan/.test(await txt()));
await go('bills');await p.click('#linkall');await p.waitForFunction(()=>JSON.parse(sessionStorage.st).loans.items.car.bal==794200);ok('match all lowers balance',true);await p.waitForSelector('[data-act=unpay]');await p.click('[data-act=unpay][data-id=rent]');await p.waitForTimeout(80);ok('undo keeps bank transaction',(await db()).some(x=>/RENT/.test(x.n)&&x.b=='-'));
// form
await go('transactions');await p.click('#addb');ok('field for spending',await p.isVisible('#pay'));await p.fill('#a','340');await p.fill('#n','extra');await p.fill('#d','2026-12-10');await p.selectOption('#pay','car');await run();ok('manual link, no second interest',(await raw()).loans.items.car.bal==794200-34000,(await raw()).loans.items.car.bal);
const big={};for(let i=0;i<2500;i++)big['z'+i]=T('2026-'+String(1+i%12).padStart(2,'0')+'-'+String(1+i%28).padStart(2,'0'),1000+i*7,'Shop number '+i%90,'','Shopping');await seed({bills,loans,policies},big);const ms=await p.evaluate(async()=>{const a=performance.now();location.hash='bills';await new Promise(r=>setTimeout(r,0));await new Promise(r=>requestAnimationFrame(r));return performance.now()-a});ok('fast with 2,500 records ('+Math.round(ms)+' ms)',ms<700,ms);
await p.setViewportSize({width:360,height:760});await go('bills');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)});