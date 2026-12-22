/*
 * 📚 Kelime Kartları — kelime çalışma aracı.
 *
 * Üç görünüm: 📋 Liste, 🎴 Kartlar (Leitner aralıklı tekrar), 📝 Kendini Test
 * Et (çoktan seçmeli EN→TR / TR→EN, yazarak). İlerleme bu cihazın
 * localStorage'ında tutulur — öğrenci adı vb. HİÇBİR kişisel bilgi sorulmaz,
 * saklanmaz.
 *
 * Leitner kaydı (localStorage "hub-kk-leitner"):
 *   { v: 1, words: { "<ns>|<en>|<tr>": { b: kutu 1-5, t: son görülme (ms), w: yanlış sayısı } } }
 * ns = "meb" / "twinkl" (müfredat). Anahtar en|tr bazlı: "Karışık" seçimde
 * ünite kopyaları da aynı kelimeyi aynı kayda bağlar; aynı kelime iki
 * ünitede geçiyorsa ilerleme ortaktır (öğrenilen kelime öğrenilmiştir).
 */

var STORE_KEY = "hub-kk-leitner";
var DAY = 24 * 60 * 60 * 1000;
// Kutu -> tekrar aralığı. 1. kutu her zaman "zamanı gelmiş" sayılır.
var BOX_INTERVAL = { 1: 0, 2: 1 * DAY, 3: 3 * DAY, 4: 7 * DAY, 5: 16 * DAY };
var LEARNED_BOX = 4;
var STUDY_SESSION_SIZE = 20;

var escapeHtml = HubPlay.escapeHtml;
var shuffle = HubSetup.shuffle;
var showScreen = HubSetup.screenSwitcher();

HubSound.bindToggle(document.getElementById("sound-toggle"));

var state = {
  ns: "meb",
  groups: [],
  pool: [],          // tekilleştirilmiş kelimeler {en, tr, key}
  deck: [],          // kart destesi (Tekrar ile aynı kelime tekrar girebilir)
  cardIndex: 0,
  flipped: false,
  trFirst: false,
  studyMode: false,
  sessionKnow: 0,
  sessionAgain: 0,
  tab: "list",
  test: null
};

/* ---------- Zamanlayıcılar: later() + generation ---------- */

var generation = 0;
function later(fn, ms) {
  var gen = generation;
  return setTimeout(function () { if (gen === generation) fn(); }, ms);
}

/* ---------- Leitner kayıtları ---------- */

var store = loadStore();

function loadStore() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    var data = raw ? JSON.parse(raw) : null;
    if (data && data.words && typeof data.words === "object") return data;
  } catch (e) { /* bozuk kayıt / erişim yok -> sıfırdan */ }
  return { v: 1, words: {} };
}

function saveStore() {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* özel mod vb. */ }
}

function nsOf(grade) {
  return grade && grade.group && grade.group.indexOf("Twinkl") === 0 ? "twinkl" : "meb";
}

function wordKey(ns, w) {
  return ns + "|" + w.en.trim().toLowerCase() + "|" + w.tr.trim().toLowerCase();
}

function rec(key) { return store.words[key] || null; }

function boxOf(key) { var r = rec(key); return r ? r.b : 0; }

function isDue(r, now) {
  return !r || now - r.t >= (BOX_INTERVAL[r.b] || 0);
}

function isHard(key) {
  var r = rec(key);
  return !!r && r.b === 1 && r.w > 0;
}

// result: "know" (kutu +1), "again" (kutu 1, yanlış +1), "seen" (kutu aynı)
function markWord(word, result) {
  var r = rec(word.key) || { b: 1, t: 0, w: 0 };
  if (result === "know") r.b = Math.min(5, (r.b || 1) + 1);
  else if (result === "again") { r.b = 1; r.w = (r.w || 0) + 1; }
  r.t = Date.now();
  store.words[word.key] = r;
  saveStore();
}

// Öncelik: zorlanılan/zamanı gelenler -> hiç görülmemişler -> yüksek kutular -> zamanı gelmeyenler.
function prioritized(words) {
  var now = Date.now();
  function score(w) {
    var r = rec(w.key);
    if (!r) return 1.5;
    return isDue(r, now) ? r.b : 10 + r.b;
  }
  return shuffle(words.slice()).sort(function (a, b) { return score(a) - score(b); });
}

