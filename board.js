// Device-local communication board. Pure operations also run in Node tests.
"use strict";
const PersonalBoard = (() => {
  const MAX_ITEMS = 40;
  const MAX_TEXT = 120;
  const clean = value => typeof value === "string" ? value.trim() : "";
  const validPhraseId = id => typeof id === "string" && /^phrase-[a-zA-Z0-9-]{1,80}$/.test(id);

  function restore(saved, signIds = null) {
    if (!saved || saved.version !== 1 || !Array.isArray(saved.items)) return [];
    const items = [], seen = new Set();
    for (const entry of saved.items) {
      if (!entry || typeof entry !== "object") continue;
      let item;
      if (entry.type === "sign" && typeof entry.signId === "string" && /^[a-z0-9-]{1,60}$/.test(entry.signId) && (!signIds || signIds.includes(entry.signId))) {
        item = { id: `sign-${entry.signId}`, type: "sign", signId: entry.signId };
      } else if (entry.type === "phrase" && validPhraseId(entry.id)) {
        const en = clean(entry.en), ar = clean(entry.ar);
        if ((en || ar) && en.length <= MAX_TEXT && ar.length <= MAX_TEXT) item = { id: entry.id, type: "phrase", en, ar };
      }
      if (item && !seen.has(item.id)) { items.push(item); seen.add(item.id); }
      if (items.length >= MAX_ITEMS) break;
    }
    return items;
  }

  function toggleSign(items, signId) {
    if (typeof signId !== "string" || !/^[a-z0-9-]{1,60}$/.test(signId)) return { items, error: "invalid" };
    const id = `sign-${signId}`;
    if (items.some(item => item.id === id)) return { items: remove(items, id) };
    if (items.length >= MAX_ITEMS) return { items, error: "full" };
    return { items: [...items, { id, type: "sign", signId }] };
  }

  function savePhrase(items, values, newId) {
    const en = clean(values.en), ar = clean(values.ar);
    if (!en && !ar) return { items, error: "empty" };
    if (en.length > MAX_TEXT || ar.length > MAX_TEXT) return { items, error: "long" };
    const editing = items.find(item => item.id === values.id && item.type === "phrase");
    if (values.id && !editing) return { items, error: "invalid" };
    if (!editing && items.length >= MAX_ITEMS) return { items, error: "full" };
    const id = editing ? editing.id : newId;
    if (!validPhraseId(id) || (!editing && items.some(item => item.id === id))) return { items, error: "invalid" };
    const item = { id, type: "phrase", en, ar };
    return { items: editing ? items.map(old => old.id === id ? item : old) : [...items, item], id };
  }

  function move(items, id, direction) {
    const from = items.findIndex(item => item.id === id), to = from + direction;
    if (![-1, 1].includes(direction) || from < 0 || to < 0 || to >= items.length) return items;
    const result = [...items];
    [result[from], result[to]] = [result[to], result[from]];
    return result;
  }

  function remove(items, id) { return items.filter(item => item.id !== id); }
  function text(item, lang) {
    const actual = item[lang] ? lang : lang === "ar" ? "en" : "ar";
    return { text: item[actual] || "", lang: actual };
  }
  return { MAX_ITEMS, MAX_TEXT, restore, toggleSign, savePhrase, move, remove, text };
})();
if (typeof module !== "undefined" && module.exports) module.exports = PersonalBoard;
