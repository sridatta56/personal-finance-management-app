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


const o=(dir,n,who,k,a,due='',x={})=>({dir,n,who,k,a,due,on:'2026-11-01',st:'',o:'',...x});
const head=()=>p.textContent('h1'),val=async(o)=>{for(const [a,v] of Object.entries(o)){const e=p.locator('#f_'+a);if(await e.evaluate(e=>e.tagName)=='SELECT')await e.selectOption(v);else await e.fill(v)}};
await go('owed');ok('empty',/Nothing outstanding/.test(await head()));
await p.click('#add-owein');await val({n:'Invoice <b>',who:'Blue Studio',k:'Invoice or work',a:'900',due:'2026-12-10'});await run();
await p.click('#add-oweout');await val({n:'Cash from Ravi',who:'Ravi Menon',k:'Money borrowed',a:'400'});await run();
await p.click('#add-owein');await val({n:'Lent',who:'Sam Tully',k:'Money lent',a:'500',due:'2027-02-01'});await run();
ok('headline',/\$900 to receive, \$400 to pay/.test(await head()),await head());let t=await txt();ok('overdue, later, person, escaped',/Invoice <b>/.test(t)&&/Overdue, was due/.test(t)&&/Due later/.test(t)&&/Sam TullyOwes you \$500/.test(t)&&/Ravi MenonYou owe \$400/.test(t),t);
const rowBtn=(n,b)=>p.locator('.cat',{hasText:n}).getByText(b,{exact:true}).first().click();
await rowBtn('Invoice <b>','Record receipt');await p.fill('#a','901');await p.click('#ok');ok('no overpay',/only \$900\.00/.test(await p.textContent('.err')));await p.fill('#a','300');await run();ok('part receipt',/\$600 to receive/.test(await head())&&/\$300 of \$900 received/.test(await txt()));
let R=await db();ok('counts as income',R[0].t=='i'&&R[0].c=='Business');
await rowBtn('Cash from Ravi','Record payment');await run();R=await db();ok('repaying is a transfer',R.find(x=>/Ravi/.test(x.n)).t=='x');ok('settled list',/Paid in full/.test(await txt())&&/\$0 to pay/.test(await head()),await head());
await p.click('#undo');await p.waitForTimeout(80);ok('undo reopens',/\$400 to pay/.test(await head()));
await go('worth');t=await txt();ok('net worth',/Your net worth is \$700/.test(await head())&&/Owed to you/.test(t)&&/Payables/.test(t),await head()+t.slice(0,300));
await go('loans');ok('loans page unaffected',!/\$400/.test(await txt()));
await go('overview');t=await p.textContent('.figs');ok('overview: income expected, loan excluded',/counting \$600 expected/.test(t)&&/due\$0/.test(t),t);
// consolidated with bills, income, loans
await seed({owes:{a:o('in','Invoice','Blue Studio','Invoice or work',90000,'2026-12-10'),b:o('out','Repair','Hill Plumbing','Invoice or purchase',34000,'2026-12-28'),c:o('in','Lent','Sam Tully','Money lent',50000),d:o('out','Borrowed','Ravi Menon','Money borrowed',40000)},bills:{gym:bill('Gym',3000,28,'Health'),pay:{t:'i',n:'Monthly salary',by:'Acme Works',a:420000,step:1,mon:12,day:30,c:'Salary',from:'2026-10'}},loans:{car:loan('Car loan','City Bank',820000,12,34000,29)}});
await go('owed');ok('all four together',/\$5,600 to receive, \$1,110 to pay/.test(await head()),await head());await p.click('#mp');ok('past month: overdue only, no bills',!/Monthly salary/.test(await txt()));await p.click('#mn');
await go('transactions');t=await imp('2026-12-12,NEFT BLUE STUDIO INV 7,400.00\n2026-12-13,UPI TRANSFER SAM TULLY,200.00\n2026-12-14,HILL PLUMBING LTD,-340.00\n2026-12-15,UPI RAVI MENON,-150.00\n2026-12-16,Sam Tully dinner,900.00\n2026-10-05,BLUE STUDIO OLD,100.00\n2026-12-17,Grocer,-340.00');
ok('import section',/Matched to receivables and payables/.test(t),t);await p.screenshot({path:S+'wmatch.png'});R=await run();const by=n=>R.find(x=>x.n.includes(n)),dbg=JSON.stringify(R.map(x=>[x.n,x.t,x.b,x.r]));
ok('part receipt matched',by('INV 7').b=='a'&&by('INV 7').t=='i',dbg);ok('lent money back is transfer',by('UPI TRANSFER SAM').b=='c'&&by('UPI TRANSFER SAM').t=='x'&&by('UPI TRANSFER SAM').r==1,dbg);ok('payables matched',by('HILL').b=='b'&&by('HILL').t=='e'&&by('RAVI').b=='d'&&by('RAVI').t=='x',dbg);
ok('too large, too early, unrelated left',by('dinner').b===''&&by('OLD').b===''&&by('Grocer').b==='',dbg);
await go('owed');t=await txt();ok('balances after import',/\$400 of \$900 received/.test(t)&&/\$200 of \$500 received/.test(t)&&/\$150 of \$400 paid/.test(t),t);await p.setViewportSize({width:1200,height:1500});await p.screenshot({path:S+'owed.png'});await p.setViewportSize({width:1200,height:900});
// recorded by hand, then imported
await rowBtn('Borrowed','Record payment');await p.fill('#d','2026-12-20');await run();await go('transactions');t=await imp('2026-12-21,UPI RAVI MENON,-250.00');ok('hand record not doubled',/0 to import/.test(t)&&/Skipping/.test(t),t);await close();
// write off, edit form, existing transactions
await go('owed');await rowBtn('Lent','Edit');await val({st:'off'});await run();ok('write off',/Closed.*\$300 not received/s.test(await txt()));
await seed({owes:{a:o('in','Invoice','Blue Studio','Invoice or work',90000,'2026-12-10'),c:o('in','Lent','Sam Tully','Money lent',50000)}},{a1:T('2026-12-12',40000,'BLUE STUDIO','','Other income','i'),a2:T('2026-12-13',20000,'SAM TULLY','','Other income','i')});
await go('owed');ok('suggests past',/2 payments look like receivables or payables/.test(await txt()));await go('income');ok('not on income page',!/look like/.test(await txt()));await go('owed');await p.click('#linkall');await p.waitForTimeout(120);R=await db();ok('match all',R.find(x=>x.b=='c').t=='x'&&R.find(x=>x.b=='a').t=='i');await p.click('#undo');await p.waitForSelector('#linkall');ok('match all undo',(await db()).every(x=>x.t=='i'&&!x.r));
await go('transactions');await p.locator('#list .row',{hasText:'SAM'}).click();await p.selectOption('#src','c');R=await run();ok('manual link to lent',R.find(x=>x.b=='c').t=='x'&&R.find(x=>x.b=='c').r==1);await p.locator('#list .row',{hasText:'SAM'}).click();await p.fill('#o','note');R=await run();ok('later edit keeps link',R.find(x=>x.b=='c')?.r==1&&R.find(x=>x.b=='c').o=='note',JSON.stringify(R));
await p.setViewportSize({width:360,height:760});await go('owed');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));await p.screenshot({path:S+'owedm.png',fullPage:true});
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0]);process.exit(1)});