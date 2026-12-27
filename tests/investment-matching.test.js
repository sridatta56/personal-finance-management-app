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

const inv=(n,k,cost,v,o={})=>({n,k,by:'',cost,v,u:0,pr:0,sip:0,day:0,rate:0,mat:'',use:'',asof:'2026-11-20',cd:'2026-11-20',...o});
const H={ix:inv('Axis Bluechip fund','Mutual funds',1000000,1200000,{sip:50000,day:5}),pp:inv('Parag flexi','Mutual funds',500000,600000,{sip:30000,day:7}),sh:inv('Technology shares','Shares',520000,0,{by:'Zerodha',u:40,pr:15000}),ppf:inv('PPF account','PPF',100000,110000,{sip:20000}),fd:inv('Two-year deposit','Fixed deposit',500000,560000,{by:'Meridian'})};
const S_={rd:{n:'Recurring deposit',k:'Recurring deposit',v:240000,rate:0,sip:20000,day:10,by:'',use:'',mat:'',asof:'2026-11-20'}};
const head=()=>p.textContent('h1');
await seed({invest:H,savings:S_,bills:{gym:bill('Gym',3000,12,'Health')}});
let t=await imp(['2026-12-05,ACH D- AXIS MF SIP 99812,-500.00','2026-12-07,PARAG PPFAS SIP INST,-300.00','2026-11-05,ACH D- AXIS MF SIP 99811,-500.00','2026-12-08,ZERODHA BROKING LTD,-750.00','2026-12-09,PPF DEPOSIT,-200.00','2026-12-10,RD INSTALMENT 7,-200.00','2026-12-11,AXIS BANK ATM CASH,-300.00','2026-12-12,Sip and Bite cafe,-12.00','2026-12-13,MERIDIAN FD MATURITY PROCEEDS,1000.00','2026-12-14,Jane Doe,75.00','2026-12-15,INDIAN CLEARING CORP,-111.00'].join('\n'));
await p.screenshot({path:S+'pmatch.png',fullPage:true});
ok('effects',/Axis Bluechip fund: \$500 added\./.test(t)&&/Technology shares: \$750 added, using the last price/.test(t)&&/Two-year deposit: \$1,000 taken out/.test(t)&&/don’t change it/.test(t),t);
let R=await run(),by=n=>R.find(x=>x.n.includes(n));const dbg=JSON.stringify(R.map(x=>[x.n,x.t,x.b]));
ok('SIPs',by('99812').b=='ix'&&by('99811').b=='ix'&&by('PARAG').b=='pp',dbg);ok('broker, PPF, RD',by('ZERODHA').b=='sh'&&by('PPF DEP').b=='ppf'&&by('RD INS').b=='rd',dbg);
ok('not spending',['99812','ZERODHA','RD INS'].every(n=>by(n).t=='x'));ok('maturity not income',by('MATURITY').b=='fd'&&by('MATURITY').t=='x'&&by('MATURITY').r==1);
ok('ATM, cafe, person left alone',by('ATM').b===''&&by('ATM').t=='e'&&by('cafe').t=='e'&&by('cafe').b===''&&by('Jane').t=='i'&&by('Jane').b==='',dbg);ok('unknown fund payment is a transfer',by('CLEARING').t=='x'&&by('CLEARING').b==='');
await go('investments');t=await txt();ok('values',/Axis Bluechip fund.*?\$2,000 \(\+19\.0%\) on \$10,500 · \$500 monthly on the 5th, paid this month.*?\$12,500\.00/s.test(t),t);ok('units grow',/45 × \$150\.00/.test(t)&&/\$6,750\.00/.test(t));ok('money back',/Two-year deposit.*?\$600 .*?on \$4,000.*?\$4,600\.00/s.test(t));
await go('savings');ok('RD value',/\$2,600 in savings/.test(await head()),await head());
// deleting or unlinking corrects itself
await go('transactions');await p.locator('#list .row',{hasText:'99812'}).click();await p.click('[data-act=del]');await p.waitForTimeout(80);await go('investments');ok('delete corrects value',/\$12,000\.00/.test(await txt()));await p.click('#undo');await p.waitForTimeout(80);ok('undo corrects value',/\$12,500\.00/.test(await txt()));
// renaming keeps entry dates; later import of an earlier payment still counts
await p.click('[data-kind=invest][data-id=ix]');await p.fill('#f_n','Axis Bluechip');await run();let D=await raw();ok('rename keeps base',D.invest.items.ix.asof=='2026-11-20'&&D.invest.items.ix.v==1200000&&D.invest.items.ix.cost==1000000,JSON.stringify(D.invest.items.ix));
await p.click('[data-kind=invest][data-id=sh]');await p.fill('#f_n','Tech');await run();D=await raw();ok('units rename keeps base',D.invest.items.sh.u==40&&/45 ×/.test(await txt()),JSON.stringify(D.invest.items.sh));
await go('transactions');await imp('2026-11-28,AXIS MF LUMPSUM,-900.00');await run();await go('investments');ok('out-of-order import counts',/\$13,400\.00/.test(await txt()));
// restating the value absorbs payments once, and keeps money put in
await p.click('[data-kind=val][data-id="invest:ix"]');ok('update prefilled',await p.inputValue('#f_v')=='13400');await p.fill('#f_v','14000');await run();t=await txt();ok('restated, cost kept',/\$2,600 \(\+22\.8%\) on \$11,400/.test(t)&&/\$14,000\.00/.test(t),t.slice(0,1500));
await p.click('[data-kind=val][data-id="invest:ix"]');await p.fill('#f_v','15000');await p.fill('#f_put','1000');await run();ok('put adds to total cost',/on \$12,400/.test(await txt()));
// undo whole import
await seed({invest:H});await imp('2026-12-05,ACH D- AXIS MF SIP 1,-500.00');await run();await p.click('#undo');await p.waitForTimeout(120);await go('investments');ok('import undo',/\$12,000\.00/.test(await txt())&&(await db()).length==0);
// same amount, no name: do not guess
await seed({invest:{a:{...H.ix,n:'Fund A'},b:{...H.ix,n:'Fund B'}}});t=await imp('2026-12-05,BSE STAR MF SIP,-500.00');ok('ambiguous SIP not guessed',!/Matched to/.test(t),t);R=await run();ok('still not spending',R[0].t=='x');
// earlier imports, counted as spending or income
await seed({invest:H,bills:{gym:bill('Gym',3000,12,'Health')}},{a1:T('2026-12-05',50000,'AXIS MF SIP <b>'),a2:T('2026-12-13',100000,'MERIDIAN FD MATURITY','','Other income','i')});await go('bills');ok('bills page leaves them out',!/look like/.test(await txt()));await go('income');ok('income page leaves them out',!/look like/.test(await txt()));
await go('investments');ok('investments page suggests',/2 payments look like money for your investments/.test(await txt()));await p.click('#linkall');await p.waitForTimeout(150);R=await db();ok('match all makes transfers',R.every(x=>x.t=='x')&&R.filter(x=>x.r).length==1);await p.click('#undo');await p.waitForSelector('#linkall');R=await db();ok('match all undo',R.some(x=>x.t=='e')&&R.some(x=>x.t=='i')&&!R.some(x=>x.r));
// by hand
await go('transactions');await p.click('#addb');await p.fill('#a','100');await p.fill('#n','Top up');await p.fill('#d','2026-12-20');await p.selectOption('#pay','ppf');await run();await go('investments');ok('manual link',/\$1,200\.00/.test(await txt())&&(await db()).find(x=>x.n=='Top up').t=='x');
await p.waitForTimeout(1700);ok('net worth history follows',(await raw()).worth?.items['2026-12'].a>0);
await p.click('#add-invest');await p.setViewportSize({width:360,height:760});ok('form fits',await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));await p.fill('#f_n','X');await p.fill('#f_v','5');await p.fill('#f_day','40');await p.click('#ok');ok('day check',/1 to 31/.test(await p.textContent('.err')));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0],await P.evaluate(()=>document.querySelector('#toast').textContent+'|'+document.querySelector('#v-main').innerText.slice(0,900)+sessionStorage.st.slice(-900)));process.exit(1)});