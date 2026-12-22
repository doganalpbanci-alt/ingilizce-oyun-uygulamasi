/*
 * Parmakla Oyla — bütün sınıf aynı anda cevap verir.
 *
 * Öğretmenin sınıf kuralı: "parmak kaldırma yok, herkes aynı anda cevap
 * verir". Soru ve numaralı şıklar tahtada büyük gösterilir; düşünme süresi
 * bitince "✋ Göster!" çıkar ve her öğrenci cevabının numarası kadar parmak
 * kaldırır. Öğretmen sınıfa bakar, "Cevabı Aç"a basar, isterse sınıfın
 * durumunu (çoğunluk / yarısı / azı) işaretler. Bireysel ya da takım puanı
 * yok; bitişte "tekrar edilmesi gerekenler" listesi çıkar (biçimlendirici
 * değerlendirme).
 *
 * Soru akışı (state.phase):
 *   think    -> süre akıyor
 *   show     -> "✋ Göster!" (~1.5 sn)
 *   wait     -> öğretmen "Cevabı Aç"a basacak (otomatik açma kapalıysa)
 *   revealed -> doğru şık açık, sınıf durumu işaretlenebilir, "Sonraki"
 */

var VOCAB_OPTIONS = 4;
var SHOW_MS = 1500;

var state = {
  content: "kelime",
  pool: [],
  types: ["en-tr", "tr-en"],
  count: 10,
  seconds: 8,
  autoReveal: false,
  questions: [],
  index: 0,
  phase: "think",
  remaining: 0
};

var generation = 0;
var timerId = null;

function later(fn, ms) {
  var g = generation;
  setTimeout(function () { if (g === generation) fn(); }, ms);
}

function stopTimer() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

var headerEl = document.getElementById("po-header");
var showScreen = HubSetup.screenSwitcher(function (id) {
  // Oyun sırasında başlık gizlenir: tahtada dikey alan değerli.
  headerEl.hidden = id === "screen-play";
  document.body.classList.toggle("po-playing", id === "screen-play");
});
var shuffle = HubSetup.shuffle;
var esc = HubPlay.escapeHtml;
var setupErrorEl = document.getElementById("setup-error");
var canSpeak = typeof HubSpeech !== "undefined" && HubSpeech.available();

HubSound.bindToggle(document.getElementById("sound-toggle"));

/* ---------- Kurulum ---------- */

function selectedContent() {
  var c = document.querySelector('input[name="content"]:checked');
  return c ? c.value : "kelime";
}

function selectedTypes() {
  return Array.prototype.slice
    .call(document.querySelectorAll('input[name="qtype"]:checked'))
    .map(function (i) { return i.value; });
}

function buildWordPool() {
  var seenEn = {};
  var seenTr = {};
  var words = [];
  picker.checkedUnits().forEach(function (u) {
    (u.words || []).forEach(function (w) {
      var en = String(w.en).trim();
      var tr = String(w.tr).trim();
      var ke = en.toLowerCase();
      var kt = tr.toLocaleLowerCase("tr");
      // Aynı İngilizce ya da aynı Türkçe iki kez girmesin: şıklarda iki
      // "doğru görünen" seçenek çıkmasın.
      if (!en || !tr || seenEn[ke] || seenTr[kt]) return;
      seenEn[ke] = true;
      seenTr[kt] = true;
      words.push({ en: en, tr: tr });
    });
  });
  return words;
}

// Gramer maddesi: [cümle, doğru, çeldirici1, çeldirici2].
function buildGrammarPool() {
  var seen = {};
  var items = [];
  picker.checkedUnits().forEach(function (u) {
    (u.items || []).forEach(function (it) {
      if (seen[it[0]]) return;
      seen[it[0]] = true;
      items.push({ q: it[0], answer: it[1], wrong: [it[2], it[3]] });
    });
  });
  return items;
}

