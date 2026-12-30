const css=`
:host{display:block;height:100%;overflow:auto;color:var(--primary-text-color);background:var(--primary-background-color);font:14px/1.55 system-ui,sans-serif}
*{box-sizing:border-box}header,.row,.tools,.split,.stats{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{background:#122932;color:#f4faf9;padding:12px 20px;letter-spacing:2px}header img{width:62px;filter:brightness(0) invert(1)}header button{border:none;background:none;color:white;font-size:19px}header small{margin-left:auto;color:#b7d7d3}
main{max-width:1220px;margin:auto;padding:28px 24px 60px}.row{justify-content:space-between}
h1,h2,p{margin:0}h1{font-size:24px;font-weight:620}h2{font-size:17px;overflow-wrap:anywhere}small,.sub{color:var(--secondary-text-color);font-size:13px}
button,a,input{border-radius:10px;padding:9px 13px;min-height:40px;font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);cursor:pointer;text-decoration:none}
button:hover,a:hover{border-color:#129888}button:disabled{opacity:.5;cursor:default}input{width:92px}.primary{color:white;background:#067369;border-color:transparent}
.stats{margin:20px 0;gap:12px;display:grid;grid-template-columns:repeat(4,1fr)}article,.box{background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:16px;padding:18px;min-width:0}
.stats b{font-size:26px;display:block;font-variant-numeric:tabular-nums}.fleet{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:16px}
.badge{display:inline-block;border-radius:7px;font-size:13px;padding:4px 9px;background:#e9a22623;color:var(--primary-text-color)}.ok{background:#0b9a8122}.ok:before{color:#0b9a81;content:'●  '}.bad:before{color:#dc8324;content:'●  '}
.split{align-items:stretch;gap:24px;margin:18px 0}.split>div{flex:1;min-width:135px}.reading{font-size:20px;font-weight:600}.tools{gap:8px;margin-top:12px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;border-top:1px solid var(--divider-color);padding:14px 0}.grid b{display:block;font-size:16px;font-variant-numeric:tabular-nums}
svg{width:100%;height:42px;display:block}.box{margin-top:18px}.box:empty,#msg:empty,dialog:not([open]){display:none}
#msg{padding:12px;background:#148f8120;border-radius:10px;margin-bottom:12px}pre{max-height:340px;overflow:auto;color:#c4f5eb;background:#112931;padding:14px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.8 monospace}
dialog{background:var(--card-background-color);color:inherit;border:1px solid var(--divider-color);border-radius:18px;padding:22px;width:min(430px,94vw)}dialog::backdrop{background:#071e2877}label{display:block;margin:14px 0}input[type=checkbox]{width:20px;min-height:18px;vertical-align:middle}#note{margin:12px 0;color:var(--secondary-text-color)}
@media(max-width:660px){main{padding:18px 12px}.stats,.grid{grid-template-columns:repeat(2,1fr)}article,.box{padding:14px}.tools button{flex:1;padding:8px}.split{gap:10px}.stats{gap:9px}h1{font-size:21px}}
`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function chart(points){
 if(!points.length)return '';
 const peak=Math.max(1,...points.map(p=>p[1]));
 const xy=points.map((p,i)=>[4+i*232/Math.max(1,points.length-1),38-p[1]*32/peak]);
 return '<svg viewBox="0 0 240 42" preserveAspectRatio="none" aria-hidden="true"><path d="M4 38H236" stroke="var(--divider-color)"/><polyline fill="none" stroke="#11a290" stroke-width="2" points="'+xy.join(' ')+'"/>'+xy.map(([x,y],i)=>`<circle fill="#11a290" cx="${x}" cy="${y}" r="2.5"><title>${new Date(points[i][0]).toLocaleTimeString()} · ${points[i][1]} ms</title></circle>`).join('')+'</svg>'
}
class AdoHvac extends HTMLElement{
 constructor(){
  super();this.attachShadow({mode:'open'});this.rows=[];
  this.shadowRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)this.act(b.dataset.k,b.dataset.id)})
 }
 set hass(h){this.h=h;if(this.isConnected&&!this.timer)this.start()}
 connectedCallback(){if(this.h&&!this.timer)this.start()}
 disconnectedCallback(){clearInterval(this.timer);this.timer=null}
 el(id){return this.shadowRoot.getElementById(id)}
 t(s){return /Hant|zh-HK|zh-TW/i.test(this.h.language)?s.replace(/[一-龥]/g,c=>trad[c]||c).replaceAll('制冷','製冷'):s}
 start(){
  this.shadowRoot.innerHTML=`<style>${css}</style><header><button data-k="menu" aria-label="Menu">☰</button><img src="/ado-hvac-assets/logo.png" alt="ADO"><strong>SMART HVAC</strong><small>v0.3.0</small></header><main>${this.t(`<div class="row"><h1>空调管理中心</h1><a href="/config/integrations/integration/ado_hvac">管理设备 ↗</a></div><div class="stats" id="stats"></div><div role="status" id="msg"></div><div class="fleet" id="fleet"></div><div class="box" id="detail"></div><p id="note">统计从本次加载开始。确认率按已发送的指令计算，等待超时未发送的指令单独统计。</p><dialog id="settings"><h2 id="name"></h2><label><input id="control" type="checkbox"> 允许控制</label><p>收到有效状态后的发送时段（毫秒）</p><label>开始 <input id="start" type="number" min="100" max="750"> 结束 <input id="end" type="number" min="200" max="900"></label><p class="sub">时段至少 100 毫秒。错过时段将等待下一帧，最多等待 2.5 秒。保存后重新连接并清空统计。</p><div class="tools"><button data-k="default">恢复 250–550</button><button data-k="cancel">取消</button><button class="primary" data-k="save" id="save">保存</button></div><p role="alert" id="err"></p></dialog>`)} </main>`;
  this.refresh();this.timer=setInterval(()=>{if(!document.hidden&&!this.busy)this.refresh()},2000)
 }
 msg(s){this.el('msg').textContent=this.t(s)}
 async refresh(probe){
  const seq=this.seq=(this.seq||0)+1;
  const q={type:'ado_hvac/inspect'};if(this.monitor)q.monitor=this.monitor;if(probe)q.probe=probe;
  try{
   const r=await this.h.callWS(q);if(seq!==this.seq||!this.isConnected)return;
   this.rows=r.devices;
   if(this.failed){this.msg('');this.failed=false}
   if(probe)this.msg((this.rows.find(d=>d.id===probe)?.name||'')+' · '+({ok:'测试通过，已收到新状态',silent:'TCP 可达，5 秒内无新状态',offline:'无法连接网关',busy:'正在测试'})[r.test]);
   this.draw()
  }catch(e){this.failed=true;this.msg('读取失败 · '+e.message);for(const k of ['stats','fleet','detail'])this.el(k).replaceChildren()}
 }
 draw(){
  const t=s=>this.t(s), rows=this.rows;
  const ready=d=>d.online&&d.age!=null&&d.age<10;
  const metric=([k,v])=>`<div><small>${t(k)}</small><b>${esc(v)}</b></div>`;
  this.el('stats').innerHTML=[['设备总数',rows.length],['网关在线',rows.filter(d=>d.online).length],['状态正常',rows.filter(ready).length],['需要检查',rows.filter(d=>!ready(d)).length]].map(pair=>'<article>'+metric(pair)+'</article>').join('');
  const fleet=this.el('fleet'), keep=new Set();
  if(!rows.length){fleet.textContent=t('暂无设备，请先添加 ADO Smart HVAC。');return}
  if(!fleet.children.length)fleet.textContent='';
  for(const d of rows){
   keep.add(d.id);
   let card=this.el('unit-'+d.id);
   if(!card){card=document.createElement('article');card.id='unit-'+d.id;card.dataset.id=d.id;fleet.append(card)}
   const btn=(k,label,primary=false)=>`<button data-k="${k}" data-id="${esc(d.id)}" class="${primary?'primary':''}">${t(label)}</button>`;
   const st=this.h.states[d.entity], a=st?.attributes||{};
   const state=({off:'关闭',cool:'制冷',fan_only:'送风'})[st?.state];
   const fan=({low:'低',medium:'中',high:'高',auto:'自动'})[a.fan_mode];
   const result=({idle:'等待指令',waiting:'等待发送',sent:'等待确认',ok:'已确认',blocked:'未发送',lost:'连接中断',timeout:'确认超时'})[d.result]||'—';
   const status=d.unavailable?'未加载':!d.online?'网关离线':d.age==null?'等待回报':ready(d)?'状态正常':'状态过期';
   let html=`<div class="row"><h2>${esc(d.name)}</h2><span class="badge ${ready(d)?'ok':'bad'}">${t(status)}</span></div><div class="sub">${esc(d.host)}:${esc(d.port)} · ${t(d.control?'允许控制':'只读')}</div>`;
   if(!d.unavailable){
    const reading=ready(d)&&state?[state,st.state==='cool'&&a.temperature!=null?a.temperature+'°C':'',st.state!=='off'&&fan?'风速 '+fan:''].filter(Boolean).join(' · '):'—';
    html+=`<div class="split"><div><div class="reading">${t(reading)}</div><small>${t('最近指令')} · ${t(result)}</small></div><div><small>${t('确认延迟')} · ${d.latency==null?'—':d.latency+' ms'} · ${d.trend.length}/32</small>${chart(d.trend)||'<p class="sub">'+t('暂无确认记录')+'</p>'}</div></div>
     <div class="grid">${[['指令确认率',d.attempts?(100*d.ok/d.attempts).toFixed(1)+'%':'—'],['确认 / 发送',d.ok+' / '+d.attempts],['确认超时',d.timeouts],['未发送',d.blocked],['有效状态',d.frames],['丢弃字节',d.errors],['断线 / 连接失败',d.drops+' / '+d.failed],['最近回报',d.age==null?'—':d.age+' s']].map(metric).join('')}</div>
     <small>${t('发送时段')} · ${d.window.join('–')} ms</small><div class="tools">${d.entity?btn('control','空调控制',true):''}${btn('test','诊断')}${btn('monitor',this.monitor===d.id?'收起报文':'报文')}${btn('settings','设置')}</div>`
   }
   if(card.last!==html){card.innerHTML=html;card.last=html}
  }
  for(const c of [...fleet.children])if(!keep.has(c.dataset.id))c.remove();
  const m=rows.find(d=>d.id===this.monitor);
  this.el('detail').innerHTML=m?`<h2>${esc(m.name)} · ${t('报文监控')}</h2><small>${t('最近 40 段 TCP 数据，每段最多显示 96 字节，新数据在上方。')}</small><pre>${(m.history||[]).slice().reverse().map(([time,k,h,n])=>esc(new Date(time).toLocaleTimeString()+'  '+k+'  '+n+' B   '+h+(n>96?' …':''))).join('\n')||t('等待数据')}</pre>`:''
 }
 async act(k,id){
  const d=this.rows.find(x=>x.id===id), dialog=this.el('settings');
  this.shadowRoot.activeElement?.blur();
  if(k==='menu'){this.dispatchEvent(new CustomEvent('hass-toggle-menu',{bubbles:true,composed:true}));return}
  if(k==='control'&&d?.entity){this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:d.entity}}));return}
  if(this.busy)return;
  if(k==='monitor'){this.monitor=this.monitor===id?null:id;await this.refresh();if(this.monitor)this.el('detail').scrollIntoView({block:'nearest'});return}
  if(k==='test'){this.busy=true;this.msg('正在测试连接…');try{await this.refresh(id)}finally{this.busy=false}return}
  if(k==='settings'&&d){
   this.edit=id;this.el('name').textContent=d.name;this.el('control').checked=d.control;
   [this.el('start').value,this.el('end').value]=d.window;
   this.el('err').textContent='';dialog.showModal();return
  }
  if(k==='cancel'){dialog.close();return}
  if(k==='default'){this.el('start').value=250;this.el('end').value=550;return}
  if(k==='save'){
   const start=Number(this.el('start').value),end=Number(this.el('end').value);
   if(!Number.isInteger(start)||!Number.isInteger(end)||start<100||start>750||end>900||end-start<100){this.el('err').textContent=this.t('开始 100–750，结束不超过 900，间隔至少 100 毫秒。');return}
   this.busy=true;this.el('save').disabled=true;
   try{await this.h.callWS({type:'ado_hvac/settings',entry:this.edit,start,end,control:this.el('control').checked});dialog.close();this.msg('已保存，请核对设备状态。');await this.refresh()}
   catch(e){this.el('err').textContent=this.t('保存失败，请检查设备连接和待处理指令。')}
   finally{this.busy=false;this.el('save').disabled=false}
  }
 }
}
const trad=Object.fromEntries('空空 调調 设設 备備 总總 数數 网網 关關 线線 状狀 态態 检檢 读讀 载載 许許 连連 过過 报報 断斷 风風 动動 发發 认認 确確 迟遲 记記 录錄 暂暫 无無 丢丟 弃棄 节節 败敗 时時 间間 诊診 测測 试試 据據 监監 显顯 读讀 写寫 统統 计計 单單 开開 始始 束束 错錯 帧幀 请請 复復 后後 图圖 处處 关關 闭閉 变變 实實 台臺 应應 权權 为為 仅僅 达達 内內 终終'.split(' ').map(p=>[p[0],p[1]]));
if(!customElements.get('ado-hvac-panel'))customElements.define('ado-hvac-panel',AdoHvac);