/* ---------- Kurulum ekranı ---------- */

var unitWordCountEl = document.getElementById("unit-word-count");
var unitErrorEl = document.getElementById("unit-error");

function toWords(ns, list) {
  return list.map(function (w) { return { en: w.en, tr: w.tr, key: wordKey(ns, w) }; });
}

function buildGroups(units, ns) {
  return units.map(function (u) { return { title: u.title, words: toWords(ns, u.words) }; });
}

function dedupe(groups) {
  var seen = {};
  var out = [];
  groups.forEach(function (g) {
    g.words.forEach(function (w) {
      if (seen[w.key]) return;
      seen[w.key] = true;
      out.push(w);
    });
  });
  return out;
}

function hardWords() {
  var grade = picker.grade();
  var ns = nsOf(grade);
  return dedupe(buildGroups(grade.units, ns)).filter(function (w) { return isHard(w.key); });
}

function updateSetupInfo() {
  var grade = picker.grade();
  var ns = nsOf(grade);
  var units = picker.checkedUnits();
  var groups = buildGroups(units, ns);
  var count = dedupe(groups).length;
  unitWordCountEl.textContent = count > 0 ? count + " kelime seçildi" : "";

  // Seçili ünitelerin ilerlemesi
  var panel = document.getElementById("progress-panel");
  panel.hidden = groups.length === 0;
  document.getElementById("progress-list").innerHTML = groups.map(function (g) {
    var learned = g.words.filter(function (w) { return boxOf(w.key) >= LEARNED_BOX; }).length;
    var total = g.words.length;
    var pct = total ? Math.round(learned / total * 100) : 0;
    return (
      '<div class="progress-row">' +
        '<span class="progress-title">' + escapeHtml(g.title) + "</span>" +
        '<span class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total +
          '" aria-valuenow="' + learned + '"><span style="width:' + pct + '%"></span></span>' +
        '<span class="progress-num">' + learned + " / " + total + " öğrenildi</span>" +
      "</div>"
    );
  }).join("");

  var hard = hardWords().length;
  document.getElementById("hard-count").textContent = hard;
  document.getElementById("hard-deck-btn").disabled = hard === 0;
}

document.getElementById("reset-progress-btn").addEventListener("click", function () {
  var units = picker.checkedUnits();
  if (units.length === 0) return;
  var words = dedupe(buildGroups(units, nsOf(picker.grade())));
  var ok = window.confirm("Seçili " + units.length + " ünitedeki " + words.length +
    " kelimenin ilerlemesi silinecek (kutular ve yanlış sayıları). Emin misin?");
  if (!ok) return;
  words.forEach(function (w) { delete store.words[w.key]; });
  saveStore();
  updateSetupInfo();
});

function openDeck(groups, title) {
  generation++;
  state.groups = groups;
  state.pool = dedupe(groups);
  state.test = null;
  document.getElementById("deck-title").textContent = title + " · " + state.pool.length + " kelime";
  renderListView();
  setupFlashcards(false);
  resetTestPanels();
  showScreen("screen-view");
  switchTab("list");
}

document.getElementById("view-btn").addEventListener("click", function () {
  var units = picker.checkedUnits();
  if (units.length === 0) {
    unitErrorEl.textContent = "En az bir ünite seçmelisin.";
    unitErrorEl.hidden = false;
    return;
  }
  unitErrorEl.hidden = true;
  var grade = picker.grade();
  state.ns = nsOf(grade);
  var title = units.length === 1 ? units[0].title : grade.label + " · " + units.length + " ünite";
  openDeck(buildGroups(units, state.ns), title);
});

document.getElementById("hard-deck-btn").addEventListener("click", function () {
  var words = hardWords();
  if (words.length === 0) return;
  var grade = picker.grade();
  state.ns = nsOf(grade);
  unitErrorEl.hidden = true;
  openDeck([{ title: "⭐ Zor Kelimeler", words: words }], "⭐ Zor Kelimeler — " + grade.label);
});

document.querySelectorAll('[data-action="back-to-setup"]').forEach(function (btn) {
  btn.addEventListener("click", function () {
    generation++;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    updateSetupInfo();
    showScreen("screen-setup");
  });
});

