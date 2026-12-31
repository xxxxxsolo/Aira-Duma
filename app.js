/*
 * Aira 0.1.0 — front-end prototype.
 * The records below are deliberately marked as demo data. Do not publish them
 * as real law revisions, Duma sessions, speakers or voting results.
 * Replace this module with verified official-source data before production.
 */

const SOURCE_LINKS = {
  legalPortal: "https://pravo.gov.ru/",
  legalTexts: "https://pravo.gov.ru/",
  duma: "https://duma.gov.ru/",
  billSystem: "https://sozd.duma.gov.ru/",
  kremlin: "https://kremlin.ru/"
};

const laws = [
  { id: "constitution", title: "Конституция Российской Федерации", type: "Конституция", category: "Основы государства", description: "Основы государственного устройства, права и свободы человека и гражданина.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Разбор текста, статей и исторических редакций будет загружаться из проверенного корпуса документов.", sections: ["Основы конституционного строя", "Права и свободы человека и гражданина", "Федеративное устройство", "Президент Российской Федерации", "Федеральное Собрание", "Судебная власть и прокуратура"] },
  { id: "labor", title: "Трудовой кодекс Российской Федерации", type: "Кодекс", category: "Кодексы", description: "Правовое регулирование трудовых отношений и отношений, непосредственно связанных с ними.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "В рабочей версии здесь появится постатейный разбор с датами действия редакций и ссылками на изменяющие акты.", sections: ["Общие положения", "Социальное партнёрство в сфере труда", "Трудовой договор", "Рабочее время", "Время отдыха", "Оплата и нормирование труда", "Гарантии и компенсации"] },
  { id: "civil", title: "Гражданский кодекс Российской Федерации", type: "Кодекс", category: "Кодексы", description: "Общие положения о гражданских правах, обязательствах, собственности и договорах.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Каждая часть и статья будет представлена отдельно после загрузки официальной редакции.", sections: ["Общие положения", "Право собственности и другие вещные права", "Общая часть обязательственного права", "Отдельные виды обязательств", "Наследственное право", "Международное частное право"] },
  { id: "criminal", title: "Уголовный кодекс Российской Федерации", type: "Кодекс", category: "Кодексы", description: "Определяет основания уголовной ответственности и виды преступлений и наказаний.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Для каждой статьи будут указаны действующая редакция, история поправок и дата действия нормы.", sections: ["Задачи и принципы уголовного законодательства", "Понятие преступления", "Наказание и его назначение", "Освобождение от уголовной ответственности", "Составы преступлений"] },
  { id: "tax", title: "Налоговый кодекс Российской Федерации", type: "Кодекс", category: "Кодексы", description: "Регулирование отношений по установлению, введению и взиманию налогов и сборов.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Разбор будет разделён по частям, главам и статьям с отображением периода действия редакции.", sections: ["Общие положения", "Налоговое администрирование", "Федеральные налоги", "Региональные и местные налоги", "Специальные налоговые режимы"] },
  { id: "personal-data", title: "Федеральный закон № 152-ФЗ «О персональных данных»", type: "Федеральный закон", category: "Федеральные законы", description: "Правовые основы обработки персональных данных и защиты прав субъектов персональных данных.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Постатейный обзор и история редакций будут добавлены после загрузки официальных текстов и актов о внесении изменений.", sections: ["Общие положения", "Принципы и условия обработки", "Права субъекта персональных данных", "Обязанности оператора", "Контроль и ответственность"] },
  { id: "presidential-acts", title: "Указы Президента Российской Федерации", type: "Указы", category: "Указы Президента", description: "Раздел для нормативных указов с указанием даты, номера, публикации и срока действия.", source: SOURCE_LINKS.kremlin, sourceLabel: "Официальный сайт Президента России", contentNote: "В производственной версии каждый указ будет отдельной карточкой с классификацией и полным текстом.", sections: ["Нормативные указы", "Изменяющие указы", "Утратившие силу акты"] },
  { id: "government-resolutions", title: "Постановления Правительства Российской Федерации", type: "Постановления", category: "Постановления Правительства", description: "Раздел для постановлений с кратким объяснением, датами действия и связями с базовыми законами.", source: SOURCE_LINKS.legalPortal, sourceLabel: "Официальный портал правовой информации", contentNote: "Набор документов и редакций будет наполняться из официальных публикаций.", sections: ["Действующие постановления", "Изменяющие постановления", "Постановления, утратившие силу"] }
];

const demoMeetings = [
  { id: "meeting-demo-1", title: "Пленарное заседание — пример карточки", date: "Дата будет загружена из официального источника", topics: "Повестка, законопроекты и выступления депутатов", status: "Демонстрационная запись", description: "Макет страницы заседания. ФИО выступавших, фракции, стенограмма и результаты голосований будут показаны только после проверки официальных материалов." },
  { id: "meeting-demo-2", title: "Заседание Государственной Думы — пример карточки", date: "Дата будет загружена из официального источника", topics: "Обсуждение законопроектов и решения", status: "Демонстрационная запись", description: "На этой странице появятся agenda заседания, стенограмма, видео, документы и ссылки на первоисточники." },
  { id: "meeting-demo-3", title: "Заседание Государственной Думы — пример карточки", date: "Дата будет загружена из официального источника", topics: "Рассмотрение вопросов повестки", status: "Демонстрационная запись", description: "Данные о присутствии и голосовании не заполняются предположениями. При отсутствии поимённого результата это будет явно указано." }
];

const lawCategories = ["Все категории", "Основы государства", "Кодексы", "Федеральные законы", "Указы Президента", "Постановления Правительства"];
const lawVersions = [
  { label: "Текущая редакция", period: "Дата действия будет указана по официальному тексту", status: "Требует источника" },
  { label: "Предыдущая редакция", period: "Исторический период будет указан по официальному тексту", status: "Требует источника" },
  { label: "Архивная редакция", period: "Исторический период будет указан по официальному тексту", status: "Требует источника" }
];
const updateStages = [
  { title: "Законопроект внесён", desc: "Фиксируется регистрация законопроекта и сведения о субъекте законодательной инициативы." },
  { title: "Первое чтение", desc: "Сохраняются дата рассмотрения, результат голосования и принятые решения." },
  { title: "Второе чтение", desc: "Отображаются таблицы поправок и итоговые решения по ним." },
  { title: "Третье чтение", desc: "Фиксируется итоговое голосование Государственной Думы." },
  { title: "Совет Федерации", desc: "Отражается одобрение, отклонение или иной официальный результат." },
  { title: "Подписание Президентом", desc: "Добавляются номер, дата подписания и официальный текст закона." },
  { title: "Официальное опубликование", desc: "Фиксируются источник публикации и дата опубликования." },
  { title: "Вступление в силу", desc: "Показывается дата вступления в силу с учётом переходных и специальных положений." }
];

const demoNotifications = [
  { id: "demo-n1", title: "Новая карточка документа", body: "Это демонстрационное уведомление. После подключения источников здесь будут появляться подтверждённые события по законам.", stage: "Пример события", createdAt: Date.now() - 12 * 60 * 60 * 1000, demo: true },
  { id: "demo-n2", title: "Обновление статуса законопроекта", body: "Макет уведомления о переходе документа на следующий этап рассмотрения.", stage: "Пример события", createdAt: Date.now() - 36 * 60 * 60 * 1000, demo: true },
  { id: "demo-n3", title: "Опубликована новая редакция", body: "Макет уведомления об официальной публикации текста с изменениями.", stage: "Пример события", createdAt: Date.now() - 60 * 60 * 60 * 1000, demo: true }
];

const state = {
  view: "home",
  selectedLawId: null,
  selectedMeetingId: null,
  lawTab: "overview",
  category: "Все категории",
  lawQuery: "",
  globalQuery: "",
  readNotifications: new Set(JSON.parse(localStorage.getItem("aira-read-notifications") || "[]")),
  notifications: loadNotifications(),
  toastTimer: null
};

function loadNotifications() {
  try {
    const stored = JSON.parse(localStorage.getItem("aira-demo-notifications") || "null");
    if (Array.isArray(stored)) return stored;
    localStorage.setItem("aira-demo-notifications", JSON.stringify(demoNotifications));
  } catch (error) {
    console.warn("Не удалось прочитать локальные уведомления", error);
  }
  return demoNotifications;
}

const pageContent = document.getElementById("pageContent");
const titleMap = { home: "Главная", laws: "Законы РФ", duma: "Госдума", updates: "Новые изменения", sources: "Источники", about: "О проекте" };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function setView(view) {
  state.view = view;
  state.selectedLawId = null;
  state.selectedMeetingId = null;
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  document.getElementById("breadcrumbCurrent").textContent = titleMap[view] || "Главная";
  document.getElementById("sidebar").classList.remove("open");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function activeNotifications() {
  const threeDays = 3 * 24 * 60 * 60 * 1000;
  return state.notifications.filter((item) => Date.now() - item.createdAt <= threeDays && Date.now() >= item.createdAt);
}
function unreadNotifications() {
  return activeNotifications().filter((item) => !state.readNotifications.has(item.id));
}
function markRead(id) {
  state.readNotifications.add(id);
  localStorage.setItem("aira-read-notifications", JSON.stringify([...state.readNotifications]));
  updateNotificationUI();
}
function updateNotificationUI() {
  const unread = unreadNotifications();
  const dot = document.getElementById("notificationDot");
  dot.classList.toggle("hidden", unread.length === 0);
  const unreadCount = unread.length;
  document.querySelector(".nav-dot")?.classList.toggle("hidden", unreadCount === 0);
  const badge = document.querySelector('[data-view="updates"] .nav-dot');
  if (badge) badge.classList.toggle("hidden", unreadCount === 0);
  const popover = document.getElementById("popoverNotifications");
  if (!activeNotifications().length) {
    popover.innerHTML = '<div class="popover-notification"><strong>Новых уведомлений нет</strong><small>Когда появятся подтверждённые изменения, они будут показаны здесь.</small></div>';
  } else {
    popover.innerHTML = activeNotifications().map((item) => `
      <div class="popover-notification" data-notification="${escapeHtml(item.id)}">
        <strong>${escapeHtml(item.title)} ${state.readNotifications.has(item.id) ? '<span class="pill gray">Прочитано</span>' : '<span class="pill red">Новое</span>'}</strong>
        <small>${escapeHtml(item.body)}</small>
        <small style="margin-top:5px;color:#7587a3">${escapeHtml(item.stage)} · ${timeAgo(item.createdAt)}</small>
      </div>`).join("");
  }
}
function timeAgo(timestamp) {
  const hours = Math.max(0, Math.floor((Date.now() - timestamp) / 3600000));
  if (hours < 1) return "менее часа назад";
  if (hours < 24) return `${hours} ч. назад`;
  return `${Math.floor(hours / 24)} дн. назад`;
}
function render() {
  if (state.view === "home") pageContent.innerHTML = renderHome();
  else if (state.view === "laws") pageContent.innerHTML = state.selectedLawId ? renderLawDetail() : renderLaws();
  else if (state.view === "duma") pageContent.innerHTML = state.selectedMeetingId ? renderMeetingDetail() : renderDuma();
  else if (state.view === "updates") pageContent.innerHTML = renderUpdates();
  else if (state.view === "sources") pageContent.innerHTML = renderSources();
  else pageContent.innerHTML = renderAbout();
  updateNotificationUI();
}

function renderHome() {
  const updates = activeNotifications();
  return `
    <section class="page-heading">
      <div><div class="eyebrow">AIRA / ОБЗОР</div><h1>Главная панель</h1><p class="page-subtitle">Законодательство России и деятельность Государственной Думы — в едином информационном пространстве.</p></div>
      <div class="heading-actions"><button class="button subtle" id="refreshDemo">↻ Обновить обзор</button><button class="button primary" data-go="laws">Перейти к законам <span>→</span></button></div>
    </section>
    <section class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span>Документы в каталоге</span><span class="stat-icon">▤</span></div><div class="stat-value">${laws.length.toString().padStart(2,"0")}</div><div class="stat-note">Записи интерфейса · демо-набор</div></article>
      <article class="stat-card"><div class="stat-top"><span>Архив заседаний</span><span class="stat-icon">▥</span></div><div class="stat-value">24 <small style="font:500 11px 'DM Sans';color:#95a5bf">мес.</small></div><div class="stat-note">Глубина истории при подключении данных</div></article>
      <article class="stat-card"><div class="stat-top"><span>Активные уведомления</span><span class="stat-icon">♧</span></div><div class="stat-value">${updates.length.toString().padStart(2,"0")}</div><div class="stat-note">Окно показа — 3 дня · демо</div></article>
      <article class="stat-card"><div class="stat-top"><span>Источники</span><span class="stat-icon">◎</span></div><div class="stat-value">02</div><div class="stat-note">Официальные порталы указаны в прототипе</div></article>
    </section>
    <section class="dashboard-grid">
      <div class="panel">
        <div class="panel-head"><div><div class="panel-title">Новые изменения</div><div class="panel-subtitle">События по документам и законопроектам</div></div><button class="link-button" data-go="updates">Все изменения →</button></div>
        <div class="panel-body"><div class="update-list">${updates.length ? updates.slice(0,3).map((item) => renderUpdateItem(item)).join("") : '<div class="empty-state"><div class="empty-icon">✓</div><strong>Активных уведомлений нет</strong><p>Новые подтверждённые события будут появляться здесь. История останется доступна в разделе изменений.</p></div>'}</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><div><div class="panel-title">Быстрый доступ</div><div class="panel-subtitle">Основные разделы Aira</div></div></div>
        <div class="panel-body"><div class="quick-grid">
          <button class="quick-card" data-go="laws"><span class="quick-icon">▤</span><strong>Законы РФ</strong><small>Документы, статьи и редакции</small></button>
          <button class="quick-card" data-go="duma"><span class="quick-icon">▥</span><strong>Госдума</strong><small>Заседания и голосования</small></button>
          <button class="quick-card" data-go="updates"><span class="quick-icon">♧</span><strong>Изменения</strong><small>Этапы и уведомления</small></button>
          <button class="quick-card" data-go="sources"><span class="quick-icon">◎</span><strong>Источники</strong><small>Официальные первоисточники</small></button>
        </div></div>
      </div>
    </section>
    <section class="panel section-gap">
      <div class="panel-head"><div><div class="panel-title">Последние заседания</div><div class="panel-subtitle">Карточки заседаний появятся после подключения официальных материалов</div></div><button class="link-button" data-go="duma">Открыть архив →</button></div>
      <div class="panel-body"><div class="session-list">${demoMeetings.slice(0,2).map((meeting) => renderSessionRow(meeting)).join("")}</div></div>
    </section>
    <section class="section-heading"><div><h2>Законодательство по категориям</h2><p>Выберите направление, чтобы открыть соответствующие документы.</p></div><button class="link-button" data-go="laws">Весь каталог →</button></section>
    <section class="quick-grid">
      ${["Кодексы", "Федеральные законы", "Указы Президента", "Постановления Правительства"].map((cat) => `<button class="quick-card" data-category="${escapeHtml(cat)}"><span class="quick-icon">▧</span><strong>${escapeHtml(cat)}</strong><small>Открыть категорию в каталоге</small></button>`).join("")}
    </section>`;
}

function renderUpdateItem(item) {
  return `<article class="update-item" data-notification-open="${escapeHtml(item.id)}"><div class="update-marker">!</div><div class="update-copy"><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.body)}</p><div class="update-meta"><span>${escapeHtml(item.stage)}</span><span>${timeAgo(item.createdAt)}</span></div></div><span class="pill ${state.readNotifications.has(item.id) ? "gray" : "red"}">${state.readNotifications.has(item.id) ? "Прочитано" : "Новое"}</span></article>`;
}
function renderSessionRow(meeting) {
  return `<div class="session-row" data-meeting="${escapeHtml(meeting.id)}"><div class="session-date"><strong>—</strong><small>дата</small></div><div class="session-info"><strong>${escapeHtml(meeting.title)}</strong><small>${escapeHtml(meeting.topics)}</small></div><span class="session-arrow">›</span></div>`;
}
function renderLaws() {
  const visible = laws.filter((law) => (state.category === "Все категории" || law.category === state.category) && (law.title.toLowerCase().includes(state.lawQuery.toLowerCase()) || law.description.toLowerCase().includes(state.lawQuery.toLowerCase())));
  return `
    <section class="page-heading"><div><div class="eyebrow">БАЗА ЗАКОНОДАТЕЛЬСТВА</div><h1>Законы Российской Федерации</h1><p class="page-subtitle">Каталог федеральных документов. Каждая карточка подготовлена под подробный разбор по главам и статьям, историю редакций и официальные ссылки.</p></div><div class="heading-actions"><span class="pill orange">Демо-каталог</span></div></section>
    <div class="info-callout" style="margin-bottom:17px"><span class="callout-icon">ⓘ</span><span>Сейчас показана структура будущего каталога. Тексты статей, точные редакции и периоды их действия будут загружаться только из проверенных официальных источников.</span></div>
    <div class="search-row"><label class="input-wrap"><span>⌕</span><input id="lawSearch" type="search" value="${escapeHtml(state.lawQuery)}" placeholder="Поиск по названию или описанию документа..." /></label><select class="filter-select" id="lawCategory">${lawCategories.map((cat) => `<option ${state.category === cat ? "selected" : ""}>${escapeHtml(cat)}</option>`).join("")}</select></div>
    <div class="section-heading" style="margin-top:0"><div><h2>Документы <span style="color:#7183a0;font-size:12px">(${visible.length})</span></h2><p>Откройте документ, чтобы увидеть его будущую структуру.</p></div><span class="pill gray">Полный архив редакций — в проекте</span></div>
    <div class="law-grid">${visible.length ? visible.map((law) => `<article class="law-card" data-law="${law.id}"><div class="law-card-top"><span class="doc-type">${escapeHtml(law.type)}</span><span class="pill orange">Нужен источник</span></div><h3>${escapeHtml(law.title)}</h3><p>${escapeHtml(law.description)}</p><div class="law-card-bottom"><span>${escapeHtml(law.category)}</span><span>Открыть карточку →</span></div></article>`).join("") : '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">⌕</div><strong>Документы не найдены</strong><p>Измените запрос или выберите другую категорию.</p></div>'}</div>`;
}
function renderLawDetail() {
  const law = laws.find((item) => item.id === state.selectedLawId);
  if (!law) return renderLaws();
  const tabContent = state.lawTab === "overview" ? `
    <div class="content-section"><h3>О документе</h3><p>${escapeHtml(law.description)} Это краткое описание раздела. Подробное юридическое содержание будет загружено из официального текста и проверено по редакции, действовавшей на выбранную дату.</p></div>
    <div class="content-section"><h3>Как будет устроен разбор</h3><div class="chapter-list">${law.sections.map((section, index) => `<div class="chapter-item"><strong>${index + 1}. ${escapeHtml(section)}</strong><small>Глава / раздел · постатейный разбор будет добавлен после загрузки официального текста.</small></div>`).join("")}</div></div>
    <div class="info-callout"><span class="callout-icon">ⓘ</span><span>${escapeHtml(law.contentNote)} В прототипе этот блок не заменяет текст закона и не является юридическим толкованием.</span></div>` :
    state.lawTab === "articles" ? `
      <div class="content-section"><h3>Главы и статьи</h3><p>Здесь будет оглавление официальной редакции. Каждый элемент раскроет текст статьи, простое объяснение, практические примеры, круг лиц и ссылки на связанные нормы.</p></div>
      ${law.sections.map((section,index) => `<details class="article-accordion"><summary>Глава / раздел ${index + 1}. ${escapeHtml(section)}</summary><div class="article-body">Текст главы и статьи будет загружен из первоисточника. Для каждой нормы будут показаны номер статьи, редакция, дата начала и окончания действия, а также пояснение простым языком.</div></details>`).join("")}` :
    `<div class="content-section"><h3>Архив редакций</h3><p>Полная история редакций будет строиться по официальным опубликованным текстам и актам, вносящим изменения. Даты не будут выводиться из предположений.</p></div>
    ${lawVersions.map((version,index) => `<div class="version-row"><div><strong>${escapeHtml(version.label)}</strong><small>${escapeHtml(version.period)}</small></div><span class="pill orange">${escapeHtml(version.status)}</span><button class="version-select" data-version="${index}">Сравнить</button></div>`).join("")}
    <div class="info-callout"><span class="callout-icon">ⓘ</span><span>При подключении редакций появится сравнение выбранных версий: добавленный, удалённый и изменённый текст с указанием закона о внесении поправок.</span></div>`;
  return `
    <div class="law-detail"><section class="detail-main"><div class="detail-header"><button class="back-link" data-back-laws>← Вернуться к каталогу</button><div class="eyebrow">${escapeHtml(law.category.toUpperCase())}</div><h1>${escapeHtml(law.title)}</h1><p class="page-subtitle">${escapeHtml(law.description)}</p><div class="detail-tags"><span class="pill blue">${escapeHtml(law.type)}</span><span class="pill orange">Контент требует подключения источника</span></div></div>
    <div class="detail-tabs"><button class="detail-tab ${state.lawTab === "overview" ? "active" : ""}" data-law-tab="overview">Обзор</button><button class="detail-tab ${state.lawTab === "articles" ? "active" : ""}" data-law-tab="articles">Главы и статьи</button><button class="detail-tab ${state.lawTab === "versions" ? "active" : ""}" data-law-tab="versions">История редакций</button></div><div class="detail-content">${tabContent}</div></section>
    <aside class="detail-aside"><div class="aside-card"><h3>Сведения о документе</h3><div class="meta-line"><span>Тип</span><strong>${escapeHtml(law.type)}</strong></div><div class="meta-line"><span>Категория</span><strong>${escapeHtml(law.category)}</strong></div><div class="meta-line"><span>Статус данных</span><strong>Демо-карточка</strong></div><div class="meta-line"><span>Редакция</span><strong>Ожидает загрузки</strong></div></div><div class="aside-card"><h3>Первоисточник</h3><p style="color:var(--muted);font-size:10px;line-height:1.55">Для проверки полного текста используйте официальный государственный ресурс.</p><a class="button small" style="width:100%" href="${law.source}" target="_blank" rel="noopener">Открыть источник ↗</a></div><div class="aside-card"><h3>Что появится в Aira</h3><div class="meta-line"><span>Текст по статьям</span><strong>Планируется</strong></div><div class="meta-line"><span>Объяснение простым языком</span><strong>Планируется</strong></div><div class="meta-line"><span>История редакций</span><strong>Планируется</strong></div><div class="meta-line"><span>Связанные акты</span><strong>Планируется</strong></div></div></aside></div>`;
}
function renderDuma() {
  return `
    <section class="page-heading"><div><div class="eyebrow">ПАРЛАМЕНТСКАЯ АНАЛИТИКА</div><h1>Государственная Дума</h1><p class="page-subtitle">Архив заседаний за последние 24 месяца: повестка, выступления, фракции, решения и результаты голосований.</p></div><span class="pill orange">Официальные данные не подключены</span></section>
    <div class="info-callout" style="margin-bottom:16px"><span class="callout-icon">ⓘ</span><span>В этом прототипе заседания показаны как демонстрационные карточки. Даты, ФИО депутатов, принадлежность к фракциям и проценты голосований появятся только при наличии соответствующих официальных материалов.</span></div>
    <div class="search-row"><label class="input-wrap"><span>⌕</span><input id="meetingSearch" type="search" placeholder="Поиск по темам и заседаниям..." /></label><select class="filter-select" id="meetingPeriod"><option value="24">Последние 24 месяца</option><option value="12">Последние 12 месяцев</option><option value="6">Последние 6 месяцев</option></select></div>
    <div class="section-heading" style="margin-top:0"><div><h2>Архив заседаний</h2><p>Подробные страницы будут содержать проверяемые стенограммы и голосования.</p></div><span class="pill gray">${demoMeetings.length} демонстрационных карточки</span></div>
    <div class="meeting-list" id="meetingList">${demoMeetings.map((meeting) => `<article class="meeting-card" data-meeting="${meeting.id}"><span class="meeting-symbol">▥</span><div class="meeting-content"><span class="pill orange">${escapeHtml(meeting.status)}</span><h3>${escapeHtml(meeting.title)}</h3><p>${escapeHtml(meeting.topics)}</p><div class="meeting-meta"><span>◷ ${escapeHtml(meeting.date)}</span><span>Источник: Госдума РФ</span><span>Открыть обзор →</span></div></div></article>`).join("")}</div>`;
}
function renderMeetingDetail() {
  const meeting = demoMeetings.find((item) => item.id === state.selectedMeetingId);
  if (!meeting) return renderDuma();
  return `
    <section class="page-heading"><div><button class="back-link" data-back-duma>← Вернуться к заседаниям</button><div class="eyebrow">ГОСУДАРСТВЕННАЯ ДУМА / ЗАСЕДАНИЕ</div><h1>${escapeHtml(meeting.title)}</h1><p class="page-subtitle">${escapeHtml(meeting.date)} · ${escapeHtml(meeting.topics)}</p></div><span class="pill orange">Демо-запись</span></section>
    <div class="info-callout" style="margin-bottom:16px"><span class="callout-icon">ⓘ</span><span>${escapeHtml(meeting.description)} Все блоки ниже являются структурой будущей страницы, а не фактической записью выступлений или результатов.</span></div>
    <div class="meeting-detail-grid"><div class="panel"><div class="panel-head"><div><div class="panel-title">Повестка и принятые решения</div><div class="panel-subtitle">Официальные вопросы повестки будут перечислены здесь</div></div></div><div class="panel-body"><div class="empty-state"><div class="empty-icon">▤</div><strong>Материалы заседания ещё не загружены</strong><p>После подключения официального источника появятся пункты повестки, карточки законопроектов, итоги обсуждения и ссылки на документы.</p></div></div></div>
    <div class="panel"><div class="panel-head"><div><div class="panel-title">Голосования</div><div class="panel-subtitle">Статистика поимённых голосований</div></div></div><div class="panel-body"><div class="metric-placeholder"><strong>Данные отсутствуют</strong><p>Диаграммы появятся только при получении результатов голосования. Проценты по фракциям будут считаться по подтверждённым голосам депутатов.</p></div></div></div>
    <div class="panel"><div class="panel-head"><div><div class="panel-title">Выступления депутатов</div><div class="panel-subtitle">ФИО, фракция, тема и содержание выступления</div></div></div><div class="panel-body"><div class="empty-state"><div class="empty-icon">♙</div><strong>Стенограмма не подключена</strong><p>Здесь будут ссылки на стенограмму и видео, а также краткие конспекты выступлений с указанием первоисточника.</p></div></div></div>
    <div class="panel"><div class="panel-head"><div><div class="panel-title">Фракции и результаты</div><div class="panel-subtitle">Сводка голосования по каждой партии</div></div></div><div class="panel-body"><div class="empty-state"><div class="empty-icon">▥</div><strong>Нет подтверждённых данных</strong><p>Не показываем условные проценты или предположительные позиции фракций.</p></div></div></div></div>`;
}
function renderUpdates() {
  const notifications = activeNotifications();
  return `
    <section class="page-heading"><div><div class="eyebrow">МОНИТОРИНГ ЗАКОНОДАТЕЛЬСТВА</div><h1>Новые изменения</h1><p class="page-subtitle">История прохождения законопроектов и уведомления о подтверждённых событиях.</p></div><button class="button subtle" id="markAllReadPage">✓ Отметить всё прочитанным</button></section>
    <div class="info-callout" style="margin-bottom:17px"><span class="callout-icon">ⓘ</span><span>Красный индикатор будет отображаться три дня с момента обнаружения нового подтверждённого события. Сами записи не удаляются и остаются в архиве изменений.</span></div>
    <div class="panel"><div class="panel-head"><div><div class="panel-title">Активные уведомления</div><div class="panel-subtitle">${notifications.length} записей в трёхдневном окне</div></div><span class="pill red">3 дня</span></div><div class="panel-body"><div class="update-list">${notifications.length ? notifications.map((item) => renderUpdateItem(item)).join("") : '<div class="empty-state"><div class="empty-icon">✓</div><strong>Новых уведомлений нет</strong><p>Когда официальные источники сообщат о новом этапе документа, событие появится здесь.</p></div>'}</div></div></div>
    <section class="section-heading"><div><h2>Этапы принятия закона</h2><p>Путь документа, который Aira будет отслеживать и обновлять.</p></div></section>
    <div class="panel"><div class="panel-body" style="padding-top:18px"><div class="stage-list">${updateStages.map((stage,index) => `<div class="stage"><span class="stage-icon">${index+1}</span><div><strong>${escapeHtml(stage.title)}</strong><small>${escapeHtml(stage.desc)}</small></div></div>`).join("")}</div></div></div>`;
}
function renderSources() {
  const cards = [
    { icon: "◎", title: "Официальный интернет-портал правовой информации", desc: "Официальное опубликование правовых актов, тексты документов с внесёнными изменениями и государственная правовая информация.", url: SOURCE_LINKS.legalPortal, label: "pravo.gov.ru", type: "Основной источник законов" },
    { icon: "▥", title: "Государственная Дума РФ", desc: "Официальные новости, материалы о заседаниях, повестки, стенограммы и информация о деятельности палаты.", url: SOURCE_LINKS.duma, label: "duma.gov.ru", type: "Основной источник по заседаниям" },
    { icon: "▤", title: "Система обеспечения законодательной деятельности", desc: "Карточки законопроектов, этапы рассмотрения, документы и прохождение законодательной инициативы.", url: SOURCE_LINKS.billSystem, label: "sozd.duma.gov.ru", type: "Источник по законопроектам" },
    { icon: "⌂", title: "Официальный сайт Президента России", desc: "Официальные сообщения и материалы о деятельности Президента, включая подписание нормативных актов.", url: SOURCE_LINKS.kremlin, label: "kremlin.ru", type: "Дополнительный официальный источник" }
  ];
  return `<section class="page-heading"><div><div class="eyebrow">ПРОВЕРКА И ПРОИСХОЖДЕНИЕ ДАННЫХ</div><h1>Источники информации</h1><p class="page-subtitle">Aira будет ставить официальные первоисточники выше пересказов в СМИ. Новостные публикации будут использоваться для контекста и поиска тем, а не вместо документов.</p></div></section><div class="source-grid">${cards.map((card) => `<article class="source-card"><span class="source-symbol">${card.icon}</span><span class="pill blue" style="align-self:flex-start;margin-bottom:9px">${escapeHtml(card.type)}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.desc)}</p><a href="${card.url}" target="_blank" rel="noopener">${escapeHtml(card.label)} ↗</a></article>`).join("")}</div><div class="info-callout" style="margin-top:16px"><span class="callout-icon">ⓘ</span><span>Наличие ссылки на официальный портал ещё не означает, что Aira уже автоматически получает от него данные. Для реального обновления потребуется отдельный серверный сборщик или разрешённый машиночитаемый интерфейс, а также проверка структуры и условий использования источника.</span></div>`;
}
function renderAbout() {
  return `<section class="page-heading"><div><div class="eyebrow">О ПРОЕКТЕ</div><h1>Aira — право понятным языком</h1><p class="page-subtitle">Единое пространство для изучения законодательства России и наблюдения за законодательной работой.</p></div></section>
    <div class="about-grid"><article class="prose-card"><h2>Задача Aira</h2><p>Aira объединяет каталог федеральных законов, кодексов, указов и постановлений с подробными объяснениями по главам и статьям. Для каждого документа планируется хранить историю редакций с точными периодами действия.</p><p>В разделе Государственной Думы пользователь сможет изучать заседания, повестку, выступления, решения и результаты голосований. Проценты по фракциям будут рассчитываться по официальным поимённым данным, когда они опубликованы.</p><p>Каждое важное событие будет связано с первоисточником. Пересказ СМИ не будет подменять текст закона, стенограмму или официальное решение.</p></article><aside class="prose-card"><h2>Принципы проекта</h2><div class="preference-row"><span>Официальные первоисточники</span><strong>В приоритете</strong></div><div class="preference-row"><span>Объяснение по статьям</span><strong>Подробно</strong></div><div class="preference-row"><span>Архив редакций</span><strong>Полный</strong></div><div class="preference-row"><span>История заседаний</span><strong>24 месяца</strong></div><div class="preference-row"><span>Срок красного индикатора</span><strong>3 дня</strong></div><div class="preference-row"><span>Тема</span><strong>Тёмная</strong></div></aside></div>
    <div class="panel section-gap"><div class="panel-head"><div><div class="panel-title">Важно</div><div class="panel-subtitle">Ограничения и точность</div></div></div><div class="panel-body"><p style="color:var(--muted);font-size:10px;line-height:1.7;margin:0">Aira — информационный проект, а не юридическая консультация. Краткие объяснения будут отделены от официального текста. Для принятия юридически значимых решений следует проверять действующую редакцию и публикацию первоисточника.</p></div></div>`;
}

