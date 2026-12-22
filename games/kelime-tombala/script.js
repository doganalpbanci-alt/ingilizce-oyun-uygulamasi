/*
 * Kelime Tombala — bütün sınıfın aynı anda oynadığı tombala (bingo).
 *
 * Hazırlık neredeyse sıfır: tahtada seçilen ünitelerden 12-24 İngilizce
 * kelimelik bir liste çıkar, her öğrenci bu listeden 9 (3×3) ya da 16 (4×4)
 * kelimeyi kendi kâğıdına tablo olarak yazar. Sonra öğretmen kelime çeker:
 * tahtada Türkçe anlam (ve/veya sesli okunan İngilizce) çıkar, kartında o
 * kelime olan herkes karalar. El kaldırma yok — herkes kendi kâğıdında
 * aynı anda oynar. "Çinko!" diyen olursa ✅ Kontrol ekranı çekilen bütün
 * kelimeleri anlamlarıyla listeler, sınıf birlikte doğrular.
 *
 * Ödül sırası: 1. Çinko → 2. Çinko → Tombala. Kimsenin adı/puanı saklanmaz.
 *
 * Ekranlar: setup → write (kâğıda yaz) → call (çekiliş) ⇄ check → end.
 */

var SINGLE_RE = /^[a-z]+(['\-][a-z]+)*$/i;          // tek kelime (o'clock, T-shirt)
var PHRASE_RE = /^[a-z]+([ '\-][a-z]+)*$/i;         // kalıplar dahil
var MAX_PHRASE_WORDS = 3;
var MAX_CHARS = 22;
var EXTRA_MIN = 3;                                  // liste ≥ kart + 3

var PRIZES = ["1. Çinko", "2. Çinko", "Tombala"];

var state = {
  pool: [],
  list: [],          // tahtadaki liste (bu oyunun kelimeleri)
  order: [],         // çekiliş sırası (karışık)
  called: [],        // çekilen kelimeler, sırayla
  prizeIndex: 0,
  awarded: [],       // verilen ödül etiketleri
  cardSize: 3,
  listSize: 16,
  mode: "tr",
  autoSec: 0,
  writeSec: 120,
  autoPaused: false,
  screen: "setup",
  writeTimer: null,
  writeDeadline: 0,
  autoTimer: null,
  autoDeadline: 0
};

// Gecikmeli geçişler: oyuncu bu arada çıkıp yeni oyun başlatırsa eski
// zamanlayıcı yeni oyunu ilerletmesin.
var generation = 0;
function later(fn, ms) {
  var g = generation;
  setTimeout(function () { if (g === generation) fn(); }, ms);
}

var showScreen = HubSetup.screenSwitcher(function (id) {
  // Oyun ekranları tahtanın genişliğini kullansın (main 1140px ile sınırlı).
  document.body.classList.toggle("kt-playing", id !== "screen-setup");
});
var shuffle = HubSetup.shuffle;
var $ = function (id) { return document.getElementById(id); };
var esc = HubPlay.escapeHtml;
var speechOk = typeof HubSpeech !== "undefined" && HubSpeech.available();

HubSound.bindToggle($("sound-toggle"));

function go(id) {
  state.screen = id.replace("screen-", "");
  showScreen(id);
}

/* ---------- Kurulum ---------- */

if (speechOk) {
  document.querySelectorAll(".kt-speech-option").forEach(function (el) { el.hidden = false; });
}

function selectedMode() {
  var c = document.querySelector('input[name="call-mode"]:checked');
  var v = c ? c.value : "tr";
  return speechOk ? v : "tr";
}

function cardCount(size) { return size * size; }

// Liste boyu seçenekleri: kart + 3'ten kısa olanlar kapanır.
function syncListOptions() {
  var need = cardCount(parseInt($("card-select").value, 10)) + EXTRA_MIN;
  var sel = $("list-select");
  var firstOk = null;
  Array.prototype.forEach.call(sel.options, function (o) {
    var ok = parseInt(o.value, 10) >= need;
    o.disabled = !ok;
    if (ok && firstOk === null) firstOk = o.value;
  });
  if (parseInt(sel.value, 10) < need) sel.value = firstOk;
  updateWordCount();
}

$("card-select").addEventListener("change", syncListOptions);
$("list-select").addEventListener("change", updateWordCount);

/*
 * Havuz: İngilizcesi ya da Türkçesi (küçük harfle) daha önce görülen kayıt
 * atlanır — aynı anlam iki kez çıkarsa öğrenci hangisini karalayacağını
 * bilemez. Tek kelimeler önce, kalıplar yalnızca liste dolmazsa kullanılır.
 */
function buildWordPool() {
  var seenEn = {};
  var seenTr = {};
  var singles = [];
  var phrases = [];
  picker.checkedUnits().forEach(function (u) {
    u.words.forEach(function (w) {
      var en = String(w.en).trim().replace(/\s+/g, " ");
      var tr = String(w.tr).trim().replace(/\s+/g, " ");
      if (!en || !tr || en.length > MAX_CHARS || !PHRASE_RE.test(en)) return;
      if (en.split(" ").length > MAX_PHRASE_WORDS) return;
      var ke = en.toLowerCase();
      var kt = tr.toLocaleLowerCase("tr");
      if (seenEn[ke] || seenTr[kt]) return;
      seenEn[ke] = true;
      seenTr[kt] = true;
      (SINGLE_RE.test(en) ? singles : phrases).push({ en: en, tr: tr });
    });
  });
  return { singles: singles, phrases: phrases, all: singles.concat(phrases) };
}

function updateWordCount() {
  var el = $("word-count");
  if (picker.checkedUnitIds().length === 0) { el.textContent = ""; return; }
  var p = buildWordPool();
  var n = p.all.length;
  var need = parseInt($("list-select").value, 10);
  if (n === 0) { el.textContent = "Bu seçimde uygun kelime yok."; return; }
  el.textContent = n + " kelime uygun" +
    (p.phrases.length ? " (" + p.singles.length + " tek kelime, " + p.phrases.length + " kalıp)" : "") +
    (n < need ? " — " + need + " kelimelik liste için yetmez." : "");
}

function showSetupError(msg) {
  $("setup-error").textContent = msg;
  $("setup-error").hidden = false;
}

function pickList() {
  var p = state.pool;
  return shuffle(p.singles.slice()).concat(shuffle(p.phrases.slice())).slice(0, state.listSize);
}

$("start-btn").addEventListener("click", function () {
  if (picker.checkedUnitIds().length === 0) { showSetupError("En az bir ünite seçmelisin."); return; }
  var cardSize = parseInt($("card-select").value, 10);
  var listSize = parseInt($("list-select").value, 10);
  if (listSize < cardCount(cardSize) + EXTRA_MIN) {
    showSetupError("Liste, kart boyundan en az " + EXTRA_MIN + " kelime uzun olmalı.");
    return;
  }
  var pool = buildWordPool();
  if (pool.all.length < listSize) {
    var smallest = cardCount(cardSize) + EXTRA_MIN;
    showSetupError(pool.all.length === 0
      ? "Bu seçimde uygun kelime yok. Başka ünite seç."
      : "Bu seçimde yalnızca " + pool.all.length + " uygun kelime var, " + listSize +
        " kelimelik liste için yetmez. Birkaç ünite daha seç" +
        (pool.all.length >= smallest ? " ya da daha kısa bir liste seç." : (cardSize === 4 ? " ya da 3 × 3 kart seç." : ".")));
    return;
  }
  $("setup-error").hidden = true;
  state.pool = pool;
  state.cardSize = cardSize;
  state.listSize = listSize;
  state.mode = selectedMode();
  state.autoSec = parseInt($("auto-select").value, 10);
  state.writeSec = parseInt($("write-select").value, 10);
  startWrite(pickList());
});

/* ---------- 1. aşama: kâğıda yaz ---------- */

function stopAllTimers() {
  if (state.writeTimer) { clearInterval(state.writeTimer); state.writeTimer = null; }
  stopAuto();
}

function cancelSpeech() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}

function startWrite(list) {
  generation++;
  stopAllTimers();
  cancelSpeech();
  state.list = list;
  state.order = shuffle(list.slice());
  state.called = [];
  state.prizeIndex = 0;
  state.awarded = [];
  state.autoPaused = false;

  var n = cardCount(state.cardSize);
  var dim = state.cardSize + "×" + state.cardSize;
  $("write-chip").textContent = "📝 " + list.length + " kelimelik liste · " + dim + " kart";
  $("write-instruction").innerHTML = "Bu listeden <strong>" + n + " kelime</strong> seç ve kâğıdına <strong>" +
    dim + "</strong> tablo olarak yaz.";

  var sorted = list.slice().sort(function (a, b) {
    return a.en.toLowerCase().localeCompare(b.en.toLowerCase(), "en");
  });
  var grid = $("write-grid");
  grid.setAttribute("data-count", list.length);
  grid.innerHTML = sorted.map(function (w) {
    return '<span class="kt-list-word">' + esc(w.en) + "</span>";
  }).join("");

  go("screen-write");
  fitListWords();

  $("write-time").hidden = state.writeSec === 0;
  $("write-time").classList.remove("done", "low");
  if (state.writeSec > 0) {
    state.writeDeadline = Date.now() + state.writeSec * 1000;
    updateWriteTimer();
    state.writeTimer = setInterval(updateWriteTimer, 250);
  }
}

/*
 * Liste kelimeleri hücresinde kelime ortasından bölünmesin: bütün liste için
 * tek bir yazı boyu seçilir, en uzun kelime de hücreye sığana kadar küçülür.
 * (Kalıplar yalnızca boşluklardan satır atlar.)
 */
function fitListWords() {
  var grid = $("write-grid");
  var cells = grid.querySelectorAll(".kt-list-word");
  if (!cells.length || grid.offsetParent === null) return;
  var size = Math.max(18, Math.min(44, Math.round(window.innerWidth / 30)));
  if (window.innerWidth <= 600) size = 22;
  function overflows() {
    for (var i = 0; i < cells.length; i++) {
      if (cells[i].scrollWidth > cells[i].clientWidth + 1) return true;
    }
    return false;
  }
  grid.style.setProperty("--word-size", size + "px");
  while (size > 12 && overflows()) {
    size -= 1;
    grid.style.setProperty("--word-size", size + "px");
  }
}

window.addEventListener("resize", function () {
  if (state.screen === "write") fitListWords();
});

function fmt(secs) {
  var m = Math.floor(secs / 60);
  var s = secs % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

function updateWriteTimer() {
  var left = Math.max(0, Math.ceil((state.writeDeadline - Date.now()) / 1000));
  var el = $("write-time");
  if (left > 0) {
    el.textContent = "⏱ " + fmt(left);
    el.classList.toggle("low", left <= 10);
    return;
  }
  clearInterval(state.writeTimer);
  state.writeTimer = null;
  el.textContent = "⏰ Süre doldu!";
  el.classList.remove("low");
  el.classList.add("done");
  HubSound.timeUp();
}

$("begin-calls-btn").addEventListener("click", function () {
  if (state.writeTimer) { clearInterval(state.writeTimer); state.writeTimer = null; }
  $("history-list").hidden = true;
  $("history-btn").setAttribute("aria-expanded", "false");
  $("history-btn").textContent = "📜 Çekilenler";
  go("screen-call");
  renderCallIdle();
  renderSide();
  callNext();
});

/* ---------- 2. aşama: çekiliş ---------- */

function hasText() { return state.mode !== "audio"; }
function hasAudio() { return state.mode !== "tr"; }
function allCalled() { return state.called.length >= state.order.length; }
function currentPrize() { return PRIZES[state.prizeIndex]; }

function renderCallIdle() {
  $("call-label").textContent = "Hazır mısınız?";
  $("call-text").textContent = "🎱";
  $("call-text").className = "kt-call-text muted";
  $("call-sub").textContent = "";
  $("replay-btn").hidden = true;
}

function renderSide() {
  var total = state.order.length;
  $("call-count").textContent = "🎱 " + state.called.length + " / " + total;
  $("side-called").textContent = state.called.length;
  $("side-total").textContent = total;
  $("prize-chip").textContent = "🎯 Sıradaki: " + currentPrize();
  $("prize-steps").innerHTML = PRIZES.map(function (p, i) {
    var cls = i < state.prizeIndex ? "done" : (i === state.prizeIndex ? "current" : "");
    return '<li class="' + cls + '">' + (i < state.prizeIndex ? "✓ " : "") + esc(p) + "</li>";
  }).join("");
  $("history-list").innerHTML = state.called.map(function (w) {
    return "<li>" + esc(w.en) + "</li>";
  }).join("");

  var done = allCalled();
  $("next-btn").textContent = done ? "🏁 Bitir" : "▶ Kelime Çek";
  var autoOn = state.autoSec > 0 && !done;
  $("pause-btn").hidden = !autoOn;
  $("pause-btn").textContent = state.autoPaused ? "▶ Devam (otomatik)" : "⏸ Duraklat";
  $("auto-track").hidden = !autoOn;
}

function speakCurrent() {
  var w = state.called[state.called.length - 1];
  if (w && speechOk) HubSpeech.speak(w.en);
}

function callNext() {
  if (state.screen !== "call") return;
  if (allCalled()) { endGame(false); return; }
  var w = state.order[state.called.length];
  state.called.push(w);

  var card = $("call-card");
  card.classList.remove("pop");
  void card.offsetWidth;            // animasyonu yeniden başlat
  card.classList.add("pop");

  $("call-label").textContent = (state.called.length) + ". kelime";
  if (hasText()) {
    $("call-text").textContent = w.tr;
    $("call-text").className = "kt-call-text";
    $("call-sub").textContent = hasAudio() ? "🎧 İngilizcesi okunuyor" : "İngilizcesi kartında varsa karala!";
  } else {
    $("call-text").textContent = "🎧";
    $("call-text").className = "kt-call-text muted";
    $("call-sub").textContent = "Dinle — kartında varsa karala!";
  }
  $("replay-btn").hidden = !(speechOk && hasAudio());

  HubSound.tap();
  // Sesli modda kelime içeriğin parçası: ses efektleri kapalı olsa da okunur.
  if (speechOk && hasAudio()) later(speakCurrent, 250);

  renderSide();
  if (allCalled()) stopAuto(); else restartAuto();
}

/* Otomatik çekiliş: tek bir aralık sayacı + bitiş anı. */
function stopAuto() {
  if (state.autoTimer) { clearInterval(state.autoTimer); state.autoTimer = null; }
}

function restartAuto() {
  stopAuto();
  if (state.autoSec <= 0 || state.autoPaused || state.screen !== "call" || allCalled()) {
    $("auto-bar").style.width = state.autoPaused ? $("auto-bar").style.width : "0%";
    return;
  }
  var g = generation;
  state.autoDeadline = Date.now() + state.autoSec * 1000;
  state.autoTimer = setInterval(function () {
    if (g !== generation || state.screen !== "call") { stopAuto(); return; }
    var left = state.autoDeadline - Date.now();
    $("auto-bar").style.width = Math.max(0, left / (state.autoSec * 1000) * 100) + "%";
    if (left <= 0) { stopAuto(); callNext(); }
  }, 100);
}

$("next-btn").addEventListener("click", function () { callNext(); });
$("replay-btn").addEventListener("click", speakCurrent);
$("pause-btn").addEventListener("click", function () {
  state.autoPaused = !state.autoPaused;
  renderSide();
  if (state.autoPaused) stopAuto(); else restartAuto();
});

$("history-btn").addEventListener("click", function () {
  var list = $("history-list");
  list.hidden = !list.hidden;
  this.setAttribute("aria-expanded", String(!list.hidden));
  this.textContent = list.hidden ? "📜 Çekilenler" : "📜 Gizle";
});

document.addEventListener("keydown", function (e) {
  if (state.screen !== "call") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " " || e.key === "Enter") {
    // Odaktaki düğmenin kendi tıklamasıyla çift çekiliş olmasın.
    e.preventDefault();
    callNext();
  }
});

/* ---------- Kontrol ---------- */

function calledListHtml() {
  return state.called.map(function (w, i) {
    return '<li><span class="kt-num">' + (i + 1) + '</span><strong lang="en">' + esc(w.en) +
      "</strong><span class=\"kt-tr\">" + esc(w.tr) + "</span></li>";
  }).join("");
}

$("check-btn").addEventListener("click", function () {
  if (state.screen !== "call") return;
  stopAuto();
  cancelSpeech();
  var prize = currentPrize();
  var n = state.cardSize;
  $("check-chip").textContent = "🔍 " + prize + " kontrolü · " + state.called.length + " kelime çekildi";
  $("check-title").textContent = prize + " mi?";
  $("check-desc").textContent = (prize === "Tombala"
    ? "Kartındaki " + cardCount(n) + " kelimenin hepsi"
    : "Bir satırdaki " + n + " kelimenin hepsi") +
    " aşağıdaki listede olmalı. Kâğıdı birlikte kontrol edin.";
  $("check-list").innerHTML = state.called.length
    ? calledListHtml()
    : '<li class="kt-empty">Henüz kelime çekilmedi.</li>';
  $("confirm-btn").textContent = "✅ Doğru — " + prize + "!";
  $("confirm-btn").disabled = state.called.length === 0;
  go("screen-check");
});

function backToCall() {
  go("screen-call");
  renderSide();
  restartAuto();
}

$("confirm-btn").addEventListener("click", function () {
  var prize = currentPrize();
  state.awarded.push(prize);
  if (state.prizeIndex >= PRIZES.length - 1) { endGame(true); return; }
  state.prizeIndex++;
  HubSound.correct();
  HubPlay.confetti();
  backToCall();
});

$("not-yet-btn").addEventListener("click", function () {
  HubSound.tap();
  backToCall();
});

$("finish-btn").addEventListener("click", function () { endGame(false); });

/* ---------- Bitiş ---------- */

function endGame(tombala) {
  generation++;
  stopAllTimers();
  cancelSpeech();
  var total = state.order.length;
  $("end-emoji").textContent = tombala ? "🎉" : "🎱";
  $("end-title").textContent = tombala ? "TOMBALA!" : (allCalled() ? "Bütün kelimeler çekildi!" : "Oyun bitti");
  $("end-summary").textContent = state.called.length + " / " + total + " kelime çekildi" +
    (state.awarded.length ? " · Verilen: " + state.awarded.join(", ") : "") + ".";

  var calledSet = state.called;
  var rest = state.list.filter(function (w) { return calledSet.indexOf(w) === -1; });
  $("end-list").innerHTML = calledListHtml() + rest.map(function (w) {
    return '<li class="kt-uncalled"><span class="kt-num">–</span><strong lang="en">' + esc(w.en) +
      "</strong><span class=\"kt-tr\">" + esc(w.tr) + "</span></li>";
  }).join("");

  HubSound.win();
  HubPlay.confetti();
  go("screen-end");
}

$("same-list-btn").addEventListener("click", function () { startWrite(state.list); });
$("new-list-btn").addEventListener("click", function () { startWrite(pickList()); });

/* ---------- Çıkış ---------- */

document.querySelectorAll('[data-action="back-to-setup"]').forEach(function (btn) {
  btn.addEventListener("click", function () {
    generation++;
    stopAllTimers();
    cancelSpeech();
    go("screen-setup");
  });
});

var picker = HubSetup.unitPicker({ source: CURRICULUM, onChange: updateWordCount });
picker.start();
syncListOptions();