/* ---------- Sekmeler ---------- */

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll(".mode-tab").forEach(function (b) {
    b.classList.toggle("active", b.getAttribute("data-tab") === tab);
  });
  document.getElementById("list-view").hidden = tab !== "list";
  document.getElementById("flashcard-view").hidden = tab !== "flashcard";
  document.getElementById("test-view").hidden = tab !== "test";
  if (tab === "list") renderListView();   // kutu göstergeleri güncel kalsın
  if (tab === "flashcard") renderFlashcard();
}

document.querySelectorAll(".mode-tab").forEach(function (b) {
  b.addEventListener("click", function () { switchTab(b.getAttribute("data-tab")); });
});

/* ---------- Sesli okuma (cihaz destekliyorsa) ---------- */

var canSpeak = typeof HubSpeech !== "undefined" && HubSpeech.available();

function speakBtn(text) {
  if (!canSpeak) return "";
  return ' <button type="button" class="speak-btn" data-say="' + escapeHtml(text) + '" aria-label="Sesli oku">🔊</button>';
}

document.addEventListener("click", function (e) {
  var btn = e.target.closest(".speak-btn[data-say]");
  if (btn) HubSpeech.speak(btn.getAttribute("data-say"));
});

/* ---------- Liste ---------- */

function boxMeter(key) {
  var b = boxOf(key);
  var pips = "";
  for (var i = 1; i <= 5; i++) pips += '<i class="' + (i <= b ? "on" : "") + '"></i>';
  var label = b === 0 ? "Henüz çalışılmadı" : "Kutu " + b + "/5" + (b >= LEARNED_BOX ? " · öğrenildi" : "");
  return '<span class="box-meter b' + b + (isHard(key) ? " hard" : "") + '" title="' + label + '" aria-label="' + label + '">' + pips + "</span>";
}

function renderListView() {
  var container = document.getElementById("list-container");
  container.innerHTML = state.groups.map(function (group) {
    var rows = group.words.map(function (w) {
      return (
        '<div class="word-row">' +
          '<span class="word-en" lang="en">' + escapeHtml(w.en) + speakBtn(w.en) + "</span>" +
          boxMeter(w.key) +
          '<span class="word-tr" data-tr="' + escapeHtml(w.tr) + '">' + escapeHtml(w.tr) + "</span>" +
        "</div>"
      );
    }).join("");

    return (
      '<div class="unit-group">' +
        "<h3>" + escapeHtml(group.title) + " (" + group.words.length + " kelime)</h3>" +
        '<div class="word-table">' + rows + "</div>" +
      "</div>"
    );
  }).join("");

  applyHideMeanings(document.getElementById("hide-meanings-toggle").checked);
}

function applyHideMeanings(hide) {
  document.querySelectorAll("#list-container .word-tr").forEach(function (el) {
    if (hide) {
      var tr = el.getAttribute("data-tr");
      el.innerHTML = '<button type="button" class="reveal-btn">Göster</button>';
      el.querySelector(".reveal-btn").addEventListener("click", function () {
        el.textContent = tr;
      });
    } else {
      el.textContent = el.getAttribute("data-tr");
    }
  });
}

document.getElementById("hide-meanings-toggle").addEventListener("change", function (e) {
  applyHideMeanings(e.target.checked);
});

/* ---------- Kartlar (Leitner) ---------- */

function setupFlashcards(doShuffle) {
  state.deck = state.pool.slice();
  if (doShuffle) shuffle(state.deck);
  state.studyMode = false;
  startSession();
}

function startStudySession() {
  state.deck = prioritized(state.pool).slice(0, STUDY_SESSION_SIZE);
  state.studyMode = true;
  startSession();
}

function startSession() {
  state.cardIndex = 0;
  state.sessionKnow = 0;
  state.sessionAgain = 0;
  state.sessionDone = false;
  renderFlashcard();
}

function currentCard() { return state.deck[state.cardIndex] || null; }

function renderSessionInfo() {
  var el = document.getElementById("session-info");
  var parts = [];
  if (state.studyMode) parts.push("🧠 Çalışma oturumu (önce zorlandıkların)");
  if (state.sessionKnow || state.sessionAgain) {
    parts.push("✅ " + state.sessionKnow + " · 🔁 " + state.sessionAgain);
  }
  if (state.sessionDone) parts.push("🎉 Deste bitti! Baştan devam edebilir ya da teste geçebilirsin.");
  el.textContent = parts.join(" — ");
}

