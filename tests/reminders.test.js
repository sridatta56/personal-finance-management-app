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
await go('reminders');ok('empty',/Nothing needs/.test(await h())&&await p.isHidden('#remb'));await p.click('#ics');ok('nothing to save',/no upcoming dates/.test(await p.textContent('#toast')));
const day=n=>+D(n).slice(8),frm=n=>({from:D(n).slice(0,7),end:D(n)});
const base=()=>({bills:{a:bill('Rent <b>',100000,day(3),'Housing',{...frm(3)}),old:bill('Water, gas; etc',4000,day(-3),'Utilities',frm(-3)),far:bill('Later bill',2000,day(20),'Other',frm(20)),pay:{t:'i',n:'Salary',a:5,step:1,mon:1,day:day(1),c:'Salary',from:'2026-01'}},
 loans:{car:loan('Car loan','City',80000,0,34000,day(2),'Car loan',{lp:D(2).slice(0,7)===M?D(-31).slice(0,7):M})},
 policies:{h:{n:'Health plan',k:'Health',prem:60000,freq:1,due:D(18)},t:{n:'Term plan',k:'Life',prem:0,freq:4,due:D(60)}},papers:{pp:{n:'Passport',k:'Passport',exp:D(25)}},assets:{ph:{n:'Phone',k:'Mobile phone',v:100,asof:D(0),war:D(-5)},old:{n:'Ancient',k:'Appliance',v:1,asof:D(0),war:D(-200)}},
 owes:{o1:{dir:'out',n:'Plumber job',who:'Hill',k:'Other payable',a:7000,due:D(4),st:'',o:''}}});
