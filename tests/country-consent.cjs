const fs = require('fs'), vm = require('vm'), assert = require('assert');
let checks = 0;
function check(value, message) { assert(value, message); checks++; }
function boot(file, {mode='regional', stored=null, gpc=false, endpoint='/mxo-consent-region/', blocked=false, denied=true, xhrThrows=false, layer}={}) {
    let saved = stored && JSON.stringify(stored), request, calls=[], ready=0, events=[];
    const win = {navigator:{globalPrivacyControl:gpc}, mdccDenied:denied===true?1:denied, dataLayer:layer, mdccConfig:{storageKey:'test',consentModel:mode,countryEndpoint:endpoint,consentApi:true}, wp_set_consent:(...v)=>calls.push(v)};
    const doc = {cookie:'',dispatchEvent:e=>events.push(e.detail)};
    const context = {window:win, document:doc, console, Intl, CustomEvent:function(t,o){this.detail=o.detail;}, gtag:(...v)=>calls.push(v),localStorage:{getItem:()=>saved,setItem:(k,v)=>{if(blocked)throw Error();saved=v;},removeItem:()=>{saved=null;}},XMLHttpRequest:function(){if(xhrThrows)throw Error();request=this;this.open=(...args)=>{this.args=args;};this.send=()=>{};this.getResponseHeader=()=>this.mime||'application/json';}};
    vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
    const api=win.mdccConsent;
    api.ready(()=>ready++);
    return {api,calls,events, win, get request(){return request;},get ready(){return ready;}, answer(body,status=200,mime){request.status=status;request.mime=mime;request.responseText=body;request.onload();}};
}
for (const suffix of ['', '.min']) {
    const file=__dirname+'/../assets/js/consent-runtime'+suffix+'.js';
    for (const [name,response,grant] of [['US','{"mode":"none"}',true],['nonUS','{"mode":"optin"}',false],['unknown','{}',false],['malformed','not json',false],['unrecognised','{"mode":"optout"}',false],['null','null',false]]) {
        const t=boot(file);
        check(!t.api.current().analytics && !t.ready,name+' initially denied/pending');
        let transitions=[];t.api.registerService('test',{category:'analytics',onGrant:()=>transitions.push(true),onRevoke:()=>transitions.push(false)});
        t.answer(response);
        check(t.api.current().analytics===grant,name+' effective state');
        check(t.api.bannerMode()===(grant?'none':'optin'),name+' banner');
        check(t.ready===1,name+' ready once');
        check(t.calls.filter(v=>v[0]==='statistics').at(-1)[1]===(grant?'allow':'deny'),name+' WP API');
        check(transitions.at(-1)===grant,name+' service transition');
        check(t.api.stored()===null,name+' never persists implied state');
    }
    for (const failure of ['ontimeout','onerror','onabort','http','mime']) {
        const t=boot(file);
        if(failure==='http')t.answer('{"mode":"none"}',500);
        else if(failure==='mime')t.answer('{"mode":"none"}',200,'text/html');
        else t.request[failure]();
        check(!t.api.current().analytics && t.ready===1,failure+' fails closed');
        t.answer('{"mode":"none"}');check(!t.api.current().analytics,failure+' ignores late response');
    }
    for(const stored of [null,{analytics:true,ads:true},{analytics:false,ads:false}]) {
        for(const mode of ['optin','regional','optout']) {
            const t=boot(file,{stored,gpc:true,mode});
            check(!t.request && t.ready===1,'GPC skips lookup');
            check(!t.api.current().analytics && !t.api.current().ads,'GPC effective denial');
            check(!t.calls.some(v=>v[0]==='statistics'&&v[1]==='allow'),'GPC never API grants');
            t.api.acceptAll();check(!t.api.current().analytics,'GPC overrides action');
            check(!t.events.at(-1).analytics,'GPC event denied');
        }
    }
    for(const value of [true,false]) {
        const t=boot(file,{stored:{analytics:value,ads:value}});
        check(!t.request && t.ready===1,'saved choice needs no lookup');
        check(t.api.current().analytics===value,'saved choice honored');
        t.api.reset();check(!!t.request && !t.api.current().analytics,'reset resolves country safely');
        t.answer('{"mode":"none"}');check(t.api.current().analytics,'reset US defaults');
    }
    const race=boot(file);race.api.declineAll();race.answer('{"mode":"none"}');check(!race.api.current().analytics,'late country cannot undo decline');
    const blocked=boot(file,{blocked:true});blocked.answer('{"mode":"optin"}');blocked.api.acceptAll();check(blocked.events.at(-1).analytics,'blocked storage still propagates action');
    check(blocked.api.current().analytics,'blocked storage retains choice for page');
    const blockedDecline=boot(file,{blocked:true});blockedDecline.api.declineAll();blockedDecline.answer('{"mode":"none"}');check(!blockedDecline.api.current().analytics,'blocked storage decline survives pending lookup');
    const optin=boot(file,{endpoint:'',mode:'optin'});check(!optin.api.current().analytics && !optin.request,'default model unchanged');
}
// Google gets exactly one consent update per undecided page view, after the answer.
// Any earlier update, even a denied one, ends wait_for_update and sends the hit.
for (const suffix of ['', '.min']) {
    const file=__dirname+'/../assets/js/consent-runtime'+suffix+'.js';
    const updates=t=>t.calls.filter(v=>v[0]==='consent').map(v=>v[2].analytics_storage+'/'+v[2].ad_storage+'/'+v[2].ad_user_data+'/'+v[2].ad_personalization);
    const granted='granted/granted/granted/granted', deny='denied/denied/denied/denied';
    const same=(t,want,name)=>check(JSON.stringify(updates(t))===JSON.stringify(want),name+' '+JSON.stringify(updates(t)));
    for (const mode of ['optin','regional','optout']) {
        for (const [name,act,want] of [
            ['US',t=>t.answer('{"mode":"none"}'),granted],['opt-in country',t=>t.answer('{"mode":"optin"}'),deny],
            ['malformed',t=>t.answer('not json'),deny],['http 500',t=>t.answer('{"mode":"none"}',500),deny],
            ['wrong type',t=>t.answer('{"mode":"none"}',200,'text/html'),deny],
            ['timeout',t=>t.request.ontimeout(),deny],['error',t=>t.request.onerror(),deny],['abort',t=>t.request.onabort(),deny]]) {
            const t=boot(file,{mode});
            same(t,[],mode+' '+name+': silent while pending');
            check(!t.api.current().analytics && t.calls.some(v=>v[0]==='statistics'&&v[1]==='deny'),mode+' '+name+': denied everywhere else while pending');
            act(t);same(t,[want],mode+' '+name+': one update');
            t.answer('{"mode":"none"}');same(t,[want],mode+' '+name+': late answer ignored');
        }
    }
    same(boot(file,{xhrThrows:true}),[deny],'lookup cannot start: denied at once');
    const unmarked=boot(file,{denied:false});same(unmarked,[deny],'no denied default on the page: denied at once');
    unmarked.answer('{"mode":"none"}');same(unmarked,[deny,granted],'no denied default on the page: then the answer');
    same(boot(file,{denied:{id:'mdccDenied'}}),[deny],'an element named mdccDenied does not count');
    const own=['consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',security_storage:'granted',functionality_storage:'granted',wait_for_update:2500}];
    same(boot(file,{layer:[null,'x',{event:'gtm.js'},['js',new Date()],own,['consent','update']]}),[],'our own default is not mistaken for a grant');
    for (const signal of ['analytics_storage','ad_storage','ad_user_data','ad_personalization']) {
        for (const command of ['default','update']) {
            const t=boot(file,{layer:[own,['consent',command,{[signal]:'granted'}]]});
            same(t,[deny],'another script granted '+signal+' by '+command+': denied at once');
            t.answer('{"mode":"optin"}');same(t,[deny,deny],'and stays denied in an opt-in country');
        }
    }
    const loop={analytics_storage:'granted'};loop.self=loop;const odd=boot(file,{layer:[own,['consent','update',loop]]});
    same(odd,[deny],'an unreadable consent entry: denied at once');check(!!odd.request,'and the lookup still runs');
    const choice=boot(file);choice.api.declineAll();same(choice,[deny],'decline while pending is sent at once');
    choice.answer('{"mode":"none"}');check(!updates(choice).includes(granted),'a US answer never overrides a decline');
    const reset=boot(file,{stored:{analytics:true,ads:true}});reset.api.reset();same(reset,[granted,deny],'reset revokes at once, before the answer');
    same(boot(file,{gpc:true}),[deny],'GPC: denied at once');
    same(boot(file,{stored:{analytics:true,ads:true}}),[granted],'saved grant: sent at once');
    same(boot(file,{stored:{analytics:false,ads:false}}),[deny],'saved decline: sent at once');
    same(boot(file,{endpoint:'',mode:'optin',denied:false}),[],'no endpoint, opt-in: unchanged');
    same(boot(file,{endpoint:'',mode:'regional',denied:false}),[deny],'no endpoint, regional without zones: unchanged');
    same(boot(file,{endpoint:'',mode:'optout',denied:false}),[granted],'no endpoint, opt-out: unchanged');
}
check(fs.statSync(__dirname+'/../assets/js/popup-loader.min.js').size<1024,'popup bootstrap under 1KB');
console.log(JSON.stringify({checks,passed:true}));
