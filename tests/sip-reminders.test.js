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
await seed({invest:{a:inv('Index fund',35000,dd(3),{by:'Axis MF'}),b:inv('Midcap',20000,dd(-3)),c:inv('Just valued',10000,dd(-3),{asof:D(-1)}),n:inv('No date',5000,null),z:inv('Closed',5000,dd(3),{mat:D(-1)}),p:inv('PPF',7000,dd(20),{k:'PPF'})},savings:{r:{n:'RD',k:'Recurring deposit',v:100,asof:D(-40),sip:9000,day:dd(5)}}});
await go('reminders');let t=await txt();
ok('count',/^5 reminders/.test(await h()),await h()+t);ok('soon',await has('soon','Index fund')&&/SIP · Due in 3 days/.test(t)&&/Monthly deposit · Due in 5 days/.test(t)&&await has('not recorded','PPF')&&await has('Later','Just valued')&&await R('Just valued').count()==1,t);ok('past one',await has('not recorded','Midcap')&&/Not recorded, was due 3 days ago/.test(t));
ok('already valued and matured left out',!await has('Overdue, ended','Just valued')&&!await has('soon','Closed')&&/ClosedDeposit matured/.test(t)&&!/ClosedSIP/.test(t));ok('asks for date',await has('Add a date','No date'));ok('total wording',/\$440 to pay or invest/.test(t),t);await p.screenshot({path:S+'sip.png',fullPage:true});
await R('Index fund').first().getByText('Record',{exact:true}).click();ok('form filled',await p.inputValue('#a')=='350'&&await p.inputValue('#d')==D(0));let X=await run();ok('recorded as transfer',X.length==1&&X[0].t=='x'&&X[0].b=='a'&&X[0].n=='Axis MF',JSON.stringify(X));ok('reminder clears',!await has('soon','Index fund')&&/^4/.test(await h()));
ok('holding grew',await val('investments',/\$5,350/));ok('row text',/paid this month/.test(await txt())||D(3).slice(0,7)!=D(0).slice(0,7));await go('reminders');await p.click('#undo');await p.waitForTimeout(80);ok('undo',/^5/.test(await h()));
await R('Midcap').first().getByText('Record',{exact:true}).click();ok('past date offered',await p.inputValue('#d')==D(-3));await p.click('dialog [data-act=close]');await R('Midcap').first().getByText('Skip').click();await p.waitForTimeout(80);ok('skip',await has('Put off','Skipped')&&await has('Later','Midcap')&&/^4/.test(await h()));
let e=await cal();const E=n=>e.filter(x=>x.includes('SUMMARY:'+n));ok('calendar',E('Index fund: SIP due').length==12&&E('RD: monthly deposit due').length>=11&&E('PPF: monthly investment due').length>=11&&E('No date').length==0&&E('Closed').length==0,e.map(x=>x.match(/SUMMARY:.*/)[0]).join());
await R('No date').getByText('Add date').click();await p.fill('#f_day',String(dd(2)));await run();ok('date added',await has('soon','No date'));
// import clears it, and does not double a hand-recorded one
await R('Index fund').first().getByText('Record',{exact:true}).click();await run();await go('transactions');t=await imp(`${D(0)},AXIS MF SIP,-350.00\n${D(-2)},NACH MIDCAP FUND SIP,-200.00`);ok('hand record not doubled',/1 to import/.test(t),t);await run();await go('reminders');ok('import clears',!await has('soon','Index fund')&&!await has('Overdue, ended','Midcap'));
// late debit in the next month, tiny payment, earlier than the due date
await seed({invest:{a:inv('Early',10000,dd(6)),b:inv('Tiny',10000,dd(4)),c:inv('Lastmonth',10000,dd(6))}},{x1:T(D(-1),10000,'e','a','Transfer','x'),x2:T(D(0),100,'t','b','Transfer','x'),x3:T(D(-24),10000,'l','c','Transfer','x')});await go('reminders');ok('paid within window clears',!await has('soon','Early'));ok('small payment does not clear',await has('soon','Tiny'));ok('payment near last due date does not clear this one',await has('soon','Lastmonth'),await txt());
await seed({invest:{a:inv('Bad day',100,45),b:inv('End',100,31)}});e=await cal();ok('bad day asks, 31 clamps',await has('Add a date','Bad day')&&e.some(x=>/DTSTART:\d{4}022[89]/.test(x)));
await p.setViewportSize({width:360,height:760});await go('reminders');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0]);process.exit(1)});