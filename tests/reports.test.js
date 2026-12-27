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



const st={};
const X={};let n=0;const put=(d,a,nm,c,t='e',b='',o={})=>X['k'+n++]=T(d,a,nm,b,c,t,o);
// today in tests is the machine date; December 2026 is the open month
for(let i=0;i<14;i++){const m=new Date(2025,10+i,1),k=m.getFullYear()+'-'+String(m.getMonth()+1).padStart(2,'0');put(k+'-01',400000,'Pay','Salary','i');put(k+'-03',100000+i*1000,'Landlord','Housing');put(k+'-10',30000,'Market','Groceries');if(k!='2026-12')put(k+'-31'.replace('31','28'),5000,'Late buy','Shopping')}
put('2026-12-05',90000,'Sofa <b>','Shopping');put('2026-12-06',50000,'SIP','Transfer','x','ix');put('2026-12-07',34000,'EMI','Loan payments','e','car');
await seed({budgets:{'c-Groceries':{name:'Groceries',limit:20000}},invest:{ix:{n:'Fund',k:'Mutual funds',cost:0,v:100000,asof:'2026-11-01',cd:'2026-11-01'}},loans:{car:loan('Car loan','City',100000,0,34000,5)},worth:{'2026-11':{a:120000,l:134000}}},X);
await go('monthly');let t=await txt();
// Dec: in 4000; out 1130+300+900+340=2670; kept 1330
ok('kept',/You kept \$1,330 in December so far/.test(await h()),await h());ok('rate',/33% of what came in/.test(t));
ok('fair comparison',/Compared with November to the \d+/.test(t)&&/Total\$2,670\$1,420\+\$1,250/.test(t),t);
ok('budget note',/Over budget in Groceries by \$100/.test(t));ok('largest rise',/Shopping rose the most: \$900, up from \$0/.test(t),t);ok('escaped',/Sofa <b>/.test(t)&&await p.locator('#v-main b b').count()==0);
ok('invested, repaid, worth',/Moved into savings and investments\$500/.test(t)&&/Paid on loans and cards\$340/.test(t)&&/Net worth at the end\$500/.test(t)&&/\+\$640/.test(t),t);
await p.screenshot({path:S+'rm.png',fullPage:true});
await p.click('#repcsv');await p.waitForTimeout(50);let f=await p.evaluate(()=>saved);ok('month csv',f.filename=='monthly-report-2026-12.csv'&&/Money out,2670\.00,1420\.00,1250\.00/.test(f.data)&&/Shopping,900\.00/.test(f.data),f.data);
await c.grantPermissions(['clipboard-read','clipboard-write']);await p.click('#repcopy');await p.waitForTimeout(50);ok('copy',/Kept: \$1,330 \(33%\)/.test(await p.evaluate(()=>navigator.clipboard.readText())));
await p.click('#mp');t=await txt();ok('finished month uses whole months',/You kept \$2,530 in November(?! so far)/.test(await h())&&/Compared with October\./.test(t),await h());
await go('yearly');t=await txt();
// 2026: i 2..13. in 48000; housing 12*1000+10*(2+..+13=90)=12900; groc 3600; shopping 11*50+900=1450; emi 340 => 18290
ok('year totals',/You kept \$29,710 in 2026 so far/.test(await h())&&/Total\$48,000\$18,290\$29,710/.test(t),await h()+t);ok('best month',/Best month was January 2026/.test(t));
ok('partial last year flagged',/only start in November 2025/.test(t)&&!/rose the most/.test(t));ok('year compare',/compared with 2025 to this date/.test(t));await p.setViewportSize({width:1200,height:900});await p.screenshot({path:S+'ry.png',fullPage:true});
await p.click('#repcsv');await p.waitForTimeout(50);f=await p.evaluate(()=>saved);ok('year csv',/yearly-report-2026-01-to-2026-12/.test(f.filename)&&/2026-03,4000\.00,1390\.00,2610\.00/.test(f.data),f.data);
await p.click('#yp');ok('earlier year',/in 2025(?! so far)/.test(await h())&&/Total\$8,000\$2,710\$5,290/.test(await txt()),await h()+await txt());await p.click('#yp');ok('empty year',/2024 report/.test(await h()));await p.click('#yn');await p.click('#yn');ok('no future year',await p.isDisabled('#yn'));
await p.click('#setb');await p.selectOption('#fy','04');await run();ok('April year',/in 2026–27 so far/.test(await h())&&/April 2026 to March 2027/.test(await txt()),await h());await go('income');ok('income follows',/Since April 2026/.test(await txt()));
await go('yearly');await p.locator('.rep .link',{hasText:'Aug 2026'}).click();await p.waitForTimeout(80);ok('opens month',/in August/.test(await h()));await p.locator('.rep .link',{hasText:'Housing'}).click();await p.waitForTimeout(80);ok('opens transactions',await p.locator('#list .row').count()==1);
await p.setViewportSize({width:360,height:760});for(const v of ['monthly','yearly']){await go(v);ok('fits '+v,await p.evaluate(()=>document.documentElement.scrollWidth<=360&&[...document.querySelectorAll('.scroll')].every(e=>e.scrollWidth<=e.clientWidth+1)));await p.screenshot({path:S+'r-'+v+'.png',fullPage:true})}
ok('five sections fit',await p.evaluate(()=>{const n=document.querySelector('header .w>nav');return n.scrollWidth<=n.clientWidth+1}));
// rupee default is April, and choosing the currency does not lock January
await seed({},{});await p.click('#setb');await p.selectOption('#cur','INR');await run();await go('yearly');ok('INR defaults to April',/April/.test(await txt()));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0]);process.exit(1)});