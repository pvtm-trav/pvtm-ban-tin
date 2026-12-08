/* PVTM News Monitor v0.3 - code only; input is the existing published dataset. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else {root.PVTMNewsMonitor=api; api.mount();}
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const groups={review:'Vụ việc & rà soát',duty:'Biện pháp / thuế',warning:'Cảnh báo thị trường',verify:'Cần kiểm chứng'};
  const norm=v=>String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
  const valid=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
  const date=v=>new Date(v+'T00:00:00Z'), iso=d=>d.toISOString().slice(0,10);
  const shift=(v,n)=>{const d=date(v);d.setUTCDate(d.getUTCDate()+n);return iso(d);};
  const monthStart=v=>v.slice(0,7)+'-01';
  const nextMonth=(v,n)=>{const d=date(monthStart(v));d.setUTCMonth(d.getUTCMonth()+n);return iso(d);};
  const weekStart=v=>shift(v,-((date(v).getUTCDay()+6)%7));
  const fmt=v=>valid(v)?v.split('-').reverse().join('/'):v;
  function todayVN(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=k=>parts.find(p=>p.type===k).value;return get('year')+'-'+get('month')+'-'+get('day');}
  function range(p,t){const w=weekStart(t),m=monthStart(t);switch(p){case 'today':return [t,t];case 'yesterday':return [shift(t,-1),shift(t,-1)];case 'seven':return [shift(t,-6),t];case 'week':return [w,t];case 'lastweek':return [shift(w,-7),shift(w,-1)];case 'month':return [m,t];case 'lastmonth':return [nextMonth(m,-1),shift(m,-1)];case 'all':return ['0001-01-01',t];default:throw Error('Invalid period');}}
  function select(rows,s){const tokens=norm(s.q).split(/\s+/).filter(Boolean);return rows.filter(r=>valid(r.edition)&&r.edition>=s.from&&r.edition<=s.to&&(!s.group||r.group===s.group)&&(!s.market||r.market===s.market)&&(!s.verification||(s.verification==='yes'?r.verified===true:r.verified!==true))&&tokens.every(t=>norm([r.title,r.summary,r.market,r.source,r.eventDate,r.id,r.status,r.missing,groups[r.group]].join(' ')).includes(t))).sort((a,b)=>b.edition.localeCompare(a.edition));}
  function mount(){
    const data=window.PVTM_CONTENT, host=document.getElementById('newsmonitor')||document.getElementById('daily');
    if(!host||!data||!Array.isArray(data.news)||!Array.isArray(data.editions)||host.dataset.nmMounted)return;
    host.dataset.nmMounted='true';
    const today=todayVN(), rows=data.news.filter(r=>valid(r.edition)&&r.edition<=today);
    const dates=new Map(data.editions.filter(e=>valid(e.value)&&e.value<=today).map(e=>[e.value,e]));
    const counts=new Map();rows.forEach(r=>counts.set(r.edition,(counts.get(r.edition)||0)+1));
    const state={period:'seven',from:range('seven',today)[0],to:today,month:monthStart(today),q:'',group:'',market:'',verification:'',mode:'quick',calendarOpen:false,limit:14};
    const section=document.createElement('div');section.className='nm';
    section.innerHTML='<div class="nm-head"><div><div class="nm-kicker">TRUNG TÂM THÔNG TIN &amp; CẢNH BÁO</div><h2>Điểm tin phòng vệ thương mại</h2><p>Tra cứu thông tin theo thời gian và thị trường.</p></div><button type="button" data-nm-print title="In kết quả">In kết quả</button></div><div class="nm-control"><div class="nm-toolbar"><div class="nm-period" role="group" aria-label="Khoảng thời gian"></div><button type="button" data-nm-calendar aria-expanded="false">Lịch &amp; khoảng ngày</button></div><div class="nm-searchrow"><label class="nm-search"><span class="nm-sr">Tìm kiếm trong kỳ đã chọn</span><input type="search" data-nm-q placeholder="Tìm sản phẩm, thị trường, mã vụ việc…"></label><details class="nm-advanced"><summary>Bộ lọc <span data-nm-filter-number></span></summary><div class="nm-tools"><label>Nhóm tin <select data-nm-group></select></label><label>Thị trường <select data-nm-market></select></label><label>Kiểm chứng <select data-nm-ver><option value="">Tất cả</option><option value="yes">Đã đối chiếu</option><option value="no">Cần bổ sung</option></select></label><button type="button" data-nm-reset>Xóa bộ lọc</button></div></details></div></div><div class="nm-stats" aria-live="polite"></div><div class="nm-layout"><aside class="nm-calendar" hidden><div class="nm-calhead"><button type="button" data-nm-prev aria-label="Tháng trước">‹</button><strong data-nm-month></strong><button type="button" data-nm-next aria-label="Tháng sau">›</button></div><div class="nm-days"></div><div class="nm-range"><label>Từ ngày <input type="date" data-nm-from></label><label>Đến ngày <input type="date" data-nm-to></label><button type="button" data-nm-apply>Áp dụng</button><span data-nm-error role="alert"></span></div><p class="nm-muted">Số tin theo ngày tổng hợp, chưa áp dụng bộ lọc. Ngày trống không có nghĩa là không có vụ việc.</p></aside><div class="nm-results"><div class="nm-listhead"><strong data-nm-label></strong><div role="group" aria-label="Chế độ đọc"><button type="button" data-nm-mode="quick">Tiêu đề</button><button type="button" data-nm-mode="summary">Tóm tắt</button></div></div><div data-nm-list aria-live="polite"></div><button type="button" data-nm-more hidden>Xem thêm ngày</button></div></div><dialog class="nm-dialog"><button type="button" data-nm-close aria-label="Đóng">×</button><div data-nm-detail></div></dialog>';
    const $=s=>section.querySelector(s), make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
    const button=(txt,fn)=>{const b=make('button',txt);b.type='button';b.addEventListener('click',fn);return b;};
    const opt=(el,value,label)=>{const o=make('option',label);o.value=value;el.append(o);};
    const periods={today:'Hôm nay',seven:'7 ngày gần nhất',lastweek:'Tuần trước',month:'Tháng này',all:'Toàn bộ'};
    Object.entries(periods).forEach(([key,label])=>{const b=button(label,()=>{const r=range(key,today);Object.assign(state,{period:key,from:r[0],to:r[1],month:monthStart(r[1]),limit:14});render();});b.dataset.period=key;$('.nm-period').append(b);});
    opt($('[data-nm-group]'),'','Tất cả');Object.entries(groups).forEach(([k,v])=>opt($('[data-nm-group]'),k,v));
    opt($('[data-nm-market]'),'','Tất cả');[...new Set(rows.map(r=>r.market).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi')).forEach(m=>opt($('[data-nm-market]'),m,m));
    const from=$('[data-nm-from]'),to=$('[data-nm-to]');from.max=to.max=today;
    function active(b,yes){b.classList.toggle('nm-active',yes);b.setAttribute('aria-pressed',String(yes));}
    function chooseDay(day){Object.assign(state,{period:'custom',from:day,to:day,month:monthStart(day),limit:14});state.calendarOpen=false;render();}
    function renderCal(){const days=$('.nm-days');days.replaceChildren();$('[data-nm-month]').textContent='Tháng '+Number(state.month.slice(5,7))+'/'+state.month.slice(0,4);$('[data-nm-next]').disabled=state.month>=monthStart(today);['T2','T3','T4','T5','T6','T7','CN'].forEach(x=>days.append(make('span',x,'nm-weekday')));for(let i=0;i<(date(state.month).getUTCDay()+6)%7;i++)days.append(make('span'));for(let d=state.month;d<nextMonth(state.month,1);d=shift(d,1)){const b=button('',()=>chooseDay(d));b.append(make('span',String(Number(d.slice(8)))),make('small',counts.has(d)?counts.get(d)+' tin':dates.has(d)?'0 tin':'—'));b.disabled=d>today;b.setAttribute('aria-label',fmt(d)+': '+(counts.get(d)||0)+' tin');if(counts.has(d))b.classList.add('nm-has');if(d>=state.from&&d<=state.to)b.classList.add('nm-inrange');active(b,state.from===d&&state.to===d);days.append(b);}}
    function detail(r){const body=$('[data-nm-detail]');body.replaceChildren(make('h3',r.title),make('p',r.summary));const dl=make('dl');[['Nhóm',groups[r.group]||r.group],['Ngày tổng hợp',fmt(r.edition)],['Ngày sự kiện',r.eventDate],['Thị trường',r.market],['Liên quan PVTM',r.relevance],['Trạng thái',r.status],['Nguồn',r.source],['Thông tin còn thiếu',r.missing]].forEach(([k,v])=>{dl.append(make('dt',k),make('dd',v||'Chưa có thông tin'));});body.append(dl);try{const u=new URL(r.sourceUrl);if(u.protocol==='https:'||u.protocol==='http:'){const a=make('a','Mở nguồn gốc ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a);}}catch(_){}$('.nm-dialog').showModal();}
    function item(r){const art=make('article',undefined,'nm-item');const meta=make('div',undefined,'nm-meta');meta.append(make('span',groups[r.group]||r.group,'nm-tag'),make('span',r.market||''),make('span',r.verified===true?'Đã đối chiếu':'Cần bổ sung',r.verified===true?'nm-verified':'nm-unverified'));const h=make('h4');h.append(button(r.title,()=>detail(r)));art.append(h,meta);if(state.mode==='summary'){art.append(make('p',r.summary||''),make('p','Ngày sự kiện: '+(r.eventDate||'Chưa có')+' · Nguồn: '+(r.source||'Chưa có'),'nm-muted'));}return art;}
    function render(){from.value=state.period==='all'?[...dates.keys()].sort()[0]||today:state.from;to.value=state.to;$('[data-nm-error]').textContent='';section.querySelectorAll('[data-period]').forEach(b=>active(b,b.dataset.period===state.period));section.querySelectorAll('[data-nm-mode]').forEach(b=>active(b,b.dataset.nmMode===state.mode));
      const base=rows.filter(r=>r.edition>=state.from&&r.edition<=state.to),list=select(rows,state),by=new Map();list.forEach(r=>{if(!by.has(r.edition))by.set(r.edition,[]);by.get(r.edition).push(r);});
      const stats=$('.nm-stats');stats.replaceChildren();[[list.length,'tin'],[by.size,'ngày có tin'],[list.filter(r=>r.verified===true).length,'đã đối chiếu'],[base.length,'tin trong kỳ']].forEach(([n,l])=>{const c=make('div');c.append(make('strong',n),make('span',l));stats.append(c);});
      $('[data-nm-label]').textContent=(state.period==='all'?'Toàn bộ kho':fmt(state.from)+' – '+fmt(state.to))+' · '+list.length+' tin';const out=$('[data-nm-list]');out.replaceChildren();section.classList.toggle('nm-calendar-open',state.calendarOpen);$('.nm-calendar').hidden=!state.calendarOpen;$('[data-nm-calendar]').setAttribute('aria-expanded',String(state.calendarOpen));active($('[data-nm-calendar]'),state.calendarOpen);$('[data-nm-filter-number]').textContent=[state.group,state.market,state.verification].filter(Boolean).length?'('+[state.group,state.market,state.verification].filter(Boolean).length+')':'';
      if(!list.length)out.append(make('p','Không có tin phù hợp trong phạm vi đã chọn. Hãy đổi ngày hoặc xóa bộ lọc.','nm-empty'));
      [...by].slice(0,state.limit).forEach(([day,items])=>{const block=make('section',undefined,'nm-dayblock');const heading=make('h3',fmt(day)+' · '+items.length+' tin');block.append(heading);items.forEach(r=>block.append(item(r)));out.append(block);});
      $('[data-nm-more]').hidden=by.size<=state.limit;renderCal();
    }
    $('[data-nm-apply]').onclick=()=>{if(!valid(from.value)||!valid(to.value)||from.value>to.value||to.value>today){$('[data-nm-error]').textContent='Khoảng ngày không hợp lệ hoặc vượt quá hôm nay.';return;}Object.assign(state,{period:'custom',from:from.value,to:to.value,month:monthStart(to.value),limit:14,calendarOpen:false});render();};
    [['q','input','q'],['group','change','group'],['market','change','market'],['ver','change','verification']].forEach(([sel,event,key])=>$('[data-nm-'+sel+']').addEventListener(event,e=>{state[key]=e.target.value;state.limit=14;render();}));
    $('[data-nm-reset]').onclick=()=>{Object.assign(state,{q:'',group:'',market:'',verification:'',limit:14});['q','group','market','ver'].forEach(k=>$('[data-nm-'+k+']').value='');render();};
    $('[data-nm-calendar]').onclick=()=>{state.calendarOpen=!state.calendarOpen;render();};
    $('[data-nm-prev]').onclick=()=>{state.month=nextMonth(state.month,-1);renderCal();};$('[data-nm-next]').onclick=()=>{if(state.month<monthStart(today)){state.month=nextMonth(state.month,1);renderCal();}};
    section.querySelectorAll('[data-nm-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.nmMode;render();});
    $('[data-nm-more]').onclick=()=>{state.limit+=14;render();};
    $('[data-nm-close]').onclick=()=>$('.nm-dialog').close();
    $('[data-nm-print]').onclick=()=>{const old=state.limit,mode=state.mode;state.limit=Infinity;render();document.body.classList.add('nm-printing');try{window.print();}finally{document.body.classList.remove('nm-printing');state.limit=old;state.mode=mode;render();}};
    // Keep legacy DOM intact for existing app handlers; hide only after successful mount.
    host.append(section);render();[...host.children].filter(x=>x!==section).forEach(x=>{x.classList.add('nm-legacy');x.hidden=true;});
  }
  return {mount,valid,shift,range,select,todayVN,weekStart,nextMonth};
});
