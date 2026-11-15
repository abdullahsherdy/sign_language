// Bayan (بيان) by Batool.
// How this file is organised:
//   1. Saved settings   2. Words in two languages   3. Small helpers
//   4. Pages (one function per page)   5. Features (speech, quiz, express, learned)
//   6. Clicks and start-up

"use strict";

/* ---------- 1. Saved settings ---------- */

// localStorage can throw (private mode, blocked cookies), so we always use try/catch.
function loadSetting(key, fallback) {
  try {
    const value = localStorage.getItem("bayan-" + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem("bayan-" + key, JSON.stringify(value));
    return true;
  } catch {
    // Storage is blocked: the site still works, it just won't remember.
    return false;
  }
}

const state = {
  lang: loadSetting("lang", "ar"),
  size: loadSetting("size", 0),
  learned: new Set(loadSetting("learned", [])),
  filter: "all",
  search: "",
  quiz: null,
  data: null,
  board: PersonalBoard.restore(loadSetting("board", null)),
  boardEditing: false,
  boardSearch: "",
  boardSaved: true,
};

/* ---------- 2. Words in two languages ---------- */

const WORDS = {
  en: {
    skip: "Skip to content",
    navLabel: "Main",
    navHome: "Home", navSigns: "Signs", navQuiz: "Practice", navExpress: "Express", navBoard: "My board", navAbout: "About",
    boardTitle: "My communication board", boardIntro: "Your words, close at hand. Tap a card to show it big and say it aloud.",
    boardEmpty: "Make this space yours", boardEmptyText: "Choose the signs you use most, or add a personal phrase or name below.",
    boardChoose: "Choose signs", boardAddPhrase: "Add a phrase or name", boardManage: "Arrange & edit", boardDone: "Done editing",
    boardLocal: "Kept on this device. Clearing browser data removes your board.", boardUnsaved: "Your board is available only for this visit. Your browser could not save it.",
    boardCount: "{n} of {max} cards", boardSearch: "Find a sign for your board", boardNoSigns: "No matching signs. Try another word.",
    boardAdd: "Save to my board", boardRemoveSign: "Remove from my board", boardAdded: "Added to your board", boardRemoved: "Removed from your board",
    boardEnglish: "English phrase or name", boardArabic: "Arabic phrase or name", boardPhraseHint: "Use either language or both. Up to 120 characters each. Text cards show your words without a sign video.",
    boardEnglishPh: "For example: Please call my mum", boardArabicPh: "مثال: من فضلك اتصل بأمي",
    boardSavePhrase: "Save phrase", boardEditPhrase: "Edit phrase", boardPhraseSaved: "Phrase saved", boardCancel: "Cancel editing",
    boardTextCard: "Personal text", boardRemove: "Remove {w}", boardEarlier: "Move {w} earlier", boardLater: "Move {w} later", boardMoved: "Card order updated",
    boardFull: "Your board is full (40 cards). Remove a card to add another.", boardPhraseEmpty: "Enter a phrase or name in at least one language.",
    boardPhraseLong: "Keep each phrase to 120 characters or fewer.", boardInvalid: "That card could not be updated. Try again.",
    langBtn: "عربي", langLabel: "التبديل إلى العربية",
    themeLabel: "Switch between light and dark", sizeLabel: "Change text size",
    sizeNames: ["normal", "large", "extra large"], textSize: "Text size: {s}",
    heroTitle: "Learn sign language together",
    heroText: "Bayan helps families learn sign language and lets deaf people express their needs.",
    start: "Start learning", expressNeed: "Express a need",
    shelvesTitle: "Browse by category", seeAll: "See all {c}",
    signsTitle: "Sign dictionary", searchLabel: "Search for a sign", searchPh: "Type a word…",
    all: "All", count: "{n} signs", noResults: "No signs match “{q}”. Try another word.",
    learnedBadge: "Learned", markLearned: "Mark as learned", isLearned: "Learned",
    listen: "Listen", speaking: "Speaking: “{w}”", noSpeech: "This browser cannot speak. Read the words on the screen.",
    backToSigns: "All signs", notFound: "We couldn’t find that sign.",
    quizTitle: "Practice", quizAsk: "Which word matches this sign?",
    watchSign: "Watch the sign", pauseSign: "Pause", replaySign: "Replay", slowSign: "Slow motion",
    signingDemo: "Sign language demonstration", videoError: "The video could not load. Open the source to watch the sign.",
    signSource: "Watch at source", referenceNote: "Video references: Saudi Sign Language. Egyptian signs may differ; local review is still needed.",
    previewHint: "Watch movement",
    questionOf: "Question {i} of {n}", score: "Score: {s}",
    correct: "Correct! Well done.", wrong: "Not quite. The answer is “{w}”.",
    nextQ: "Next question", quizDone: "You finished! You got {s} out of {n}.", restart: "Play again",
    expressTitle: "Express", expressText: "Tap a sign to watch its movement. The word appears big on the screen and is read aloud, so a hearing person understands.",
    close: "Close", sayAgain: "Say it again",
    aboutTitle: "About Bayan",
    a1: "Bayan is a website made by Batool, a 13-year-old student, to help families and friends of deaf children learn sign language.",
    a2: "It started as a small phone app with four signs. Now it has a sign dictionary, a practice game and an Express page that turns a picture into big words.",
    a3: "Bayan aims to support Egyptian Sign Language. The current recorded demonstrations come from the Saudi Sign Language Dictionary and are labeled as Saudi references. They have not been reviewed for Egyptian regional usage.",
    a4: "Each sign shows a real signer. Open a card to watch the movement, replay it, or slow it down. Videos stream from the credited dictionary and need an internet connection. Locally reviewed Egyptian recordings can replace these references.",
    nextLink: "What comes next",
    nextTitle: "What comes next",
    nextIntro: "Bayan is a bridge between deaf and hearing people, built in three stages.",
    built: "Ready now", research: "Being researched",
    stageLearn: "Learn", stageComm: "Communicate", stageCommunity: "Community",
    rLearn: ["Sign dictionary", "Practice game", "Learned marks"],
    rCommBuilt: ["Express page", "Personal communication board"],
    rComm: ["Emergency phrase cards", "Type a word to see its signs", "Tools for hearing people to reply"],
    rCommunity: ["Signs suggested by users and checked by specialists", "Videos from deaf signers", "Camera sign recognition"],
    footerBefore: "All rights reserved to Batool · Mentored by ", mentor: "Eng. Abdullah Sherdy",
    loadError: "The signs could not load. If you opened the file directly, run a small local server (see README).",
  },
  ar: {
    skip: "تخطَّ إلى المحتوى",
    navLabel: "القائمة الرئيسية",
    navHome: "الرئيسية", navSigns: "الإشارات", navQuiz: "تدريب", navExpress: "عبّر", navBoard: "لوحتي", navAbout: "عن بيان",
    boardTitle: "لوحة تواصلي", boardIntro: "كلماتك قريبة منك. اضغط على بطاقة لتظهر كبيرة وتُقرأ بصوت عالٍ.",
    boardEmpty: "اجعل هذه المساحة لك", boardEmptyText: "اختر الإشارات التي تستخدمها كثيرًا، أو أضف عبارة أو اسمًا من اختيارك بالأسفل.",
    boardChoose: "اختر إشارات", boardAddPhrase: "أضف عبارة أو اسمًا", boardManage: "ترتيب وتعديل", boardDone: "انتهيت من التعديل",
    boardLocal: "محفوظة على هذا الجهاز. حذف بيانات المتصفح يزيل لوحتك.", boardUnsaved: "لوحتك متاحة لهذه الزيارة فقط. لم يتمكن المتصفح من حفظها.",
    boardCount: "{n} من {max} بطاقة", boardSearch: "ابحث عن إشارة للوحة", boardNoSigns: "لا توجد إشارات مطابقة. جرّب كلمة أخرى.",
    boardAdd: "أضف إلى لوحتي", boardRemoveSign: "أزل من لوحتي", boardAdded: "أُضيفت إلى لوحتك", boardRemoved: "أُزيلت من لوحتك",
    boardEnglish: "العبارة أو الاسم بالإنجليزية", boardArabic: "العبارة أو الاسم بالعربية", boardPhraseHint: "اكتب بإحدى اللغتين أو كلتيهما، بحد أقصى ١٢٠ حرفًا لكل لغة. تعرض البطاقات النصية كلماتك دون فيديو إشارة.",
    boardEnglishPh: "For example: Please call my mum", boardArabicPh: "مثال: من فضلك اتصل بأمي",
    boardSavePhrase: "احفظ العبارة", boardEditPhrase: "تعديل العبارة", boardPhraseSaved: "حُفظت العبارة", boardCancel: "إلغاء التعديل",
    boardTextCard: "نص شخصي", boardRemove: "إزالة {w}", boardEarlier: "تقديم {w}", boardLater: "تأخير {w}", boardMoved: "تم تحديث ترتيب البطاقات",
    boardFull: "لوحتك ممتلئة (٤٠ بطاقة). أزل بطاقة لإضافة أخرى.", boardPhraseEmpty: "اكتب عبارة أو اسمًا بإحدى اللغتين على الأقل.",
    boardPhraseLong: "اجعل العبارة ١٢٠ حرفًا أو أقل لكل لغة.", boardInvalid: "تعذّر تحديث البطاقة. حاول مرة أخرى.",
    langBtn: "English", langLabel: "Switch to English",
    themeLabel: "التبديل بين الوضع الفاتح والداكن", sizeLabel: "تغيير حجم الخط",
    sizeNames: ["عادي", "كبير", "كبير جدًا"], textSize: "حجم الخط: {s}",
    heroTitle: "نتعلّم لغة الإشارة معًا",
    heroText: "بيان يساعد الأسر على تعلّم لغة الإشارة، ويتيح للصمّ التعبير عن احتياجاتهم.",
    start: "ابدأ التعلّم", expressNeed: "عبّر عن حاجة",
    shelvesTitle: "تصفّح حسب المجموعة", seeAll: "كل {c}",
    signsTitle: "قاموس الإشارات", searchLabel: "ابحث عن إشارة", searchPh: "اكتب كلمة…",
    all: "الكل", count: "{n} إشارة", noResults: "لا توجد إشارة تطابق «{q}». جرّب كلمة أخرى.",
    learnedBadge: "تعلّمتها", markLearned: "تعلّمت هذه الإشارة", isLearned: "تعلّمتها",
    listen: "استمع", speaking: "يُقرأ الآن: «{w}»", noSpeech: "هذا المتصفح لا يستطيع القراءة بصوت. اقرأ الكلمات على الشاشة.",
    backToSigns: "كل الإشارات", notFound: "لم نجد هذه الإشارة.",
    quizTitle: "تدريب", quizAsk: "أي كلمة تناسب هذه الإشارة؟",
    watchSign: "شاهد الإشارة", pauseSign: "إيقاف مؤقت", replaySign: "إعادة المشاهدة", slowSign: "حركة بطيئة",
    signingDemo: "عرض بلغة الإشارة", videoError: "تعذّر تحميل الفيديو. افتح المصدر لمشاهدة الإشارة.",
    signSource: "شاهد في المصدر", referenceNote: "مرجع الفيديوهات: لغة الإشارة السعودية. قد تختلف الإشارات المصرية، وما زالت بحاجة إلى مراجعة محلية.",
    previewHint: "شاهد الحركة",
    questionOf: "السؤال {i} من {n}", score: "النقاط: {s}",
    correct: "إجابة صحيحة! أحسنت.", wrong: "ليست هذه. الإجابة الصحيحة «{w}».",
    nextQ: "السؤال التالي", quizDone: "انتهيت! حصلت على {s} من {n}.", restart: "العب مرة أخرى",
    expressTitle: "عبّر", expressText: "اضغط على إشارة لمشاهدة حركتها. تظهر الكلمة كبيرة على الشاشة وتُقرأ بصوت عالٍ ليفهمها الشخص السامع.",
    close: "إغلاق", sayAgain: "قلها مرة أخرى",
    aboutTitle: "عن بيان",
    a1: "بيان موقع صنعته بتول، طالبة عمرها ١٣ عامًا، لتساعد أسر الأطفال الصمّ وأصدقاءهم على تعلّم لغة الإشارة.",
    a2: "بدأ كتطبيق صغير على الهاتف فيه أربع إشارات. أصبح الآن قاموسًا للإشارات ولعبة تدريب وصفحة «عبّر» التي تحوّل الصورة إلى كلمات كبيرة.",
    a3: "يهدف بيان إلى دعم لغة الإشارة المصرية. العروض المسجّلة الحالية من قاموس لغة الإشارة السعودية، ومُعرَّفة كمراجع سعودية. لم تُراجَع بعد للتأكد من ملاءمتها للاستخدام المصري.",
    a4: "تعرض كل إشارة شخصًا يؤديها. افتح البطاقة لمشاهدة الحركة أو إعادتها أو إبطائها. تُعرض الفيديوهات من القاموس المذكور في المصدر وتحتاج إلى اتصال بالإنترنت. يمكن استبدالها بتسجيلات مصرية بعد مراجعتها محليًا.",
    nextLink: "ما القادم",
    nextTitle: "ما القادم",
    nextIntro: "بيان جسر بين الصمّ والسامعين، يُبنى على ثلاث مراحل.",
    built: "جاهز الآن", research: "قيد البحث",
    stageLearn: "تعلّم", stageComm: "تواصل", stageCommunity: "مجتمع",
    rLearn: ["قاموس الإشارات", "لعبة التدريب", "علامات «تعلّمتها»"],
    rCommBuilt: ["صفحة «عبّر»", "لوحة التواصل الشخصية"],
    rComm: ["بطاقات عبارات الطوارئ", "اكتب كلمة لترى إشاراتها", "أدوات تساعد السامعين على الرد"],
    rCommunity: ["إشارات يقترحها المستخدمون ويراجعها مختصون", "فيديوهات من أشخاص صمّ", "التعرّف على الإشارة بالكاميرا"],
    footerBefore: "جميع الحقوق محفوظة لبتول · بإشراف ", mentor: "م. عبدالله شردي",
    loadError: "لم نتمكن من تحميل الإشارات. إذا فتحت الملف مباشرة، شغّل خادمًا محليًا صغيرًا (راجع ملف README).",
  },
};

// t("count", {n: 5}) -> "5 signs"
function t(key, values = {}) {
  let text = WORDS[state.lang][key] ?? key;
  for (const [name, value] of Object.entries(values)) text = text.replace("{" + name + "}", value);
  return text;
}

/* ---------- 3. Small helpers ---------- */

const view = document.getElementById("view");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Make text safe before putting it inside HTML.
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function mascot(pose, extraClass = "") {
  return `<svg class="mascot ${extraClass}" viewBox="0 0 160 160" aria-hidden="true"><use href="mascot.svg#${pose}"/></svg>`;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function signs() { return state.data.signs; }
function findSign(id) { return signs().find((s) => s.id === id); }
function findCategory(id) { return state.data.categories.find((c) => c.id === id); }

// The word in the current language, and in the other one.
function word(sign) { return sign[state.lang]; }
function otherWord(sign) { return sign[state.lang === "ar" ? "en" : "ar"]; }
function otherLang() { return state.lang === "ar" ? "en" : "ar"; }
function desc(sign) { return state.lang === "ar" ? sign.descAr : sign.descEn; }
function catColor(sign) { return `--cat: var(--${findCategory(sign.category).color})`; }

// Cards use a still of the signer. Players are only placed outside links/buttons.
function signArt(sign, size, interactive = false) {
  const demo = sign.demonstration;
  if (demo) {
    if (!interactive) return `<span class="sign-preview"><img data-sign-poster src="${esc(demo.poster)}" alt="" width="${size}" height="${size}" loading="lazy"><span class="preview-play" aria-hidden="true">▷</span></span>`;
    return `<section class="sign-player" data-sign-player data-playing="false">
      <div class="sign-screen">
        <video src="${esc(demo.src)}" poster="${esc(demo.poster)}" preload="none" muted playsinline controls aria-label="${t("signingDemo")}"></video>
        <p class="sign-video-error" role="status" hidden>${t("videoError")}</p>
      </div>
      <div class="sign-controls">
        <button class="btn btn-small" type="button" data-action="toggle-sign">${t("watchSign")}</button>
        <button class="btn btn-small" type="button" data-action="replay-sign">${icon("restart")}${t("replaySign")}</button>
        <button class="btn btn-small" type="button" data-action="slow-sign" aria-pressed="false">0.5× <span>${t("slowSign")}</span></button>
      </div>
      <p class="sign-credit">${esc(demo[state.lang === "ar" ? "languageAr" : "languageEn"])} · <a href="${esc(demo.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t("signSource")} ↗<span class="visually-hidden">: ${esc(demo[state.lang === "ar" ? "sourceAr" : "sourceEn"])}</span></a></p>
    </section>`;
  }
  if (sign.media && sign.media.endsWith(".mp4")) {
    const auto = reduceMotion.matches ? "" : "autoplay";
    return `<video src="${esc(sign.media)}" ${auto} muted loop playsinline controls aria-label="${esc(word(sign))}"></video>`;
  }
  const src = sign.media || `icons/${sign.id}.svg`;
  return `<img src="${esc(src)}" alt="" width="${size}" height="${size}" loading="lazy">`;
}

function referenceNote() { return `<p class="sign-reference" role="note">${t("referenceNote")}</p>`; }

function playSign(video) {
  const result = video.play();
  result?.catch(() => { /* Native controls remain available if autoplay is blocked. */ });
}

function initSignPlayers(root) {
  root.querySelectorAll("[data-sign-player]").forEach((player) => {
    const video = player.querySelector("video");
    const sync = () => {
      const playing = !video.paused && !video.ended;
      player.dataset.playing = String(playing);
      player.querySelector('[data-action="toggle-sign"]').textContent = t(playing ? "pauseSign" : "watchSign");
    };
    ["play", "pause", "ended"].forEach((event) => video.addEventListener(event, sync));
    video.addEventListener("error", () => {
      player.querySelector(".sign-video-error").hidden = false;
      player.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    });
    // Opening a card requests its movement. Reduced-motion users start it manually.
    if (!reduceMotion.matches) playSign(video);
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerHTML = `${icon("speaker")}<span>${esc(message)}</span>`;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 4000);
}

/* ---------- 4. Pages ---------- */

function stickerCard(sign) {
  const learned = state.learned.has(sign.id);
  return `
    <a class="sticker" href="#sign-${sign.id}" style="${catColor(sign)}">
      <span class="sticker-art">${signArt(sign, 96)}</span>
      <span class="sticker-label">
        <span class="sticker-word">${esc(word(sign))}</span>
        <span class="sticker-other" lang="${otherLang()}">${esc(otherWord(sign))}</span>
        <span class="sticker-watch">▷ ${t("previewHint")}</span>
      </span>
      ${learned ? `<span class="learned-badge" title="${t("learnedBadge")}">${icon("check")}<span class="visually-hidden">${t("learnedBadge")}</span></span>` : ""}
    </a>`;
}

function renderHome() {
  const shelves = state.data.categories.map((cat) => {
    const items = signs().filter((s) => s.category === cat.id);
    return `
      <section class="shelf" style="--cat: var(--${cat.color})" aria-labelledby="shelf-${cat.id}">
        <div class="shelf-head">
          <h3 id="shelf-${cat.id}"><img class="cat-icon" src="icons/cat-${cat.id}.svg" alt="" width="40" height="40">${esc(cat[state.lang])}</h3>
          <a class="text-link" href="#signs" data-action="filter" data-cat="${cat.id}">${t("seeAll", { c: esc(cat[state.lang]) })}</a>
        </div>
        <div class="shelf-row">${items.map(stickerCard).join("")}</div>
      </section>`;
  }).join("");

  return `
    <section class="hero">
      <div class="blobs" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <div class="hero-text">
        <h1 tabindex="-1">${t("heroTitle")}</h1>
        <p class="lead">${t("heroText")}</p>
        <div class="hero-buttons">
          <a class="btn btn-primary" href="#signs">${icon("signs")}${t("start")}</a>
          <a class="btn" href="#express">${icon("express")}${t("expressNeed")}</a>
        </div>
      </div>
      <button class="hero-mascot" type="button" data-action="wave" aria-label="${state.lang === "ar" ? "يد بيان تلوّح" : "Bayan hand waves"}">
        ${mascot("wave", "waving")}
      </button>
    </section>
    <h2 class="section-title">${t("shelvesTitle")}</h2>
    ${referenceNote()}
    ${shelves}`;
}

function renderSigns() {
  const chips = [{ id: "all", en: WORDS.en.all, ar: WORDS.ar.all, color: "ink" }, ...state.data.categories]
    .map((cat) => `
      <button class="chip" type="button" data-action="filter" data-cat="${cat.id}"
        aria-pressed="${state.filter === cat.id}" style="--cat: var(--${cat.color})">
        ${cat.id === "all" ? icon("signs") : `<img src="icons/cat-${cat.id}.svg" alt="" width="32" height="32">`}
        ${esc(cat[state.lang])}
      </button>`).join("");

  return `
    <h1 tabindex="-1">${t("signsTitle")}</h1>
    ${referenceNote()}
    <div class="search-bubble">
      <label class="visually-hidden" for="search">${t("searchLabel")}</label>
      ${icon("search")}
      <input id="search" type="search" autocomplete="off" placeholder="${t("searchPh")}" value="${esc(state.search)}" data-action="search">
    </div>
    <div class="chips" role="group" aria-label="${t("navSigns")}">${chips}</div>
    <p class="result-count" id="result-count" aria-live="polite"></p>
    <div class="grid" id="sign-grid"></div>`;
}

// Only the grid changes while typing, so the search box keeps focus.
function updateSignGrid() {
  const grid = document.getElementById("sign-grid");
  if (!grid) return;
  const query = state.search.trim().toLowerCase();
  const list = signs().filter((s) =>
    (state.filter === "all" || s.category === state.filter) &&
    (!query || s.en.toLowerCase().includes(query) || s.ar.includes(query)));
  grid.innerHTML = list.length
    ? list.map(stickerCard).join("")
    : `<div class="empty">${mascot("think")}<p>${t("noResults", { q: esc(state.search) })}</p></div>`;
  document.getElementById("result-count").textContent = t("count", { n: list.length });
}

function renderSign(id) {
  const sign = findSign(id);
  if (!sign) return `<div class="empty">${mascot("think")}<h1 tabindex="-1">${t("notFound")}</h1><a class="btn" href="#signs">${t("backToSigns")}</a></div>`;
  const learned = state.learned.has(sign.id);
  const cat = findCategory(sign.category);
  return `
    <a class="btn btn-small back" href="#signs">${icon("back")}${t("backToSigns")}</a>
    <article class="detail" style="${catColor(sign)}">
      <div class="detail-art">${signArt(sign, 220, true)}</div>
      ${referenceNote()}
      <span class="cat-tag"><img src="icons/cat-${cat.id}.svg" alt="" width="28" height="28">${esc(cat[state.lang])}</span>
      <h1 tabindex="-1" class="detail-word">
        <span lang="ar">${esc(sign.ar)}</span>
        <span lang="en">${esc(sign.en)}</span>
      </h1>
      <p class="detail-desc">${esc(desc(sign))}</p>
      <div class="detail-actions">
        <button class="btn" type="button" data-action="board-toggle" data-id="${sign.id}" aria-pressed="${state.board.some(item => item.id === `sign-${sign.id}`)}">${icon("star")}<span>${t(state.board.some(item => item.id === `sign-${sign.id}`) ? "boardRemoveSign" : "boardAdd")}</span></button>
        <a class="btn" href="#board">${t("navBoard")}</a>
        <button class="btn" type="button" data-action="speak" data-id="${sign.id}">${icon("speaker")}${t("listen")}</button>
        <button class="btn learned-btn" type="button" data-action="learned" data-id="${sign.id}" aria-pressed="${learned}">
          <svg class="icon draw-check" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
          <span>${learned ? t("isLearned") : t("markLearned")}</span>
        </button>
      </div>
    </article>`;
}

function renderExpress() {
  const needs = signs().filter((s) => s.express);
  return `
    <h1 tabindex="-1">${t("expressTitle")}</h1>
    <p class="lead">${t("expressText")}</p>
    <a class="btn" href="#board">${icon("star")}${t("boardTitle")}</a>
    ${referenceNote()}
    <div class="need-grid">
      ${needs.map((s) => `
        <button class="need" type="button" data-action="express" data-id="${s.id}" style="${catColor(s)}">
          <span class="need-art">${signArt(s, 120)}</span>
          <span class="need-word">${esc(word(s))}</span>
        </button>`).join("")}
    </div>`;
}

function renderAbout() {
  return `
    <article class="prose">
      <h1 tabindex="-1">${t("aboutTitle")}</h1>
      <p>${t("a1")}</p>
      <p>${t("a2")}</p>
      <div class="note" role="note">${icon("about")}<p>${t("a3")}</p></div>
      <p>${t("a4")}</p>
      <a class="btn" href="#next">${icon("flag")}${t("nextLink")}</a>
    </article>`;
}

function renderNext() {
  const item = (text, ready) =>
    `<li class="${ready ? "ready" : "soon"}">${ready ? icon("check") : icon("flag")}<span>${esc(text)}</span>
       <span class="visually-hidden">(${ready ? t("built") : t("research")})</span></li>`;
  const W = WORDS[state.lang];
  const stage = (num, title, color, ready, later) => `
    <section class="stage" style="--cat: var(--${color})">
      <span class="stage-num" aria-hidden="true">${num}</span>
      <h2>${title}</h2>
      <ul>${ready.map((x) => item(x, true)).join("")}${later.map((x) => item(x, false)).join("")}</ul>
    </section>`;
  return `
    <h1 tabindex="-1">${t("nextTitle")}</h1>
    <p class="lead">${t("nextIntro")}</p>
    <p class="legend"><span class="ready">${icon("check")}${t("built")}</span><span class="soon">${icon("flag")}${t("research")}</span></p>
    <div class="stages">
      ${stage(1, t("stageLearn"), "teal", W.rLearn, [])}
      ${stage(2, t("stageComm"), "coral", W.rCommBuilt, W.rComm)}
      ${stage(3, t("stageCommunity"), "lilac", [], W.rCommunity)}
    </div>`;
}

/* ---------- 5. Features ---------- */

// Speech: recorded audio first (when the sign has "audio": true), browser voice as a fallback.
// caption = false when the words are already huge on screen (Express).
function speak(text, sign, caption = true) {
  if (caption) showToast(t("speaking", { w: text }));
  if (sign && sign.audio) {
    new Audio(`audio/${state.lang}/${sign.id}.mp3`).play().catch(() => speakWithBrowser(text));
    return;
  }
  speakWithBrowser(text);
}

function speakWithBrowser(text, lang = state.lang) {
  if (!("speechSynthesis" in window)) { showToast(t("noSpeech")); return; }
  speechSynthesis.cancel();
  // Arabic voices read better without tashkeel (diacritics).
  const clean = lang === "ar" ? text.replace(/[ً-ْ]/g, "") : text;
  const voice = new SpeechSynthesisUtterance(clean);
  voice.lang = lang === "ar" ? "ar-SA" : "en-US";
  voice.rate = 0.85;
  speechSynthesis.speak(voice);
}

function toggleLearned(id) {
  if (state.learned.has(id)) state.learned.delete(id);
  else state.learned.add(id);
  saveSetting("learned", [...state.learned]);
  const button = view.querySelector(`[data-action="learned"]`);
  const isOn = state.learned.has(id);
  button.setAttribute("aria-pressed", isOn);
  button.querySelector("span").textContent = isOn ? t("isLearned") : t("markLearned");
}

// Quiz: 8 random signs, each with 3 answer choices.
function newQuiz() {
  const questions = shuffle(signs()).slice(0, 8).map((answer) => {
    const wrong = shuffle(signs().filter((s) => s.id !== answer.id)).slice(0, 2);
    return { answer, options: shuffle([answer, ...wrong]) };
  });
  state.quiz = { questions, index: 0, score: 0, chosen: null };
}

function renderQuiz() {
  if (!state.quiz) newQuiz();
  const quiz = state.quiz;
  const total = quiz.questions.length;

  if (quiz.index >= total) {
    return `
      <div class="quiz-done">
        ${mascot("cheer", "cheering")}
        <h1 tabindex="-1">${t("quizDone", { s: quiz.score, n: total })}</h1>
        <button class="btn btn-primary" type="button" data-action="restart">${icon("restart")}${t("restart")}</button>
      </div>`;
  }

  const q = quiz.questions[quiz.index];
  const answered = quiz.chosen !== null;
  const options = q.options.map((opt) => {
    let mark = "";
    if (answered && opt.id === q.answer.id) mark = "is-correct";
    else if (answered && opt.id === quiz.chosen) mark = "is-wrong";
    return `
      <button class="option ${mark}" type="button" data-action="answer" data-id="${opt.id}" ${answered ? "disabled" : ""}>
        <span class="option-mark" aria-hidden="true">${mark === "is-correct" ? icon("check") : mark === "is-wrong" ? icon("close") : ""}</span>
        <span>${esc(word(opt))}</span><span class="option-other" lang="${otherLang()}">${esc(otherWord(opt))}</span>
      </button>`;
  }).join("");

  const right = quiz.chosen === q.answer.id;
  const feedback = answered
    ? `<div class="feedback ${right ? "good" : "bad"}">
         ${mascot(right ? "cheer" : "think", right ? "cheering" : "")}
         <p>${right ? t("correct") : t("wrong", { w: esc(word(q.answer)) })}</p>
         <button class="btn btn-primary" type="button" data-action="next-question">${t("nextQ")}</button>
       </div>`
    : "";

  return `
    <h1 tabindex="-1">${t("quizTitle")}</h1>
    <div class="quiz-bar">
      <span>${t("questionOf", { i: quiz.index + 1, n: total })}</span>
      <span class="progress" aria-hidden="true"><span style="width:${(quiz.index / total) * 100}%"></span></span>
      <span>${t("score", { s: quiz.score })}</span>
    </div>
    <div class="quiz-card" style="${catColor(q.answer)}">
      <div class="quiz-art">${signArt(q.answer, 180, true)}</div>
      ${referenceNote()}
      <p class="quiz-ask">${t("quizAsk")}</p>
      <div class="options">${options}</div>
      <div role="status" aria-live="polite">${feedback}</div>
    </div>`;
}

function answerQuestion(id, button) {
  const quiz = state.quiz;
  if (quiz.chosen !== null) return;
  quiz.chosen = id;
  const right = id === quiz.questions[quiz.index].answer.id;
  if (right) quiz.score++;
  const rect = button.getBoundingClientRect();
  showPage(renderQuiz(), false);
  if (right) confetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
  else view.querySelector(".is-wrong")?.classList.add("shake");
  view.querySelector('[data-action="next-question"]')?.focus();
}

// Confetti: little palette shapes that fly out from the tapped answer.
function confetti(x, y) {
  if (reduceMotion.matches) return;
  const colors = ["--teal", "--sun", "--coral", "--lilac", "--mint"];
  const box = document.createElement("div");
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 26; i++) {
    const bit = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 26;
    const distance = 70 + Math.random() * 90;
    bit.style.cssText = `left:${x}px; top:${y}px; background:var(${colors[i % colors.length]});
      --dx:${Math.cos(angle) * distance}px; --dy:${Math.sin(angle) * distance - 40}px; --r:${Math.random() * 540}deg`;
    if (i % 3 === 0) bit.classList.add("round");
    box.append(bit);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 1100);
}

// Express: the tapped need fills the screen in big words and is read aloud.
function openExpress(id, opener) {
  const sign = findSign(id);
  const letters = [...sign.en].map((ch, i) => `<span style="--i:${i}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
  const overlay = document.createElement("div");
  overlay.className = "express-full";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", word(sign));
  overlay.style.cssText = catColor(sign);
  overlay.innerHTML = `
    <div class="express-card">
      <div class="express-art">${signArt(sign, 200, true)}</div>
      ${referenceNote()}
      <p class="express-ar" lang="ar">${esc(sign.ar)}</p>
      <p class="express-en" lang="en" aria-label="${esc(sign.en)}"><span aria-hidden="true">${letters}</span></p>
      <div class="express-actions">
        <button class="btn" type="button" data-action="speak-express" data-id="${sign.id}">${icon("speaker")}${t("sayAgain")}</button>
        <button class="btn btn-primary" type="button" data-action="close-express">${icon("close")}${t("close")}</button>
      </div>
    </div>`;
  overlay.returnFocus = opener;
  document.body.append(overlay);
  initSignPlayers(overlay);
  document.body.classList.add("no-scroll");
  overlay.querySelector('[data-action="close-express"]').focus();
  speak(word(sign), sign, false);
}

function closeExpress() {
  const overlay = document.querySelector(".express-full");
  if (!overlay) return;
  overlay.remove();
  document.body.classList.remove("no-scroll");
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  overlay.returnFocus?.focus();
}

/* ---------- Settings: language, theme, text size ---------- */

function applyLanguage() {
  const html = document.documentElement;
  html.lang = state.lang;
  html.dir = state.lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
  document.querySelector('[data-action="size"]').setAttribute("aria-label", t("textSize", { s: t("sizeNames")[state.size] }));
  // The footer text must stay exactly as Batool wrote it, with the link on the mentor's name.
  const footer = document.getElementById("footer-text");
  footer.firstChild.textContent = t("footerBefore");
  footer.querySelector("a").textContent = t("mentor");
}

function currentTheme() {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  saveSetting("theme", next);
}

function cycleSize() {
  state.size = (state.size + 1) % 3;
  document.documentElement.dataset.size = state.size;
  saveSetting("size", state.size);
  applyLanguage();
  showToast(t("textSize", { s: t("sizeNames")[state.size] }));
}

/* ---------- Router: #home, #signs, #sign-<id>, #quiz, #express, #board, #about, #next ---------- */

const PAGES = { home: renderHome, signs: renderSigns, quiz: renderQuiz, express: renderExpress, board: renderBoard, about: renderAbout, next: renderNext };

function currentPage() {
  const hash = location.hash.slice(1) || "home";
  return hash.startsWith("sign-") || PAGES[hash] ? hash : "home";
}

function showPage(html, animate = true) {
  view.innerHTML = html;
  if (animate) {
    view.classList.remove("enter");
    void view.offsetWidth; // restart the slide animation
    view.classList.add("enter");
  }
  updateSignGrid();
  initSignPlayers(view);
}

function route(firstLoad = false) {
  closeExpress();
  const page = currentPage();
  const html = page.startsWith("sign-") ? renderSign(page.slice(5)) : PAGES[page]();
  showPage(html, !firstLoad);

  const navPage = page.startsWith("sign-") ? "signs" : page;
  document.querySelectorAll(".mainnav a").forEach((a) => {
    if (a.dataset.page === navPage) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  const heading = view.querySelector("h1");
  document.title = `${heading ? heading.textContent.trim().replace(/\s+/g, " ") : ""} · ${state.lang === "ar" ? "بيان" : "Bayan"}`;
  if (!firstLoad) {
    window.scrollTo(0, 0);
    heading?.focus({ preventScroll: true });
  }
}

/* ---------- 6. Clicks and start-up ---------- */

const ACTIONS = {
  ...BOARD_ACTIONS,
  "toggle-sign"(el) {
    const video = el.closest("[data-sign-player]").querySelector("video");
    if (video.paused) playSign(video);
    else video.pause();
  },
  "replay-sign"(el) {
    const video = el.closest("[data-sign-player]").querySelector("video");
    video.currentTime = 0;
    playSign(video);
  },
  "slow-sign"(el) {
    const video = el.closest("[data-sign-player]").querySelector("video");
    const slow = el.getAttribute("aria-pressed") !== "true";
    video.playbackRate = slow ? 0.5 : 1;
    el.setAttribute("aria-pressed", String(slow));
  },
  lang() {
    state.lang = otherLang();
    saveSetting("lang", state.lang);
    applyLanguage();
    route(true);
  },
  theme: toggleTheme,
  size: cycleSize,
  filter(el, event) {
    state.filter = el.dataset.cat;
    if (currentPage() !== "signs") return; // the link itself goes to #signs
    event.preventDefault();
    view.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.cat === state.filter));
    updateSignGrid();
  },
  speak(el) {
    const sign = findSign(el.dataset.id);
    speak(`${word(sign)}. ${desc(sign)}`, sign);
  },
  learned(el) { toggleLearned(el.dataset.id); },
  answer(el) { answerQuestion(el.dataset.id, el); },
  "next-question"() {
    state.quiz.index++;
    state.quiz.chosen = null;
    showPage(renderQuiz());
    view.querySelector("h1").focus();
  },
  restart() {
    newQuiz();
    showPage(renderQuiz());
    view.querySelector("h1").focus();
  },
  express(el) { openExpress(el.dataset.id, el); },
  "speak-express"(el) { const s = findSign(el.dataset.id); speak(word(s), s, false); },
  "close-express": closeExpress,
  wave(el) {
    const m = el.querySelector(".mascot");
    m.classList.remove("waving");
    void m.offsetWidth;
    m.classList.add("waving");
  },
};

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (el && ACTIONS[el.dataset.action] && el.dataset.action !== "search") ACTIONS[el.dataset.action](el, event);
});

document.addEventListener("input", (event) => {
  if (event.target.dataset.action === "search") {
    state.search = event.target.value;
    updateSignGrid();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeExpress();
  // Keep keyboard focus inside the full-screen Express card.
  const overlay = document.querySelector(".express-full");
  if (overlay && event.key === "Tab") {
    const buttons = overlay.querySelectorAll('button:not([disabled]), a[href], video[controls]');
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
    else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
  }
});

async function start() {
  applyLanguage();
  try {
    const response = await fetch("data/signs.json");
    if (!response.ok) throw new Error(response.status);
    state.data = await response.json();
    state.board = PersonalBoard.restore({ version: 1, items: state.board }, signs().map(sign => sign.id));
  } catch {
    view.innerHTML = `<div class="empty"><p>${t("loadError")}</p></div>`;
    return;
  }
  window.addEventListener("hashchange", () => route());
  route(true);
}

start();