await seed(base());await go('reminders');let t=await txt();
ok('count',/^7 reminders need/.test(await h())&&await p.textContent('#remb')=='7 due',await h()+t);
ok('overdue',await has('Overdue, ended','Water, gas')&&await has('Overdue, ended','Warranty ended 5 days ago'));ok('soon',await has('soon','Rent <b>')&&await has('soon','Car loan')&&await has('soon','Plumber')&&await has('soon','Passport')&&await has('soon','Health plan'));ok('later',await has('Later','Later bill')&&await has('Later','Term plan'));
ok('income and old warranties left out',!/Salary|Ancient/.test(t));ok('escaped',/Rent <b>/.test(t)&&await p.locator('#v-main b b').count()==0);
await p.screenshot({path:S+'rem.png',fullPage:true});
await R('Rent').getByText('Mark paid').click();await p.waitForTimeout(80);let X=await db();ok('pay from reminders',X.length==1&&X[0].b=='a'&&!/Rent/.test(await txt())&&/^6/.test(await h()),JSON.stringify(X));await p.click('#undo');await p.waitForTimeout(80);ok('undo brings back',/^7/.test(await h()));
await R('Water').getByText('Mark paid').click();await p.waitForTimeout(80);X=await db();ok('overdue bill paid in its month',X.filter(Boolean).some(x=>x.b=='old'&&x.d.slice(0,7)==D(-3).slice(0,7)));
await R('Plumber').getByText('Tomorrow').click();await p.waitForTimeout(80);ok('snoozed',await has('Put off','Plumber')&&/^5/.test(await h()),await h());ok('snooze stored',(await raw()).settings.items['z-owe-o1']==D(4)+'|'+D(1));await R('Plumber').getByText('Show again').click();await p.waitForTimeout(80);ok('shown again',/^6/.test(await h()));
await R('Phone').getByText('Dismiss').click();await p.waitForTimeout(80);ok('dismiss',await has('Put off','Phone'));await p.reload();await go('reminders');ok('dismiss survives reload',await has('Put off','Phone'));ok('payments cannot be dismissed',await R('Rent').getByText('Dismiss').count()==0);
// expired snooze, and one made for another due date
let b2=base();b2.settings={'z-owe-o1':D(4)+'|'+D(0),'z-doc-pp':D(99)+'|off'};await seed(b2);await go('reminders');ok('snooze ends, moved date returns',/^7/.test(await h()),await h());
await p.click('#remset');await p.selectOption('#rp','2');await p.selectOption('#rr','7');await p.selectOption('#rt','18:00');await run();ok('lead times',/^3 rem/.test(await h())&&/Payments and SIPs show here 2 days ahead, renewals and expiries 7 days/.test(await txt()),await h());
// calendar
await p.click('#ics');await p.waitForTimeout(60);let f=await p.evaluate(()=>saved),s=f.data,u=s.replace(/\r\n /g,''),ev=u.split('BEGIN:VEVENT').slice(1);const E=n=>ev.filter(e=>e.includes('SUMMARY:'+n));
ok('ics shape',f.filename=='bills-and-renewals.ics'&&s.startsWith('BEGIN:VCALENDAR\r\n')&&s.endsWith('END:VCALENDAR\r\n')&&!/[^\r]\n/.test(s)&&s.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
ok('ics alarms',/TRIGGER:-P2D/.test(E('Rent')[0])&&/TRIGGER:PT0S/.test(E('Rent')[0])&&/TRIGGER:-P7D/.test(E('Passport')[0])&&E('Rent')[0].includes('DTSTART:'+D(3).replace(/-/g,'')+'T180000'),E('Rent')[0]);
ok('ics future only, unique ids',E('Water').length==0&&new Set(u.match(/UID:.*/g)).size==ev.length);ok('EMIs stop when loan is paid off',E('Car loan').length==3,E('Car loan').length+u);ok('quarterly premium repeats',E('Term plan').length==4,''+E('Term plan').length);ok('amounts left out',!/Amount/.test(u));
await p.click('#remset');await p.selectOption('#ra','1');await run();await p.click('#ics');await p.waitForTimeout(60);u=(await p.evaluate(()=>saved)).data.replace(/\r\n /g,'');ok('amounts, escaped commas',/DESCRIPTION:Amount: \$1\\,000\.00/.test(u));require('fs').writeFileSync(S+'t.ics',(await p.evaluate(()=>saved)).data);
// monthly bill on the 31st
await seed({bills:{r:bill('Rent',100,31,'Housing',{from:M})}});await go('reminders');await p.click('#ics');await p.waitForTimeout(60);u=(await p.evaluate(()=>saved)).data;const ds=u.match(/DTSTART:\d{8}/g);ok('month ends',ds.length>=12&&ds.some(d=>/0228|0229/.test(d))&&ds.some(d=>/0430/.test(d)),ds+'');
// next month's bill marked paid lands in next month
await seed({bills:{r:bill('Early',100,1,'Housing',{from:NM})}});await go('reminders');if(await R('Early').first().getByText('Mark paid').count()){await R('Early').first().getByText('Mark paid').click();await p.waitForTimeout(80);X=await db();ok('early payment counts for its month',X[0]?.d==NM+'-01'&&await R('Early').count()==1,JSON.stringify(X))}else ok('early payment counts for its month',false,await txt());
await seed(base());await p.setViewportSize({width:360,height:760});await go('reminders');ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=360));ok('header one row',await p.evaluate(()=>{const a=[...document.querySelectorAll('header .w>.acts button')].map(b=>b.getBoundingClientRect().top);return a.length==3&&new Set(a).size==1}));await p.screenshot({path:S+'remm.png',fullPage:true});
await go('budgets');await p.click('#remb');await p.waitForTimeout(60);ok('button opens page',/need attention/.test(await h()));
await seed({});await go('overview');await p.click('#e3');await p.waitForTimeout(80);await go('reminders');ok('sample works',/need/.test(await h()));await p.click('#ics');ok('sample not exported',/sample data/.test(await p.textContent('#toast')));
await b.close()})().catch(async e=>{console.log('CRASH',e.message.slice(0,300),(e.stack.match(/test\.js:\d+:\d+/)||[''])[0]);process.exit(1)});