function renderFlashcard() {
  var cardEl = document.getElementById("flashcard");
  var frontEl = document.getElementById("flashcard-front-text");
  var backEl = document.getElementById("flashcard-back-text");
  var badge = document.getElementById("card-box-badge");
  var total = state.deck.length;
  var buttons = ["know-btn", "again-btn", "prev-card-btn", "next-card-btn"];

  state.flipped = false;
  cardEl.classList.remove("flipped");
  renderSessionInfo();

  if (total === 0) {
    frontEl.textContent = "Kelime yok";
    frontEl.removeAttribute("lang");
    backEl.textContent = "";
    badge.textContent = "";
    document.getElementById("flashcard-progress").textContent = "0 / 0";
    buttons.forEach(function (id) { document.getElementById(id).disabled = true; });
    return;
  }
  buttons.forEach(function (id) { document.getElementById(id).disabled = false; });

  var word = currentCard();
  var front = state.trFirst ? word.tr : word.en;
  var back = state.trFirst ? word.en : word.tr;
  frontEl.textContent = front;
  backEl.textContent = back;
  if (state.trFirst) { frontEl.removeAttribute("lang"); backEl.setAttribute("lang", "en"); }
  else { frontEl.setAttribute("lang", "en"); backEl.removeAttribute("lang"); }

  var b = boxOf(word.key);
  badge.textContent = b === 0 ? "Yeni" : (isHard(word.key) ? "⭐ " : "") + "Kutu " + b + "/5";
  document.getElementById("flashcard-progress").textContent = (state.cardIndex + 1) + " / " + total;
}

function flipCard() {
  if (state.deck.length === 0) return;
  state.flipped = !state.flipped;
  document.getElementById("flashcard").classList.toggle("flipped", state.flipped);
}

function nextCard() {
  if (state.deck.length === 0) return;
  if (state.cardIndex === state.deck.length - 1) state.sessionDone = true;
  state.cardIndex = (state.cardIndex + 1) % state.deck.length;
  renderFlashcard();
}

function prevCard() {
  if (state.deck.length === 0) return;
  state.cardIndex = (state.cardIndex - 1 + state.deck.length) % state.deck.length;
  renderFlashcard();
}

function answerCard(result) {
  var word = currentCard();
  if (!word) return;
  markWord(word, result);
  if (result === "know") {
    state.sessionKnow++;
    HubSound.tap();
  } else {
    state.sessionAgain++;
    HubSound.undo();
    // Kart birkaç kart sonra yeniden gelsin (zaten yakında gelecekse ekleme).
    var at = Math.min(state.cardIndex + 4, state.deck.length);
    var upcoming = state.deck.slice(state.cardIndex + 1, at + 1);
    if (upcoming.indexOf(word) === -1) state.deck.splice(at, 0, word);
  }
  nextCard();
}

document.getElementById("flashcard").addEventListener("click", flipCard);
document.getElementById("next-card-btn").addEventListener("click", nextCard);
document.getElementById("prev-card-btn").addEventListener("click", prevCard);
document.getElementById("know-btn").addEventListener("click", function () { answerCard("know"); });
document.getElementById("again-btn").addEventListener("click", function () { answerCard("again"); });
document.getElementById("shuffle-btn").addEventListener("click", function () { setupFlashcards(true); });
document.getElementById("restart-cards-btn").addEventListener("click", function () { setupFlashcards(false); });
document.getElementById("study-btn").addEventListener("click", startStudySession);
document.getElementById("direction-btn").addEventListener("click", function () {
  state.trFirst = !state.trFirst;
  this.textContent = state.trFirst ? "⇄ Önce İngilizce" : "⇄ Önce Türkçe";
  renderFlashcard();
});

if (canSpeak) {
  var speakCardBtn = document.getElementById("speak-card-btn");
  speakCardBtn.hidden = false;
  speakCardBtn.addEventListener("click", function () {
    var word = currentCard();
    if (word) HubSpeech.speak(word.en);
  });
}

/* ---------- Kendini Test Et ---------- */

