(function(){
var $=function(i){return document.getElementById(i)};
var FREE=['gmail.com','yahoo.com','yahoo.in','outlook.com','hotmail.com','rediffmail.com','proton.me','protonmail.com','live.com','icloud.com','ymail.com'];
var BADTLD=['xyz','top','click','site','online','shop','buzz','info','work','live','icu','cfd'];
var FREEHOST=['wixsite.com','blogspot.com','wordpress.com','weebly.com','github.io','webflow.io','carrd.co'];
var DB=null,mem={},live={};
var store={get:function(k,d){if(live[k])return mem[k]||d;try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stag(el){[].forEach.call(el.querySelectorAll('.flag'),function(f,i){f.style.animationDelay=(.3+i*.13)+'s'})}
var RULES=[
{w:35,t:'bad',h:'Asks you to pay money',d:'Real internships never charge registration, kit, training or security fees, even if called “refundable”.',re:/(registration|security|training|processing|kit|laptop|verification|joining|onboarding|certificate|admin)\s*(fee|fees|charges?|deposit|amount)|refundable|\bdeposit\b|pay\s*(rs\.?|inr|₹)?\s*\d[\d,]*/gi},
{w:20,t:'bad',h:'Selected without an interview',d:'Genuine employers screen candidates. “Instant selection” is a common hook.',re:/no interview|without (an )?interview|directly selected|you (have been|are|were) (selected|shortlisted|hired)|selected (based on|from) your (resume|profile|cv)|no (test|screening)/gi},
{w:20,t:'bad',h:'Asks for ID, bank or OTP details',d:'Nobody needs Aadhaar, PAN, bank details or an OTP before you have signed an offer letter.',re:/aadhaar|aadhar|pan card|bank (account|details)|passport|\botp\b|cvv|upi pin|selfie|photo id|id proof/gi},
{w:15,t:'warn',h:'Pushes you to act fast',d:'Urgency stops you from checking. Real offers give you days to respond.',re:/urgent|immediately|within \d+\s*(hours|hrs|minutes|mins)|last chance|limited (seats|slots|openings|vacancies)|act now|hurry|today only|expires|confirm (your )?(seat|slot) now/gi},
{w:15,t:'warn',h:'Contact only on WhatsApp or Telegram',d:'Companies use official email and a company website. Chat-only recruiters are a red flag.',re:/whatsapp|telegram|text us on|dm us|signal app/gi}
];
function domainOf(s){s=(s||'').trim().toLowerCase();var m=s.match(/@([a-z0-9.-]+\.[a-z]{2,})/);if(m)return m[1];s=s.replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#]/)[0];return /\.[a-z]{2,}$/.test(s)?s:''}
function reportsFor(co,id){var r=store.get('iv_reports',[]);var c=(co||'').trim().toLowerCase(),i=(id||'').trim().toLowerCase(),d=domainOf(id);return r.filter(function(x){var xc=(x.co||'').toLowerCase(),xi=(x.id||'').toLowerCase();return (c&&xc&&xc===c)||(i&&xi&&xi===i)||(d&&domainOf(xi)===d&&FREE.indexOf(d)<0)})}
function flag(t,h,d){return '<div class="flag '+t+'"><span>'+(t==='ok'?'✓':t==='bad'?'✕':'!')+'</span><span><b>'+h+'</b>'+d+'</span></div>'}
function check(){
 $('res').classList.remove('scan');var txt=$('otext').value,co=$('oco').value.trim(),mail=$('omail').value.trim();
 if(!txt.trim()&&!co&&!mail){$('res').innerHTML='<h3>Nothing to check yet</h3><p class="small">Paste the offer text, or add a company name or sender email.</p>';return}
 var score=0,out=[],pats=[];
 RULES.forEach(function(r){r.re.lastIndex=0;if(r.re.test(txt)){score+=r.w;out.push(flag(r.t,r.h,r.d));pats.push(r.re)}});
 var pay=/(earn|stipend|salary)[^.]{0,40}(₹|rs\.?|inr)\s*\d{2,3},?\d{3}/i.test(txt),easy=/(work from home|wfh|part.?time|few hours|data entry|typing|like posts)/i.test(txt);
 if(pay&&easy){score+=10;out.push(flag('warn','Very high pay for easy work','Large stipends for a few hours of simple tasks are a classic lure.'))}
 var d=domainOf(mail);
 if(d){
  if(FREE.indexOf(d)>=0){score+=15;out.push(flag('warn','Free email address ('+esc(d)+')','Recruiters from real companies write from their own company domain.'))}
  else if(BADTLD.indexOf(d.split('.').pop())>=0){score+=15;out.push(flag('warn','Unusual domain ending (.'+esc(d.split('.').pop())+')','Scam sites often use cheap domain endings. Verify the company in the next tab.'))}
  else if(co){var w=co.toLowerCase().replace(/[^a-z0-9 ]/g,'').split(' ')[0];if(w.length>2&&d.indexOf(w)<0){score+=10;out.push(flag('warn','Email domain does not match company name','The sender’s domain is '+esc(d)+'. Check that it is the company’s real website.'))}}
 }
 var rp=reportsFor(co,mail);
 if(rp.length){score+=40;out.push(flag('bad','Reported by '+rp.length+' student'+(rp.length>1?'s':''),'This company or contact is in the flagged list on this device.'))}
 var vc=(store.get('iv_verified',null)||SEEDV).filter(function(v){return co&&v.toLowerCase().indexOf(co.toLowerCase())>-1});
 if(vc.length){score=Math.max(0,score-15);out.push(flag('ok','On your campus verified list',esc(vc[0])))}
 score=Math.min(100,score);
 var lv=score>=45?['high','High risk. Do not pay or share documents.']:score>=20?['mid','Be careful. Verify before replying.']:['low','No major red flags found.'];
 if(!out.length)out.push(flag('ok','No red flags in what you pasted','This is not proof the offer is real. Confirm the company in the Verify tab and never pay to get an internship.'));
 var hl=esc(txt);pats.forEach(function(re){hl=hl.replace(new RegExp(re.source,'gi'),function(m){return '<mark>'+m+'</mark>'})});
 $('res').innerHTML='<div class="verdict v-'+lv[0]+'">'+lv[1]+'</div><div class="small">Risk score <span id="sc">0</span> / 100</div><div class="gauge"><i id="gi"></i></div>'+out.join('')+(txt.trim()?'<div class="small" style="margin-top:.8rem">Suspicious lines highlighted:</div><div class="msg">'+hl+'</div>':'');
 stag($('res'));var g=$('gi');g.style.background='var(--'+(lv[0]==='high'?'bad':lv[0]==='mid'?'warn':'ok')+')';setTimeout(function(){g.style.width=Math.max(score,4)+'%'},30);var sc=$('sc'),t0=performance.now();(function tick(t){var p=Math.min(1,(t-t0)/900);sc.textContent=Math.round(score*p);if(p<1)requestAnimationFrame(tick)})(t0);
}
function scan(){if(!$('otext').value.trim()&&!$('oco').value.trim()&&!$('omail').value.trim()){check();return}var r=$('res');r.classList.add('scan');r.innerHTML='<h3>Scanning offer…</h3><div class="sk"></div><div class="sk" style="width:80%"></div><div class="sk" style="width:60%"></div><p class="small">Looking for fees, urgency, free emails and reported contacts</p>';setTimeout(check,1100)}
$('go').onclick=scan;
$('demo').onclick=function(){$('otext').value='Congratulations! You are selected for Marketing Internship, no interview required. Stipend ₹45,000 per month, work from home, 2 hours daily. Pay a refundable registration fee of Rs 1500 within 24 hours to confirm your seat. Send Aadhaar and PAN card photos on WhatsApp 98XXXXXX00.';$('oco').value='Bright Future Careers';$('omail').value='brightfuture.hr@gmail.com';scan()};

$('cgo').onclick=function(){
 var n=$('cname').value.trim(),d=domainOf($('cweb').value);
 if(!d){$('cres').innerHTML='<h3>Enter a website or email</h3><p class="small">For example hr@company.com or company.com.</p>';return}
 var o=[],tld=d.split('.').pop(),base=d.split('.').slice(0,-1).join('.');
 FREE.indexOf(d)>=0?o.push(flag('bad','Free email provider','This is not a company domain. Ask for an email on the company’s own website.')):o.push(flag('ok','Has its own domain',esc(d)));
 BADTLD.indexOf(tld)>=0?o.push(flag('warn','Domain ending .'+esc(tld)+' is common in scams','Not proof, but check the rest carefully.')):o.push(flag('ok','Common domain ending','.'+esc(tld)));
 FREEHOST.some(function(h){return d.indexOf(h)>-1})?o.push(flag('warn','Site is on a free hosting service','Registered companies usually have their own domain.')):0;
 (base.split('-').length>2||/\d{3,}/.test(base))?o.push(flag('warn','Domain looks auto-generated','Many hyphens or long numbers in the name are suspicious.')):o.push(flag('ok','Domain name looks normal',''));
 /(career|careers|jobs|hiring|intern|recruit|hr)/.test(base)&&base.indexOf('-')>-1?o.push(flag('warn','Looks like it imitates a bigger brand','Names like “brand-careers” are often fake copies. Confirm on the brand’s official website.')):0;
 var rp=reportsFor(n,d);rp.length?o.push(flag('bad','Reported '+rp.length+' time'+(rp.length>1?'s':''),'Students flagged this company or contact.')):o.push(flag('ok','No reports on this device',''));
 var v=(store.get('iv_verified',null)||SEEDV).filter(function(x){return x.toLowerCase().indexOf(d)>-1||(n&&x.toLowerCase().indexOf(n.toLowerCase())>-1)});
 v.length?o.push(flag('ok','On campus verified list',esc(v[0]))):o.push(flag('warn','Not on campus verified list','Ask your placement cell whether they know this company.'));
 var q=encodeURIComponent(n||d);
 $('cres').innerHTML='<h3>Instant checks for '+esc(d)+'</h3>'+o.join('')+'<h3 style="margin-top:1rem">Confirm these four things yourself</h3><ol><li>Domain age: <a target="_blank" rel="noopener" href="https://who.is/whois/'+encodeURIComponent(d)+'">look up '+esc(d)+' on who.is</a>. A domain a few weeks old is a warning.</li><li>Registration: <a target="_blank" rel="noopener" href="https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html">search MCA master data</a> for the exact company name.</li><li>Real people: <a target="_blank" rel="noopener" href="https://www.linkedin.com/search/results/companies/?keywords='+q+'">search LinkedIn</a> for employees and a page with history.</li><li>Reputation: <a target="_blank" rel="noopener" href="https://www.google.com/search?q='+q+'+internship+scam+OR+fraud+OR+review">search for scam reports and reviews</a>.</li></ol>';stag($('cres'));
};

function renderReports(){
 var r=store.get('iv_reports',[]),m={};
 r.forEach(function(x){var k=(x.co||x.id||'Unnamed').trim();(m[k]=m[k]||{n:0,id:x.id,t:{}}).n++;m[k].t[x.ty]=1});
 var ks=Object.keys(m).sort(function(a,b){return m[b].n-m[a].n});
 $('rlist').innerHTML=ks.length?ks.map(function(k){return '<div class="item"><span class="tag bad">'+m[k].n+' report'+(m[k].n>1?'s':'')+'</span> <b>'+esc(k)+'</b><div class="small">'+esc(m[k].id||'')+'</div><div class="small">'+Object.keys(m[k].t).map(esc).join('; ')+'</div></div>'}).join(''):'<p class="small">No reports yet. Be the first to flag a scam.</p>';
}
$('rgo').onclick=function(){
 var co=$('rco').value.trim(),id=$('rid').value.trim();
 if(!co&&!id){$('rmsg').textContent='Enter a company name or an email, phone or website.';return}
 var rec={co:co,id:id,ty:$('rty').value,de:$('rde').value.trim().slice(0,500),at:Date.now()};
 if(DB){DB.collection('reports').add(rec).then(function(){['rco','rid','rde'].forEach(function(i){$(i).value=''});$('rmsg').textContent='Report submitted. Thank you for protecting other students.'},function(e){$('rmsg').textContent=(e&&e.code==='invalid_argument')?'Your access level does not allow submitting reports. Ask the page owner for Contributor access.':'Could not save the report. Try again.'});return}
 var r=store.get('iv_reports',[]);r.push(rec);store.set('iv_reports',r);
 ['rco','rid','rde'].forEach(function(i){$(i).value=''});$('rmsg').textContent='Report submitted. Thank you for protecting other students.';renderReports();
};

var FL=[['Asks for money','Registration, kit, training or “refundable” deposits. Real internships pay you, not the other way round.'],['No interview','Offers sent right after you apply, or after one chat message, are almost always fake.'],['WhatsApp or Telegram only','No official email, no company website, no video interview on a known platform.'],['Free email addresses','Gmail or Yahoo from a “company HR” is a warning. Look for name@company.com.'],['Pressure and deadlines','“Pay in 24 hours or lose your seat” is designed to stop you thinking.'],['Wants documents early','Aadhaar, PAN, bank details or OTP before an offer letter can be used to steal from you.']];
$('flags').innerHTML=FL.map(function(f){return '<div class="card"><h3>'+f[0]+'</h3><p class="small" style="margin:0">'+f[1]+'</p></div>'}).join('');
var EX=[['The “instant selection” message','Hi! Your profile is shortlisted for Content Writing Internship at a top MNC. Work from home, ₹30,000 stipend. Reply YES on WhatsApp to get your joining form.','Selected with no interview, chat-only contact, pay too high for the work.'],['The “refundable fee” email','Dear candidate, to confirm your seat please pay ₹999 as a refundable security deposit. It will be returned with your first stipend.','The fee is the scam. The money is never returned.'],['The “verification” request','Please send a photo of your Aadhaar, PAN and a selfie holding your ID for background verification before the offer letter.','Legitimate checks happen after a signed offer, through the company’s official HR.'],['The “late night” recruiter','Hi dear, I am your HR manager. Please call me on video tonight, we will discuss your internship in private.','Real recruiters keep things professional and use official channels. Stop and report.']];
$('examples').innerHTML=EX.map(function(e){return '<div class="card"><h3>'+e[0]+'</h3><div class="msg">'+esc(e[1])+'</div><p class="small" style="margin:.6rem 0 0"><b>Why it is a scam:</b> '+e[2]+'</p></div>'}).join('');

var SEEDV=[];
var SEEDA=[];
function renderCampus(){
 var a=store.get('iv_alerts',SEEDA),v=store.get('iv_verified',SEEDV);
 $('alerts').innerHTML=a.map(function(x){return '<div class="alert">'+esc(x)+'</div>'}).join('')||'<p class="small">No alerts.</p>';
 $('vlist').innerHTML=v.map(function(x){return '<div class="item"><span class="tag ok">Verified</span> '+esc(x)+'</div>'}).join('')||'<p class="small">No companies yet.</p>';
}
function put(col,rec,inp){DB.collection(col).add(rec).then(function(){$(inp).value='';$('cmsg').textContent='Published.'},function(e){$('cmsg').textContent=(e&&e.code==='invalid_argument')?'Only editors of this page can publish here.':'Could not save. Try again.'})}
$('ago').onclick=function(){var t=$('atxt').value.trim();if(!t)return;if(DB){put('alerts',{text:t,at:Date.now()},'atxt');return}var a=store.get('iv_alerts',SEEDA);a.unshift(t);store.set('iv_alerts',a);$('atxt').value='';renderCampus()};
$('vgo').onclick=function(){var t=$('vtxt').value.trim();if(!t)return;if(DB){put('verified',{name:t,at:Date.now()},'vtxt');return}var v=store.get('iv_verified',SEEDV);v.push(t);store.set('iv_verified',v);$('vtxt').value='';renderCampus()};

var V=['check','company','report','learn','campus'];
function route(){var h=(location.hash||'#check').slice(1);if(V.indexOf(h)<0)h='check';V.forEach(function(v){$(v).classList.toggle('on',v===h)});[].forEach.call($('nav').children,function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+h)});window.scrollTo(0,0)}
window.addEventListener('hashchange',route);route();renderReports();renderCampus();
function sub(col,key,map){var t=setTimeout(function(){$('dbstat').textContent='Shared database not reachable yet. Showing what is saved on this device.'},10000);DB.collection(col).orderBy('at','desc').onSnapshot(function(s){if(!s.metadata.fromCache){clearTimeout(t);$('dbstat').textContent='Connected to the shared database. Reports and campus updates are live.'}mem[key]=s.docs.map(function(d){return map(d.data())});live[key]=true;if(key==='iv_reports')renderReports();else renderCampus()},function(){$('dbstat').textContent='Shared database unavailable. Showing this device only.'})}
var SUPABASE_URL='YOUR_SUPABASE_URL',SUPABASE_KEY='YOUR_SUPABASE_ANON_KEY';
function makeDB(sb){return{collection:function(n){return{
 add:function(rec){return sb.from(n).insert(rec).then(function(r){if(r.error)throw{code:r.error.code==='42501'?'invalid_argument':'error'}})},
 orderBy:function(){return{onSnapshot:function(ok,err){
  function load(){sb.from(n).select('*').order('at',{ascending:false}).then(function(r){if(r.error){err(r.error);return}ok({metadata:{fromCache:false},docs:r.data.map(function(d){return{data:function(){return d}}})})})}
  load();sb.channel('rt-'+n).on('postgres_changes',{event:'*',schema:'public',table:n},load).subscribe()}}}}}}}
(function(){try{
 if(!window.supabase||SUPABASE_URL.indexOf('YOUR_')===0)return;
 var sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);DB=makeDB(sb);
 sub('reports','iv_reports',function(x){return x});sub('verified','iv_verified',function(x){return x.name});sub('alerts','iv_alerts',function(x){return x.text});
 var b=document.createElement('button');b.className='ghost';b.id='plogin';b.textContent='Placement cell login';$('cmsg').parentNode.insertBefore(b,$('cmsg'));
 function gate(on){[].forEach.call(document.querySelectorAll('.pc'),function(e){e.style.display=on?'':'none'});$('atxt').style.display=on?'':'none';$('vtxt').style.display=on?'':'none';b.textContent=on?'Log out':'Placement cell login';b.dataset.on=on?'1':''}
 gate(false);
 sb.auth.getSession().then(function(r){gate(!!(r.data&&r.data.session))});
 sb.auth.onAuthStateChange(function(e,s){gate(!!s)});
 b.onclick=function(){if(b.dataset.on){sb.auth.signOut();return}var em=prompt('Placement cell email'),pw=em&&prompt('Password');if(!pw)return;sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){$('cmsg').textContent=r.error?'Login failed.':'Logged in.'})};
}catch(e){DB=null}})();
})();