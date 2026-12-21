(function () {
  "use strict";
  const DATA = window.GRAMSEVA_DATA;
  const KEY = "gramseva.demo.v1";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const copy = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const initial = () => ({
    language:"en", role:"resident", view:"home", officers:copy(DATA.officers), reports:copy(DATA.reports),
    guides:copy(DATA.guides), notices:copy(DATA.notices), followed:["officer-social"], savedGuides:[],
    checklist:{}, joined:[], nextReport:105, reservations:[], books:copy(DATA.books), studentClass:10,
    interest:"Software engineering", careerProgress:{}, labProposal:"Proposed", budget:{water:220000,road:200000,drainage:80000},
    savedBudget:{water:220000,road:200000,drainage:80000}, teamSplit:{a:13,b:12}, camp:null,
    selectedMap:"road", mapPeriod:10, mapTab:"plan", reviewCases:["RV-014","RV-028","RV-033"],
    lastContext:null, noticesFilter:"all"
  });
  let state = initial(), storageOk = true, assistantHistory = [], activeFilter = "all", toastTimer, suggestionIndex = -1;
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) {
      const saved = JSON.parse(stored);
      if (saved && saved.version === 1 && Array.isArray(saved.reports) && Array.isArray(saved.officers)) {
        state = Object.assign(initial(), saved);
        state.guides = state.guides || copy(DATA.guides);
      }
    }
  } catch (e) { storageOk = false; }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(Object.assign({version:1}, state))); }
    catch (e) {
      storageOk = false;
      toast("Storage is full or unavailable. Changes remain active until this tab closes.");
    }
  }
  function toast(message) {
    const node = $("#toast"); node.textContent = message; node.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 2800);
  }
  function t(en, bn) { return state.language === "bn" ? bn : en; }
  function labelStatus(value) {
    const names = {"available":["Available today","আজ উপলভ্য"],"meeting":["In a meeting","মিটিংয়ে"],"unavailable":["Unavailable today","আজ অনুপলভ্য"],"new":["New","নতুন"],"in-progress":["In progress","কাজ চলছে"],"awaiting-verification":["Awaiting verification","যাচাই বাকি"],"resolved":["Resolved","সমাধান হয়েছে"]};
    const pair = names[value] || [value, value]; return t(pair[0], pair[1]);
  }
  function statusTag(value) { return `<span class="status status-${esc(value)}">${esc(labelStatus(value))}</span>`; }
  function nav() {
    const items = [["home",t("Home","হোম")],["officers",t("Services","পরিষেবা")],["reports",t("My reports","আমার রিপোর্ট")],["officer",state.role === "officer" ? "Officer desk · demo" : "Officer desk"]];
    $("#primary-nav").innerHTML = items.map(([id,name]) => `<button data-view="${id}" class="${state.view===id?"active":""}">${esc(name)}</button>`).join("");
    $("#language-toggle").textContent = state.language === "en" ? "বাংলা" : "English";
    $("#unread-count").textContent = state.notices.filter(n => !n.read).length;
    $("#unread-count").classList.toggle("hidden", !state.notices.some(n => !n.read));
  }
  function navigate(view, options = {}) {
    state.view = view; if (options.role) state.role = options.role;
    persist(); render(); window.scrollTo({top:0,behavior:"smooth"});
    if (location.hash !== "#" + view) history.pushState({view}, "", "#" + view);
  }
  function render() {
    nav();
    const pages = {home:homePage, officers:officersPage, guides:guidesPage, repairs:repairsPage, reports:reportsPage, student:studentPage, officer:officerPage, plan:planPage};
    $("#main").innerHTML = (pages[state.view] || homePage)();
    $("#mobile-menu").setAttribute("aria-expanded", "false");
    $("#primary-nav").classList.remove("open");
    if (!storageOk && !sessionStorage.getItem("gs-storage-warning")) {
      sessionStorage.setItem("gs-storage-warning","1");
      setTimeout(() => toast("Local storage is unavailable. Changes may be lost on refresh."), 450);
    }
  }
  function homePage() {
    const first = state.reports.find(r => state.joined.includes(r.id)) || state.reports.find(r => r.mine);
    const notices = state.notices.filter(n => n.id !== "notice-scholarship").slice(0,3);
    return `<section class="hero">
      <div class="hero-copy"><div class="location">⌖ &nbsp; Laugram, Bankura</div><h1>${t("How can we help you today?","আজ আপনাকে কীভাবে সাহায্য করতে পারি?")}</h1>
      <div class="search-wrap"><form class="search-form" id="home-search"><span class="search-symbol" aria-hidden="true">✦</span><input id="home-query" aria-label="Ask GramSeva AI in English or Bengali" autocomplete="off" placeholder="${t("Ask GramSeva AI in English or Bengali…","ইংরেজি বা বাংলায় GramSeva AI-কে জিজ্ঞাসা করুন…")}"><button type="button" class="voice-sample" data-action="voice" aria-label="Try sample voice input">${t("Try voice sample","ভয়েস নমুনা")}</button><button class="send-button" aria-label="Send question">➜</button></form><div id="search-suggestions" class="search-suggestions"></div></div>
      <div class="suggestions"><button data-query="EWS department">EWS department</button><button data-query="BDO availability">BDO availability</button><button data-query="Broken hand pump">Broken hand pump</button></div></div>
      <svg class="hero-landscape" viewBox="0 0 760 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of Laugram village pond, palms, houses and fields">
       <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#cce9d3"/><stop offset="1" stop-color="#eff6db"/></linearGradient><linearGradient id="pond" x2="0" y2="1"><stop stop-color="#82c5b1"/><stop offset="1" stop-color="#4f9d83"/></linearGradient></defs>
       <path fill="url(#sky)" d="M0 0h760v190H0z"/><circle cx="595" cy="72" r="34" fill="#edbe67"/>
       <path fill="#9cc991" d="M0 176Q150 110 276 172t260-5q116-49 224 4v91H0z"/><path fill="#70aa72" d="M0 210q135-73 272-3t266-8q132-48 222 1v140H0z"/>
       <path fill="#e1c59c" d="M340 340q67-89 127-146 34-32 89-62 11-6 17 2 4 7-5 14-78 66-116 129-16 27-29 63z"/>
       <path fill="url(#pond)" d="M0 244q115-31 209 0t164 8q-8 49-46 88H0z"/><path fill="none" stroke="#c5e7d4" stroke-width="4" d="M15 274q75-20 142 0t138 0M25 295q74-16 137 0t113 0"/>
       <g fill="#a45f43"><path d="m470 185 36-32 38 32v33h-74z"/><path d="m530 208 29-25 34 25v29h-63z"/><path d="m628 179 36-31 40 31v36h-76z"/></g><g fill="#724839"><path d="m463 185 43-38 44 38h-8l-36-30-35 30z"/><path d="m523 208 36-32 40 32h-8l-32-25-28 25z"/><path d="m620 179 44-38 45 38h-9l-36-29-35 29z"/></g>
       <g stroke="#3b7653" stroke-width="7" stroke-linecap="round" fill="none"><path d="M590 203V69m0 7q-25-10-37-35m37 38q21-20 33-43m-33 42q-3-29 6-48"/><path d="M714 195v-98m0 9q-22-8-31-30m31 35q17-17 26-35"/></g><g fill="#358256"><ellipse cx="551" cy="41" rx="20" ry="7" transform="rotate(35 551 41)"/><ellipse cx="627" cy="36" rx="22" ry="7" transform="rotate(-35 627 36)"/><ellipse cx="601" cy="30" rx="22" ry="7" transform="rotate(-75 601 30)"/><ellipse cx="682" cy="75" rx="18" ry="6" transform="rotate(30 682 75)"/><ellipse cx="741" cy="67" rx="20" ry="6" transform="rotate(-35 741 67)"/></g>
       <path fill="#4a8d58" d="M0 321q170-55 330-5t430-7v31H0z"/>
      </svg></section>
      <div class="section-head"><h2>${t("Quick services","দ্রুত পরিষেবা")}</h2></div>
      <div class="services-grid">
       ${serviceCard("officers","▥","art-office","Find an officer","Check visiting hours and room numbers.")}
       ${serviceCard("guides","▤","art-doc","Documents & schemes","Get a checklist and deadline reminders.")}
       ${serviceCard("repairs","⚒","art-repair","Village repairs","Report a problem or check progress.")}
       ${serviceCard("student","⌑","art-student","Student hub","Find courses, career guidance and books.")}
      </div>
      <div class="dashboard-grid"><section><div class="section-head"><h2>${t("Village updates","গ্রামের খবর")}</h2><button class="link-button" data-view="officers">${t("View all","সব দেখুন")}</button></div><div class="panel updates-list">
       ${notices.map((n,i)=>`<button class="update-item" data-action="notice" data-id="${esc(n.id)}"><span class="update-icon">${["◷","⌘","⌁"][i]}</span><span><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p></span></button>`).join("")}</div></section>
       <section><div class="section-head"><h2>${t("My reports","আমার রিপোর্ট")}</h2><button class="link-button" data-view="reports">${t("View all","সব দেখুন")}</button></div>
       ${first ? reportPreview(first) : `<div class="panel empty-state">No reports yet. Browse village repairs to follow an issue.</div>`}
      </section></div>`;
  }
  function serviceCard(view, icon, cls, title, detail) { return `<button class="service-card" data-view="${view}"><span class="service-art ${cls}">${icon}</span><span><strong>${esc(t(title,({ "Find an officer":"অফিসার খুঁজুন","Documents & schemes":"নথি ও প্রকল্প","Village repairs":"গ্রামের মেরামত","Student hub":"শিক্ষার্থী কর্নার"})[title]||title))}</strong><span>${esc(detail)}</span></span></button>`; }
  function reportPreview(r) { return `<button class="panel report-preview" data-action="report-detail" data-id="${esc(r.id)}" style="width:100%;text-align:left"><div class="report-top"><div><strong>${esc(r.id)} · ${esc(r.title)}</strong><p class="muted small">${esc(r.landmark)}</p></div>${statusTag(r.status)}</div><p class="muted small">${esc(r.latest || r.events[r.events.length-1][1])}</p><div class="report-progress"><span style="width:${r.status==="new"?25:r.status==="in-progress"?56:r.status==="awaiting-verification"?82:100}%"></span></div></button>`; }

  function officerById(id) { return state.officers.find(o => o.id === id); }
  function reportById(id) { return state.reports.find(r => r.id === id); }
  function guideById(id) { return state.guides.find(g => g.id === id); }
  function timeText(o) {
    if (o.status === "unavailable") return t("No visits today","আজ সাক্ষাৎ নেই");
    return `${formatTime(o.start)}–${formatTime(o.end)}`;
  }
  function formatTime(value) {
    if (!value) return "";
    const [h,m] = value.split(":").map(Number), hour = h % 12 || 12;
    return `${hour}${m ? "." + String(m).padStart(2,"0") : ""} ${h < 12 ? "am" : "pm"}`;
  }
  function officerCard(o) {
    const statusText = o.status === "meeting" ? (o.reason || "In a meeting") + (o.status==="meeting" && o.end ? ` · expected by ${formatTime(o.start)}` : "") : labelStatus(o.status);
    return `<article class="officer-card"><div class="officer-top"><div class="person"><span class="avatar">${esc(o.name.split(" ").map(x=>x[0]).slice(0,2).join(""))}</span><div><h3>${esc(o.name)}</h3><div class="muted small">${esc(o.designation)}</div></div></div>${statusTag(o.status)}</div><p><strong>${esc(o.service)}</strong></p><div class="record-meta"><span>⌖ ${esc(o.location)}</span><span>◷ ${esc(timeText(o))}</span></div><p class="small muted">${esc(statusText)} · Updated ${esc(o.updated)}</p><div class="card-actions"><button class="secondary-button" data-action="officer-detail" data-id="${esc(o.id)}">View officer</button><button class="secondary-button" data-action="follow" data-id="${esc(o.id)}">${state.followed.includes(o.id)?"Following":"Get alerts"}</button></div></article>`;
  }
  function officersPage() {
    const q = (window.officerQuery || "").toLowerCase();
    let rows = state.officers.filter(o => !q || `${o.name} ${o.service} ${o.designation} ${(o.aliases||[]).join(" ")}`.toLowerCase().includes(q));
    const filter = window.officerFilter || "all";
    if (filter === "available") rows = rows.filter(o=>o.status==="available");
    if (filter === "meeting") rows = rows.filter(o=>o.status==="meeting");
    if (filter === "unavailable") rows = rows.filter(o=>o.status==="unavailable");
    if (filter === "following") rows = rows.filter(o=>state.followed.includes(o.id));
    return `<div class="page-head"><div><h1 class="page-title">Officer directory</h1><p>Illustrative staff and schedules for the Laugram demo · Demo time 11:20 am</p></div><button class="primary-button" data-view="officer" data-role="officer">Open officer desk</button></div>
      <div class="toolbar"><input class="field" id="officer-search" value="${esc(window.officerQuery||"")}" placeholder="Search service, officer or alias" aria-label="Search officers"><div class="filter-row">${[["all","All"],["available","Available today"],["meeting","In a meeting"],["unavailable","Unavailable"],["following","Following"]].map(([id,l])=>`<button class="${filter===id?"selected":""}" data-action="officer-filter" data-filter="${id}">${l}</button>`).join("")}</div></div>
      <div class="cards-grid">${rows.length?rows.map(officerCard).join(""):`<div class="panel empty-state">No officer matches that search.</div>`}</div>`;
  }
  function guidesPage() {
    const filter = window.guideFilter || "All", q = (window.guideQuery||"").toLowerCase();
    const rows = state.guides.filter(g => (filter==="All" || (filter==="Saved"?state.savedGuides.includes(g.id):g.category===filter)) && (!q || `${g.title} ${g.description}`.toLowerCase().includes(q)));
    return `<div class="page-head"><div><h1 class="page-title">Documents & schemes</h1><p>Preparation examples only. Requirements can change; check the official source.</p></div></div>
      <div class="toolbar"><input class="field" id="guide-search" placeholder="Search certificates, scholarships…" value="${esc(window.guideQuery||"")}"><div class="filter-row">${["All","Certificates","Scholarships","Saved"].map(f=>`<button class="${filter===f?"selected":""}" data-action="guide-filter" data-filter="${f}">${f}</button>`).join("")}</div></div>
      <div class="cards-grid">${rows.map(g=>`<article class="guide-card ${g.closed?"closed":""}"><div class="officer-top"><h3>${esc(g.title)}</h3>${g.closed?'<span class="status status-meeting">Applications closed</span>':""}</div><p>${esc(g.description)}</p><div class="record-meta"><span>${g.category}</span><span>${(state.checklist[g.id]||[]).filter(Boolean).length}/${g.items.length} complete</span></div><div class="card-actions"><button class="primary-button" data-action="guide-open" data-id="${g.id}">Open checklist</button><button class="secondary-button" data-action="guide-save" data-id="${g.id}">${state.savedGuides.includes(g.id)?"Saved":"Save guide"}</button></div></article>`).join("") || '<div class="panel empty-state">No guides match your search.</div>'}</div>`;
  }
  function caseCard(r, officer=false) {
    const icon = {Water:"🚰",Road:"▰",Streetlight:"☼",Drainage:"≋",Other:"⌂"}[r.category] || "⌂";
    return `<article class="report-card"><div class="case-illustration" aria-label="${esc(r.category)} illustration">${icon}</div><div class="report-top"><div><h3>${esc(r.id)} · ${esc(r.title)}</h3><p class="muted small">⌖ ${esc(r.landmark)} · ${esc(r.team||"Team to be assigned")}</p></div>${statusTag(r.status)}</div><div class="record-meta"><span>${esc(r.category)}</span><span>${r.followers} following</span></div><div class="card-actions"><button class="secondary-button" data-action="report-detail" data-id="${esc(r.id)}">View timeline</button>${!officer && !r.mine && !state.joined.includes(r.id) && r.id==="GS-104"?'<button class="primary-button" data-action="join" data-id="GS-104">Join this report</button>':""}</div>${r.latest?`<div class="pill-note">${esc(r.latest)}</div>`:""}</article>`;
  }
  function repairsPage() {
    return `<div class="page-head"><div><h1 class="page-title">Village repairs</h1><p>See existing issues first. These sample reports are shared with the officer desk.</p></div><button class="primary-button" data-action="report-form">＋ Report a problem</button></div>
      <div class="cards-grid">${state.reports.slice().sort((a,b)=>b.id.localeCompare(a.id)).map(r=>caseCard(r)).join("")}</div>`;
  }
  function reportsPage() {
    const mine=state.reports.filter(r=>r.mine||state.joined.includes(r.id));
    return `<div class="page-head"><div><h1 class="page-title">My reports</h1><p>Reports you created or chose to follow.</p></div><button class="secondary-button" data-view="repairs">Browse village repairs</button></div>
      ${mine.length?`<div class="cards-grid">${mine.map(r=>caseCard(r)).join("")}</div>`:'<div class="panel empty-state">You have not joined any reports yet. Browse village repairs to follow an existing issue.</div>'}`;
  }
  function guideModal(id) {
    const g=guideById(id); if(!g) return;
    const checks=state.checklist[id]||[];
    const items=g.items.map((item,i)=>`<div class="check-row"><input type="checkbox" id="check-${id}-${i}" data-action="checklist" data-id="${id}" data-index="${i}" ${checks[i]?"checked":""}><label for="check-${id}-${i}">${esc(item)}</label></div>`).join("");
    showModal(g.title, `<p>${esc(g.description)}</p>${g.closed?'<p class="status status-meeting">Applications closed · 16 September 2026 · historical example</p>':""}<p class="muted small">Examples from this presentation · Progress: <strong id="guide-progress">${checks.filter(Boolean).length} of ${g.items.length} complete</strong></p><div class="guide-checks">${items}</div><p class="small muted">Never share real certificates or financial information in this demo.</p>`, `<button class="primary-button" data-action="officer-from-guide" data-id="${id}">Find the EWS desk</button>${g.link?`<a class="secondary-button" href="${esc(g.link)}" target="_blank" rel="noopener">Optional official reference ↗</a>`:""}<button class="secondary-button" data-action="guide-bengali" data-id="${id}">Show instructions in Bengali</button><button class="secondary-button" data-action="guide-save" data-id="${id}">${state.savedGuides.includes(id)?"Saved":"Save guide"}</button><button class="secondary-button" data-action="print-guide">Print checklist</button>`, true, "guide-modal");
  }
  function officerPage() {
    const tab=window.officerTab||"queue";
    const counts=["new","in-progress","awaiting-verification","resolved"].map(s=>[s,state.reports.filter(r=>r.status===s).length]);
    return `<div class="page-head"><div><h1 class="page-title">Officer desk <span class="status status-meeting">Demo mode</span></h1><p>Shared local records · No sign-in or official actions</p></div><button class="secondary-button" data-action="resident-mode">← Back to resident view</button></div>
      <div class="filter-row">${[["queue","Repair queue"],["hours","Office hours"],["briefing","Officer briefing"],["plan","Village plan"]].map(([id,n])=>`<button class="${tab===id?"selected":""}" data-action="officer-tab" data-tab="${id}">${n}</button>`).join("")}</div>
      ${tab==="queue"?queueSection(counts):tab==="hours"?hoursSection():tab==="briefing"?briefingSection():planPage(true)}`;
  }
  function queueSection(counts) {
    return `<div class="stat-row">${counts.map(([s,n])=>`<div class="metric-card">${statusTag(s)}<strong>${n}</strong><span>local cases</span></div>`).join("")}</div>
      <div class="toolbar"><input class="field" id="queue-search" placeholder="Search case number or landmark" value="${esc(window.queueQuery||"")}"><select id="queue-status"><option value="all">All statuses</option>${["new","in-progress","awaiting-verification","resolved"].map(s=>`<option value="${s}" ${(window.queueStatus||"all")===s?"selected":""}>${labelStatus(s)}</option>`).join("")}</select><select id="queue-type"><option value="all">All issue types</option>${["Water","Road","Streetlight","Drainage","Other"].map(x=>`<option ${window.queueType===x?"selected":""}>${x}</option>`).join("")}</select></div>
      <div class="cards-grid">${state.reports.filter(r=>(!window.queueQuery||`${r.id} ${r.landmark}`.toLowerCase().includes(window.queueQuery.toLowerCase()))&&((window.queueStatus||"all")==="all"||r.status===window.queueStatus)&&((window.queueType||"all")==="all"||r.category===window.queueType)).map(r=>caseCard(r,true)).join("")}</div>`;
  }
  function hoursSection() {
    const o=officerById("officer-social");
    return `<section class="panel"><div class="section-head"><h2>Office hours editor</h2><span class="status status-meeting">Demo time 11:20 am</span></div><p class="muted">Edit Arindam Roy’s current saved schedule. Followers receive one local notice on save.</p>
      <form id="hours-form" class="form-grid"><div class="form-field full"><label for="office-search">Officer</label><input id="office-search" class="field" value="${esc(o.name)}" readonly></div>
      <div class="form-field"><label for="hours-status">Status</label><select id="hours-status"><option value="meeting" ${o.status==="meeting"?"selected":""}>In a meeting</option><option value="available" ${o.status==="available"?"selected":""}>Available today</option><option value="unavailable" ${o.status==="unavailable"?"selected":""}>Unavailable today</option></select></div>
      <div class="form-field"><label for="hours-reason">Reason / update</label><input id="hours-reason" class="field" value="${esc(o.reason||"Meeting running late")}"></div>
      <div class="form-field"><label for="hours-start">Visiting start</label><input id="hours-start" class="field" type="time" value="${esc(o.start)}"></div><div class="form-field"><label for="hours-end">Visiting end</label><input id="hours-end" class="field" type="time" value="${esc(o.end)}"></div>
      <div class="form-field full"><label for="hours-preview">Resident alert preview</label><div class="pill-note" id="hours-preview">Arindam Roy’s hours have changed. Please check the latest time before travelling.</div></div>
      <div class="form-field full card-actions"><button type="button" class="secondary-button" data-action="meeting-extended">Meeting extended · 3–4 pm</button><button class="primary-button">Save schedule</button></div></form></section>`;
  }
  function briefingSection() {
    const total=[124,86,65,37].reduce((a,b)=>a+b,0);
    const camp=state.camp;
    return `<div class="student-grid">
      <article class="panel"><span class="status status-meeting">Fictional pitch example</span><h2>What changed in the circular?</h2><p>Previous annual income limit <s>₹2 lakh</s> → revised <strong style="color:var(--green)">₹3 lakh</strong></p><p><strong>230</strong> potential matches for review</p><p class="small muted">The officer must check the current rule. No individual income details are shown.</p><div class="card-actions"><button class="secondary-button" data-action="compare-rules">Compare rules</button><button class="primary-button" data-action="review-list">Prepare review list</button></div></article>
      <article class="panel"><span class="status status-meeting">Operational question</span><h2>Where is the delay?</h2><p>Example application: <strong>21 days</strong> total · <strong>16 days</strong> in field verification.</p><div class="range-bar"><span style="width:76%;background:#16845e"></span><span style="width:24%;background:#e8ad52"></span></div><div class="record-meta"><span>16 days · field checks</span><span>5 days · other steps</span></div><p>Could a second verification team reduce the wait?</p><button class="secondary-button" data-action="briefing-note">Save discussion note</button></article>
      <article class="panel"><h2>Should the office come to Laugram?</h2><p><strong>${total}</strong> fictional service requests</p>${[["EWS enquiries",124],["Pension enquiries",86],["Income certificates",65],["Other requests",37]].map(([n,v])=>`<div class="record-meta" style="justify-content:space-between;margin:9px 0"><span>${n}</span><strong>${v}</strong></div><div class="range-bar"><span style="width:${v/1.24}%;background:#16845e"></span></div>`).join("")}<div class="card-actions"><button class="primary-button" data-action="camp-open">${camp?"Edit camp draft":"Propose one-day service camp"}</button>${camp?'<button class="danger-button" data-action="camp-remove">Remove draft</button>':""}</div>${camp?`<div class="pill-note">Draft: ${esc(camp.date||"Date not set")} · ${camp.total} requests · ${esc(camp.services.join(", "))}</div>`:""}</article>
      <article class="panel"><h2>Sample workload split</h2><p>25 home visits · fictional allocation</p><div class="form-grid"><label class="form-field">Team A visits<input class="field" id="split-a" type="number" min="0" max="25" value="${state.teamSplit.a}"></label><label class="form-field">Team B visits<input class="field" id="split-b" type="number" min="0" max="25" value="${state.teamSplit.b}"></label></div><div class="pill-note" id="split-total">Total: ${state.teamSplit.a+state.teamSplit.b} / 25</div><button class="primary-button" data-action="save-split">Save allocation</button></article>
      </div>`;
  }
  function planPage(inOfficer=false) {
    const b=state.budget, sum=Number(b.water)+Number(b.road)+Number(b.drainage), over=sum>500000;
    const place=state.selectedMap, period=state.mapPeriod;
    const details={
      road:{title:"School Road",evidence:period===10?"Repairs recorded: 2016, 2018, 2019, 2021, 2023 and 2025 (6 in ten years).":"Repairs recorded: 2021, 2023 and 2025 (3 in five years).",action:"Compare rebuilding against another patch.",team:"Rural Roads engineering team"},
      drain:{title:"South Lane",evidence:period===10?"Flooding recorded in 2017, 2020, 2022 and 2025 (4 incidents).":"Flooding recorded in 2022 and 2025 (2 incidents).",action:"Open GS-101, assign drainage team and set inspection due Friday.",team:"Drainage team"},
      water:{title:"East water point",evidence:"85 households currently walk 2 km for water. The site still needs inspection.",action:"Assess whether a nearer water point is feasible.",team:"Public Health Engineering"}
    }[place];
    return `<div class="page-head"><div><h1 class="page-title">Village plan</h1><p>Illustrative Laugram blueprint · No live map or routing service</p></div>${inOfficer?'<span class="status status-meeting">Officer desk demo</span>':""}</div>
      <div class="map-layout"><section class="panel"><div class="section-head"><h2>Village blueprint</h2><div class="filter-row"><button data-action="map-period" data-period="10" class="${period===10?"selected":""}">2016–2025</button><button data-action="map-period" data-period="5" class="${period===5?"selected":""}">2021–2025</button></div></div>
      <div class="village-map"><svg viewBox="0 0 700 350" role="img" aria-label="Illustrated map of Laugram"><rect width="700" height="350" fill="#e6f0dc"/><path d="M0 100Q120 40 220 95t220-5q130-50 260 10v250H0z" fill="#bdd8ad"/><path d="M0 265Q135 224 285 276t415-4v78H0z" fill="#91bf82"/><path d="M70 350 280 0M0 210 700 195M420 350 450 0" fill="none" stroke="#d7c5a1" stroke-width="26"/><path d="M0 210 700 195" stroke="#f4ead2" stroke-width="3"/><ellipse cx="565" cy="80" rx="74" ry="36" fill="#79b8ad"/><path d="M65 118h86v53H65z" fill="#fffaf0" stroke="#ac6348" stroke-width="5"/><path d="m55 121 53-45 54 45" fill="#b97150"/><text x="79" y="153" font-size="13" fill="#103c30">School</text><path d="M300 245h85v56h-85z" fill="#fffaf0" stroke="#ac6348" stroke-width="5"/><path d="m290 246 52-45 54 45" fill="#b97150"/><text x="306" y="279" font-size="12" fill="#103c30">Panchayat</text><path d="M165 296q40-20 75 0t70 0" fill="none" stroke="#648fbc" stroke-width="7"/><text x="465" y="87" font-size="13" fill="#103c30">Pond</text>
      ${mapMarker(200,190,"road","#cb554b","School Road")}${mapMarker(460,205,"drain","#db9a2c","South Lane")}${mapMarker(578,136,"water","#4a85c7","East water point")}
      <g fill="#b96f48"><path d="m510 276 22-18 25 18v22h-47z"/><path d="m560 280 19-16 22 16v20h-41z"/><path d="m180 80 20-16 22 16v19h-42z"/></g><text x="463" y="329" font-size="11" fill="#476553">━━ roads   ━━ drainage channel</text></svg></div>
      <div class="map-actions"><button class="secondary-button" data-action="map-select" data-map="road">● School Road</button><button class="secondary-button" data-action="map-select" data-map="water">● East water point</button><button class="secondary-button" data-action="map-select" data-map="drain">● South Lane</button></div></section>
      <section class="panel"><span class="status status-in-progress">${period===10?"2016–2025":"2021–2025"} · rule-based evidence</span><h2>${details.title}</h2><p>${details.evidence}</p><div class="pill-note"><strong>Suggested action</strong><br>${details.action}</div><p class="small muted">Responsible team: ${details.team}</p><p class="small muted">Recommendations are based on the sample records listed above and need local verification.</p>${place==="drain"?'<div class="card-actions"><button class="secondary-button" data-action="report-detail" data-id="GS-101">Open GS-101</button><button class="secondary-button" data-action="inspection-friday">Set inspection due Friday</button></div>':""}</section></div>
      <section class="panel" style="margin-top:16px"><div class="section-head"><div><h2>Sample works budget</h2><p class="muted">₹5,00,000 total · Not a payment or funding action</p></div><button class="secondary-button" data-action="budget-compare">Compare with saved plan</button></div>
      <div class="budget-inputs">${[["water","Water",b.water,"#4388c9"],["road","Road",b.road,"#36a06d"],["drainage","Drainage",b.drainage,"#e1a943"]].map(([id,name,v])=>`<label>${name} allocation (₹)<input class="field budget-input" data-budget="${id}" type="number" min="0" value="${esc(v)}"></label>`).join("")}</div>
      <div class="range-bar" style="margin-top:14px"><span style="width:${Math.min(100,Number(b.water)/5000)}%;background:#4388c9"></span><span style="width:${Math.min(100,Number(b.road)/5000)}%;background:#36a06d"></span><span style="width:${Math.min(100,Number(b.drainage)/5000)}%;background:#e1a943"></span></div>
      <div id="budget-state" class="budget-state ${over?"over":""}">Allocated ${money(sum)} · ${over?`Over budget by ${money(sum-500000)}`:`Remaining ${money(500000-sum)}`}</div>
      <div class="card-actions"><button class="primary-button" data-action="budget-save" ${over?"disabled":""}>Save plan</button><button class="secondary-button" data-action="budget-restore">Restore suggested amounts</button></div></section>`;
  }
  function mapMarker(x,y,id,color,label){return `<g role="button" tabindex="0" aria-label="Select ${label}" data-action="map-select" data-map="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="18" fill="${color}" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/></g>`}
  function money(n){return "₹"+Number(n||0).toLocaleString("en-IN");}
  function studentPage() {
    const classNum=Number(state.studentClass), interest=state.interest;
    const opportunity=classNum===8?`<strong>NMMS scholarship exam</strong><p>Historical example for Class 8 · Applications closed 16 September 2026.</p><p>Check school type, marks and family income. The authority decides eligibility.</p><button class="secondary-button" data-action="guide-open" data-id="guide-nmms">Open eligibility guide</button><button class="secondary-button" data-action="student-reminder">Watch for future notices</button>`:
      interest==="Healthcare"?`<strong>Community health workshop</strong><p>Sample weekend workshop for Classes 9–12. Contact: class teacher.</p><p>Why this matches: your class and healthcare interest.</p><button class="secondary-button" data-action="student-save">Save opportunity</button>`:
      interest==="Teaching"?`<strong>Reading club volunteer</strong><p>Help younger students with reading at Laugram school.</p><p>Why this matches: your class and interest in teaching.</p><button class="secondary-button" data-action="student-save">Save opportunity</button>`:
      `<strong>Free weekend Python course</strong><p>At Laugram school · Sample deadline: 15 July · Contact: class teacher.</p><p>Why this matches: Class ${classNum} and your interest in coding.</p><p><strong>Apply through your school</strong> · This demo does not submit applications.</p><button class="secondary-button" data-action="student-save">Save opportunity</button><button class="secondary-button" data-action="student-reminder">Set local reminder</button>`;
    const career=interest==="Healthcare"?["Explore biology and health science","Learn about nursing and community health","Compare training routes after Class 12"]:interest==="Teaching"?["Help a younger learner with one lesson","Explore subjects you enjoy","Compare teacher training paths after Class 12"]:["Class 10: build a calculator in Python","Classes 11–12: explore maths, computer science and a school website project","After Class 12: compare BTech and BCA by content, fees and entry requirements"];
    return `<div class="page-head"><div><h1 class="page-title">Student hub</h1><p>Welcome, Riya · Fictional student profile</p></div><div class="student-controls"><label>Class <select id="student-class">${[6,7,8,9,10,11,12].map(n=>`<option ${n===classNum?"selected":""}>${n}</option>`).join("")}</select></label><label>Interest <select id="student-interest">${["Software engineering","Healthcare","Teaching"].map(n=>`<option ${n===interest?"selected":""}>${n}</option>`).join("")}</select></label></div></div>
      <div class="student-grid"><article class="student-card"><h2>Opportunity finder</h2>${opportunity}</article><article class="student-card"><h2>Career roadmap</h2><p>How can I explore ${esc(interest.toLowerCase())}?</p>${career.map((step,i)=>`<div class="check-row"><input type="checkbox" data-action="career-check" data-career="${esc(interest)}" data-index="${i}" ${(state.careerProgress[interest]||[])[i]?"checked":""}><label>${esc(step)}</label></div>`).join("")}</article>
      <article class="student-card"><h2>Education facilities</h2><p>What if Riya has no computer to practise on?</p><p><strong>348 students</strong> may need access · nearest centre is <strong>12 km</strong> away.</p><div class="pill-note">Shared computer lab proposal · Status: <strong>${esc(state.labProposal)}</strong></div>${state.role==="officer"?'<button class="primary-button" data-action="lab-review">Mark proposal Under review</button>':""}</article>
      <article class="student-card"><h2>Book sharing</h2><p class="muted">Collection at Laugram school library · No contact or home address required.</p><div class="toolbar"><input class="field" id="book-search" placeholder="Search books"></div>${state.books.map(b=>`<div class="book-row"><span><strong>${esc(b.title)}</strong><br><span class="muted small">Class ${b.class} · ${esc(b.subject)} · ${b.stock} available</span></span><button class="${state.reservations.includes(b.id)?"secondary-button":"primary-button"}" data-action="${state.reservations.includes(b.id)?"book-cancel":"book-request"}" data-id="${b.id}" ${b.stock===0&&!state.reservations.includes(b.id)?"disabled":""}>${state.reservations.includes(b.id)?"Cancel request":"Request a copy"}</button></div>`).join("")}<button class="secondary-button" data-action="book-donate">Donate a book</button></article></div>`;
  }
  function showModal(title, body, actions="", wide=false, id="dialog") {
    const root=$("#modal-root");
    root.innerHTML=`<div class="modal-backdrop" data-action="backdrop-close"><section class="modal ${wide?"wide":""}" role="dialog" aria-modal="true" aria-labelledby="modal-title" id="${esc(id)}" tabindex="-1"><div class="modal-head"><h2 id="modal-title">${esc(title)}</h2><button class="close-button" data-action="modal-close" aria-label="Close dialog">×</button></div><div class="modal-content">${body}</div>${actions?`<div class="modal-actions">${actions}</div>`:""}</section></div>`;
    const modal=$(".modal",root); modal.focus(); root.dataset.returnFocus=document.activeElement ? document.activeElement.tagName : "";
  }
  function closeModal() { $("#modal-root").innerHTML=""; }
  function officerModal(id) {
    const o=officerById(id); if(!o)return;
    const greeting=o.id==="officer-social"&&o.status==="meeting"
      ? `Arindam Roy is in a meeting. You can visit today from ${formatTime(o.start)} to ${formatTime(o.end)}.`
      : `${o.service}: ${o.name} is ${labelStatus(o.status).toLowerCase()}.${o.status==="unavailable"?" Please confirm with the office before travelling.":` Visit ${o.location} during ${timeText(o)}.`}`;
    state.lastContext={type:"officer",id:o.id}; persist();
    showModal(o.name,`<div class="person"><span class="avatar">${esc(o.name.split(" ").map(x=>x[0]).slice(0,2).join(""))}</span><div><strong>${esc(o.designation)}</strong><div>${esc(o.service)}</div></div></div><p>${esc(o.location)}</p><p>${statusTag(o.status)} ${o.status==="unavailable"?"":`<strong>${esc(timeText(o))}</strong>`}</p><p class="muted">${esc(greeting)}</p><p class="small muted">Last update ${esc(o.updated)} · Illustrative local record</p>`,`<button class="primary-button" data-action="officer-detail" data-id="${esc(id)}">Refresh details</button><button class="secondary-button" data-action="guide-open" data-id="${o.id==="officer-income"?"guide-income":"guide-ews"}">Document checklist</button><button class="secondary-button" data-action="follow" data-id="${esc(id)}">${state.followed.includes(id)?"Following":"Get alerts"}</button>`);
  }
  function reportModal(id) {
    const r=reportById(id); if(!r)return;
    state.lastContext={type:"report",id}; persist();
    const timeline=(r.events||[]).map(([time,text])=>`<div class="timeline-item"><strong>${esc(time)}</strong><p>${esc(text)}</p></div>`).join("");
    let actions="";
    if(r.status==="awaiting-verification") actions=`<button class="primary-button" data-action="resolve" data-id="${esc(id)}">Yes, it’s fixed</button><button class="secondary-button" data-action="reopen" data-id="${esc(id)}">No, reopen report</button>`;
    else if(r.status==="resolved") actions=`<button class="secondary-button" data-action="reopen" data-id="${esc(id)}">Reopen report</button>`;
    else if(id==="GS-104"&&!r.mine&&!state.joined.includes(id)) actions=`<button class="primary-button" data-action="join" data-id="${esc(id)}">Join GS-104</button><button class="secondary-button" data-action="report-form">Report separately</button>`;
    if(state.role==="officer") {
      if(r.status==="new") actions+=`<button class="primary-button" data-action="assign-team" data-id="${esc(id)}">Assign team</button>`;
      if(r.status==="in-progress") actions+=`<button class="secondary-button" data-action="post-update" data-id="${esc(id)}">Post an update</button><button class="primary-button" data-action="complete-work" data-id="${esc(id)}">${id==="GS-104"?"Use sample repair update":"Mark work complete"}</button>`;
    }
    showModal(`${r.id} · ${r.title}`,`<div class="case-illustration">${{Water:"🚰",Road:"▰",Streetlight:"☼",Drainage:"≋"}[r.category]||"⌂"}</div><div class="record-meta"><span>${esc(r.category)}</span><span>⌖ ${esc(r.landmark)}</span><span>${r.followers} residents following</span></div><p>${statusTag(r.status)} · ${esc(r.team||"Team not assigned")}</p>${r.latest?`<div class="pill-note">${esc(r.latest)}</div>`:""}<div class="timeline">${timeline||'<p class="muted">No timeline updates yet.</p>'}</div>${r.status==="awaiting-verification"?'<p><strong>Is water flowing again?</strong> Confirm the work or reopen the report.</p>':""}`,actions,true);
  }
  function reportForm() {
    showModal("Report a village problem",`<form id="report-form" class="form-grid">
      <label class="form-field">Issue type<select id="report-category" required><option value="">Choose one</option><option>Road</option><option>Water</option><option>Streetlight</option><option>Drainage</option><option>Other</option></select></label>
      <label class="form-field">Local landmark<input class="field" id="report-landmark" required maxlength="100" placeholder="e.g. near Laugram school"><button class="text-button" type="button" data-action="sample-location">Use sample location</button></label>
      <label class="form-field full">Short description<textarea id="report-description" required maxlength="400" placeholder="Describe the issue"></textarea></label>
      <div class="form-field full"><button type="button" class="secondary-button" data-action="voice-report">Try Bengali voice sample</button><span id="voice-meaning" class="small muted"></span></div>
      <label class="form-field full">Optional photo (JPEG, PNG or WebP, max 2 MB)<input type="file" id="report-photo" accept="image/jpeg,image/png,image/webp"><span id="photo-preview" class="small muted"></span></label>
      <div id="duplicate-case" class="form-field full"></div><div class="form-field full"><button class="primary-button">Check and submit report</button></div></form>`, "", true,"report-dialog");
  }
  function joinCase(id) {
    const r=reportById(id); if(!r||state.joined.includes(id)||r.mine){closeModal();toast("You are already following this report.");return;}
    state.joined.push(id); r.followers+=1; r.events.push(["Now","A Laugram resident joined this report."]); persist(); closeModal(); render(); toast(`You are now following ${id}.`);
  }
  function normalize(q) {
    return String(q||"").normalize("NFKC").toLowerCase().replace(/e\.?\s*w\.?\s*s\.?/g,"ews").replace(/b\.?\s*d\.?\s*o\.?/g,"bdo").replace(/s\.?\s*d\.?\s*o\.?/g,"sdo").replace(/certifcate/g,"certificate").replace(/departmant/g,"department").replace(/scholership/g,"scholarship").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  }
  function lookup(query) {
    const q=normalize(query), compact=q.replace(/\s/g,"");
    const reportId=compact.match(/gs\d{3}/i);
    if(reportId) { const id=reportId[0].toUpperCase().replace(/^GS/,"GS-"); const r=reportById(id); return r?{kind:"report",record:r}: {kind:"none",message:`No matching local case exists for ${id}.`}; }
    if(/which floor|what floor|floor|where is the office|room number|কোন তলা|কোন ঘর/.test(q)) {
      if(state.lastContext&&state.lastContext.type==="officer") return {kind:"followup",record:officerById(state.lastContext.id),message:`${officerById(state.lastContext.id).floor}, ${officerById(state.lastContext.id).room}, ${officerById(state.lastContext.id).location.split(",")[0]}.`};
      return {kind:"none",message:"Which department’s office do you mean? Try EWS department, BDO or Social Welfare."};
    }
    if(/fixed|flowing|reopen|সমাধান|জল উঠছে/.test(q)&&state.lastContext&&state.lastContext.type==="report") return {kind:"report",record:reportById(state.lastContext.id)};
    if(/paper|document|checklist|apply|কাগজ|সার্টিফিকেট/.test(q)) return {kind:"guide",record:guideById(/income/.test(q)?"guide-income":/scholar|বৃত্তি|nmms/.test(q)?"guide-nmms":"guide-ews")};
    if(/broken pump|hand pump|পাম্প|টিউবওয়েল|water problem/.test(q)) return {kind:"report",record:reportById("GS-104")};
    if(/pothole|road damaged|রাস্তায় গর্ত/.test(q)) return {kind:"report",record:reportById("GS-103")};
    if(/maths book|book|বই/.test(q)) return {kind:"page",view:"student",message:"Opening book sharing in the Student hub."};
    if(/coding|python|learn coding/.test(q)) return {kind:"page",view:"student",message:"Riya’s sample Python opportunity is in the Student hub."};
    if(/scholar|বৃত্তি|nmms/.test(q)) return {kind:"guide",record:guideById("guide-nmms")};
    if(/ration/.test(q)) return {kind:"officer",record:officerById("officer-food")};
    if(/land record|land office|জমি/.test(q)) return {kind:"officer",record:officerById("officer-land")};
    const candidates=state.officers.filter(o=>normalize(`${o.name} ${o.service} ${(o.aliases||[]).join(" ")}`).includes(q)||q.split(" ").some(word=>word.length>2&&normalize(`${o.name} ${o.service} ${(o.aliases||[]).join(" ")}`).includes(word)));
    if(/priya$/.test(q)) return {kind:"ambiguous",records:[officerById("officer-ews"),officerById("officer-education")]};
    if(candidates.length) return {kind:"officer",record:candidates[0]};
    if(/office/.test(q)&&!q.includes("ews"))return {kind:"none",message:"Which department do you need? Try EWS, BDO or Social Welfare."};
    return {kind:"none",message:"I couldn’t find that in this demo. Would you like to find an officer, check documents or report a repair?"};
  }
  function assistantAnswer(query, append=true) {
    const result=lookup(query);
    let html="";
    if(result.kind==="officer") {
      const o=result.record; state.lastContext={type:"officer",id:o.id};
      const message=o.id==="officer-social"&&o.status==="meeting"
        ? `${o.name} is in a meeting. ${o.reason||"Please check the latest schedule."} Today you can visit ${formatTime(o.start)}–${formatTime(o.end)}.`
        : o.status==="unavailable" ? `${o.name} is unavailable today. Please confirm with the office before travelling.`
        : `For this demo, visit ${o.service} in ${o.location}. ${o.name} is ${labelStatus(o.status).toLowerCase()} from ${formatTime(o.start)} to ${formatTime(o.end)} today.`;
      html=`<div class="bubble">${esc(message)}<div class="pill-note"><strong>${esc(o.name)}</strong> · ${esc(o.designation)}<br>${esc(o.location)}<br>Visiting: ${esc(timeText(o))}<br><span class="small">Last update: ${esc(o.updated)}</span><div class="card-actions"><button class="secondary-button" data-action="officer-detail" data-id="${esc(o.id)}">View officer</button><button class="secondary-button" data-action="guide-open" data-id="${o.id==="officer-income"?"guide-income":"guide-ews"}">Document checklist</button><button class="secondary-button" data-action="follow" data-id="${esc(o.id)}">Get alerts</button></div></div></div>`;
    } else if(result.kind==="report") {
      const r=result.record; state.lastContext={type:"report",id:r.id};
      html=`<div class="bubble">${esc(r.id)} · ${esc(r.title)} · ${labelStatus(r.status)}<br>${esc(r.landmark)} · ${r.followers} neighbours following<div class="card-actions"><button class="secondary-button" data-action="report-detail" data-id="${esc(r.id)}">View report</button>${r.id==="GS-104"&&!r.mine&&!state.joined.includes(r.id)?'<button class="primary-button" data-action="join" data-id="GS-104">Join GS-104</button>':""}<button class="secondary-button" data-action="report-form">Report separately</button></div></div></div>`;
    } else if(result.kind==="guide") {
      html=`<div class="bubble">${esc(result.record.description)}<div class="card-actions"><button class="primary-button" data-action="guide-open" data-id="${result.record.id}">Open ${esc(result.record.title)}</button></div></div>`;
    } else if(result.kind==="followup") html=`<div class="bubble">${esc(result.message)}</div>`;
    else if(result.kind==="ambiguous") html=`<div class="bubble">Did you mean Priya Mukherjee in EWS or Priya Das in Education?<div class="card-actions">${result.records.map(o=>`<button class="secondary-button" data-action="officer-detail" data-id="${o.id}">${esc(o.name)} · ${esc(o.service)}</button>`).join("")}</div></div>`;
    else if(result.kind==="page") { html=`<div class="bubble">${esc(result.message)}<div class="card-actions"><button class="primary-button" data-view="${result.view}">Open Student hub</button></div></div>`; }
    else html=`<div class="bubble">${esc(result.message)}<div class="card-actions"><button class="secondary-button" data-view="officers">Find an officer</button><button class="secondary-button" data-view="guides">Check documents</button><button class="secondary-button" data-view="repairs">Report a repair</button></div></div>`;
    if(append) {
      assistantHistory.push(`<div class="bubble user">${esc(query)}</div>${html}`);
      if(assistantHistory.length>20) assistantHistory=assistantHistory.slice(-20);
      renderAssistant();
    }
    persist();
  }
  function renderAssistant() {
    $("#assistant-root").innerHTML=`<section class="assistant-panel" aria-label="GramSeva assistant"><header class="assistant-head"><div><strong>✦ GramSeva AI</strong><div class="small muted">Local demo assistant · English / বাংলা</div></div><button class="close-button" data-action="assistant-close" aria-label="Close assistant">×</button></header><div class="assistant-body" id="assistant-body">${assistantHistory.join("")||'<div class="bubble">Ask about an office, a document checklist or a village repair.</div>'}</div><form class="assistant-compose" id="assistant-form"><input class="field" id="assistant-query" aria-label="Ask a follow-up question" placeholder="Ask a follow-up…"><button class="primary-button">Send</button></form><button class="text-button no-print" data-action="assistant-clear">Clear conversation</button></section>`;
    const body=$("#assistant-body");body.scrollTop=body.scrollHeight;
  }
  function searchSuggestions(query) {
    const root=$("#search-suggestions"); if(!root)return;
    const q=normalize(query);
    if(!q){root.innerHTML="";return;}
    const options=[
      ...state.officers.map(o=>({text:o.service,sub:o.name,kind:"assistant",query:o.service})),
      ...state.reports.map(r=>({text:`${r.id} · ${r.title}`,sub:r.landmark,kind:"assistant",query:r.id})),
      ...state.guides.map(g=>({text:g.title,sub:"Document checklist",kind:"guide",query:g.id}))
    ].filter(x=>normalize(`${x.text} ${x.sub}`).includes(q)||normalize(x.text).split(" ").some(w=>w.length>2&&q.includes(w))).slice(0,5);
    root.innerHTML=options.map((x,i)=>`<button class="suggestion-option" data-action="${x.kind==="guide"?"guide-open":"assistant-query"}" data-id="${esc(x.query)}" data-index="${i}"><strong>${esc(x.text)}</strong><span>${esc(x.sub)}</span></button>`).join("");
    root.classList.toggle("visible",options.length>0);
  }
  function showNotices() {
    const all=state.notices.filter(n=>state.noticesFilter==="all"||!n.read);
    const existing=$(".notice-panel");if(existing){existing.remove();return;}
    const node=document.createElement("section");node.className="notice-panel";node.setAttribute("aria-label","Notifications");
    node.innerHTML=`<header><h2>Notifications</h2><button class="text-button" data-action="mark-all-read">Mark all as read</button></header><div class="filter-row" style="padding:10px 14px"><button data-action="notice-filter" data-filter="all" class="${state.noticesFilter==="all"?"selected":""}">All</button><button data-action="notice-filter" data-filter="unread" class="${state.noticesFilter==="unread"?"selected":""}">Unread</button></div>${all.map(n=>`<button class="notification-item ${n.read?"":"unread"}" data-action="notice" data-id="${esc(n.id)}"><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p></button>`).join("")||'<div class="empty-state">No unread notices.</div>'}`;
    document.body.appendChild(node);
  }
  function openNotice(id) {
    const n=state.notices.find(x=>x.id===id);if(!n)return;
    n.read=true;persist();$(".notice-panel")?.remove();nav();
    if(n.ref.startsWith("officer-")) officerModal(n.ref);
    else if(n.ref.startsWith("GS-")) reportModal(n.ref);
    else if(n.ref.startsWith("guide-")) guideModal(n.ref);
    else navigate("student");
  }
  function addNotice(title,body,ref) {
    const id="notice-"+Date.now();
    state.notices.unshift({id,title,body,ref,read:false});
  }
  function addEvent(report, text, time="Now") {
    report.events.push([time,text]); report.latest=text;
  }

  document.addEventListener("click", event => {
    const target=event.target.closest("[data-view],[data-action],[data-query]");
    if(!target) return;
    if(target.dataset.query){event.preventDefault();$("#home-query").value=target.dataset.query;runQuery(target.dataset.query);return;}
    if(target.dataset.view){event.preventDefault();if(target.dataset.role==="officer"){state.role="officer";window.officerTab="queue";}else if(target.dataset.view==="officer"){state.role="officer";window.officerTab="queue";}navigate(target.dataset.view);return;}
    const action=target.dataset.action, id=target.dataset.id;
    if(action==="about"){showModal("About this demo","<p>GramSeva AI is a local, offline presentation prototype for Laugram, Bankura.</p><p>All people, schedules, notices, service requests and planning figures are fictional examples stored in this browser only. No official application, payment, notification or message is sent.</p><p>Presenter: <strong>Koushik Hazra</strong><br>Information Technology<br>Jalpaiguri Government Engineering College<br>Seva First Innovation Challenge 2026 · Village category</p>");}
    else if(action==="officer-detail") officerModal(id);
    else if(action==="report-detail") reportModal(id);
    else if(action==="guide-open") guideModal(id);
    else if(action==="modal-close") closeModal();
    else if(action==="backdrop-close"&&event.target===target) closeModal();
    else if(action==="report-form") reportForm();
    else if(action==="join") joinCase(id);
    else if(action==="follow"){
      if(state.followed.includes(id)){state.followed=state.followed.filter(x=>x!==id);toast("Alerts turned off for this officer.");}
      else {state.followed.push(id);toast("Local alerts enabled.");}
      persist();closeModal();render();
    } else if(action==="guide-save"){
      if(state.savedGuides.includes(id))state.savedGuides=state.savedGuides.filter(x=>x!==id);else state.savedGuides.push(id);
      persist(); if($("#guide-modal"))guideModal(id);else render();
    } else if(action==="officer-from-guide"){closeModal();navigate("officers");setTimeout(()=>officerModal("officer-ews"),0);}
    else if(action==="guide-bengali"){toast("বাংলা নির্দেশনা: উদাহরণ নথিগুলি প্রস্তুত করুন এবং বর্তমান সরকারি নিয়ম যাচাই করুন।");}
    else if(action==="print-guide")window.print();
    else if(action==="assistant-close")$("#assistant-root").innerHTML="";
    else if(action==="assistant-clear"){assistantHistory=[];renderAssistant();}
    else if(action==="assistant-query"){runQuery(id);}
    else if(action==="notice")openNotice(id);
    else if(action==="mark-all-read"){state.notices.forEach(n=>n.read=true);persist();$(".notice-panel")?.remove();nav();toast("All notices marked as read.");}
    else if(action==="notice-filter"){state.noticesFilter=target.dataset.filter;persist();$(".notice-panel")?.remove();showNotices();}
    else if(action==="officer-filter"){window.officerFilter=target.dataset.filter;render();}
    else if(action==="guide-filter"){window.guideFilter=target.dataset.filter;render();}
    else if(action==="officer-tab"){window.officerTab=target.dataset.tab;state.role="officer";persist();render();}
    else if(action==="resident-mode"){state.role="resident";closeModal();navigate("home");}
    else if(action==="meeting-extended"){ $("#hours-start").value="15:00";$("#hours-end").value="16:00";$("#hours-reason").value="Meeting extended";$("#hours-preview").textContent="Arindam Roy’s meeting is extended. Please visit from 3 pm to 4 pm today."; }
    else if(action==="complete-work"){
      const r=reportById(id);if(r&&r.status==="in-progress"){r.status="awaiting-verification";addEvent(r,id==="GS-104"?"The technician replaced the seal and tested the hand pump.":"Work marked complete; please verify the repair.",id==="GS-104"?"11:40 am":"Now");persist();reportModal(id);toast("Work complete. Resident verification is next.");}
    } else if(action==="assign-team"){
      const r=reportById(id);showModal(`Assign a team · ${id}`,`<form id="assign-form" data-id="${esc(id)}" class="form-grid"><label class="form-field full">Team<select id="assign-team">${DATA.teams.map(x=>`<option ${r.team===x?"selected":""}>${esc(x)}</option>`).join("")}</select></label><label class="form-field full">Expected visit note<textarea id="assign-note" required>We’ll visit the reported location soon.</textarea></label><button class="primary-button">Assign team</button></form>`);}
    else if(action==="post-update"){showModal(`Post an update · ${id}`,`<form id="update-form" data-id="${esc(id)}" class="update-form"><label class="form-field">Resident update<textarea id="update-text" required maxlength="240" placeholder="Write a brief status update"></textarea></label><button class="primary-button">Post update</button></form>`);}
    else if(action==="resolve"){
      const r=reportById(id);if(r.status!=="resolved"){r.status="resolved";addEvent(r,"Resident confirmed the repair is fixed.");persist();reportModal(id);toast(`${id} marked resolved.`);}
    } else if(action==="reopen"){showModal(`Reopen ${id}`,`<form id="reopen-form" data-id="${esc(id)}" class="update-form"><p>Tell the repair team what still needs attention.</p><label class="form-field">Reason<textarea id="reopen-reason" required minlength="4" maxlength="240" placeholder="e.g. Water still isn’t flowing"></textarea></label><button class="primary-button">Reopen report</button></form>`);}
    else if(action==="voice"||action==="voice-report"){voiceSample(action==="voice-report");}
    else if(action==="sample-location"){const l=$("#report-landmark");if(l)l.value="Near Laugram school";}
    else if(action==="report-bengali"){const d=$("#report-description");if(d)d.value="টিউবওয়েলে জল উঠছে না।";}
    else if(action==="map-period"){state.mapPeriod=Number(target.dataset.period);persist();render();}
    else if(action==="map-select"){state.selectedMap=target.dataset.map;persist();render();}
    else if(action==="budget-save"){saveBudget();}
    else if(action==="budget-restore"){state.budget={water:220000,road:200000,drainage:80000};persist();render();}
    else if(action==="budget-compare"){showModal("Compare with saved plan",`<div class="two-col"><div><h3>Saved</h3><p>Water ${money(state.savedBudget.water)}</p><p>Road ${money(state.savedBudget.road)}</p><p>Drainage ${money(state.savedBudget.drainage)}</p><strong>Total ${money(Object.values(state.savedBudget).reduce((a,b)=>a+Number(b),0))}</strong></div><div><h3>Current draft</h3><p>Water ${money(state.budget.water)}</p><p>Road ${money(state.budget.road)}</p><p>Drainage ${money(state.budget.drainage)}</p><strong>Total ${money(Object.values(state.budget).reduce((a,b)=>a+Number(b),0))}</strong></div></div>`);}
    else if(action==="compare-rules"){showModal("Compare sample rules",'<div class="two-col"><div class="panel"><h3>Previous example</h3><p>Annual income limit: ₹2 lakh</p></div><div class="panel"><h3>Revised example</h3><p>Annual income limit: <strong>₹3 lakh</strong></p></div></div><p>230 residents are a potential group for review, not confirmed eligible applicants. The officer must verify the rule and each case.</p>');}
    else if(action==="review-list"){showModal("Potential matches for review",`<p>Anonymous sample case IDs only. No personal or financial details.</p>${state.reviewCases.map((x,i)=>`<div class="book-row"><strong>${x}</strong><span class="status status-${i===0?"resolved":"new"}">${i===0?"Reviewed":"Needs review"}</span>${i?`<button class="secondary-button" data-action="review-case" data-id="${x}">Mark reviewed</button>`:""}</div>`).join("")}<div class="card-actions"><button class="primary-button" data-action="save-outreach">Save draft outreach plan</button></div>`);}
    else if(action==="review-case"){state.reviewCases=state.reviewCases.filter(x=>x!==id);persist();showModal("Potential matches for review",`<p>${esc(id)} marked reviewed in this local sample.</p><p>Other anonymous cases: ${state.reviewCases.map(esc).join(", ")||"None remaining"}</p><button class="primary-button" data-action="save-outreach">Save draft outreach plan</button>`);}
    else if(action==="save-outreach"){persist();toast("Outreach plan saved as a local draft; no messages sent.");}
    else if(action==="briefing-note")toast("Discussion note saved locally.");
    else if(action==="inspection-friday"){
      const r=reportById("GS-101");if(r){r.team="Drainage team";addEvent(r,"Inspection due Friday; assigned to the drainage team.");persist();toast("GS-101 assigned to the drainage team with Friday inspection due.");}
    }
    else if(action==="camp-open")campModal();
    else if(action==="camp-remove"){state.camp=null;persist();render();toast("Camp draft removed.");}
    else if(action==="save-split")saveSplit();
    else if(action==="student-save")toast("Opportunity saved locally.");
    else if(action==="student-reminder"){addNotice("Sample student reminder","A saved learning opportunity is available to revisit.","student");persist();nav();toast("A local reminder was added to the bell.");}
    else if(action==="book-request")bookRequest(id);
    else if(action==="book-cancel")bookCancel(id);
    else if(action==="book-donate")donateBook();
    else if(action==="lab-review"){state.labProposal="Under review";persist();render();toast("Shared computer lab marked Under review.");}
    else if(action==="profile-menu")profileMenu();
    else if(action==="about")showModal("About this demo","<p>All records are fictional and stored locally.</p><p>Presenter: Koushik Hazra · Information Technology · Jalpaiguri Government Engineering College.</p>");
    else if(action==="reset")resetDemo();
  });
  function voiceSample(report) {
    toast("Playing a short sample…");
    setTimeout(()=>{
      if(report){const d=$("#report-description");if(d){d.value="টিউবওয়েলে জল উঠছে না।";$("#voice-meaning").textContent="English meaning: No water is coming out of the hand pump.";}}
      else {const input=$("#home-query");if(input){input.value="টিউবওয়েলে জল উঠছে না";runQuery(input.value);}}
    },650);
  }
  function runQuery(query) {
    if(!query.trim())return;
    if(!$("#assistant-root").innerHTML)assistantHistory=[];
    $("#assistant-root").innerHTML="";
    setTimeout(()=>assistantAnswer(query),360);
  }
  function saveBudget() {
    const inputs=$$(".budget-input"), values={};
    for(const input of inputs){const n=Number(input.value);if(!input.value.trim()||!Number.isFinite(n)||n<0){toast("Enter a valid non-negative amount for every budget line.");return;}values[input.dataset.budget]=n;}
    const sum=Object.values(values).reduce((a,b)=>a+b,0);if(sum>500000){toast(`Over budget by ${money(sum-500000)}. Saving is disabled.`);return;}
    state.budget=values;state.savedBudget=copy(values);persist();render();toast("Village plan saved locally.");
  }
  function saveSplit() {
    const a=Number($("#split-a").value),b=Number($("#split-b").value);
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a+b!==25){toast("Team allocations must be non-negative and total exactly 25.");return;}
    state.teamSplit={a,b};persist();render();toast("Sample workload split saved.");
  }
  function campModal() {
    const c=state.camp||{date:"",services:["EWS","Pension"],staff:["officer-ews"]};
    showModal("One-day Laugram service camp",`<form id="camp-form" class="form-grid"><label class="form-field">Sample date<input class="field" id="camp-date" type="date" value="${esc(c.date)}"></label><label class="form-field">Staff member<select id="camp-staff">${state.officers.map(o=>`<option value="${o.id}" ${c.staff.includes(o.id)?"selected":""}>${esc(o.name)} · ${esc(o.service)}</option>`).join("")}</select></label><fieldset class="form-field full"><legend>Services to include</legend>${["EWS","Pension","Income certificate","Other"].map(x=>`<label class="check-row"><input type="checkbox" class="camp-service" value="${x}" ${c.services.includes(x)?"checked":""}>${x}</label>`).join("")}</fieldset><p class="form-field full">Preview: <strong id="camp-preview">${c.services.join(", ")} · ${c.services.reduce((sum,x)=>sum+({EWS:124,Pension:86,"Income certificate":65,Other:37}[x]||0),0)} sample requests</strong></p><button class="primary-button">Save camp draft</button></form>`);
  }
  function bookRequest(id) {
    const b=state.books.find(x=>x.id===id);if(!b||b.stock<1||state.reservations.includes(id))return;
    b.stock-=1;state.reservations.push(id);persist();render();toast("Copy request saved for collection at the school library.");
  }
  function bookCancel(id) {
    const b=state.books.find(x=>x.id===id);if(!b||!state.reservations.includes(id))return;
    b.stock+=1;state.reservations=state.reservations.filter(x=>x!==id);persist();render();toast("Book request cancelled; stock restored.");
  }
  function donateBook() {
    showModal("Donate a book",`<form id="donate-form" class="update-form"><label class="form-field">Book title<input class="field" id="donate-title" required maxlength="80"></label><label class="form-field">Class<select id="donate-class">${[6,7,8,9,10,11,12].map(x=>`<option>${x}</option>`).join("")}</select></label><label class="form-field">Subject<input class="field" id="donate-subject" required maxlength="40"></label><button class="primary-button">Add to school library</button></form>`);
  }
  function profileMenu() {
    showModal("Presenter menu",`<div class="table-like"><button class="secondary-button" data-action="profile-info">Profile · KH</button><button class="secondary-button" data-view="guides">Saved items (${state.savedGuides.length})</button><button class="secondary-button" data-action="about">About this demo</button><button class="danger-button" data-action="reset">Reset demo</button></div>`);
  }
  function resetDemo() {
    showModal("Reset demo?",'<p>This restores the original English sample records, two GS-104 followers, default office hours, sample budget and two Class 10 maths copies. Saved local demo changes will be cleared.</p>','<button class="danger-button" data-action="reset-confirm">Reset demo</button><button class="secondary-button" data-action="modal-close">Cancel</button>');
  }
  document.addEventListener("click", event => {
    const target=event.target.closest("[data-action]");
    if(!target)return;
    if(target.dataset.action==="reset-confirm"){
      state=initial();assistantHistory=[];window.officerFilter="all";window.guideFilter="All";window.officerQuery="";window.guideQuery="";window.officerTab="queue";
      try{localStorage.removeItem(KEY);}catch(e){storageOk=false;}
      $("#assistant-root").innerHTML="";closeModal();navigate("home");toast("Demo reset to its original state.");return;
    }
    if(target.dataset.action==="profile-info"){showModal("Profile · KH","<p>Presenter profile for this local demo.</p>");return;}
    if(target.dataset.action==="join-draft"){joinCase("GS-104");return;}
    if(target.dataset.action==="submit-separate"){submitNewReport();return;}
    if(target.dataset.action==="report-separate"){submitNewReport();return;}
  });
  function submitNewReport() {
    const form=$("#report-form");if(!form)return;
    const category=$("#report-category").value.trim(), landmark=$("#report-landmark").value.trim(), description=$("#report-description").value.trim();
    if(!category||!landmark||!description){toast("Choose an issue type and complete the landmark and description.");return;}
    const id=`GS-${String(state.nextReport).padStart(3,"0")}`;state.nextReport+=1;
    const imageInput=$("#report-photo");
    const report={id,category,title:description.slice(0,72),landmark,status:"new",team:"",followers:1,mine:true,image:category.toLowerCase(),events:[["Now","Report received in this local demo."]],latest:"Your report is in the new report queue."};
    if(imageInput&&imageInput.files&&imageInput.files[0])report.photoName=imageInput.files[0].name;
    state.reports.push(report);persist();closeModal();state.role="resident";navigate("reports");showModal(`Report received · ${id}`,`<p>Your sample report is now visible in My reports and the officer queue.</p><p><strong>${esc(category)}</strong> · ${esc(landmark)}</p><p>${esc(description)}</p><p>No official notification or filing was sent.</p>`,'<button class="primary-button" data-action="modal-close">Done</button>');toast(`Report ${id} created.`);
  }
  document.addEventListener("submit", event => {
    const form=event.target;
    if(form.id==="home-search"){event.preventDefault();runQuery($("#home-query").value);return;}
    if(form.id==="assistant-form"){event.preventDefault();const q=$("#assistant-query").value;runQuery(q);return;}
    if(form.id==="hours-form"){
      event.preventDefault();
      const start=$("#hours-start").value,end=$("#hours-end").value,status=$("#hours-status").value,reason=$("#hours-reason").value.trim();
      if(status!=="unavailable"&&(!start||!end||end<=start)){toast("The end time must be later than the start time.");return;}
      const o=officerById("officer-social");
      const changed=o.start!==start||o.end!==end||o.status!==status||o.reason!==reason;
      o.start=start;o.end=end;o.status=status;o.reason=reason||"Schedule updated";o.updated="11:20 am";
      if(changed&&state.followed.includes(o.id)){
        state.notices=state.notices.filter(n=>!(n.ref===o.id&&!n.read));
        addNotice("Social Welfare Officer’s visiting hours changed",`Arindam Roy’s latest visiting time is ${status==="unavailable"?"unavailable today":`${formatTime(start)}–${formatTime(end)}`}. Please confirm before travelling.`,o.id);
      }
      persist();render();toast("Office schedule saved. One local alert was added for followers.");return;
    }
    if(form.id==="report-form"){
      event.preventDefault();
      const cat=$("#report-category").value.trim(),land=$("#report-landmark").value.trim(),desc=$("#report-description").value.trim();
      if(!cat||!land||!desc){toast("Choose an issue type and complete the landmark and description.");return;}
      const normalizedLand=normalize(land);
      const pump=cat==="Water"&&(/pump|টিউবওয়েল|জল/.test(normalize(desc))||/pump|school|স্কুল/.test(normalizedLand));
      const nearSchool=/school|স্কুল/.test(normalizedLand)||/near school|স্কুলের কাছে/.test(normalizedLand);
      if(pump&&nearSchool&&!state.joined.includes("GS-104")&&!reportById("GS-104").mine){
        window.reportDraft={category:cat,landmark:land,description:desc};
        $("#duplicate-case").innerHTML='<div class="pill-note"><strong>Two neighbours have reported a broken pump near this school. Is it the same pump?</strong><div class="card-actions"><button type="button" class="primary-button" data-action="join-draft">Join GS-104</button><button type="button" class="secondary-button" data-action="submit-separate">Report separately</button></div></div>';
        return;
      }
      submitNewReport();return;
    }
    if(form.id==="assign-form"){
      event.preventDefault();const r=reportById(form.dataset.id);if(!r)return;
      r.team=$("#assign-team").value;r.status="in-progress";addEvent(r,`Assigned to ${r.team}. ${$("#assign-note").value.trim()}`);
      persist();closeModal();render();toast(`${r.id} assigned to ${r.team}.`);return;
    }
    if(form.id==="update-form"){
      event.preventDefault();const r=reportById(form.dataset.id),text=$("#update-text").value.trim();if(!r||!text)return;
      addEvent(r,text);persist();reportModal(r.id);toast("Update posted to the shared case timeline.");return;
    }
    if(form.id==="reopen-form"){
      event.preventDefault();const r=reportById(form.dataset.id),reason=$("#reopen-reason").value.trim();if(!r||reason.length<4){toast("Add a short reason so the team knows what still needs attention.");return;}
      r.status="in-progress";addEvent(r,`Resident reopened the report: ${reason}`);persist();reportModal(r.id);toast(`${r.id} reopened in the officer queue.`);return;
    }
    if(form.id==="donate-form"){
      event.preventDefault();const title=$("#donate-title").value.trim(),subject=$("#donate-subject").value.trim();if(!title||!subject)return;
      state.books.push({id:`donated-${Date.now()}`,title,subject,class:Number($("#donate-class").value),stock:1});persist();closeModal();render();toast("Book added to the sample school-library collection.");return;
    }
    if(form.id==="camp-form"){
      event.preventDefault();const services=$$(".camp-service:checked").map(x=>x.value);if(!services.length){toast("Select at least one service for the camp draft.");return;}
      const staff=$("#camp-staff").value,off=officerById(staff),total=services.reduce((sum,x)=>sum+({EWS:124,Pension:86,"Income certificate":65,Other:37}[x]||0),0);
      state.camp={date:$("#camp-date").value,services,staff:[staff],staffName:off?off.name:"",total};persist();closeModal();render();toast("Service camp saved as a local draft.");return;
    }
  });
  document.addEventListener("input", event => {
    const target=event.target;
    if(target.id==="home-query")searchSuggestions(target.value);
    if(target.id==="officer-search"){window.officerQuery=target.value;const pos=target.selectionStart;render();const i=$("#officer-search");i.focus();i.setSelectionRange(pos,pos);}
    if(target.id==="guide-search"){window.guideQuery=target.value;const pos=target.selectionStart;render();const i=$("#guide-search");i.focus();i.setSelectionRange(pos,pos);}
    if(target.id==="queue-search"){window.queueQuery=target.value;const pos=target.selectionStart;render();const i=$("#queue-search");i.focus();i.setSelectionRange(pos,pos);}
    if(target.classList.contains("budget-input")){
      const values={};$$(".budget-input").forEach(i=>values[i.dataset.budget]=i.value);
      const invalid=Object.values(values).some(v=>v===""||!Number.isFinite(Number(v))||Number(v)<0);
      const sum=Object.values(values).reduce((a,v)=>a+(Number(v)||0),0),node=$("#budget-state"),save=$('[data-action="budget-save"]');
      if(node){node.textContent=invalid?"Enter valid non-negative amounts.":sum>500000?`Allocated ${money(sum)} · Over budget by ${money(sum-500000)}`:`Allocated ${money(sum)} · Remaining ${money(500000-sum)}`;node.classList.toggle("over",invalid||sum>500000);}
      if(save)save.disabled=invalid||sum>500000;
    }
    if(target.id==="report-landmark"||target.id==="report-description"||target.id==="report-category"){
      const duplicate=$("#duplicate-case");if(duplicate)duplicate.innerHTML="";
    }
    if(target.id==="report-photo"&&target.files&&target.files[0]){
      const file=target.files[0],preview=$("#photo-preview");
      if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>2*1024*1024){target.value="";if(preview)preview.textContent="Choose a JPEG, PNG or WebP image up to 2 MB.";return;}
      if(preview)preview.textContent=`Selected ${file.name} · ${(file.size/1024).toFixed(0)} KB. The sample is used only for this report.`;
    }
    if(target.id==="split-a"||target.id==="split-b"){const sum=Number($("#split-a").value||0)+Number($("#split-b").value||0);const node=$("#split-total");if(node)node.textContent=`Total: ${sum} / 25`;}
  });
  document.addEventListener("change", event => {
    const target=event.target;
    if(target.dataset.action==="checklist"){
      const arr=state.checklist[target.dataset.id]||[];arr[Number(target.dataset.index)]=target.checked;state.checklist[target.dataset.id]=arr;persist();
      const g=guideById(target.dataset.id),count=arr.filter(Boolean).length,node=$("#guide-progress");if(node&&g)node.textContent=`${count} of ${g.items.length} complete`;
    }
    if(target.id==="hours-start"||target.id==="hours-end"){
      const start=$("#hours-start").value,end=$("#hours-end").value;
      if(start&&end&&end<=start)$("#hours-preview").textContent="The end time must be later than the start time.";
      else $("#hours-preview").textContent=`Arindam Roy’s visiting window will be ${formatTime(start)}–${formatTime(end)}.`;
    }
    if(target.id==="hours-status"){
      const start=$("#hours-start"),end=$("#hours-end");if(target.value==="unavailable"){start.disabled=true;end.disabled=true;}else{start.disabled=false;end.disabled=false;}
    }
    if(target.id==="student-class"){state.studentClass=Number(target.value);persist();render();}
    if(target.id==="student-interest"){state.interest=target.value;persist();render();}
    if(target.id==="queue-status"){window.queueStatus=target.value;render();}
    if(target.id==="queue-type"){window.queueType=target.value;render();}
    if(target.classList.contains("budget-input")){
      const values={};$$(".budget-input").forEach(i=>values[i.dataset.budget]=Number(i.value));state.budget=values;persist();
    }
    if(target.dataset.action==="career-check"){
      const key=target.dataset.career,arr=state.careerProgress[key]||[];arr[Number(target.dataset.index)]=target.checked;state.careerProgress[key]=arr;persist();
    }
    if(target.classList.contains("camp-service")){
      const chosen=$$(".camp-service:checked").map(x=>x.value),total=chosen.reduce((s,x)=>s+({EWS:124,Pension:86,"Income certificate":65,Other:37}[x]||0),0);
      const preview=$("#camp-preview");if(preview)preview.textContent=`${chosen.join(", ")||"No service selected"} · ${total} sample requests`;
    }
  });
  document.addEventListener("keydown", event => {
    if(event.key==="Escape"){closeModal();$(".notice-panel")?.remove();$("#assistant-root").innerHTML="";}
    if(event.key==="Enter"&&event.target.id==="home-query"&&$(".suggestion-option")){event.preventDefault();const first=$(".suggestion-option");first.click();}
  });
  $("#notification-button").addEventListener("click",showNotices);
  $("#profile-button").addEventListener("click",profileMenu);
  $("#language-toggle").addEventListener("click",()=>{state.language=state.language==="en"?"bn":"en";persist();render();});
  $("#mobile-menu").addEventListener("click",()=>{const navNode=$("#primary-nav"),open=navNode.classList.toggle("open");$("#mobile-menu").setAttribute("aria-expanded",String(open));});
  window.addEventListener("popstate",()=>{const view=location.hash.slice(1)||"home";if(["home","officers","guides","repairs","reports","student","officer","plan"].includes(view)){state.view=view;render();}});
  render();
})();