var testSetupEl = document.getElementById("test-setup");
var testQuestionEl = document.getElementById("test-question");
var testResultEl = document.getElementById("test-result");
var mcOptionsEl = document.getElementById("mc-options");
var typeForm = document.getElementById("type-form");
var typeInput = document.getElementById("type-input");
var feedbackEl = document.getElementById("test-feedback");
var nextBtn = document.getElementById("test-next-btn");

function resetTestPanels() {
  testSetupEl.hidden = false;
  testQuestionEl.hidden = true;
  testResultEl.hidden = true;
}

function selectedTestType() {
  return document.querySelector('input[name="test-type"]:checked').value;
}

document.getElementById("start-test-btn").addEventListener("click", function () {
  var countVal = document.getElementById("test-count").value;
  var words = prioritized(state.pool);
  if (countVal !== "all") words = words.slice(0, parseInt(countVal, 10));
  startTest(selectedTestType(), shuffle(words));
});

function startTest(type, words) {
  generation++;
  // Yazarak testte Türkçesi cevabı ele veren girdiler (Vietnam, pizza,
  // "tablet bilgisayar") atlanır.
  if (type === "type") words = words.filter(function (w) { return !givesAway(w); });
  state.test = { type: type, queue: words, index: 0, score: 0, missed: [], answered: false, hints: 0 };
  testSetupEl.hidden = true;
  testResultEl.hidden = true;
  testQuestionEl.hidden = false;
  if (words.length === 0) { finishTest(); return; }
  renderQuestion();
}