function buildPool() {
  return selectedContent() === "gramer" ? buildGrammarPool() : buildWordPool();
}

function minPool() {
  return selectedContent() === "gramer" ? 1 : VOCAB_OPTIONS;
}

function updatePoolCount() {
  var el = document.getElementById("pool-count");
  if (picker.checkedUnitIds().length === 0) { el.textContent = ""; return; }
  var n = buildPool().length;
  if (selectedContent() === "gramer") {
    el.textContent = n + " gramer sorusu seçildi";
  } else {
    el.textContent = n >= VOCAB_OPTIONS ? n + " kelime seçildi" :
      "Şıklar için en az " + VOCAB_OPTIONS + " farklı kelime gerekiyor — bir ünite daha seç.";
  }
}

document.querySelectorAll('input[name="content"]').forEach(function (r) {
  r.addEventListener("change", function () {
    var radios = document.querySelectorAll('input[name="content"]');
    radios.forEach(function (x) { x.closest(".mode-option").classList.toggle("checked", x.checked); });
    var gramer = r.value === "gramer";
    document.getElementById("type-field").hidden = gramer;
    picker.setSource(gramer ? GRAMMAR : CURRICULUM);
  });
});

document.querySelectorAll('input[name="qtype"], #auto-reveal').forEach(function (c) {
  c.addEventListener("change", function () {
    c.closest(".mode-option").classList.toggle("checked", c.checked);
  });
});

document.querySelectorAll('[data-action="back-to-setup"]').forEach(function (btn) {
  btn.addEventListener("click", function () {
    generation++;
    stopTimer();
    if (canSpeak && window.speechSynthesis) window.speechSynthesis.cancel();
    showScreen("screen-setup");
  });
});

document.getElementById("start-btn").addEventListener("click", function () {
  function fail(msg) {
    setupErrorEl.textContent = msg;
    setupErrorEl.hidden = false;
  }
  if (picker.checkedUnitIds().length === 0) return fail("En az bir ünite seçmelisin.");
  var content = selectedContent();
  var pool = buildPool();
  if (content === "gramer" && pool.length === 0) return fail("Seçtiğin ünitelerde gramer sorusu yok. Başka bir ünite seç.");
  if (pool.length < minPool()) {
    return fail("Bu seçimde yeterli kelime yok: şıklar için en az " + VOCAB_OPTIONS +
      " farklı kelime gerekiyor (şu an " + pool.length + "). Bir ünite daha seç.");
  }
  var types = selectedTypes();
  if (content === "kelime" && types.length === 0) return fail("En az bir soru türü seç (İngilizce → Türkçe veya Türkçe → İngilizce).");

  setupErrorEl.hidden = true;
  state.content = content;
  state.pool = pool;
  state.types = types;
  state.count = parseInt(document.getElementById("count-select").value, 10);
  state.seconds = parseInt(document.getElementById("time-select").value, 10);
  state.autoReveal = document.getElementById("auto-reveal").checked;
  startRound(makeQuestions());
});

document.getElementById("restart-btn").addEventListener("click", function () {
  startRound(makeQuestions());
});

document.getElementById("retry-btn").addEventListener("click", function () {
  var again = state.questions.filter(function (q) { return q.tally === "half" || q.tally === "low"; })
    .map(function (q) { return renewQuestion(q); });
  if (again.length) startRound(shuffle(again));
});

/* ---------- Soru üretimi ---------- */

function makeQuestions() {
  var items = shuffle(state.pool.slice()).slice(0, state.count);
  return items.map(function (item, i) {
    if (state.content === "gramer") return makeGrammarQuestion(item);
    // İki tür seçiliyse dengeli dağıt (sırayla; kelimeler zaten karışık).
    var type = state.types[i % state.types.length];
    return makeWordQuestion(item, type);
  });
}

