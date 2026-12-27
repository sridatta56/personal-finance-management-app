const NOW=require("./clock.js");
const {chromium}=require('playwright');const S=__dirname+'/out/';
const mock=()=>{const st=JSON.parse(sessionStorage.st||'{}');let cb;const merge=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]=='object'&&a[k]&&typeof a[k]=='object'?merge({...a[k]},b[k]):b[k];return a};
const fire=()=>{sessionStorage.st=JSON.stringify(st);cb({docs:Object.keys(st).map(id=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(st[id]))})),metadata:{fromCache:false}})};
window.claude={use:async n=>n=='user'?{id:async()=>'u1'}:n=='assets'?{upload:async f=>({id:'file12345678'}),delete:async i=>{window.gone=i;return{deleted:true}}}:n=='downloads'?{save:async f=>{window.saved=f}}:{collection:p=>({onSnapshot(f){cb=f;setTimeout(fire,20)},doc:k=>({async set(d){st[k]=d;fire()},async update(d){if(!st[k])throw{code:'invalid_argument'};st[k]=merge({...st[k]},d);fire()},async delete(){delete st[k];fire()}})})}}};
(async()=>{const b=await chromium.launch(),ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,c?'':x);
const c=await b.newContext({viewport:{width:1200,height:900},locale:'en-US'});const p=await c.newPage();await p.clock.setFixedTime(new Date(NOW));p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',e.message));
const go=async v=>{await p.evaluate(v=>location.hash=v,v);await p.waitForTimeout(60)};await p.addInitScript(mock);await p.goto('http://localhost:8765/index.html');await p.waitForSelector('#e1');await p.screenshot({path:S+'empty.png'});
await p.click('#e3');await p.waitForSelector('#svg path');await p.hover('#svg',{position:{x:600,y:150}});await p.screenshot({path:S+'over.png',fullPage:true});
for(const v of ['income','worth','loans','risk','goals','retirement','investments']){await go(v);await p.screenshot({path:S+'d-'+v+'.png'})}
await p.click('#leave');await go('overview');await p.waitForSelector('#e3');ok('sample not saved',await p.evaluate(()=>sessionStorage.st)=='{}');
await p.click('#e3');await p.setViewportSize({width:360,height:760});await p.emulateMedia({colorScheme:'dark'});
for(const v of ['overview','transactions','income','budgets','bills','worth','assets','savings','investments','loans','risk','insurance','warranties','documents','goals','retirement']){await go(v);await p.waitForTimeout(100);ok('fits '+v,await p.evaluate(()=>document.documentElement.scrollWidth<=360));await p.screenshot({path:S+'m-'+v+'.png',fullPage:v!='transactions'})}
await p.click('#addb');await p.screenshot({path:S+'m-form.png'});await b.close()})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
