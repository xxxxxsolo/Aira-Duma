/* Aira 0.4 — act summaries and characteristics */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=$("#pageContent");
const state={view:"home",lawId:"",meetingId:"",lawQuery:"",meetingQuery:"",category:"Все категории",period:24};
let db={schemaVersion:4,catalog:[],laws:[],meetings:[],speeches:[],votes:[],bills:[],events:[],counts:{},sourceStatus:{},generatedAt:null,limitations:[]};
let toastTimer;
const labels={home:"Главная",laws:"Законы РФ",duma:"Госдума",updates:"Новые изменения",sources:"Источники",about:"О проекте"};
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function date(v){if(!v)return"Дата не указана";const d=new Date(v);return Number.isNaN(d.getTime())?esc(v):d.toLocaleDateString("ru-RU",{day:"2-digit",month:"long",year:"numeric"});}
function shortDate(v){if(!v)return"—";const d=new Date(v);return Number.isNaN(d.getTime())?esc(v):d.toLocaleDateString("ru-RU",{day:"2-digit",month:"short",year:"numeric"});}
function ago(v){const h=Math.max(0,Math.floor((Date.now()-Number(v||0))/3600000));return h<24?h+" ч. назад":Math.floor(h/24)+" дн. назад";}
function toast(message){const el=$("#toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3500);}
function link(url,label){if(!url)return"";let u;try{u=new URL(url,location.href);if(!["http:","https:"].includes(u.protocol))return"";}catch{return"";}return '<a class="button small" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(label||"Источник")+' ↗</a>';}
function empty(title,body){return'<div class="empty-state"><div class="empty-icon">ⓘ</div><strong>'+esc(title)+'</strong><p>'+esc(body)+'</p></div>';}
function allDocs(){const seen=new Set(),out=[];[...(db.laws||[]),...(db.catalog||[])].forEach(x=>{if(x&&x.id&&!seen.has(String(x.id))){seen.add(String(x.id));out.push(x);}});return out;}
function activeEvents(){return(db.events||[]).filter(x=>{const n=Number(x.createdAt||0),age=Date.now()-n;return n>0&&age>=0&&age<=259200000;});}
function unreadEvents(){const read=new Set(JSON.parse(localStorage.getItem("aira-read")||"[]").map(String));return activeEvents().filter(x=>!read.has(String(x.id)));}
function setStatus(){
 const m=db.counts||{},s=db.sourceStatus||{},p=s.legalPortal||{},d=s.parliament||{};
 const ok=!!(p.ok||d.ok);
 const banner=$("#dataStatusBanner");
 if(banner){banner.innerHTML='<span class="banner-icon">ⓘ</span><span><strong>'+(ok?"Снимок данных сформирован.":"Источники пока не вернули данные.")+'</strong> Обновлено: '+esc(db.generatedAt?date(db.generatedAt):"ещё не обновлялось")+'. Законов: '+Number(m.laws||0)+' · заседаний: '+Number(m.meetings||0)+' · выступлений: '+Number(m.speeches||0)+' · голосований: '+Number(m.votes||0)+'.</span><button class="banner-close" id="dismissBanner" aria-label="Скрыть">×</button>';}
 const status=$(".sidebar-status");if(status)status.innerHTML='<span class="status-pulse"></span><span>'+(ok?"Данные загружены":"Ожидание данных")+'</span>';
 const version=$(".sidebar-version");if(version)version.textContent="Aira · данные v0.4";
 const count=$('[data-view="laws"] .nav-count');if(count)count.textContent=String(allDocs().length).padStart(2,"0");
 const dot=$("#notificationDot");if(dot)dot.classList.toggle("hidden",unreadEvents().length===0);
 const navDot=$('[data-view="updates"] .nav-dot');if(navDot)navDot.classList.toggle("hidden",unreadEvents().length===0);
}
function heading(kicker,title,subtitle,action){return'<section class="page-heading"><div><div class="eyebrow">'+esc(kicker)+'</div><h1>'+esc(title)+'</h1><p class="page-subtitle">'+esc(subtitle)+'</p></div>'+(action||"")+'</section>';}
function statCards(){
 const c=db.counts||{},rows=[["Нормативные акты",c.laws||0,"Официальные публикации","▤"],["Заседания",c.meetings||0,"Архив за 24 месяца","▥"],["Выступления",c.speeches||0,"Записи из выгрузки","♙"],["Голосования",c.votes||0,"Поимённые результаты","▦"]];
 return'<section class="stats-grid">'+rows.map(x=>'<article class="stat-card"><div class="stat-top"><span>'+esc(x[0])+'</span><span class="stat-icon">'+x[3]+'</span></div><div class="stat-value">'+Number(x[1]).toLocaleString("ru-RU")+'</div><div class="stat-note">'+esc(x[2])+'</div></article>').join("")+'</section>';
}
function eventCard(x){const isNew=Date.now()-Number(x.createdAt||0)<=259200000;return'<article class="update-item"><span class="update-marker">'+(isNew?"!":"•")+'</span><div class="update-copy"><strong>'+esc(x.title)+'</strong><p>'+esc(x.body||x.stage||"Событие")+'</p><div class="update-meta"><span>'+esc(x.stage||"Изменение")+'</span><span>'+esc(ago(x.createdAt))+'</span></div>'+link(x.sourceUrl,"Первоисточник")+'</div><span class="pill '+(isNew?"red":"gray")+'">'+(isNew?"Новое":"Архив")+'</span></article>';}
function meetingRow(x){return'<div class="session-row" data-meeting="'+esc(x.id)+'"><div class="session-date"><strong>'+esc((x.date||"").slice(8,10)||"—")+'</strong><small>'+esc((x.date||"").slice(5,7)||"—")+'</small></div><div class="session-info"><strong>'+esc(x.title||"Заседание Госдумы")+'</strong><small>'+esc(date(x.date))+' · '+(x.speeches||[]).length+' выступлений · '+(x.votes||[]).length+' голосований</small></div><span class="session-arrow">›</span></div>';}
function renderHome(){
 const laws=(db.laws||[]).slice(0,5),meetings=(db.meetings||[]).slice(0,5),events=activeEvents().slice(0,5);
 return heading("AIRA / ОБЗОР","Главная панель","Законодательство России и деятельность Государственной Думы. Информация загружается автоматически из опубликованных источников.",'<div class="heading-actions"><button class="button subtle" id="refreshData">↻ Обновить снимок</button><button class="button primary" data-go="laws">Законы РФ →</button></div>')+statCards()+
 '<section class="dashboard-grid"><div class="panel"><div class="panel-head"><div><div class="panel-title">Последние опубликованные акты</div><div class="panel-subtitle">Официальный портал правовой информации</div></div><button class="link-button" data-go="laws">Все акты →</button></div><div class="panel-body"><div class="session-list">'+(laws.length?laws.map(x=>'<div class="session-row" data-law="'+esc(x.id)+'"><div class="session-date"><strong>§</strong><small>АКТ</small></div><div class="session-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.type)+' · '+esc(shortDate(x.publishedAt))+'</small></div><span class="session-arrow">›</span></div>').join(""):empty("Публикации пока не загружены","Проверьте журнал GitHub Actions: сборщик должен получить данные с официального портала."))+'</div></div></div><div class="panel"><div class="panel-head"><div><div class="panel-title">Новые изменения</div><div class="panel-subtitle">Уведомления за последние три дня</div></div><button class="link-button" data-go="updates">Все →</button></div><div class="panel-body"><div class="update-list">'+(events.length?events.map(eventCard).join(""):empty("Новых событий нет","Когда источник подтвердит публикацию или событие прохождения законопроекта, оно появится здесь."))+'</div></div></div></section>'+
 '<section class="panel section-gap"><div class="panel-head"><div><div class="panel-title">Последние заседания Госдумы</div><div class="panel-subtitle">Ссылки на стенограммы и материалы заседаний</div></div><button class="link-button" data-go="duma">Открыть архив →</button></div><div class="panel-body"><div class="session-list">'+(meetings.length?meetings.map(meetingRow).join(""):empty("Заседания пока не загружены","Проверьте состояние парламентского источника в Actions."))+'</div></div></section>';
}
function renderLaws(){
 const query=state.lawQuery.trim().toLowerCase();
 const cats=["Все категории","Конституция","Кодексы","Федеральные законы","Указы Президента","Постановления Правительства"];
 const docs=allDocs().filter(x=>(state.category==="Все категории"||x.category===state.category||(state.category==="Кодексы"&&x.type==="Кодекс"))&&(!query||(x.title+" "+x.number+" "+x.type+" "+x.description+" "+x.subject).toLowerCase().includes(query)));
 return heading("БАЗА ЗАКОНОДАТЕЛЬСТВА","Законы Российской Федерации","Откройте любой акт, чтобы посмотреть краткое описание, предмет регулирования, характеристики и официальный текст.")+
 '<div class="search-row"><label class="input-wrap"><span>⌕</span><input id="lawSearch" type="search" value="'+esc(state.lawQuery)+'" placeholder="Поиск по названию, номеру или теме…"/></label><select class="filter-select" id="lawCategory">'+cats.map(x=>'<option '+(state.category===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></div>'+
 '<div class="section-heading" style="margin-top:0"><div><h2>Документы ('+docs.length+')</h2><p>Официальных публикаций: '+Number((db.counts||{}).laws||0)+' · справочных карточек: '+Number((db.counts||{}).catalog||0)+'</p></div></div>'+
 '<div class="law-grid">'+(docs.length?docs.map(x=>'<article class="law-card" data-law="'+esc(x.id)+'"><div class="law-card-top"><span class="doc-type">'+esc(x.type||"Документ")+'</span><span class="pill '+(x.catalogOnly?"orange":"green")+'">'+(x.catalogOnly?"Справочная карточка":"Официальная публикация")+'</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.shortDescription||x.description||"Откройте карточку, чтобы посмотреть доступные сведения.")+'</p><div class="law-card-bottom"><span>'+esc(x.number?"№ "+x.number:x.category||"")+'</span><span>'+esc(shortDate(x.publishedAt))+' · Подробнее →</span></div></article>').join(""):empty("Документы не найдены","Измените запрос или категорию."))+'</div>';
}
function renderLawDetail(){
 const x=allDocs().find(d=>String(d.id)===String(state.lawId));if(!x)return renderLaws();
 const characteristics=x.characteristics||{};
 const charHtml=Object.entries(characteristics).filter(([k,v])=>v!==null&&v!==undefined&&String(v).trim()!=="").map(([k,v])=>'<div class="meta-line"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join("");
 const tags=(x.scopeTags||[]).map(t=>'<span class="pill blue">'+esc(t)+'</span>').join("");
 const summary=x.shortDescription||x.description||"Краткое описание пока не сформировано.";
 const note=x.summaryNotice||"Сверяйте характеристику с официальным текстом документа.";
 return'<div class="law-detail"><section class="detail-main"><div class="detail-header"><button class="back-link" data-back-laws>← Вернуться к каталогу</button><div class="eyebrow">'+esc(x.category||"Федеральный документ")+'</div><h1>'+esc(x.title)+'</h1><div class="detail-tags"><span class="pill blue">'+esc(x.type||"Документ")+'</span><span class="pill '+(x.catalogOnly?"orange":"green")+'">'+(x.catalogOnly?"Справочная карточка":"Официальная публикация")+'</span>'+tags+'</div></div><div class="detail-content">'+
 '<section class="act-summary"><div class="eyebrow">КРАТКОЕ ОПИСАНИЕ</div><h2>'+esc(summary)+'</h2><p>'+esc(note)+'</p></section>'+
 '<div class="content-section"><h3>Предмет регулирования</h3><p>'+esc(x.subject||"Предмет подробно раскрывается в официальном тексте документа.")+'</p></div>'+
 '<div class="content-section"><h3>Характеристика акта</h3><div class="act-characteristics">'+(charHtml||'<div class="empty-state"><strong>Дополнительные реквизиты не загружены</strong><p>Смотрите официальную карточку документа.</p></div>')+'</div></div>'+
 '<div class="content-section"><h3>Что важно проверить</h3><ul class="act-check-list"><li>Кому адресованы требования и на какие отношения распространяется акт.</li><li>Есть ли переходные положения и отдельная дата вступления в силу.</li><li>Вносил ли акт изменения в другие нормативные документы.</li><li>Не опубликована ли более поздняя редакция или акт об отмене.</li></ul></div>'+
 '<div class="info-callout"><span class="callout-icon">ⓘ</span><span>Краткое описание помогает быстро понять тему документа. Оно не является полным юридическим толкованием; приоритет всегда имеет официальный текст и действующая редакция.</span></div>'+
 (x.textAvailable?'<div class="content-section"><h3>Полный текст</h3><p>В карточке публикации доступен официальный файл. Его содержание и приложения следует изучать вместе с реквизитами и переходными положениями.</p></div>':'')+
 '</div></section><aside class="detail-aside"><div class="aside-card"><h3>Ключевые сведения</h3><div class="meta-line"><span>Тип</span><strong>'+esc(x.type||"—")+'</strong></div><div class="meta-line"><span>Номер</span><strong>'+esc(x.number||"—")+'</strong></div><div class="meta-line"><span>Подписан</span><strong>'+esc(shortDate(x.documentDate))+'</strong></div><div class="meta-line"><span>Опубликован</span><strong>'+esc(shortDate(x.publishedAt))+'</strong></div><div class="meta-line"><span>Источник</span><strong>Официальный портал</strong></div></div><div class="aside-card"><h3>Официальный текст</h3>'+link(x.officialUrl,"Карточка публикации")+link(x.pdfUrl,"Открыть PDF")+link(x.textDownloadUrl,"Скачать ZIP")+'</div><div class="aside-card"><h3>Характеристика описания</h3><p style="color:var(--muted);font-size:10px;line-height:1.55">'+(x.summaryBasis==="official_title"?"Составлено на основе официального названия акта и реквизитов публикации.":"Справочное описание предмета документа.")+'</p><div class="meta-line"><span>Проверенный источник</span><strong>Да</strong></div><div class="meta-line"><span>Статус вступления в силу</span><strong>Проверяется по тексту</strong></div></div></aside></div>';
}
function renderDuma(){
 const q=state.meetingQuery.toLowerCase(),meet=(db.meetings||[]).filter(x=>(x.title+" "+x.topics+" "+x.date).toLowerCase().includes(q));
 return heading("ПАРЛАМЕНТСКАЯ АНАЛИТИКА","Государственная Дума","Архив заседаний, выступления, фракции и результаты поимённых голосований за последние 24 месяца.")+
 '<div class="search-row"><label class="input-wrap"><span>⌕</span><input id="meetingSearch" type="search" value="'+esc(state.meetingQuery)+'" placeholder="Поиск по заседаниям и темам…"/></label><span class="pill blue">'+meet.length+' заседаний</span></div>'+
 '<div class="meeting-list">'+(meet.length?meet.map(x=>'<article class="meeting-card" data-meeting="'+esc(x.id)+'"><span class="meeting-symbol">▥</span><div class="meeting-content"><span class="pill blue">'+esc(date(x.date))+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.topics||"Повестка не указана")+'</p><div class="meeting-meta"><span>Выступлений: '+(x.speeches||[]).length+'</span><span>Голосований: '+(x.votes||[]).length+'</span><span>Открыть →</span></div></div></article>').join(""):empty("Заседания не загружены","После успешного получения CSV-выгрузки за последние 24 месяца здесь появятся заседания."))+'</div>';
}
function renderMeetingDetail(){
 const m=(db.meetings||[]).find(x=>String(x.id)===String(state.meetingId));if(!m)return renderDuma();
 const speeches=m.speeches|| (db.speeches||[]).filter(x=>String(x.meetingId)===String(m.id));
 const votes=m.votes|| (db.votes||[]).filter(x=>String(x.meetingId)===String(m.id));
 return heading("ГОСУДАРСТВЕННАЯ ДУМА / ЗАСЕДАНИЕ",m.title||"Заседание Госдумы",date(m.date)+" · "+(m.topics||"Повестка не указана"),'<button class="button subtle" data-back-duma>← К архиву</button>')+
 '<div class="panel section-gap"><div class="panel-head"><div><div class="panel-title">Выступления депутатов</div><div class="panel-subtitle">ФИО, фракция и доступное содержание из набора</div></div></div><div class="panel-body">'+(speeches.length?speeches.map(s=>'<article class="speaker-row"><strong>'+esc(s.speaker||"Выступающий не указан")+'</strong><span class="pill blue">'+esc(s.faction||"Фракция не указана")+'</span>'+(s.topic?'<p>'+esc(s.topic)+'</p>':"")+'<p>'+esc(s.text||"Текст выступления в выгрузке отсутствует.")+'</p>'+link(s.sourceUrl,"Стенограмма")+'</article>').join(""):empty("Выступления не сопоставлены","В снимке нет записей выступлений, связанных с этим заседанием."))+'</div></div>'+
 '<div class="panel section-gap"><div class="panel-head"><div><div class="panel-title">Поимённые голосования</div><div class="panel-subtitle">Доли считаются среди записанных голосов «за», «против» и «воздержался»</div></div></div><div class="panel-body">'+(votes.length?votes.map(v=>'<article class="vote-card"><strong>'+esc(v.title)+'</strong><p>За: '+Number(v.for||0)+' · Против: '+Number(v.against||0)+' · Воздержались: '+Number(v.abstain||0)+' · Не голосовали: '+Number(v.notVoted||0)+'</p>'+(v.factions||[]).map(f=>'<div class="faction-row"><strong>'+esc(f.name)+'</strong><small>За '+(f.forPct==null?"—":f.forPct+"%")+' · против '+(f.againstPct==null?"—":f.againstPct+"%")+' · воздержались '+(f.abstainPct==null?"—":f.abstainPct+"%")+'</small></div>').join("")+link(v.sourceUrl,"Источник голосования")+'</article>').join(""):empty("Голосования не найдены","Если поимённых записей нет в снимке, сайт не делает выводов о позиции фракций."))+'</div></div>'+
 '<div class="panel section-gap"><div class="panel-head"><div><div class="panel-title">Первичный материал</div></div></div><div class="panel-body">'+link(m.transcriptUrl||m.sourceUrl,"Стенограмма / официальный материал")+'</div></div>';
}
function renderUpdates(){
 const ev=(db.events||[]).slice().sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0)),active=activeEvents();
 return heading("МОНИТОРИНГ ЗАКОНОДАТЕЛЬСТВА","Новые изменения","Новые подтверждённые события отмечаются три дня; история сохраняется в архиве.")+
 '<div class="stats-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><article class="stat-card"><div class="stat-top"><span>За последние 3 дня</span><span class="stat-icon">!</span></div><div class="stat-value">'+active.length+'</div><div class="stat-note">Активные уведомления</div></article><article class="stat-card"><div class="stat-top"><span>Всего в архиве</span><span class="stat-icon">◷</span></div><div class="stat-value">'+ev.length+'</div><div class="stat-note">Сохранённые события</div></article></div>'+
 '<div class="panel"><div class="panel-head"><div><div class="panel-title">Новые события</div></div></div><div class="panel-body"><div class="update-list">'+(active.length?active.map(eventCard).join(""):empty("Новых событий за три дня нет","События будут добавлены после получения подтверждённой записи из источника."))+'</div></div></div>'+
 '<div class="section-heading"><div><h2>Архив событий</h2></div></div><div class="panel"><div class="panel-body"><div class="update-list">'+(ev.length?ev.map(eventCard).join(""):empty("Архив пока пуст","Сборщик ещё не опубликовал события."))+'</div></div></div>';
}
function renderSources(){
 const arr=[
 ["Официальный портал правовой информации","Федеральные правовые публикации","https://publication.pravo.gov.ru/","Официальный источник"],
 ["Государственная Дума","Официальные материалы заседаний и депутатов","https://duma.gov.ru/","Официальный источник"],
 ["СОЗД","Карточки законопроектов и этапы рассмотрения","https://sozd.duma.gov.ru/","Официальный источник"],
 ["Портал поимённых голосований","Проверка результатов голосований","https://vote.duma.gov.ru/","Официальный источник"],
 ["Dumaboard","Независимая машиночитаемая выгрузка; не является государственным органом","https://www.dumaboard.online/data","Дополнительная выгрузка"]
 ];
 return heading("ПРОИСХОЖДЕНИЕ ДАННЫХ","Источники информации","Официальные первоисточники имеют приоритет. Парламентские CSV-данные отмечаются как независимая выгрузка.")+
 '<div class="source-grid">'+arr.map(x=>'<article class="source-card"><span class="pill blue">'+esc(x[3])+'</span><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p><a href="'+esc(x[2])+'" target="_blank" rel="noopener">'+esc(x[2])+' ↗</a></article>').join("")+'</div>';
}
function renderAbout(){
 const c=db.counts||{},s=db.sourceStatus||{};
 return heading("О ПРОЕКТЕ","Aira — право понятным языком","Состояние и происхождение загруженных данных.")+
 '<div class="panel"><div class="panel-body" style="padding:20px"><h2>Сводка снимка</h2><p class="page-subtitle">Сформирован: '+esc(date(db.generatedAt))+'</p><p>Законы: '+(c.laws||0)+' · заседания: '+(c.meetings||0)+' · выступления: '+(c.speeches||0)+' · голосования: '+(c.votes||0)+' · законопроекты: '+(c.bills||0)+' · события: '+(c.events||0)+'.</p><p>Правовой портал: '+(s.legalPortal&&s.legalPortal.ok?"доступен":"нет подтверждённых записей")+'. Парламентская выгрузка: '+(s.parliament&&s.parliament.ok?"доступна":"не загружена")+'.</p><h3>Ограничения</h3><ul>'+(db.limitations||[]).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="page-subtitle">Aira не является юридической консультацией. Всегда проверяйте действующий официальный текст.</p></div></div>';
}
function updatePopover(){
 const pop=$("#popoverNotifications");if(!pop)return;
 const items=activeEvents().slice(0,7);
 pop.innerHTML=items.length?items.map(x=>'<div class="popover-notification"><strong>'+esc(x.title)+'</strong><small>'+esc(x.body||x.stage||"")+'</small><small>'+esc(ago(x.createdAt))+'</small></div>').join(""):'<div class="popover-notification"><strong>Новых уведомлений нет</strong><small>Когда появятся новые события, они будут отображены здесь.</small></div>';
}
function render(){
 if(state.view==="home")root.innerHTML=renderHome();
 else if(state.view==="laws")root.innerHTML=state.lawId?renderLawDetail():renderLaws();
 else if(state.view==="duma")root.innerHTML=state.meetingId?renderMeetingDetail():renderDuma();
 else if(state.view==="updates")root.innerHTML=renderUpdates();
 else if(state.view==="sources")root.innerHTML=renderSources();
 else root.innerHTML=renderAbout();
 $("#breadcrumbCurrent").textContent=labels[state.view]||"Главная";
 $$(".nav-link").forEach(x=>x.classList.toggle("active",x.dataset.view===state.view));
 setStatus();updatePopover();
}
function go(view){state.view=view;state.lawId="";state.meetingId="";render();window.scrollTo({top:0,behavior:"smooth"});}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-view]");if(nav){go(nav.dataset.view);return;}
 const dest=e.target.closest("[data-go]");if(dest){go(dest.dataset.go);return;}
 const law=e.target.closest("[data-law]");if(law){state.view="laws";state.lawId=law.dataset.law;render();return;}
 const meeting=e.target.closest("[data-meeting]");if(meeting){state.view="duma";state.meetingId=meeting.dataset.meeting;render();return;}
 if(e.target.closest("[data-back-laws]")){state.lawId="";render();return;}
 if(e.target.closest("[data-back-duma]")){state.meetingId="";render();return;}
 if(e.target.closest("#dismissBanner")){$("#dataStatusBanner")?.classList.add("hidden");return;}
 if(e.target.closest("#notificationButton")){$("#notificationPopover")?.classList.toggle("hidden");updatePopover();return;}
 if(e.target.closest("#markAllRead")||e.target.closest("#markAllReadPage")){localStorage.setItem("aira-read",JSON.stringify(activeEvents().map(x=>String(x.id))));setStatus();updatePopover();render();return;}
 if(e.target.closest("#refreshData")){loadData(true);return;}
 if(e.target.closest("#mobileMenu")){$("#sidebar")?.classList.toggle("open");return;}
 const category=e.target.closest("[data-category]");if(category){state.category=category.dataset.category;state.view="laws";render();return;}
});
document.addEventListener("input",e=>{
 if(e.target.id==="lawSearch"){state.lawQuery=e.target.value;const p=e.target.selectionStart;render();const n=$("#lawSearch");n?.focus();n?.setSelectionRange(p,p);}
 if(e.target.id==="meetingSearch"){state.meetingQuery=e.target.value;const p=e.target.selectionStart;render();const n=$("#meetingSearch");n?.focus();n?.setSelectionRange(p,p);}
 if(e.target.id==="globalSearch"){const q=e.target.value.trim();if(q.length>1){state.lawQuery=q;state.category="Все категории";state.view="laws";state.lawId="";render();$("#lawSearch")?.focus();}}
});
document.addEventListener("change",e=>{if(e.target.id==="lawCategory"){state.category=e.target.value;render();}});
$("#currentYear").textContent=new Date().getFullYear();
function loadData(show){
 fetch("./data/aira-data.json?v="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(x=>{if(Number(x.schemaVersion)!==4)throw new Error("Версия файла данных не совпадает");db=x;render();if(show)toast("Снимок данных обновлён");}).catch(err=>{toast("Не удалось загрузить данные: "+err.message);console.error(err);});
}
render();loadData(false);
})();