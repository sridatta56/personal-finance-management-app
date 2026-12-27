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



const D=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},M=D(0).slice(0,7),nm=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,15)})(),NM=nm.getFullYear()+'-'+String(nm.getMonth()+1).padStart(2,'0');
const R=t=>p.locator('.cat',{hasText:t}),sec=t=>p.locator('section section',{has:p.locator('h2',{hasText:t})}).textContent().catch(()=>''),has=async(t,x)=>await p.locator('#v-main section',{has:p.locator('h2',{hasText:t})}).filter({hasText:x}).count()>0;

const dd=n=>+D(n).slice(8),inv=(n,sip,day,x={})=>({n,k:'Mutual funds',v:500000,cost:400000,asof:D(-40),cd:D(-40),sip,day,...x}),val=async(v,re)=>{await go(v);return re.test(await txt())};
const cal=async()=>{await go('reminders');await p.click('#ics');await p.waitForTimeout(60);return (await p.evaluate(()=>saved)).data.replace(/\r\n /g,'').split('BEGIN:VEVENT').slice(1)};

const card=(n,bal,emi,day,o={})=>({n,by:'',k:'Credit card',bal,orig:0,rate:36,emi,day,limit:0,asof:D(-40),...o});
await seed({loans:{a:card('Gold card',148000,12000,dd(3)),b:card('Blue card',50000,null,dd(4)),z:card('Zero card',0,null,dd(5)),n:card('Dayless',100,null,null),l:loan('Dayless loan','X',50000,0,1000,null),od:card('Late card',30000,null,dd(-3)),oz:card('Late zero',0,null,dd(-3))}});
await go('reminders');let t=await txt();
ok('count',/^4 reminders/.test(await h()),await h()+t);ok('amount and total owed',/Gold cardCard payment · Due in 3 days, [^$]*\$1,480 owed in all\$120\.00/.test(t),t);ok('no usual payment: full balance',/Blue card[^$]*Full balance\$500\.00/.test(t));ok('zero balance still reminds',/Zero card[^$]*No balance here, check your statement/.test(t)&&await R('Zero card').first().getByText('Open').count()==1);ok('overdue',await has('Overdue, ended','Late card')&&!await has('Overdue, ended','Late zero'));ok('asks for due day',await has('Add a date','Dayless')&&await has('Add a date','Dayless loan'));
await p.setViewportSize({width:1200,height:1000});await p.screenshot({path:S+'card.png'});
let e=await cal();const E=n=>e.filter(x=>x.includes('SUMMARY:'+n));ok('calendar all year',E('Gold card: card payment due').length>=11&&E('Zero card').length>=11);
await R('Blue card').first().getByText('Record',{exact:true}).click();ok('defaults to balance',await p.inputValue('#a')=='500'&&await p.inputValue('#as')=='x');await run();ok('clears',!await has('soon','Blue card')&&/^3/.test(await h()),await h());ok('next bill still coming',await has('Later','Blue card'));
await R('Late card').first().getByText('Skip').click();await p.waitForTimeout(80);ok('skip',await has('Put off','Skipped')&&/^2/.test(await h()));
await R('Dayless').first().getByText('Add date').click();await p.fill('#f_day','40');await p.click('#ok');ok('bad day',/1 to 31/.test(await p.textContent('.err')));await p.fill('#f_day',String(dd(2)));await p.fill('#f_sd','33');await p.click('#ok');ok('bad statement day',/statement day/.test(await p.textContent('.err')));await p.fill('#f_sd','');await run();ok('day added',await has('soon','Dayless'));
await R('Zero card').first().getByText('Open').click();await p.fill('#f_bal','75');await run();ok('zero card can be updated',/Zero card[^$]*Full balance\$75\.00/.test(await txt()));
// which bill a payment belongs to: set the machine date near a month end
const at=async(d,D2,X)=>{await p.clock.setFixedTime(new Date(d+'T10:00:00'));await seed(D2,X);await go('reminders')};
const C=(o={})=>({loans:{a:card('Card',50000,10000,3,{lp:'2026-12',asof:'2026-12-01',...o})}}),PY=(d)=>({x:T(d,10000,'pay','a','Transfer','x')});
await at('2026-12-30',C(),PY('2026-12-02'));ok('last bill paid, next one due',/^1 rem/.test(await h())&&/Jan 3/.test(await txt()));ok('can pay early',await R('Card').first().getByText('Record',{exact:true}).count()==1);
await R('Card').first().getByText('Record',{exact:true}).click();await run();ok('early payment across months clears it',!await has('soon','Card')&&/Feb 3/.test(await txt()),await txt());await go('loans');ok('loans page agrees',/Paid this month/.test(await txt()));
await p.clock.setFixedTime(new Date('2027-01-02T10:00:00'));await p.reload();await go('reminders');ok('stays clear in the new month',/^Nothing/.test(await h()),await h());await go('overview');ok('overview agrees',!/CardDue/.test(await txt()));await go('loans');ok('loans page agrees in new month',!/Due Sun, Jan 3/.test(await txt()));
await at('2026-12-30',C({sd:20}),PY('2026-12-15'));ok('payment before statement does not count',/^1 rem/.test(await h()));await at('2026-12-30',C({sd:12}),PY('2026-12-15'));ok('payment after statement counts',/^Nothing/.test(await h()));
await at('2026-12-30',C(),{});ok('older record without a payment',/Jan 3/.test(await txt())&&!await has('Overdue, ended','Card'));
await at('2026-12-28',C(),PY('2026-12-02'));await go('transactions');await imp('2026-12-27,CARD PAYMENT CREDIT CARD BILL,-100.00');await run();await go('reminders');ok('bank import clears next bill',/^Nothing/.test(await h()),await h()+await txt());
await p.setViewportSize({width:360,height:760});await seed({loans:{a:card('Gold card',148000,12000,31)}});await go('reminders');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0]);process.exit(1)});