function openLaw(id) {
  state.view = "laws";
  state.selectedLawId = id;
  state.lawTab = "overview";
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === "laws"));
  document.getElementById("breadcrumbCurrent").textContent = "Законы РФ";
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
}
function openMeeting(id) {
  state.view = "duma";
  state.selectedMeetingId = id;
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === "duma"));
  document.getElementById("breadcrumbCurrent").textContent = "Госдума";
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
}
function globalSearch(query) {
  const value = query.trim().toLowerCase();
  if (!value) return;
  const foundLaw = laws.find((law) => `${law.title} ${law.description} ${law.category}`.toLowerCase().includes(value));
  if (foundLaw) { openLaw(foundLaw.id); return; }
  const foundMeeting = demoMeetings.find((meeting) => `${meeting.title} ${meeting.topics}`.toLowerCase().includes(value));
  if (foundMeeting) { openMeeting(foundMeeting.id); return; }
  showToast("Ничего не найдено в демонстрационном наборе данных");
}

// Navigation and delegated interactions.
document.addEventListener("click", (event) => {
  if (event.target.closest("#refreshDemo")) { render(); showToast("Обзор обновлён. В демо-режиме сетевые данные не запрашиваются."); return; }
  if (event.target.closest("#markAllReadPage")) {
    activeNotifications().forEach((item) => state.readNotifications.add(item.id));
    localStorage.setItem("aira-read-notifications", JSON.stringify([...state.readNotifications]));
    render(); showToast("Все уведомления отмечены прочитанными"); return;
  }
  const popoverNotification = event.target.closest("[data-notification]");
  if (popoverNotification) { markRead(popoverNotification.dataset.notification); showToast("Уведомление отмечено прочитанным"); return; }
  const nav = event.target.closest("[data-view]");
  if (nav) { setView(nav.dataset.view); return; }
  const go = event.target.closest("[data-go]");
  if (go) { setView(go.dataset.go); return; }
  const law = event.target.closest("[data-law]");
  if (law) { openLaw(law.dataset.law); return; }
  const meeting = event.target.closest("[data-meeting]");
  if (meeting) { openMeeting(meeting.dataset.meeting); return; }
  const tab = event.target.closest("[data-law-tab]");
  if (tab) { state.lawTab = tab.dataset.lawTab; render(); return; }
  const backLaws = event.target.closest("[data-back-laws]");
  if (backLaws) { state.selectedLawId = null; render(); return; }
  const backDuma = event.target.closest("[data-back-duma]");
  if (backDuma) { state.selectedMeetingId = null; render(); return; }
  const category = event.target.closest("[data-category]");
  if (category) { state.category = category.dataset.category; setView("laws"); return; }
  const notification = event.target.closest("[data-notification-open]");
  if (notification) { markRead(notification.dataset.notificationOpen); showToast("Уведомление отмечено прочитанным"); return; }
  const version = event.target.closest("[data-version]");
  if (version) { showToast("Сравнение станет доступно после загрузки официальных редакций"); return; }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "lawSearch") {
    state.lawQuery = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const input = document.getElementById("lawSearch");
    input?.focus(); input?.setSelectionRange(cursor, cursor);
  }
  if (event.target.id === "meetingSearch") {
    const query = event.target.value.toLowerCase();
    document.querySelectorAll(".meeting-card").forEach((card) => card.classList.toggle("hidden", !card.textContent.toLowerCase().includes(query)));
  }
});
document.addEventListener("change", (event) => {
  if (event.target.id === "lawCategory") { state.category = event.target.value; render(); }
  if (event.target.id === "meetingPeriod") showToast("Архив будет отфильтрован по выбранному периоду после подключения данных");
});

document.getElementById("globalSearch").addEventListener("keydown", (event) => {
  if (event.key === "Enter") globalSearch(event.target.value);
  if (event.key === "Escape") event.target.value = "";
});
document.getElementById("notificationButton").addEventListener("click", () => {
  const popover = document.getElementById("notificationPopover");
  const open = popover.classList.toggle("hidden") === false;
  document.getElementById("notificationButton").setAttribute("aria-expanded", String(open));
  updateNotificationUI();
});
document.getElementById("markAllRead").addEventListener("click", () => {
  activeNotifications().forEach((item) => state.readNotifications.add(item.id));
  localStorage.setItem("aira-read-notifications", JSON.stringify([...state.readNotifications]));
  updateNotificationUI(); showToast("Все уведомления отмечены прочитанными");
});
document.getElementById("mobileMenu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("dismissBanner").addEventListener("click", () => document.querySelector(".prototype-banner").remove());
document.getElementById("currentYear").textContent = new Date().getFullYear();

// Keyboard shortcut for search.
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault(); document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape") document.getElementById("notificationPopover").classList.add("hidden");
});

render();
