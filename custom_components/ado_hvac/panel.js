// ADO Smart HVAC • local administrative console
const css = `
:host{display:block;height:100%;overflow:auto;background:var(--primary-background-color);color:var(--primary-text-color);font:15px/1.55 system-ui,sans-serif}
*{box-sizing:border-box}header,nav,.row,.tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header{background:#112831;color:#effafa;padding:12px 18px}header img{width:66px;filter:brightness(0) invert(1)}header strong{font-size:16px;letter-spacing:2px}
header span{margin-left:auto;color:#94cac8;font:12px monospace}
main{max-width:1010px;margin:auto;padding:24px 18px 55px}
nav{border-bottom:1px solid var(--divider-color);margin:18px 0}
button,select,a{border-radius:12px;font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);padding:10px 15px;cursor:pointer;text-decoration:none;min-height:44px;max-width:100%}
header button,nav button{background:none;border:none}nav button{border-radius:0;border-bottom:3px solid transparent}nav .active{border-color:#12ae9d}
button:disabled{opacity:.48;cursor:default}.active,.action{background:#086d68;color:white}nav .active{background:none;color:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #17ab9b}
.row{justify-content:space-between}select{min-width:165px}
small,.muted{color:var(--secondary-text-color);font-size:13px}
article{border-radius:22px;border:1px solid var(--divider-color);background:var(--card-background-color);padding:22px;min-width:0}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.metrics{grid-template-columns:repeat(3,minmax(0,1fr))}
b{display:block;font-size:25px;font-weight:550;font-variant-numeric:tabular-nums}h2{font-size:18px;margin:0 0 14px}
.temp{display:flex;align-items:center;justify-content:center;gap:16px;margin:26px 0}.temp b{font-size:44px}.temp button{border-radius:50%;width:46px;padding:0;font-size:24px}
.tools{margin:10px 0 20px}.badge{font-size:13px;border-radius:12px;padding:5px 10px;background:#647b8421}.good{background:#07847524;color:var(--primary-text-color)}
#notice{color:var(--primary-text-color);margin:10px 0;overflow-wrap:anywhere}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.8 monospace;background:#10262e;color:#c0eee4;padding:14px;border-radius:14px}
@media(max-width:660px){.grid{grid-template-columns:1fr}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}article{padding:15px}main{padding:15px 12px 36px}button,a{padding:9px 11px}.temp b{font-size:38px}nav{gap:0}}
`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zhMap=Object.fromEntries('網网 關关 連连 線线 斷断 閉闭 啟启 動动 溫温 風风 調调 機机 狀状 態态 監监 測测 試试 診诊 訊讯 設设 備备 選选 擇择 與与 讀读 寫写 開开 實实 時时 報报 錯错 誤误 數数 據据 個个 無无 應应 間间 過过 發发 現现 請请 傳传 輸输 僅仅 達达 則则 臺台 錄录 復复 載载 後后 會会 顯显 暫暂 確确 認认 總总 計计 質质 為为 換换 擊击 場场 詢询 丟丢 內内 協协 單单 對对 庫库 敗败 棄弃 權权 歷历 準准 節节 統统 製制 許许 議议 資资 運运 遲迟 離离 頁页'.split(' ').map(s=>[s[0],s[1]]));
const simplify=s=>s.replace(/[一-龥]/g,c=>zhMap[c]||c);
class AdoHvac extends HTMLElement {
  constructor(){
    super();this.attachShadow({mode:'open'});this.page='control';this.rows=[];
    this.shadowRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)this.act(b.dataset.key)});
    this.shadowRoot.addEventListener('change',e=>{this.id=e.target.value;this.last='';this.notice('');this.draw();this.refresh()});
  }
  set hass(h){this.h=h;if(this.isConnected&&!this.started)this.start()}
  connectedCallback(){if(this.h&&!this.started)this.start()}
  disconnectedCallback(){clearInterval(this.timer);this.started=false}
  tr(s){return /Hans|zh-CN|^zh$/i.test(this.h.language)?simplify(s):s}
  el(id){return this.shadowRoot.getElementById(id)}
  start(){
    this.started=true;this.opts=this.tabs=this.last=null;
    this.shadowRoot.innerHTML=`<style>${css}</style><header><button data-key="menu" aria-label="選單">☰</button><img src="/ado-hvac-assets/logo.png" alt="ADO"><strong>SMART HVAC</strong><span>v0.2.0</span></header><main><div class="row"><select id="unit" aria-label="空調"></select><a href="/config/integrations/integration/ado_hvac">${this.tr('設備與控制設定')} ↗</a></div><nav id="tabs"></nav><div id="notice" role="status"></div><section id="body"></section></main>`;
    this.refresh();this.timer=setInterval(()=>{if(!document.hidden)this.refresh()},1500)
  }
  notice(s){this.el('notice').textContent=this.tr(s)}
  async refresh(probe){
    if(this.loading&&!probe)return;
    const seq=this.seq=(this.seq||0)+1;this.loading=true;
    try{
      const q={type:'ado_hvac/inspect'};
      if(this.page==='monitor'&&this.id)q.monitor=this.id;
      if(probe)q.probe=probe;
      const r=await this.h.callWS(q);if(seq!==this.seq||!this.isConnected)return;
      this.rows=r.devices;
      if(!this.rows.some(x=>x.id===this.id))this.id=this.rows[0]?.id;
      const opts=this.rows.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
      if(this.opts!==opts){this.el('unit').innerHTML=opts;this.opts=opts}
      this.el('unit').value=this.id||'';
      if(probe===this.id&&probe)this.notice(({ok:'測試通過 · 已收到新狀態',offline:'無法連接網關',silent:'TCP 可達，5 秒內未收到新狀態',busy:'正在測試'})[r.test]||'設備已離線');
      if(this.failed){this.notice('');this.failed=false}this.draw()
    }catch(e){this.failed=true;this.last='';this.el('body').textContent='';this.notice('無法讀取設備 · '+e.message)}
    finally{if(this.seq===seq)this.loading=false}
  }
  draw(){
    const d=this.rows.find(x=>x.id===this.id),tr=s=>this.tr(s);
    const btn=(k,s,on=false,disable=false)=>`<button data-key="${k}" class="${on?'active':''}" ${disable?'disabled':''}>${tr(s)}</button>`;
    const tabs=[['control','空調控制'],['diag','通訊診斷'],['monitor','報文監控']].map(([k,v])=>btn(k,v,k===this.page)).join('');
    if(tabs!==this.tabs){this.el('tabs').innerHTML=tabs;this.tabs=tabs}
    if(!d){this.el('body').textContent=tr('尚無已載入的空調。請在設備頁新增 ADO Smart HVAC。');this.last='';return}
    const st=this.h.states[d.entity],mode=st?.state,temp=st?.attributes.temperature,fan=st?.attributes.fan_mode;
    const lock=this.busy||!d.control||!d.online||d.age==null||d.age>=10||!['off','cool','fan_only'].includes(mode);
    const badge=(v,good)=>`<span class="badge ${good?'good':''}">${tr(v)}</span>`;
    let html=`<div class="tools">${badge(d.online?'網關在線':'網關離線',d.online)}${badge(d.age==null?'未收到狀態':d.age>=10?'狀態過期':'狀態正常',d.age!=null&&d.age<10)}${badge(d.control?'允許控制':'只讀',false)}</div>`;
    if(this.page==='control'){
      const fixed=lock||mode!=='cool'||!Number.isFinite(temp);
      html+=`<div class="grid"><article><h2>${tr('設定溫度')}</h2><div class="temp">${btn('minus','−',false,fixed||temp<=16)}<b>${mode==='cool'&&Number.isFinite(temp)?temp+'°C':'—'}</b>${btn('plus','+',false,fixed||temp>=30)}</div><small>${tr('製冷模式 16–30°C · 每次 1°C')}</small></article><article><h2>${tr('運行模式')}</h2><div class="tools">${[['off','關閉'],['cool','製冷'],['fan_only','送風']].map(([k,v])=>btn(k,v,k===mode,lock)).join('')}</div><h2>${tr('風速')}</h2><div class="tools">${[['auto','自動'],['low','低'],['medium','中'],['high','高']].map(([k,v])=>btn(k,v,k===fan,lock||mode==='off')).join('')}</div></article></div><p class="muted">${tr(d.control?'以設備回報為準。狀態過期時停止發送。':'只讀模式。請先核對面板狀態，再到設備設定開啟控制。')}</p>`;
    }else if(this.page==='diag'){
      const metrics=[['最近確認延遲',d.latency==null?'—':d.latency+' ms'],['指令確認率',d.attempts?(100*d.ok/d.attempts).toFixed(1)+'%':'—'],['確認 / 發送',d.ok+' / '+d.attempts],['有效狀態',d.frames],['丟棄字節',d.errors],['斷線次數',d.drops],['連接失敗',d.failed],['最後狀態',d.age==null?'—':d.age+' s'],['協議','ADO 12B']];
      html+=`<div class="grid metrics">${metrics.map(([k,v])=>`<article><small>${tr(k)}</small><b>${esc(v)}</b></article>`).join('')}</div><p>${btn('test','測試連線',true,this.busy)}</p><small>${tr('測試只等待新狀態，不發控制指令。統計自本次載入起算，確認表示收到相符狀態。')}</small>`;
    }else{
      html+=`<article><h2>${tr('即時報文')}</h2><small>${tr('最近 40 段 TCP 收發 · 每段最多顯示 96 字節 · 新資料在上方 · 未寫入歷史庫')}</small><pre>${(d.history||[]).slice().reverse().map(([t,k,v,n])=>esc(new Date(t).toLocaleTimeString()+'  '+k+'  '+n+' B   '+v+(n>96?' …':''))).join('\n')||tr('等待資料')}</pre></article>`;
    }
    if(html!==this.last){this.el('body').innerHTML=html;this.last=html}
  }
  async act(k){
    if(k==='menu'){this.dispatchEvent(new CustomEvent('hass-toggle-menu',{bubbles:true,composed:true}));return}
    if(['control','diag','monitor'].includes(k)){this.page=k;this.draw();this.refresh();return}
    const d=this.rows.find(x=>x.id===this.id);if(!d||this.busy)return;
    this.busy=true;this.el('unit').disabled=true;this.draw();
    try{
      if(k==='test'){this.notice('正在測試…');await this.refresh(d.id);return}
      if(!d.control||d.age==null||d.age>=10)return;
      this.notice('等待設備確認…');
      let service,data;
      if(['cool','off','fan_only'].includes(k)){service='set_hvac_mode';data={hvac_mode:k}}
      else if(['plus','minus'].includes(k)){service='set_temperature';data={temperature:this.h.states[d.entity].attributes.temperature+(k==='plus'?1:-1)}}
      else{service='set_fan_mode';data={fan_mode:k}}
      await this.h.callService('climate',service,{entity_id:d.entity,...data});this.notice('');await this.refresh()
    }catch(e){this.notice('操作失敗 · '+e.message)}
    finally{this.busy=false;this.el('unit').disabled=false;this.draw()}
  }
}
if(!customElements.get('ado-hvac-panel'))customElements.define('ado-hvac-panel',AdoHvac);

