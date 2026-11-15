// Personal board views and actions. Uses the shared app helpers after startup.
"use strict";

function persistBoard(items) {
  state.board = items;
  state.boardSaved = saveSetting("board", { version: 1, items });
  return state.boardSaved;
}

function boardError(code) {
  return t(({ full: "boardFull", empty: "boardPhraseEmpty", long: "boardPhraseLong" })[code] || "boardInvalid");
}

function boardItemText(item) {
  return PersonalBoard.text(item.type === "sign" ? findSign(item.signId) : item, state.lang);
}

function renderBoardCards() {
  if (!state.board.length) return `<div class="board-empty">${icon("star")}<h2>${t("boardEmpty")}</h2><p>${t("boardEmptyText")}</p></div>`;
  return state.board.map((item, index) => {
    const sign = item.type === "sign" ? findSign(item.signId) : null;
    const primary = boardItemText(item), secondary = (sign || item)[primary.lang === "ar" ? "en" : "ar"];
    return `<article class="board-card" data-board-id="${item.id}" style="${sign ? catColor(sign) : "--cat:var(--lilac)"}">
      <button class="board-use" type="button" data-action="board-express" data-id="${item.id}">
        <span class="board-art">${sign ? signArt(sign, 160) : `<span class="board-text-art" aria-hidden="true">${icon("speaker")}<span>Aa · أ</span></span>`}</span>
        <span class="board-card-text"><span class="board-card-word" lang="${primary.lang}" dir="auto">${esc(primary.text)}</span>
        ${secondary ? `<span class="board-card-other" lang="${primary.lang === "ar" ? "en" : "ar"}" dir="auto">${esc(secondary)}</span>` : ""}
        <span class="board-card-kind">${icon("speaker")}${t(sign ? "listen" : "boardTextCard")}</span></span>
      </button>
      ${state.boardEditing ? `<div class="board-card-tools">
        <button type="button" data-action="board-move" data-id="${item.id}" data-direction="-1" aria-label="${esc(t("boardEarlier", { w: primary.text }))}" ${index === 0 ? "disabled" : ""}>↑</button>
        <button type="button" data-action="board-move" data-id="${item.id}" data-direction="1" aria-label="${esc(t("boardLater", { w: primary.text }))}" ${index === state.board.length - 1 ? "disabled" : ""}>↓</button>
        ${!sign ? `<button type="button" data-action="board-edit-phrase" data-id="${item.id}">${t("boardEditPhrase")}</button>` : ""}
        <button class="board-remove" type="button" data-action="board-remove" data-id="${item.id}" aria-label="${esc(t("boardRemove", { w: primary.text }))}">${icon("close")}</button>
      </div>` : ""}
    </article>`;
  }).join("");
}

function renderBoardPicker() {
  const query = state.boardSearch.trim().toLowerCase();
  const list = signs().filter(sign => !query || sign.en.toLowerCase().includes(query) || sign.ar.includes(query));
  return list.length ? list.map(sign => {
    const selected = state.board.some(item => item.id === `sign-${sign.id}`);
    return `<button class="board-choice" type="button" data-action="board-select" data-id="${sign.id}" aria-pressed="${selected}">
      <span class="board-choice-image">${signArt(sign, 72)}</span><span><strong>${esc(word(sign))}</strong><span lang="${otherLang()}">${esc(otherWord(sign))}</span></span>
      <span class="board-choice-check" aria-hidden="true">${selected ? "✓" : "+"}</span></button>`;
  }).join("") : `<p>${t("boardNoSigns")}</p>`;
}