function renewQuestion(q) {
  // Şıklar yeniden karışsın: tekrar turunda numaralar ezberden gelmesin.
  return q.kind === "gramer" ? makeGrammarQuestion(q.item) : makeWordQuestion(q.item, q.type);
}

function makeGrammarQuestion(item) {
  var options = shuffle([item.answer].concat(item.wrong)).map(function (t) {
    return { text: t, correct: t === item.answer };
  });
  return {
    kind: "gramer",
    item: item,
    label: "Boşluğa hangisi gelir?",
    prompt: item.q,
    promptLang: "en",
    optionLang: "en",
    options: options,
    answer: item.answer,
    speakText: item.q.replace("___", item.answer),
    tally: null
  };
}

function makeWordQuestion(word, type) {
  var askField = type === "en-tr" ? "en" : "tr";
  var answerField = type === "en-tr" ? "tr" : "en";
  var usedEn = {};
  var usedTr = {};
  var usedText = {};
  function key(s) { return String(s).trim().toLocaleLowerCase("tr"); }
  usedEn[key(word.en)] = true;
  usedTr[key(word.tr)] = true;
  usedText[key(word[answerField])] = true;

  // Çeldirici: doğru cevapla aynı İngilizce/Türkçe'yi taşımasın, şık
  // metinleri tekrar etmesin.
  var distractors = [];
  shuffle(state.pool.slice()).some(function (w) {
    if (distractors.length >= VOCAB_OPTIONS - 1) return true;
    var t = key(w[answerField]);
    if (usedEn[key(w.en)] || usedTr[key(w.tr)] || usedText[t]) return false;
    usedEn[key(w.en)] = true;
    usedTr[key(w.tr)] = true;
    usedText[t] = true;
    distractors.push(w);
    return false;
  });

  var options = shuffle([word].concat(distractors)).map(function (w) {
    return { text: w[answerField], correct: w === word };
  });

  return {
    kind: "kelime",
    item: word,
    type: type,
    label: type === "en-tr" ? "Türkçesi hangisi?" : "İngilizcesi hangisi?",
    prompt: word[askField],
    promptLang: askField === "en" ? "en" : "tr",
    optionLang: answerField === "en" ? "en" : "tr",
    options: options,
    answer: word[answerField],
    speakText: word.en,
    tally: null
  };
}

/* ---------- Oyun akışı ---------- */

var els = {
  index: document.getElementById("q-index"),
  total: document.getElementById("q-total"),
  phase: document.getElementById("phase-chip"),
  bar: document.getElementById("timer-bar"),
  num: document.getElementById("timer-num"),
  label: document.getElementById("q-label"),
  prompt: document.getElementById("q-prompt"),
  speak: document.getElementById("speak-btn"),
  options: document.getElementById("options"),
  tally: document.getElementById("tally"),
  skip: document.getElementById("skip-btn"),
  reveal: document.getElementById("reveal-btn"),
  next: document.getElementById("next-btn"),
  overlay: document.getElementById("show-overlay")
};

function startRound(questions) {
  generation++;
  stopTimer();
  state.questions = questions;
  state.index = 0;
  els.total.textContent = questions.length;
  showScreen("screen-play");
  showQuestion();
}

function current() { return state.questions[state.index]; }

function setPhase(phase) {
  state.phase = phase;
  var texts = { think: "🤔 Düşün…", show: "✋ Göster!", wait: "✋ Parmaklar havada", revealed: "✅ Cevap" };
  els.phase.textContent = texts[phase];
  els.phase.className = "play-chip po-phase po-phase-" + phase;
  els.skip.hidden = phase !== "think";
  els.reveal.hidden = phase !== "wait";
  els.next.hidden = phase !== "revealed";
  els.tally.hidden = phase !== "revealed";
  els.next.textContent = state.index >= state.questions.length - 1 ? "Bitir 🏁" : "Sonraki ▶";
}

