const copy = {
 subtitle:['控制空调，查看网关通信状态','控制空調，查看閘道通訊狀態','AC control and gateway status'],
 themeLabel:['管理页面主题','管理頁面主題','Panel theme'], languageLabel:['管理页面语言','管理頁面語言','Panel language'],
 follow:['跟随 Home Assistant','跟隨 Home Assistant','Follow Home Assistant'],
 title:['空调管理中心','空調管理中心','Climate overview'], manage:['管理设备','管理裝置','Manage devices'], settings:['设置','設定','Settings'],
 language:['语言','語言','Language'],theme:['外观','外觀','Appearance'],auto:['跟随系统','跟隨系統','System'],light:['浅色','淺色','Light'],dark:['深色','深色','Dark'],
 all:['全部设备','全部裝置','Devices'],online:['网关在线','網關在線','Connected'],ready:['状态正常','狀態正常','Reporting'],attention:['需要检查','需要檢查','Check'],
 off:['已关闭','已關閉','Off'],cool:['制冷','製冷','Cooling'],fan_only:['送风','送風','Fan only'],low:['低风','低風','Low fan'],medium:['中风','中風','Medium fan'],high:['高风','高風','High fan'],fanAuto:['自动风','自動風','Auto fan'],
 waiting:['等待发送','等待發送','Queued'],idle:['暂无指令','暫無指令','Idle'],sent:['等待确认','等待確認','Pending'],ok:['已确认','已確認','Confirmed'],timeout:['确认超时','確認逾時','Timed out'],blocked:['未发送','未發送','Not sent'],lost:['连接中断','連線中斷','Disconnected'],
 down:['网关离线','網關離線','Offline'],silent:['等待回报','等待回報','No report'],stale:['状态过期','狀態過期','Stale'],unloaded:['未加载','未載入','Not loaded'],
 write:['允许控制','允許控制','Control enabled'],read:['只读','唯讀','Read only'],control:['空调控制','空調控制','Controls'],probe:['诊断','診斷','Test link'],logs:['报文','報文','Traffic'],close:['关闭','關閉','Close'],
 latency:['确认延迟','確認延遲','Latency'],rate:['指令确认率','指令確認率','Confirmed'],status:['有效状态','有效狀態','Reports'],merged:['已合并调温','已合併調溫','Coalesced'],last:['最近回报','最近回報','Last report'],error:['丢弃字节','丟棄字節','Discarded bytes'],drop:['断线次数','斷線次數','Disconnects'],failed:['连接失败','連線失敗','Link failures'],
 period:['回报周期','回報週期','Report interval'],window:['发送时段','發送時段','Send window'],adaptive:['自适应','自適應','Adaptive'],manual:['手动','手動','Manual'],learn:['学习中','學習中','Learning'],unsafe:['时段不足，暂停发送','時段不足，暫停發送','Window too short'],diagnostics:['通信详情','通訊詳情','Link details'],
 empty:['还没有已配置的空调','尚未加入空調','No devices configured'], noTrend:['等待首次确认','等待首次確認','Waiting for first confirmation'],
 note:['统计从本次加载起计算。曲线显示最近 32 次确认延迟，不含排队时间。','統計從本次載入起計算。曲線顯示最近 32 次確認延遲，不含排隊時間。','Since load · Last 32 confirmations, excluding queue time.'],
 capture:['最近 40 段 TCP 数据，每段最多 96 字节','最近 40 段 TCP 資料，每段最多 96 字節','Last 40 TCP chunks · Up to 96 bytes each'],
 save:['保存','儲存','Save'],cancel:['取消','取消','Cancel'],reset:['恢复默认时序','還原預設時序','Reset timing'],start:['开始','開始','Start'],end:['结束','結束','End'],
 hint:['按回报周期自动收窄发送时段。样本不足时使用下方范围。','按回報週期自動收窄發送時段。樣本不足時使用下方範圍。','Narrows the window using observed intervals. The range below applies while learning.'],
 hint2:['保存会重新连接此设备并清空统计。','儲存會重新連接此裝置並清空統計。','Saving reconnects this device and clears its counters.'],
 invalid:['开始 100–750，结束不超过 900，至少间隔 100 毫秒。','開始 100–750，結束不超過 900，至少相隔 100 毫秒。','Start 100–750 ms, end up to 900 ms, gap at least 100 ms.'],
 saved:['已保存','已儲存','Saved'],failure:['操作失败，请检查连接或稍后重试','操作失敗，請檢查連線或稍後再試','Action failed. Check the link and try again.'],testing:['正在等待新状态…','正在等待新狀態…','Waiting for a fresh report…'],pass:['已收到新状态','已收到新狀態','Fresh report received'],noData:['TCP 可达，5 秒内未收到状态','TCP 可達，5 秒內未收到狀態','TCP reachable, no report in 5 s'], details:['查看详情','查看詳情','Details']
};
const css=`
:host{display:block;height:100%;overflow:auto;--bg:#f3f5f9;--card:#fff;--ink:#192337;--muted:#606d82;--blue:#1263ce;--soft:#eaf2ff;--line:#e3e8f0;--good:#007759;--tint:#def7ed;--warn:#9b5504;--amber:#fff1d8;--glass:#ffffffd9;background:var(--bg);color:var(--ink);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums;color-scheme:light}
:host([dark]){--bg:#0e1117;--card:#1b202a;--ink:#f1f5fc;--muted:#abb7ca;--blue:#8bbcff;--line:#323a49;--soft:#233858;--good:#6de3b6;--tint:#163c34;--warn:#ffca7b;--amber:#422f1c;--glass:#171c25e6;color-scheme:dark}
*{box-sizing:border-box}header,.row,.tools,nav,.brand,.meta,.line{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header{position:sticky;top:0;z-index:1;background:var(--glass);backdrop-filter:blur(22px);border-bottom:1px solid var(--line);padding:12px 3%;justify-content:space-between}
.brand{font-size:14px;font-weight:650;letter-spacing:1px}.brand img{width:61px;filter:brightness(0)}:host([dark]) img{filter:brightness(0) invert(1)}
main{max-width:1170px;margin:auto;padding:32px 26px 60px}.row{justify-content:space-between}h1,h2,h3,p{margin:0}h1{font-size:clamp(23px,3vw,31px);letter-spacing:-.5px}h2{font-size:18px;overflow-wrap:anywhere}h3{font-size:15px}small,.muted,footer{font-size:13px;color:var(--muted)}
button,select,input,a{appearance:auto;border:none;color:var(--ink);background:var(--bg);font:inherit;padding:9px 14px;border-radius:12px;cursor:pointer;min-height:40px;max-width:100%;text-decoration:none}button:hover,a:hover{filter:brightness(.94)}button:focus-visible,select:focus-visible{outline:3px solid var(--blue)}a{color:var(--blue);padding:6px}select{font-size:13px;min-height:34px;padding:6px}.primary{color:white;background:#0866d9}header button{font-size:20px;padding:4px 9px;background:none}
.stats,.fleet,.metrics,.detail{display:grid;gap:15px}.stats,.detail{grid-template-columns:repeat(4,minmax(0,1fr))}.stats{margin:22px 0}.fleet{grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));align-items:start}
article,.tile,.log{background:var(--card);border:1px solid var(--line);border-radius:23px;padding:22px;box-shadow:0 5px 18px #19365406;min-width:0}
.tile{display:flex;align-items:center;gap:14px;padding:18px}.tile b{display:block;font-size:28px;line-height:1.2}
.icon{width:42px;height:42px;border-radius:15px;display:grid;place-items:center;background:var(--soft);color:var(--blue)}.icon svg{width:23px;height:23px}.tile:nth-child(3) .icon,.good{color:var(--good);background:var(--tint)}.tile:nth-child(4) .icon,.warn{color:var(--warn);background:var(--amber)}
.pill{font-size:12px;border-radius:24px;padding:5px 10px;font-weight:550}.meta{color:var(--muted);font-size:13px;margin-top:4px;overflow-wrap:anywhere}
.hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:18px;margin:22px 0}.big{font-size:30px;font-weight:600;letter-spacing:-.8px}.chart{width:100%;height:50px;display:block}.metrics{grid-template-columns:repeat(3,1fr);margin:18px 0}.metrics b,.detail b{font-size:17px;display:block}.line{justify-content:space-between;border-top:1px solid var(--line);padding-top:14px}.tools{gap:6px}.tools button{padding:8px 12px}
.detail{padding-top:16px}.detail b{font-size:14px}.log{margin-top:18px}.log:empty,#msg:empty,dialog:not([open]){display:none}footer{margin-top:18px}pre{background:#101826;color:#b8e6ff;padding:16px;font:12px/1.7 monospace;max-height:340px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:14px}
dialog{color:var(--ink);background:var(--card);border:none;border-radius:24px;width:min(430px,94vw);padding:24px}dialog::backdrop{background:#111b3059;backdrop-filter:blur(4px)}label{display:block;margin:14px 0}input{width:90px}input[type=checkbox]{vertical-align:middle;min-height:18px;width:18px;accent-color:#076bd9}#msg{background:var(--soft);padding:12px 16px;margin-bottom:14px;border-radius:14px}#err{color:var(--warn)}dialog .tools{margin-top:16px}
@media(max-width:760px){main{padding:20px 12px}.stats,.detail{grid-template-columns:1fr 1fr}.stats,.metrics{gap:8px}.tile{padding:13px;gap:9px}.tile b{font-size:23px}article{padding:16px}.brand small{display:none}.tools button{flex:auto}.tools{width:100%}.icon{width:33px;height:33px;border-radius:10px}.big{font-size:25px}header{gap:6px}.hero{gap:8px}.metrics b{font-size:15px}select{max-width:100%}.line{gap:12px}}

:host{--panel:var(--card);--accent:var(--blue);--gutter:clamp(18px,2vw,32px);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums;min-height:100dvh}
header{padding:12px var(--gutter);min-height:66px;justify-content:flex-start;align-items:center;flex-wrap:wrap;gap:16px;background:color-mix(in srgb,var(--panel) 88%,transparent);backdrop-filter:blur(22px) saturate(150%);border-bottom:1px solid var(--line)}
main{box-sizing:border-box;width:100%;max-width:1200px;margin:0 auto;padding:28px var(--gutter) 64px;text-align:left}
header select{font-size:13px;min-width:0;border-radius:10px;padding:7px 10px;background:var(--bg);border:1px solid var(--line);min-height:36px}
header .preferences,header nav{display:flex;align-items:center;flex-wrap:wrap;margin:0;gap:10px}
h1,h2,.heading strong,.brand strong{letter-spacing:-.025em;font-weight:650}
button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
@media(min-width:871px){ha-menu-button,button[data-k="menu"]{display:none}}
@media(max-width:870px){header{gap:10px;padding:12px 16px}main{padding:20px 16px 48px}header .preferences,header nav{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}header select{width:100%;min-width:0;max-width:none;min-height:40px}header .preferences label{min-width:0}header .preferences select{width:100%}header .brand small{display:none}}

.brand{letter-spacing:normal;flex-wrap:nowrap}
.identity strong{font-size:16px;letter-spacing:-.025em}
.identity small{font-size:12px;margin-left:4px}
.identity>div,header nav label{font-size:12px;font-weight:500;color:var(--muted)}
header nav label{min-width:0;margin:0}
header nav select{display:block;margin-top:4px;font-size:13px}
@media(max-width:480px){.brand{gap:8px}.brand img{width:49px}.identity strong{font-size:15px}.identity>div{font-size:11px}header button{padding-inline:4px}header nav{grid-template-columns:minmax(0,2fr) minmax(0,3fr)}header nav select{padding-inline:4px}}
.tile,article{border:1px solid var(--line);border-radius:20px;box-shadow:0 4px 18px #10182b08;min-width:0}
main>.row{justify-content:space-between;gap:12px}
@media(max-width:520px){.hero{grid-template-columns:minmax(0,1fr)}.tile{min-width:0;overflow-wrap:anywhere}.metrics{grid-template-columns:repeat(3,minmax(0,1fr));overflow-wrap:anywhere}.tools button{min-height:42px}}
.fleet{grid-template-columns:repeat(2,minmax(0,1fr))}
article:only-child{grid-column:1/-1}
@media(max-width:1240px){.fleet{grid-template-columns:minmax(0,1fr)}}
`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons=['M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z','M2 8Q12-1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M12 20h.1','M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12l3 3 5-6','M12 3L2 21H22ZM12 10v4M12 17h.1'];
function chart(p){
 if(!p.length)return '';
 const min=Math.min(...p.map(x=>x[1])),max=Math.max(...p.map(x=>x[1])),span=Math.max(30,max-min);
 const xy=p.map(([t,v],i)=>[4+i*232/Math.max(1,p.length-1),42-(v-min)*34/span]);
 return `<svg viewBox="0 0 240 50" class="chart" preserveAspectRatio="none"><path d="M0 25H240" stroke="var(--line)" stroke-dasharray="4 4"/><polygon fill="var(--soft)" points="4,49 ${xy.join(' ')} ${xy.at(-1)[0]},49"/><polyline fill="none" stroke="var(--blue)" stroke-width="2" points="${xy.join(' ')}"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2.4" fill="var(--blue)"><title>${new Date(p[i][0]).toLocaleTimeString()} · ${p[i][1]} ms</title></circle>`).join('')}</svg>`
}
class AdoHvac extends HTMLElement{
 constructor(){
  super();this.attachShadow({mode:'open'});this.rows=[];this.seq=0;this.open=new Set();
  this.media=matchMedia('(prefers-color-scheme: dark)');
  this.updateTheme=()=>this.toggleAttribute('dark',this.theme==='dark'||(this.theme==='auto'&&(this.h?.themes?.darkMode??this.media.matches)));
  this.shadowRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)this.act(b.dataset.k,b.dataset.id)});
  this.shadowRoot.addEventListener('change',e=>{const k=e.target.id;if(!['theme','lang'].includes(k))return;
   this[k]=e.target.value;try{localStorage.setItem(this.key(k),this[k])}catch{}
   if(k==='theme')this.updateTheme();else this.render()
  })
 }
 key(k){return 'ado.hvac.'+this.h.user.id+'.'+k}
 get locale(){const s=this.lang==='auto'?(this.h.language||navigator.language):this.lang;return /^zh/i.test(s)?(/hant|hk|tw|mo/i.test(s)?1:0):2}
 t(k){return copy[k]?.[this.locale]||'—'}
 set hass(h){this.h=h;if(!this.isConnected)return;if(!this.timer)this.start();else{this.updateTheme();if(this.locale!==this.rendered&&!this.el('settings').open)this.render()}}
 connectedCallback(){if(this.h&&!this.timer)this.start()}
 disconnectedCallback(){clearInterval(this.timer);this.timer=null;this.seq++;this.media.removeEventListener('change',this.updateTheme)}
 el(id){return this.shadowRoot.getElementById(id)}
 start(){
  this.theme='auto';this.lang='auto';
  try{for(const k of ['theme','lang'])this[k]=localStorage.getItem(this.key(k))||'auto'}catch{}
  this.media.addEventListener('change',this.updateTheme);this.updateTheme();this.render();
  this.refresh();this.timer=setInterval(()=>{if(!document.hidden&&!this.busy&&!this.loading)this.refresh()},2000)
 }
 render(){
  const t=k=>this.t(k);this.rendered=this.locale;
  const select=(key,title,opts)=>`<label><span>${t(title)}</span><select id="${key}">${opts.map(([v,label])=>`<option value="${v}" ${this[key]===v?'selected':''}>${label}</option>`).join('')}</select></label>`;
  this.shadowRoot.innerHTML=`<style>${css}</style><header><div class="brand"><button data-k="menu" aria-label="Menu">☰</button><img src="/ado-hvac-assets/logo.png" alt="ADO"><div class="identity"><strong>ADO Smart HVAC</strong> <small>v0.4.3</small><div>${t('subtitle')}</div></div></div><nav>${select('theme','themeLabel',['auto','light','dark'].map(k=>[k,t(k)]))}${select('lang','languageLabel',[['auto',t('follow')],['zh-Hans','简体中文'],['zh-Hant','繁體中文（香港）'],['en','English']])}</nav></header>
  <main><div class="row"><h1>${t('title')}</h1><a href="/config/integrations/integration/ado_hvac">${t('manage')} ↗</a></div><div class="stats" id="stats"></div><div role="status" id="msg"></div><section class="fleet" id="fleet"></section><div class="log" id="detail"></div><footer>${t('note')}</footer>
  <dialog id="settings"><h2 id="name"></h2><label><input id="control" type="checkbox"> ${t('write')}</label><label><input id="adaptive" type="checkbox"> ${t('adaptive')}</label><p class="muted">${t('hint')}</p><div class="row">${['start','end'].map(k=>`<label>${t(k)} · ms<br><input type="number" id="${k}"></label>`).join('')}</div><small>${t('hint2')}</small><div class="tools"><button data-k="default">${t('reset')}</button><button data-k="cancel">${t('cancel')}</button><button class="primary" data-k="save" id="save">${t('save')}</button></div><p role="alert" id="err"></p></dialog></main>`;
  this.draw()
 }
 async refresh(probe){
  const seq=++this.seq;this.loading=true;
  const q={type:'ado_hvac/inspect'};if(this.monitor)q.monitor=this.monitor;if(probe)q.probe=probe;
  try{
   const r=await this.h.callWS(q);if(seq!==this.seq||!this.isConnected)return;
   this.rows=r.devices;
   if(this.failed){this.el('msg').textContent='';this.failed=false}
   if(probe)this.el('msg').textContent=(this.rows.find(d=>d.id===probe)?.name||'')+' · '+this.t(({ok:'pass',silent:'noData',offline:'down',busy:'testing'})[r.test]||'failure');
   this.draw()
  }catch(e){if(seq!==this.seq)return;this.failed=true;this.el('msg').textContent=this.t('failure');for(const k of ['stats','fleet','detail']){this.el(k).replaceChildren();this.el(k).last=null}}
  finally{if(seq===this.seq)this.loading=false}
 }
 draw(){
  const t=k=>this.t(k),rows=this.rows,ready=d=>d.online&&d.age!=null&&d.age<10;
  const metric=([k,v])=>`<div><small>${t(k)}</small><b>${esc(v)}</b></div>`;
  const put=(el,html)=>{if(el.last!==html){el.innerHTML=html;el.last=html}};
  put(this.el('stats'),[['all',rows.length],['online',rows.filter(d=>d.online).length],['ready',rows.filter(ready).length],['attention',rows.filter(d=>!ready(d)).length]].map((m,i)=>`<div class="tile"><span class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[i]}"/></svg></span>${metric(m)}</div>`).join(''));
  const fleet=this.el('fleet'),keep=new Set();
  for(const d of rows){
   keep.add(d.id);
   let card=this.el('unit-'+d.id);
   const btn=(k,label=k,primary=false)=>`<button data-k="${k}" data-id="${esc(d.id)}" class="${primary?'primary':''}">${t(label)}</button>`;
   if(!card){
    if(!fleet.children.length)fleet.textContent='';
    card=document.createElement('article');card.id='unit-'+d.id;card.dataset.id=d.id;fleet.append(card);
    card.innerHTML='<div class="head"></div><div class="data"></div><div class="line"></div><div class="extra"></div>'
   }
   const [head,body,actions,extra]=card.children;
   const state=d.unavailable?'unloaded':!d.online?'down':d.age==null?'silent':ready(d)?'ready':'stale';
   put(head,`<div class="row"><h2>${esc(d.name)}</h2><span class="pill ${ready(d)?'good':'warn'}">● ${t(state)}</span></div><div class="meta">${esc(d.host)}:${esc(d.port)} · ${t(d.control?'write':'read')}</div>`);
   if(d.unavailable){for(const el of [body,actions,extra])put(el,'');continue}
   const st=this.h.states[d.entity],a=st?.attributes||{},mode=st?.state,fan=a.fan_mode;
   const desc=ready(d)&&mode?[t(mode),mode!=='off'&&fan?t(fan==='auto'?'fanAuto':fan):''].filter(Boolean).join(' · '):'—';
   const effective=d.effective||d.window,valid=effective[0]<=effective[1];
   put(body,`<div class="hero"><div><div class="big">${ready(d)&&mode==='cool'&&Number.isFinite(a.temperature)?a.temperature+'°C':t(state==='ready'?mode:state)}</div><small>${desc}</small></div><div><div class="row"><small>${t('latency')}</small><b>${d.latency==null?'—':d.latency+' ms'}</b></div>${chart(d.trend)||'<small>'+t('noTrend')+'</small>'}</div></div>
   <div class="metrics">${[['rate',d.attempts?(100*d.ok/d.attempts).toFixed(1)+'%':'—'],['merged',d.merged??0],['last',d.age==null?'—':d.age+' s']].map(metric).join('')}</div>
   <div class="meta" style="margin-bottom:16px">${t(d.adaptive?(d.samples<5?'learn':'adaptive'):'manual')} · ${valid?effective.join('–')+' ms':t('unsafe')} · ${t(d.result)}</div>`);
   put(actions,`<div class="tools">${d.entity?btn('control','control',true):''}${btn('probe')}${btn('more',this.open.has(d.id)?'close':'details')}${btn('monitor',this.monitor===d.id?'close':'logs')}${btn('settings')}</div>`);
   put(extra,this.open.has(d.id)?`<div class="detail">${[['period',d.period?d.period+' ms':'—'],['rate',d.ok+' / '+d.attempts],['timeout',d.timeouts],['blocked',d.blocked],['status',d.frames],['error',d.errors],['drop',d.drops],['failed',d.failed]].map(metric).join('')}</div>`:'')
  }
  for(const c of [...fleet.children])if(!keep.has(c.dataset.id))c.remove();
  if(!rows.length)fleet.textContent=t('empty');
  const m=rows.find(d=>d.id===this.monitor);
  put(this.el('detail'),m?`<h2>${esc(m.name)} · ${t('logs')}</h2><small>${t('capture')}</small><pre>${(m.history||[]).slice().reverse().map(([time,k,h,n])=>esc(new Date(time).toLocaleTimeString()+'  '+k+'  '+n+' B   '+h+(n>96?' …':''))).join('\n')||t('silent')}</pre>`:'')
 }
 async act(k,id){
  const el=k=>this.el(k),d=this.rows.find(x=>x.id===id),dialog=el('settings');
  if(k==='menu'){this.dispatchEvent(new CustomEvent('hass-toggle-menu',{bubbles:true,composed:true}));return}
  if(k==='control'&&d?.entity){this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:d.entity}}));return}
  if(this.busy)return;
  if(k==='more'){if(this.open.has(id))this.open.delete(id);else this.open.add(id);this.draw();return}
  if(k==='monitor'){this.monitor=this.monitor===id?null:id;await this.refresh();if(this.monitor)el('detail').scrollIntoView({block:'nearest'});return}
  if(k==='probe'){this.busy=true;el('msg').textContent=this.t('testing');try{await this.refresh(id)}finally{this.busy=false}return}
  if(k==='settings'&&d){
   this.edit=id;el('name').textContent=d.name;el('control').checked=d.control;el('adaptive').checked=d.adaptive;
   [el('start').value,el('end').value]=d.window;
   el('err').textContent='';dialog.showModal();return
  }
  if(k==='cancel'){dialog.close();return}
  if(k==='default'){el('adaptive').checked=true;el('start').value=250;el('end').value=550;return}
  if(k==='save'){
   const start=Number(el('start').value),end=Number(el('end').value);
   if(!Number.isInteger(start)||!Number.isInteger(end)||start<100||start>750||end>900||end-start<100){el('err').textContent=this.t('invalid');return}
   this.busy=true;el('save').disabled=true;
   try{await this.h.callWS({type:'ado_hvac/settings',entry:this.edit,start,end,adaptive:el('adaptive').checked,control:el('control').checked});dialog.close();el('msg').textContent=this.t('saved');await this.refresh()}
   catch(e){el('err').textContent=this.t('failure')}
   finally{this.busy=false;el('save').disabled=false}
  }
 }
}
if(!customElements.get('ado-hvac-panel'))customElements.define('ado-hvac-panel',AdoHvac);
