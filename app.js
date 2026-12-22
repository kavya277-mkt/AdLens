$('#brand').innerHTML='<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="4"><circle cx="15" cy="15" r="12"/><path d="M24 24L34 34M10 20V14M16 20V9M22 20V12"/></svg>AdLens'
const day=86400000,iso=t=>new Date(t).toISOString().slice(0,10)
function date(v,at=''){
 let m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
 if(m)v=m[3]+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0')
 let t=Date.parse(v);check(Number.isFinite(t)&&iso(t)===v&&t>0&&t<Date.UTC(9999,0),at+'Invalid date. Use YYYY-MM-DD or M/D/YYYY');return t
}
let ads=[],crm=[],demo=true,tab='Overview',period='Last 30 days',metric='Spend',dim='Industry',sort='Spend',anchor
const dims=['Industry','Seniority','Job Function','Company'],names=['Enterprise ABM','Product webinar','Retargeting','Cloud playbook','Brand awareness']
for(let i=0;i<60;i++)names.forEach((c,j)=>{
 let t=Date.UTC(2026,2,2+i),sp=[320,230,165,126,140][j]*(i<30?.88:1)*(1+.24*Math.sin(i*2.2+j)+.11*Math.cos(i*.65))
 let imp=Math.round(sp*35),clicks=Math.round(imp*(j===3&&i>=45?.003:.008+j*.001))
 ads.push({t,c,sp:Math.round(sp),imp,clicks,l:Math.round(clicks/[15,8,9,12,30][j]),creative:['ROI story','Live masterclass','Customer proof','Migration guide','Team film'][j],Industry:['SaaS','Finance','Retail'][i%3],Seniority:['Director','Manager','VP'][(i+j)%3],'Job Function':['IT','Sales','Operations'][i%3],Company:['Cedar Labs','Orbit Works','Fieldstone','Northstar'][i%4]})
 if(j<4&&i%[4,5,6,9][j]===0)crm.push({t,c,id:i+'-'+j,a:[18000,8500,9500,6000][j],stage:i%3===0?'won':i%7===0?'lost':'open'})
})
function parseAds(s){return csv(s,[cfg.campaign,'campaign','campaignname']).map(g=>{
 let currency=g('Currency|Currency Code|Account Currency','optional')
 let last=g('End Date (in UTC)|End Date','optional')
 if(last)check(date(last)===g(cfg.date+'|Date|Start Date (in UTC)|Day|Start Date|Date (UTC)','date'),'Use a daily breakdown. Start and end dates differ.')
 check(!currency||currency===cfg.currency,'Currency differs from Settings')
 return {t:g(cfg.date+'|Date|Start Date (in UTC)|Day|Start Date|Date (UTC)','date'),c:g(cfg.campaign+'|Campaign Name|Campaign'),sp:g(cfg.spend+'|Total Spent|Spend|Cost|Total Spent ('+cfg.currency+')|Spend ('+cfg.currency+')','money'),imp:g('Impressions','count'),clicks:g('Clicks','count'),l:g(cfg.leads+'|Leads|Lead Form Leads','count'),creative:g('Creative Name|Creative|Ad Name|Creative ID','optional'),...Object.fromEntries(dims.map(d=>[d,g(d,'optional')]))}
})}
function parseCRM(s){
 let ids=new Set()
 return csv(s,[cfg.opp,'opportunityid']).map((g,i)=>{
 let id=g(cfg.opp+'|Opportunity ID'),label=g(cfg.stage+'|Stage').toLowerCase(),stage=['open','lost','won'].find(k=>stages(cfg,k).includes(label))
 check(!ids.has(id),'Duplicate opportunity at record '+(i+1));ids.add(id)
 check(['open','won','lost'].includes(stage),'Unknown stage at record '+(i+1))
 return {id,t:g(cfg.date+'|Date','date'),c:g(cfg.campaign+'|Campaign Name|Campaign'),a:g(cfg.amount+'|Amount','money'),stage}
 })
}
$('#upload').onclick=()=>importer('<p><b>Daily ads</b> · Date (YYYY-MM-DD or M/D/YYYY), Campaign Name, Total Spent, Impressions, Clicks, Leads. Optional Creative Name, Industry, Seniority, Job Function, Company. Use one additive breakdown and unique campaign names. Repeated rows add together.</p><p><b>Optional CRM</b> · Opportunity ID (unique), Date (qualification), Campaign Name (exact match), Amount, Stage (Open, Closed Won or Closed Lost). One row per qualified opportunity. Without CRM, pipeline and revenue stay unavailable.</p>','<label>Ads CSV<input id=adsFile type=file></label><label>CRM CSV<input id=crmFile type=file></label>',async()=>{
 let a=parseAds(await read('adsFile')),r=$('#crmFile').files.length?parseCRM(await read('crmFile')):null
 ads=a;crm=r;demo=false;anchor=null;tab='Overview'
})
function stats(a,r){
 let sp=sum(a,x=>x.sp),l=sum(a,x=>x.l),rev=r?sum(r,x=>x.stage==='won'?x.a:0):null
 return {Spend:sp,Leads:l,Pipeline:r?sum(r,x=>cfg.pipeline==='All qualified'||x.stage==='open'||cfg.pipeline==='Open and won'&&x.stage==='won'?x.a:0):null,Revenue:rev,ROAS:ratio(rev,sp),CPL:ratio(sp,l),CTR:ratio(sum(a,x=>x.clicks),sum(a,x=>x.imp)),opps:r?.length,won:r?.filter(x=>x.stage==='won').length}
}
const display=(k,x)=>x==null?'—':k==='CTR'?fmt(x*100)+'%':k==='ROAS'?multiple(x):k==='Leads'?fmt(x):cash(x)
function groups(rows,k){
 let map=new Map()
 for(let x of rows){let n=x[k]||'Unspecified';if(!map.has(n))map.set(n,[]);map.get(n).push(x)}
 return [...map]
}
const tabs=['Overview','Creatives','Audience','Revenue','Budget'],keys=['Spend','Leads','Pipeline','Revenue','ROAS']
$('nav').innerHTML=tabs.map(t=>'<button>'+t+'</button>').join('')
all('nav button').forEach(b=>b.onclick=()=>{tab=b.textContent;render()})
function change(id,f){let el=$('#'+id);if(el)el.onchange=()=>{f(el.value);render()}}
function render(){
 all('nav button').forEach(b=>b.textContent===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
 $('#status').textContent=demo?'Synthetic demo':'Local data'
 let latest=ads.reduce((m,x)=>Math.max(m,x.t),0),end=anchor??latest,n=period==='Last 7 days'?7:30,start=end-(n-1)*day,prior=n
 if(period==='Calendar month'){let d=new Date(end);start=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1);end=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-day;n=(end-start)/day+1;prior=new Date(start-day).getUTCDate()}
 let slice=(a,i)=>a.filter(x=>x.t>=start-i*prior*day&&x.t<=end-i*n*day)
 let a=slice(ads,0),prev=slice(ads,1),known=new Set(ads.map(x=>x.c)),matched=crm?.filter(x=>known.has(x.c)),r=matched?slice(matched,0):null,old=matched?slice(matched,1):null
 let s=stats(a,r),p=stats(prev,old),coverage=x=>new Set(x.map(y=>y.t)).size,complete=coverage(prev)===prior&&coverage(a)===n
 let campaigns=[...new Set([...a,...r||[]].map(x=>x.c))].map(c=>({c,...stats(a.filter(x=>x.c===c),r?r.filter(x=>x.c===c):null)})).sort((x,y)=>(y[sort]??-1)-(x[sort]??-1))
 let delta=k=>!complete||!p[k]||s[k]==null?'No comparison':(s[k]>=p[k]?'+':'')+fmt(100*(s[k]/p[k]-1),1)+'%'
 let range=iso(start)+' – '+iso(end)
 let html=`<div class=row><div><small>LINKEDIN ADS &nbsp; / &nbsp; ${cfg.currency}</small><h1>${tab==='Overview'?'Performance overview':tab}</h1></div><div class="push row">${select('period','Reporting period',['Last 7 days','Last 30 days','Calendar month'],period)}<input min=1970-01-02 max=9998-12-31 aria-label="Period ending" type=date id=end value="${iso(end)}"><button id=export>↓ Export report</button></div></div>
 <p>${range} · vs previous ${prior} days · ${coverage(a)}/${n} days with ads · ${coverage(prev)}/${prior} prior · ${crm?matched.length+' matched CRM rows overall, '+(crm.length-matched.length)+' unmatched (excluded)':'No CRM linked'}</p>
 <div class=stats>${keys.map(k=>`<section><span class=muted>${k}</span><div class=num>${display(k,s[k])}</div><small class="${delta(k).startsWith('-')?'warn':''}">${delta(k)} ${complete&&p[k]?'vs prior':''}</small></section>`).join('')}</div>`
 let flagged=campaigns.filter(x=>x.Spend>=cfg.minimum&&x.Spend&&(r?!x.opps:!x.Leads)),best=campaigns.filter(x=>x.Spend&&(r?x.Pipeline:x.Leads)).sort((x,y)=>(r?y.Pipeline:y.Leads)/y.Spend-(r?x.Pipeline:x.Leads)/x.Spend)[0]
 let insights='<h2>Recommended actions</h2><p>Exploratory · Non-causal</p>'+(best?`<hr><b>↗ &nbsp; Test a budget increase</b><p>${esc(best.c)} leads with ${r?multiple(best.Pipeline/best.Spend)+' pipeline per dollar':cash(best.CPL)+' per lead'}. Check lead quality before scaling.</p>`:'')+flagged.map(x=>`<hr><strong class=warn>◎ &nbsp; Investigate spend</strong><p>${esc(x.c)} spent ${cash(x.Spend)} with no ${r?'matched opportunities':'leads'}. Check tracking, lag and targeting.</p>`).join('')+(!flagged.length?'<p>No alerts at the configured minimum spend for zero '+(r?'opportunities':'leads')+' detected.</p>':'')
 if(tab==='Overview'){
 let series=Array.from({length:Math.max(n,prior)},(_,i)=>[0,1].map(j=>{let t=start+(i-j*prior)*day,rows=(j?prev:a).filter(x=>x.t===t);return rows.length?stats(rows,null)[metric]:null}))
 let max=Math.max(1,...series.flat()),x=i=>10+680*i/(series.length-1),y=v=>205-v/max*185
 let chart=`<svg viewBox="0 0 700 225" style="width:100%" role=img aria-label="Daily ${metric}, values in table below">${[20,66,112,158,205].map(h=>'<path stroke="#353642" stroke-dasharray="4 5" d="M10 '+h+'H690"/>').join('')}`+[1,0].map(j=>series.map((v,i)=>v[j]==null?'':`<g stroke="${j?'var(--b)':'var(--a)'}" stroke-width="3" fill="#191a22">${i&&series[i-1][j]!=null?`<path d="M${x(i-1)} ${y(series[i-1][j])} L${x(i)} ${y(v[j])}" ${j?'stroke-dasharray="6 5"':''}/>`:''}<circle cx="${x(i)}" cy="${y(v[j])}" r="3"><title>${iso(start+(i-j*prior)*day)} · ${display(metric,v[j])}</title></circle></g>`).join('')).join('')+'</svg>'
 html+=`<div class=split><section><div class=row><h2>Daily performance</h2><div class=push>${select('metric','Chart metric',['Spend','Leads','CPL','CTR'],metric)}</div></div><p><b>━ Current</b> &nbsp; <span style="color:var(--b)">┅ Previous</span> · Peak ${display(metric,max===1?Math.max(...series.flat()):max)}</p>${chart}<div class=row><small>${iso(start)}</small><small class=push>${iso(end)}</small></div><details><summary>Daily values</summary>${table(['Date',metric,'Prior date',metric],series.map((v,i)=>[i<n?iso(start+i*day):'—',display(metric,v[0]),i<prior?iso(start+(i-prior)*day):'—',display(metric,v[1])]))}</details></section><section>${insights}<button id=plan>Simulate budget →</button></section></div>`
 }
 if(['Overview','Revenue'].includes(tab)){
 let cols=[...keys,'CPL','CTR']
 html+='<section><div class=row><h2>Campaign performance</h2><span class=push>Sort by '+select('sort','Sort descending',cols,sort)+'</span></div>'+table(['Campaign',...cols,'Opportunities','Won'],campaigns.map(x=>[esc(x.c),...cols.map(k=>display(k,x[k])),x.opps??'—',x.won??'—']))+'</section>'
 if(tab==='Revenue')html+='<section><h2>Qualified opportunities</h2><p>Matched on exact campaign name across the ads file. Qualification date sets the cohort, even if spend is outside this window.</p>'+(r?table(['ID','Campaign','Qualified','Stage','Amount'],r.map(x=>[esc(x.id),esc(x.c),iso(x.t),x.stage,cash(x.a)])):'Import CRM alongside ads to see deals.')+'</section>'
 }
 if(tab==='Audience'||tab==='Creatives'){
 let creative=tab==='Creatives',k=creative?'creative':dim
 let rows=groups(a,k).map(([name,items])=>({name,...stats(items,null),first:stats(items.filter(x=>x.t<start+Math.floor(n/2)*day),null).CTR,last:stats(items.filter(x=>x.t>=start+Math.floor(n/2)*day),null).CTR})).sort((x,y)=>(x.CPL??Infinity)-(y.CPL??Infinity))
 html+='<section><h2>'+(creative?'Creative performance':select('dim','Audience dimension',dims,dim))+'</h2><p>Lowest cost per lead first. Unspecified means the dimension is missing. '+(creative?'Possible fatigue flags a relative CTR decline of at least '+cfg.fatigue+'% between halves. Check sample size and mix.':'')+'</p>'+table([creative?'Creative':dim,'Spend','Leads','CPL','CTR',...creative?['Early CTR','Late CTR','Signal']:[]],rows.map((x,i)=>[esc(x.name),cash(x.Spend),x.Leads,cash(x.CPL),display('CTR',x.CTR),...creative?[display('CTR',x.first),display('CTR',x.last),x.first&&x.last!=null&&x.last<=(1-cfg.fatigue/100)*x.first?'Possible fatigue':!i&&x.Leads&&x.name!=='Unspecified'?'Best CPL':'—']:[]]))+'</section>'
 }
 if(tab==='Budget'){
 let options=campaigns.filter(x=>x.Spend)
 html+='<div class=split><section><h2>Reallocate spend</h2><p>Non-causal scenario. Assumes constant historical returns, no saturation or spillovers.</p>'+(options.length<2?'Needs two campaigns with spend.':`<div class=row>${['From','To'].map((k,i)=>'<label>'+k+select(k,k,options.map(x=>x.c),options[i].c)+'</label>').join('')}</div><label>Share to transfer<input type=range id=share value=20></label><div id=result aria-live=polite></div>`)+'</section><section>'+insights+'</section></div>'
 }
 draw(html+'<details><summary>Metric definitions &amp; limitations</summary><p>Spend and leads sum daily rows. CPL = spend / leads. CTR = clicks / impressions. Pipeline stages · '+cfg.pipeline+'.  Revenue counts won amounts. ROAS = won revenue / spend. Dashes mean unavailable or zero denominator. Changes require both full periods and a nonzero baseline. Missing days are gaps. CRM zeros mean no matching records, which can reflect incomplete coverage. Qualification and spend can occur in different periods. Matches do not prove incremental impact.</p></details>')
 change('period',v=>period=v);change('end',v=>anchor=v&&v>'1970-01-01'&&v<'9999-01-01'?date(v):null);change('metric',v=>metric=v);change('sort',v=>sort=v);change('dim',v=>dim=v)
 if($('#plan'))$('#plan').onclick=()=>{tab='Budget';render();$('h1').scrollIntoView()}
 if($('#share')){
 let update=()=>{
 let [f,t]=['From','To'].map(k=>campaigns.find(x=>x.c===$('#'+k).value)),pct=+$('#share').value,m=f.Spend*pct/100
 let estimate=k=>s[k]==null?null:s[k]+m*(t[k]/t.Spend-f[k]/f.Spend)
 $('#result').innerHTML=f===t?'Choose different campaigns':`<h2>${pct}% · ${cash(m)} transferred</h2><p>New budgets · ${cash(f.Spend-m)} → ${cash(t.Spend+m)}</p>Total spend ${cash(s.Spend)} · Leads ${fmt(estimate('Leads'))} · Pipeline ${cash(estimate('Pipeline'))} · Revenue ${cash(estimate('Revenue'))}`
 };['From','To','share'].forEach(id=>$('#'+id).oninput=update);update()
 }
 $('#export').onclick=()=>{
 let link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['AdLens | Executive summary · '+cfg.currency+'\n'+range+(demo?' · Synthetic demo':' · Local import')+'\nDays with ads: '+coverage(a)+'/'+n+'\n'+[...keys,'CPL','CTR'].map(k=>k+'   '+display(k,s[k])+'   '+delta(k)+' vs prior '+prior+' days').join('\n')+'\n\nReview '+flagged.length+' campaigns with spend and zero '+(r?'matched opportunities':'leads')+' ('+cash(sum(flagged,x=>x.Spend))+'). Check tracking and sales lag before reallocating.\nPipeline · '+cfg.pipeline+' amounts by qualification date. Revenue is won value. ROAS = revenue / spend. Exact name matching can miss or misassign deals. Observational only. — means unavailable.\nBuilt by Kavya Pandey-Tiwari'],{type:'text/plain'}));link.download='AdLens-summary.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
}
render()