function showQuestion() {
  var q = current();
  els.index.textContent = state.index + 1;
  els.label.textContent = q.label;
  els.prompt.setAttribute("lang", q.promptLang);
  els.prompt.classList.toggle("sentence", q.kind === "gramer");
  els.prompt.classList.toggle("long", q.prompt.length > 28);
  if (q.kind === "gramer") {
    var parts = q.prompt.split("___");
    els.prompt.innerHTML = esc(parts[0]) + '<span class="po-gap">?</span>' + esc(parts[1] || "");
  } else {
    els.prompt.textContent = q.prompt;
  }
  els.speak.hidden = true;

  els.options.className = "po-options" + (q.options.length === 3 ? " three" : "");
  els.options.innerHTML = q.options.map(function (o, i) {
    return '<div class="po-option po-c' + (i + 1) + '" data-correct="' + (o.correct ? "1" : "0") + '">' +
      '<span class="po-num" aria-hidden="true">' + (i + 1) + '</span>' +
      '<span class="po-text" lang="' + q.optionLang + '">' + esc(o.text) + "</span></div>";
  }).join("");
  // Çok uzun şık metinleri küçülsün (Türkçe karşılıklar bazen iki kelime).
  els.options.querySelectorAll(".po-text").forEach(function (t) {
    if (t.textContent.length > 16) t.classList.add("long");
  });
  els.overlay.hidden = true;
  markTally();
  startThinking();
}

function startThinking() {
  stopTimer();
  setPhase("think");
  var total = state.seconds * 1000;
  var startedAt = Date.now();
  var lastWhole = state.seconds;
  els.num.textContent = state.seconds;
  els.bar.style.transition = "none";
  els.bar.style.width = "100%";
  void els.bar.offsetWidth;
  els.bar.style.transition = "";
  var g = generation;
  timerId = setInterval(function () {
    if (g !== generation) { stopTimer(); return; }
    var left = Math.max(0, total - (Date.now() - startedAt));
    var whole = Math.ceil(left / 1000);
    els.bar.style.width = (left / total * 100) + "%";
    els.bar.classList.toggle("low", left <= 3000);
    if (whole !== lastWhole) {
      lastWhole = whole;
      els.num.textContent = whole;
      if (whole > 0 && whole <= 3) HubSound.tick();
    }
    if (left <= 0) {
      stopTimer();
      goShow();
    }
  }, 100);
}

function goShow() {
  stopTimer();
  els.bar.style.width = "0%";
  els.num.textContent = "0";
  setPhase("show");
  els.overlay.hidden = false;
  HubSound.pull();
  later(function () {
    els.overlay.hidden = true;
    if (state.autoReveal) reveal();
    else setPhase("wait");
  }, SHOW_MS);
}

function reveal() {
  if (state.phase === "revealed") return;
  stopTimer();
  els.overlay.hidden = true;
  var q = current();
  els.options.classList.add("revealed");
  els.options.querySelectorAll(".po-option").forEach(function (o) {
    o.classList.add(o.getAttribute("data-correct") === "1" ? "right" : "dim");
  });
  var gap = els.prompt.querySelector(".po-gap");
  if (gap) { gap.textContent = q.answer; gap.setAttribute("lang", "en"); gap.classList.add("filled"); }
  setPhase("revealed");
  HubSound.correct();
  if (canSpeak) {
    els.speak.hidden = false;
    later(function () { HubSpeech.speak(q.speakText); }, 350);
  }
}

function next() {
  if (state.index >= state.questions.length - 1) { endRound(); return; }
  state.index++;
  showQuestion();
}

// Boşluk/Enter: duruma göre bir sonraki adım.
function advance() {
  if (state.phase === "think") goShow();
  // "show" sırasında generation++: bekleyen "Göster" zamanlayıcısı iptal olur.
  else if (state.phase === "show" || state.phase === "wait") { generation++; reveal(); }
  else if (state.phase === "revealed") next();
}