// Normalleştirme: büyük/küçük harf, boşluk, düz/kıvrık kesme işareti, aksan.
function normalize(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019\u02bc`´]/g, "'")
    .toLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/[.!?]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function givesAway(w) {
  var en = normalize(w.en), tr = normalize(w.tr);
  return (" " + tr.replace(/[(),;]/g, " ") + " ").indexOf(" " + en + " ") !== -1;
}

function acceptedAnswers(en) {
  var full = normalize(en);
  var list = [full];
  // "waiter/waitress" gibi tek kelimelik seçenekler: ikisi de kabul.
  if (/^[^ /]+(\/[^ /]+)+$/.test(full)) list = list.concat(full.split("/"));
  return list;
}

function distractors(word, field) {
  var lower = function (s) { return s.trim().toLowerCase(); };
  var usedLabels = {};
  usedLabels[lower(word[field])] = true;
  var picked = [];
  function take(cands) {
    shuffle(cands.slice()).forEach(function (w) {
      if (picked.length >= 3) return;
      if (lower(w.en) === lower(word.en) || lower(w.tr) === lower(word.tr)) return;
      var label = lower(w[field]);
      if (usedLabels[label]) return;
      usedLabels[label] = true;
      picked.push(w);
    });
  }
  take(state.pool);
  if (picked.length < 3) {
    // Havuz küçükse (tek ünite, Zor Kelimeler) aynı sınıfın diğer ünitelerinden tamamla.
    var grade = picker.grade();
    take(dedupe(buildGroups(grade.units, nsOf(grade))));
  }
  return picked;
}

function renderQuestion() {
  var t = state.test;
  var word = t.queue[t.index];
  t.answered = false;
  t.hints = 0;
  feedbackEl.textContent = "";
  feedbackEl.className = "test-feedback";
  nextBtn.hidden = true;

  document.getElementById("test-progress").textContent = "Soru " + (t.index + 1) + " / " + t.queue.length;
  document.getElementById("test-score").textContent = "✅ " + t.score;

  var promptEl = document.getElementById("test-prompt");
  var labelEl = document.getElementById("test-prompt-label");
  var speak = document.getElementById("test-speak-btn");
  var enPrompt = t.type === "mc-en";
  promptEl.textContent = enPrompt ? word.en : word.tr;
  if (enPrompt) promptEl.setAttribute("lang", "en"); else promptEl.removeAttribute("lang");
  labelEl.textContent = t.type === "mc-en" ? "Bu kelimenin Türkçesi hangisi?"
    : t.type === "mc-tr" ? "Bunun İngilizcesi hangisi?" : "İngilizcesini yaz:";
  speak.hidden = !(canSpeak && enPrompt);
  speak.setAttribute("data-say", word.en);

  if (t.type === "type") {
    mcOptionsEl.hidden = true;
    mcOptionsEl.innerHTML = "";
    typeForm.hidden = false;
    typeInput.value = "";
    typeInput.disabled = false;
    typeInput.className = "type-input";
    document.getElementById("hint-btn").disabled = false;
    document.getElementById("skip-btn").disabled = false;
    document.getElementById("check-btn").disabled = false;
    renderPattern(word);
    typeInput.focus();
    return;
  }

  typeForm.hidden = true;
  mcOptionsEl.hidden = false;
  var field = t.type === "mc-en" ? "tr" : "en";
  var options = shuffle([word].concat(distractors(word, field)));
  mcOptionsEl.innerHTML = options.map(function (w, i) {
    return '<button type="button" class="mc-option" data-correct="' + (w === word ? "1" : "0") + '"' +
      (field === "en" ? ' lang="en"' : "") + '><span class="mc-key">' + (i + 1) + "</span>" +
      escapeHtml(w[field]) + "</button>";
  }).join("");
}

mcOptionsEl.addEventListener("click", function (e) {
  var btn = e.target.closest(".mc-option");
  if (btn) chooseOption(btn);
});

function chooseOption(btn) {
  var t = state.test;
  if (!t || t.answered) return;
  var correct = btn.getAttribute("data-correct") === "1";
  mcOptionsEl.querySelectorAll(".mc-option").forEach(function (b) {
    b.disabled = true;
    if (b.getAttribute("data-correct") === "1") b.classList.add("correct");
  });
  if (!correct) btn.classList.add("wrong");
  resolveAnswer(correct ? "know" : "again");
}

function renderPattern(word) {
  var t = state.test;
  var shown = 0;
  var out = "";
  for (var i = 0; i < word.en.length; i++) {
    var ch = word.en[i];
    if (/[a-zA-ZÀ-ÿ]/.test(ch)) {
      out += shown < t.hints ? ch : "_";
      shown++;
    } else {
      out += ch === " " ? "\u00a0\u00a0" : ch;
    }
    out += "\u2009";
  }
  document.getElementById("type-pattern").textContent = out;
}

function letterCount(en) { return (en.match(/[a-zA-ZÀ-ÿ]/g) || []).length; }

document.getElementById("hint-btn").addEventListener("click", function () {
  var t = state.test;
  if (!t || t.answered) return;
  var word = t.queue[t.index];
  t.hints++;
  renderPattern(word);
  if (t.hints >= letterCount(word.en)) { resolveAnswer("again", "Harflerin hepsi açıldı."); return; }
  typeInput.focus();
});

document.getElementById("skip-btn").addEventListener("click", function () {
  if (state.test && !state.test.answered) resolveAnswer("again");
});

typeForm.addEventListener("submit", function (e) {
  e.preventDefault();
  var t = state.test;
  if (!t || t.answered) return;
  var value = normalize(typeInput.value);
  if (!value) { typeInput.focus(); return; }
  var word = t.queue[t.index];
  var ok = acceptedAnswers(word.en).indexOf(value) !== -1;
  if (ok) resolveAnswer(t.hints > 0 ? "seen" : "know");
  else resolveAnswer("again");
});

// result: know (doğru) / seen (ipucuyla doğru: kutu yükselmez) / again (yanlış)
function resolveAnswer(result, note) {
  var t = state.test;
  var word = t.queue[t.index];
  t.answered = true;
  markWord(word, result);

  if (t.type === "type") {
    typeInput.disabled = true;
    typeInput.classList.add(result === "again" ? "wrong" : "correct");
    document.getElementById("hint-btn").disabled = true;
    document.getElementById("skip-btn").disabled = true;
    document.getElementById("check-btn").disabled = true;
  }

  if (result === "again") {
    if (t.missed.indexOf(word) === -1) t.missed.push(word);
    HubSound.wrong();
    feedbackEl.className = "test-feedback bad";
    feedbackEl.innerHTML = (note ? escapeHtml(note) + " " : "") + "Doğrusu: <strong lang=\"en\">" +
      escapeHtml(word.en) + "</strong> = " + escapeHtml(word.tr) + speakBtn(word.en);
  } else {
    t.score++;
    HubSound.correct();
    feedbackEl.className = "test-feedback good";
    feedbackEl.innerHTML = result === "seen"
      ? "✅ Doğru! (ipucuyla — kelime aynı kutuda kaldı)"
      : "✅ Doğru! <strong lang=\"en\">" + escapeHtml(word.en) + "</strong> = " + escapeHtml(word.tr);
    if (canSpeak && t.type !== "mc-en") HubSpeech.speak(word.en);
  }
  document.getElementById("test-score").textContent = "✅ " + t.score;
  nextBtn.hidden = false;
  nextBtn.textContent = t.index + 1 < t.queue.length ? "Devam ▶" : "Sonucu Gör ▶";
  nextBtn.focus();
  if (result !== "again") later(nextQuestion, 1100);
}

function nextQuestion() {
  var t = state.test;
  if (!t || !t.answered) return;
  generation++;
  t.index++;
  if (t.index >= t.queue.length) finishTest();
  else renderQuestion();
}

nextBtn.addEventListener("click", nextQuestion);

document.getElementById("quit-test-btn").addEventListener("click", function () {
  var t = state.test;
  if (!t) return;
  generation++;
  // Yanıtlanmamış soru sayılmaz.
  if (!t.answered) t.queue = t.queue.slice(0, t.index);
  else t.queue = t.queue.slice(0, t.index + 1);
  finishTest();
});

function finishTest() {
  var t = state.test;
  testQuestionEl.hidden = true;
  testResultEl.hidden = false;
  var total = t.queue.length;
  var pct = total ? Math.round(t.score / total * 100) : 0;
  document.getElementById("result-title").textContent =
    total === 0 ? "Soru yok" : pct >= 80 ? "🎉 Harika!" : pct >= 50 ? "👍 İyi gidiyor" : "💪 Biraz daha çalışalım";
  document.getElementById("result-score").textContent =
    total === 0 ? "Hiç soru yanıtlanmadı." : t.score + " / " + total + " doğru (%" + pct + ")";
  var missedWrap = document.getElementById("missed-wrap");
  missedWrap.hidden = t.missed.length === 0;
  document.getElementById("missed-list").innerHTML = t.missed.map(function (w) {
    return '<div class="word-row"><span class="word-en" lang="en">' + escapeHtml(w.en) + speakBtn(w.en) +
      '</span><span class="word-tr">' + escapeHtml(w.tr) + "</span></div>";
  }).join("");
  document.getElementById("retry-missed-btn").hidden = t.missed.length === 0;
  if (total > 0 && pct >= 80) { HubSound.win(); HubPlay.confetti(); }
  // Çalışılan kutular değişti: liste göstergeleri bir sonraki açılışta yenilenir.
}

document.getElementById("retry-missed-btn").addEventListener("click", function () {
  var t = state.test;
  if (!t || t.missed.length === 0) return;
  startTest(t.type, shuffle(t.missed.slice()));
});

document.getElementById("new-test-btn").addEventListener("click", function () {
  generation++;
  resetTestPanels();
});

/* ---------- Klavye ---------- */

document.addEventListener("keydown", function (e) {
  if (document.getElementById("screen-view").hidden) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var tag = e.target.tagName;
  var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  var onButton = tag === "BUTTON";

  if (state.tab === "flashcard") {
    if (typing) return;
    if (e.key === "ArrowRight") { e.preventDefault(); nextCard(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); prevCard(); }
    // Boşluk her zaman çevirir (odak bir düğmedeyse o düğmeye basmasın);
    // Enter düğmedeyse düğmenin kendi işini yapar.
    else if (e.key === " " || (e.key === "Enter" && !onButton)) { e.preventDefault(); flipCard(); }
    else if (e.key === "1") { e.preventDefault(); answerCard("know"); }
    else if (e.key === "2") { e.preventDefault(); answerCard("again"); }
    return;
  }

  if (state.tab === "test" && state.test && !testQuestionEl.hidden) {
    var t = state.test;
    if (t.answered && e.key === "Enter" && !onButton) { e.preventDefault(); nextQuestion(); return; }
    if (typing || t.type === "type" || t.answered) return;
    var n = parseInt(e.key, 10);
    var opts = mcOptionsEl.querySelectorAll(".mc-option");
    if (n >= 1 && n <= opts.length) { e.preventDefault(); chooseOption(opts[n - 1]); }
  }
});

/* ---------- Başlat ---------- */

var picker = HubSetup.unitPicker({ source: CURRICULUM, onChange: updateSetupInfo });
picker.start();
