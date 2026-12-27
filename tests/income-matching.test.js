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

const src=(n,by,a,day,step=1,c='Salary',x={})=>({t:'i',n,by,a,day,step,mon:12,c,from:'2026-10',...x});
const T=(d,a,n,b='',c='Salary')=>({t:'i',d,a,n,c,o:'',b});
const seed=async(S,X={})=>{const st={bills:{items:S}};for(const [k,x] of Object.entries(X)){(st['m-'+x.d.slice(0,7)]??={items:{}}).items[k]=x}await p.evaluate(s=>{sessionStorage.st=JSON.stringify(s)},st);await p.reload();await go('transactions')};
const imp=async t=>{const [f]=await Promise.all([p.waitForEvent('filechooser'),p.click('#impb')]);await f.setFiles({name:'b.csv',mimeType:'text/csv',buffer:Buffer.from('Date,Description,Amount\n'+t)});await p.waitForSelector('#prev p');return p.textContent('#prev')};
const db=()=>p.evaluate(()=>Object.entries(JSON.parse(sessionStorage.st)).filter(e=>/^m-/.test(e[0])).flatMap(e=>Object.values(e[1].items)).filter(Boolean));
const run=async()=>{await p.click('#ok');await p.waitForFunction(()=>!document.querySelector('dialog').open);return db()};
const close=()=>p.click('dialog [data-act=close]');
const pay=src('Monthly salary','Acme Works',420000,1),rent=src('Flat rent','R Sharma',90000,5,1,'Rent received'),free=src('Design projects','Blue Studio',0,1,0,'Freelance'),div=src('Fund dividends','',8500,10,3,'Dividends');
await seed({pay,rent,free,div});
let t=await imp('2026-12-01,NEFT TRANSFER ACME WORKS PVT LTD 88123,4200.00\n2026-12-04,UPI SHARMA R 9912,900.00\n2026-12-09,DIVIDEND PAYOUT 77,80.00\n2026-12-15,Blue Studio invoice 7,310.00\n2026-12-16,Cousin gift,50.00\n2026-12-17,Transfer to savings,-300.00\n2026-12-18,Transfer from savings,300.00\n2026-12-19,Acme Works expense claim,60.00');
await p.screenshot({path:S+'match.png'});
let R=await run(),by=n=>R.find(x=>x.n.includes(n));
ok('payer, even when worded transfer',by('ACME').b=='pay'&&by('ACME').t=='i');ok('payer reversed name',by('SHARMA').b=='rent'&&by('SHARMA').c=='Rent received');ok('kind+amount+date',by('DIVIDEND').b=='div');ok('irregular by payer',by('Blue').b=='free');
ok('unrelated left alone',by('Cousin').b===''&&by('to savings').t=='x'&&by('from savings').t=='x');ok('small claim not salary',by('expense claim').b==='');
await go('overview');ok('no longer expected',!/Monthly salary/.test(await txt()));
await go('transactions');t=await imp('2026-12-01,NEFT TRANSFER ACME WORKS PVT LTD 88123,4200.00');ok('reimport is duplicate',/0 to import.*1 already/.test(t),t);await close();
// recorded by hand first
await seed({pay},{a1:T('2026-12-01',420000,'Monthly salary','pay')});
t=await imp('2026-12-02,ACME WORKS SALARY,4200.00\n2026-12-03,Coffee,-3.00');ok('hand-recorded skipped',/1 to import/.test(t)&&/Skipping, you recorded/.test(t),t);
await p.click('.hit input');ok('can import anyway',/2 to import/.test(await p.textContent('#prev')));await p.click('.hit input');R=await run();ok('no double count',R.filter(x=>x.t=='i').length==1);
// untick
await seed({pay});await imp('2026-12-01,ACME WORKS,4200.00');await p.click('.hit input');R=await run();ok('untick respected',R[0].b=='-');await go('income');ok('not suggested again',!/looks like/.test(await txt()));
// learned name, ambiguity
await seed({pay:{...pay,by:''}},{a1:T('2026-11-01',420000,'QZX HOLDINGS 11/26','pay')});await imp('2026-12-12,QZX HOLDINGS 12/26,4500.00');R=await run();ok('learns past description',R.find(x=>x.a==450000).b=='pay');
await seed({a:{...pay,by:''},b:{...pay,n:'Second salary',by:''}});t=await imp('2026-12-01,SALARY CREDIT,4200.00');ok('ambiguous not guessed',!/Matched to/.test(t),t);await close();
await seed({pay:{...pay,end:'2026-11-30'}});t=await imp('2026-12-01,ACME WORKS,4200.00');ok('ended source ignored',!/Matched to/.test(t));await close();
// already imported earlier
await seed({pay},{a1:T('2026-11-01',420000,'ACME WORKS <b>'),a2:T('2026-12-01',420000,'ACME WORKS'),a3:T('2026-10-01',420000,'Monthly salary','pay'),a4:T('2026-10-02',420000,'ACME WORKS')});
await go('income');t=await txt();ok('past suggestions',/2 payments look like/.test(t)&&/Possibly recorded twice/.test(t)&&/ACME WORKS <b>/.test(t),t);await p.screenshot({path:S+'loose.png',fullPage:true});
await p.click('#linkall');await p.waitForFunction(()=>!/look like/.test(document.querySelector('#v-main').textContent));R=await db();ok('match all',R.filter(x=>x.b=='pay').length==3);
await p.click('#undo');await p.waitForSelector('#linkall');ok('match all undo',true);await p.click('[data-act=dropcopy]');await p.waitForFunction(()=>!/recorded twice/.test(document.querySelector('#v-main').textContent));ok('delete copy',(await db()).length==3);
// form
await go('transactions');await p.click('#list .row');ok('source field shown',await p.isVisible('#src'));await p.selectOption('#src','pay');R=await run();ok('manual link',R.find(x=>x.d=='2026-12-01').b=='pay');
await p.click('#list .row');await p.selectOption('#src','');R=await run();ok('manual unlink sticks',R.find(x=>x.d=='2026-12-01').b=='-');
await p.click('#addb');ok('hidden for spending',!await p.isVisible('#src'));await p.click('#cancel');
await p.setViewportSize({width:360,height:760});await go('income');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)});