els.skip.addEventListener("click", function () { if (state.phase === "think") goShow(); });
els.reveal.addEventListener("click", function () { if (state.phase === "wait") reveal(); });
els.next.addEventListener("click", function () { if (state.phase === "revealed") next(); });
els.speak.addEventListener("click", function () { HubSpeech.speak(current().speakText); });

els.tally.addEventListener("click", function (e) {
  var btn = e.target.closest("[data-tally]");
  if (!btn) return;
  var q = current();
  var value = btn.getAttribute("data-tally");
  q.tally = q.tally === value ? null : value;   // aynı düğmeye tekrar basmak geri alır
  HubSound.tap();
  markTally();
});

function markTally() {
  var q = current();
  els.tally.querySelectorAll("[data-tally]").forEach(function (b) {
    var on = q && q.tally === b.getAttribute("data-tally");
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

// Tıklanan düğme odakta kalırsa Boşluk tuşu onu yeniden tetikler.
document.getElementById("screen-play").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (b) b.blur();
});

document.addEventListener("keydown", function (e) {
  if (document.getElementById("screen-play").hidden) return;
  if (e.key !== " " && e.key !== "Enter" && e.key !== "Spacebar") return;
  var tag = e.target && e.target.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  if (e.repeat) { e.preventDefault(); return; }
  e.preventDefault();
  advance();
});

/* ---------- Bitiş ---------- */

function endRound() {
  generation++;
  stopTimer();
  var qs = state.questions;
  var counts = { good: 0, half: 0, low: 0, none: 0 };
  qs.forEach(function (q) { counts[q.tally || "none"]++; });

  document.getElementById("end-summary").textContent = qs.length + " soru soruldu.";
  var stats = [
    { k: "good", t: "✅ Çoğunluk doğru" },
    { k: "half", t: "🤏 Yarısı" },
    { k: "low", t: "❌ Azı" },
    { k: "none", t: "— İşaretlenmedi" }
  ];
  document.getElementById("end-stats").innerHTML = stats.filter(function (s) {
    return s.k !== "none" || counts.none > 0;
  }).map(function (s) {
    return '<span class="po-stat po-stat-' + s.k + '">' + s.t + " <strong>" + counts[s.k] + "</strong></span>";
  }).join("");

  var hard = qs.filter(function (q) { return q.tally === "low"; })
    .concat(qs.filter(function (q) { return q.tally === "half"; }));
  var review = document.getElementById("end-review");
  if (hard.length) {
    review.innerHTML = "<h3>📌 Tekrar edilmesi gerekenler</h3><ul>" + hard.map(function (q) {
      var prompt = q.kind === "gramer" ? q.prompt.replace("___", "____") : q.prompt;
      return '<li><span class="po-badge ' + q.tally + '">' + (q.tally === "low" ? "❌ Azı" : "🤏 Yarısı") + "</span> " +
        '<span lang="' + q.promptLang + '">' + esc(prompt) + "</span> → " +
        '<strong lang="' + q.optionLang + '">' + esc(q.answer) + "</strong></li>";
    }).join("") + "</ul>";
  } else if (counts.none === qs.length) {
    review.innerHTML = '<p class="hint">Sınıf durumu işaretlenmedi. Cevabı açtıktan sonra "Çoğunluk / Yarısı / Azı" ile işaretlersen burada tekrar listesi çıkar.</p>';
  } else {
    review.innerHTML = '<p class="po-great">🎉 Zorlanılan soru yok — harika!</p>';
  }
  document.getElementById("retry-btn").hidden = hard.length === 0;
  document.getElementById("end-title").textContent = hard.length === 0 && counts.good > 0 ? "Süper sınıf! 🎉" : "Tur bitti!";
  if (hard.length === 0 && counts.good > 0) HubPlay.confetti();
  HubSound.win();
  showScreen("screen-end");
}

var picker = HubSetup.unitPicker({ source: CURRICULUM, onChange: updatePoolCount });
picker.start();