function renderBoard() {
  return `<section class="personal-board" aria-labelledby="board-title">
    <div class="board-heading"><div><p class="board-eyebrow">${icon("star")}${t("navBoard")}</p><h1 id="board-title" tabindex="-1">${t("boardTitle")}</h1><p class="lead">${t("boardIntro")}</p></div>
      <button class="btn" type="button" data-action="board-manage" aria-pressed="${state.boardEditing}" ${state.board.length ? "" : "disabled"}>${t(state.boardEditing ? "boardDone" : "boardManage")}</button>
    </div>
    <div class="board-meta"><span id="board-count">${t("boardCount", { n: state.board.length, max: PersonalBoard.MAX_ITEMS })}</span><p id="board-storage" role="status" class="${state.boardSaved ? "" : "board-storage-error"}">${t(state.boardSaved ? "boardLocal" : "boardUnsaved")}</p></div>
    <div class="board-grid" id="board-grid">${renderBoardCards()}</div>
    <div class="board-builders">
      <details class="board-panel" id="board-picker" ${state.board.length ? "" : "open"}>
        <summary>${icon("signs")}${t("boardChoose")}</summary>
        <label for="board-search">${t("boardSearch")}</label><input id="board-search" type="search" data-action="board-search" value="${esc(state.boardSearch)}" autocomplete="off">
        <div id="board-choices" class="board-choices" role="group" aria-label="${t("boardChoose")}">${renderBoardPicker()}</div>
        ${referenceNote()}
      </details>
      <details class="board-panel" id="board-composer">
        <summary>${icon("text")}${t("boardAddPhrase")}</summary>
        <p id="board-phrase-hint">${t("boardPhraseHint")}</p>
        <form id="board-phrase-form" aria-describedby="board-phrase-hint">
          <label for="board-phrase-ar">${t("boardArabic")}</label><textarea id="board-phrase-ar" name="ar" lang="ar" dir="rtl" rows="2" maxlength="120" placeholder="${t("boardArabicPh")}"></textarea>
          <label for="board-phrase-en">${t("boardEnglish")}</label><textarea id="board-phrase-en" name="en" lang="en" dir="ltr" rows="2" maxlength="120" placeholder="${t("boardEnglishPh")}"></textarea>
          <p id="board-form-error" role="alert" hidden></p>
          <div class="board-form-actions"><button class="btn btn-primary" type="submit">${t("boardSavePhrase")}</button><button class="btn" type="button" data-action="board-cancel-phrase" hidden>${t("boardCancel")}</button></div>
        </form>
      </details>
    </div>
  </section>`;
}

function refreshBoard(focusSelector) {
  const grid = document.getElementById("board-grid");
  if (grid) {
    grid.innerHTML = renderBoardCards();
    document.getElementById("board-count").textContent = t("boardCount", { n: state.board.length, max: PersonalBoard.MAX_ITEMS });
    const storage = document.getElementById("board-storage");
    storage.textContent = t(state.boardSaved ? "boardLocal" : "boardUnsaved");
    storage.classList.toggle("board-storage-error", !state.boardSaved);
    const manage = view.querySelector('[data-action="board-manage"]');
    manage.disabled = !state.board.length;
    manage.textContent = t(state.boardEditing ? "boardDone" : "boardManage");
    manage.setAttribute("aria-pressed", String(state.boardEditing));
  }
  view.querySelectorAll('[data-action="board-toggle"], [data-action="board-select"]').forEach(button => {
    const selected = state.board.some(item => item.id === `sign-${button.dataset.id}`);
    button.setAttribute("aria-pressed", String(selected));
    if (button.dataset.action === "board-toggle") button.querySelector("span").textContent = t(selected ? "boardRemoveSign" : "boardAdd");
    else button.querySelector(".board-choice-check").textContent = selected ? "✓" : "+";
  });
  if (focusSelector) view.querySelector(focusSelector)?.focus();
}

function changeBoard(result, message, focusSelector) {
  if (result.error) { showToast(boardError(result.error)); return false; }
  persistBoard(result.items);
  refreshBoard(focusSelector);
  showToast(state.boardSaved ? message : t("boardUnsaved"));
  return true;
}

function resetBoardForm() {
  const form = document.getElementById("board-phrase-form");
  form.reset();
  delete form.dataset.editing;
  form.querySelector('[type="submit"]').textContent = t("boardSavePhrase");
  form.querySelector('[data-action="board-cancel-phrase"]').hidden = true;
  document.getElementById("board-form-error").hidden = true;
}

function speakBoardPhrase(item) {
  const phrase = PersonalBoard.text(item, state.lang);
  speakWithBrowser(phrase.text, phrase.lang);
}

function openBoardPhrase(item, opener) {
  closeExpress();
  const overlay = document.createElement("div");
  overlay.className = "express-full phrase-full";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", PersonalBoard.text(item, state.lang).text);
  overlay.style.cssText = "--cat:var(--lilac)";
  overlay.innerHTML = `<div class="express-card"><p class="board-eyebrow">${icon("text")}${t("boardTextCard")}</p>
    ${item.ar ? `<p class="express-ar" lang="ar" dir="rtl">${esc(item.ar)}</p>` : ""}
    ${item.en ? `<p class="express-en" lang="en" dir="ltr">${esc(item.en)}</p>` : ""}
    <div class="express-actions"><button class="btn" type="button" data-action="board-repeat" data-id="${item.id}">${icon("speaker")}${t("sayAgain")}</button>
    <button class="btn btn-primary" type="button" data-action="close-express">${icon("close")}${t("close")}</button></div></div>`;
  overlay.returnFocus = opener;
  document.body.append(overlay);
  document.body.classList.add("no-scroll");
  overlay.querySelector('[data-action="close-express"]').focus();
  speakBoardPhrase(item);
}

const BOARD_ACTIONS = {
  "board-toggle"(button) {
    if (!findSign(button.dataset.id)) return;
    const selected = button.getAttribute("aria-pressed") === "true";
    changeBoard(PersonalBoard.toggleSign(state.board, button.dataset.id), t(selected ? "boardRemoved" : "boardAdded"));
  },
  "board-select"(button) { BOARD_ACTIONS["board-toggle"](button); },
  "board-manage"(button) {
    state.boardEditing = !state.boardEditing;
    refreshBoard();
    button.focus();
  },
  "board-express"(button) {
    const item = state.board.find(item => item.id === button.dataset.id);
    if (!item) return;
    if (item.type === "sign") openExpress(item.signId, button);
    else openBoardPhrase(item, button);
  },
  "board-repeat"(button) {
    const item = state.board.find(item => item.id === button.dataset.id && item.type === "phrase");
    if (item) speakBoardPhrase(item);
  },
  "board-move"(button) {
    const id = button.dataset.id;
    changeBoard({ items: PersonalBoard.move(state.board, id, Number(button.dataset.direction)) }, t("boardMoved"), `[data-board-id="${id}"] .board-use`);
  },
  "board-remove"(button) {
    const index = state.board.findIndex(item => item.id === button.dataset.id);
    const items = PersonalBoard.remove(state.board, button.dataset.id);
    const next = items[Math.min(index, items.length - 1)];
    changeBoard({ items }, t("boardRemoved"), next ? `[data-board-id="${next.id}"] .board-use` : "#board-picker summary");
    // Removing an edited phrase cancels its draft as well.
    if (document.getElementById("board-phrase-form")?.dataset.editing === button.dataset.id) resetBoardForm();
  },
  "board-edit-phrase"(button) {
    const item = state.board.find(item => item.id === button.dataset.id && item.type === "phrase");
    if (!item) return;
    resetBoardForm();
    const form = document.getElementById("board-phrase-form");
    form.dataset.editing = item.id;
    form.elements.en.value = item.en;
    form.elements.ar.value = item.ar;
    form.querySelector('[type="submit"]').textContent = t("boardEditPhrase");
    form.querySelector('[data-action="board-cancel-phrase"]').hidden = false;
    document.getElementById("board-composer").open = true;
    form.elements[state.lang].focus();
  },
  "board-cancel-phrase"() { resetBoardForm(); document.getElementById(`board-phrase-${state.lang}`).focus(); },
};

document.addEventListener("input", event => {
  if (event.target.dataset.action !== "board-search") return;
  state.boardSearch = event.target.value;
  document.getElementById("board-choices").innerHTML = renderBoardPicker();
});

document.addEventListener("submit", event => {
  const form = event.target;
  if (form.id !== "board-phrase-form") return;
  event.preventDefault();
  const values = new FormData(form);
  const id = "phrase-" + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
  const result = PersonalBoard.savePhrase(state.board, { id: form.dataset.editing, en: values.get("en"), ar: values.get("ar") }, id);
  const error = document.getElementById("board-form-error");
  if (result.error) { error.textContent = boardError(result.error); error.hidden = false; return; }
  changeBoard(result, t("boardPhraseSaved"), `[data-board-id="${result.id}"] .board-use`);
  resetBoardForm();
  document.getElementById("board-composer").open = false;
});
