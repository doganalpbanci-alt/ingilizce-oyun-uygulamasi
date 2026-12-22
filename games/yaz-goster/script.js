/*
 * Yaz ve Göster — sınıfça eşzamanlı yazım (spelling) pratiği.
 *
 * Öğretmenin kuralı: el kaldırma yok, herkes aynı anda cevaplar. Tahtada
 * Türkçe anlam (ve/veya sesli okunan kelime) çıkar; öğrenciler kâğıda /
 * mini tahtaya sessizce yazar. Süre bitince "✋ Göster!" — herkes yazısını
 * kaldırır, öğretmen doğru yazımı harf harf açar. İsteğe bağlı olarak
 * sınıfın ne kadarının doğru yazdığı işaretlenir; bitişte zorlanılan
 * kelimelerle yeniden oynanabilir.
 *
 * Akış (state.phase): "write" → "show" → "reveal" → "done" → sıradaki kelime.
 * Boşluk/Enter her aşamada bir adım ilerletir; 1/2/3 değerlendirme kısayolu.
 */

var MIN_POOL = 4;
var SINGLE_RE = /^[a-z]+(['\-][a-z]+)*$/i;           // tek kelime (o'clock, T-shirt)
var PHRASE_RE = /^[a-z]+([ '\-][a-z]+)*$/i;          // kalıplar dahil
var MAX_LETTERS = 24;
var FLIP_STEP = 140;  // ms, harflerin tek tek açılma aralığı

var RATE_LABELS = { good: "✅ Çoğu", half: "🤏 Yarısı", few: "❌ Azı" };

var state = {
  pool: [],          // kurulumdaki tüm uygun kelimeler
  queue: [],         // bu turun kelimeleri
  index: 0,
  word: null,
  phase: "idle",
  promptType: "tr",
  duration: 20,
  wanted: 12,
  hintLevel: 0,      // 0: yok, 1: kutular, 2: ilk harf
  results: [],       // [{word, rate|null}]
  timerId: null,
  deadline: 0,
  lastTick: -1
};

// Gecikmeli geçişler: oyuncu bu arada çıkıp yeni oyun başlatırsa eski
// zamanlayıcı yeni oyunu ilerletmesin.
var generation = 0;
function later(fn, ms) {
  var g = generation;
  setTimeout(function () { if (g === generation) fn(); }, ms);
}

var showScreen = HubSetup.screenSwitcher();
var shuffle = HubSetup.shuffle;
var $ = function (id) { return document.getElementById(id); };
var esc = HubPlay.escapeHtml;
var speechOk = typeof HubSpeech !== "undefined" && HubSpeech.available();

HubSound.bindToggle($("sound-toggle"));

/* ---------- Kurulum ---------- */

if (speechOk) {
  document.querySelectorAll(".yg-speech-option").forEach(function (el) { el.hidden = false; });
}

function selectedPromptType() {
  var c = document.querySelector('input[name="prompt-type"]:checked');
  var v = c ? c.value : "tr";
  return speechOk ? v : "tr";
}

function buildWordPool() {
  var singleOnly = $("single-only").checked;
  var re = singleOnly ? SINGLE_RE : PHRASE_RE;
  var seen = {};
  var words = [];
  picker.checkedUnits().forEach(function (u) {
    u.words.forEach(function (w) {
      var en = w.en.trim().replace(/\s+/g, " ");
      if (!re.test(en)) return;
      var n = en.replace(/[^a-z]/gi, "").length;
      if (n < 2 || n > MAX_LETTERS) return;
      var key = en.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      words.push({ en: en, tr: w.tr });
    });
  });
  return words;
}

function updateWordCount() {
  var el = $("word-count");
  if (picker.checkedUnitIds().length === 0) { el.textContent = ""; return; }
  var n = buildWordPool().length;
  el.textContent = n > 0 ? n + " kelime bu oyuna uygun" : "Bu seçimde uygun kelime yok.";
}

$("single-only").addEventListener("change", updateWordCount);

function showSetupError(msg) {
  $("setup-error").textContent = msg;
  $("setup-error").hidden = false;
}

$("start-btn").addEventListener("click", function () {
  if (picker.checkedUnitIds().length === 0) { showSetupError("En az bir ünite seçmelisin."); return; }
  var pool = buildWordPool();
  if (pool.length < MIN_POOL) {
    showSetupError(pool.length === 0
      ? "Bu seçimde uygun kelime yok. Başka ünite seç ya da \"Yalnızca tek kelimelik girdiler\" kutusunu kaldır."
      : "Bu seçimde yalnızca " + pool.length + " uygun kelime var (en az " + MIN_POOL +
        " gerekli). Birkaç ünite daha seç ya da \"Yalnızca tek kelimelik girdiler\" kutusunu kaldır.");
    return;
  }
  $("setup-error").hidden = true;
  state.pool = pool;
  state.promptType = selectedPromptType();
  state.duration = parseInt($("time-select").value, 10);
  state.wanted = parseInt($("count-select").value, 10);
  startRound(shuffle(pool.slice()).slice(0, state.wanted));
});

/* ---------- Tur ---------- */

function startRound(words) {
  generation++;
  stopTimer();
  state.queue = words;
  state.index = 0;
  state.results = [];
  showScreen("screen-play");
  showWord();
}

function cancelSpeech() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}

function hasAudioPrompt() { return state.promptType !== "tr"; }
function hasTextPrompt() { return state.promptType !== "audio"; }

function speakPrompt() {
  if (speechOk) HubSpeech.speak(state.word.en);
}

function showWord() {
  state.word = state.queue[state.index];
  state.hintLevel = 0;
  state.phase = "write";

  $("play-progress").textContent = "Kelime " + (state.index + 1) + " / " + state.queue.length;
  $("yg-card").className = "play-card yg-card phase-write";

  if (hasTextPrompt()) {
    $("yg-label").textContent = "Türkçesi";
    $("yg-clue").textContent = state.word.tr;
    $("yg-clue").classList.remove("muted");
  } else {
    $("yg-label").textContent = "Dinle ve yaz";
    $("yg-clue").textContent = "🎧";
    $("yg-clue").classList.add("muted");
  }
  $("replay-btn").hidden = !hasAudioPrompt();
  $("yg-show").hidden = true;
  $("write-actions").hidden = false;
  $("show-actions").hidden = true;
  $("rate-actions").hidden = true;
  document.querySelectorAll(".yg-rate-btn").forEach(function (b) { b.classList.remove("picked"); });
  $("hint-btn").disabled = false;
  $("hint-btn").textContent = "💡 İpucu";
  renderBoxes();

  if (hasAudioPrompt()) later(speakPrompt, 300);
  startTimer();
  updatePhaseChip();
}

function updatePhaseChip() {
  var labels = { write: "✏️ Yazma zamanı", show: "✋ Göster!", reveal: "🔤 Doğrusu", done: "🔤 Doğrusu" };
  $("play-phase").textContent = labels[state.phase] || "";
}

/* Kutular: yazma aşamasında ipucu düzeyine göre boş / ilk harf; açılışta harfler. */
function renderBoxes() {
  var box = $("yg-boxes");
  var revealed = state.phase === "reveal" || state.phase === "done";
  if (!revealed && state.hintLevel === 0) {
    box.innerHTML = "";
    box.hidden = true;
    return;
  }
  box.hidden = false;
  // Kalıplarda her kelime kendi satır bloğunda kalır (kelime ortasından bölünmez).
  var letterIndex = 0;
  var longest = 0;
  var html = state.word.en.split(" ").map(function (part) {
    var inner = part.split("").map(function (ch) {
      if (!/[a-z]/i.test(ch)) return '<span class="yg-fixed">' + esc(ch) + "</span>";
      var i = letterIndex++;
      if (revealed) {
        return '<span class="yg-box flip" style="animation-delay:' + (i * FLIP_STEP) + 'ms">' + esc(ch) + "</span>";
      }
      var show = state.hintLevel >= 2 && i === 0;
      return '<span class="yg-box' + (show ? " hinted" : "") + '">' + (show ? esc(ch) : "") + "</span>";
    }).join("");
    longest = Math.max(longest, part.length);
    return '<span class="yg-word">' + inner + "</span>";
  }).join("");
  box.innerHTML = html;
  fitBoxes(Math.max(longest, Math.min(letterIndex, 9), 4));
}

// Kutu boyu, kartın gerçek iç genişliğine göre: en uzun kelime tek satıra sığsın.
function fitBoxes(n) {
  var box = $("yg-boxes");
  var gap = window.innerWidth <= 600 ? 5 : 8;
  var avail = box.clientWidth || 300;
  var size = Math.floor((avail - gap * (n - 1)) / n);
  box.style.setProperty("--size", Math.max(16, Math.min(size, 76)) + "px");
  box.style.setProperty("--gap", gap + "px");
  box.setAttribute("data-n", n);
}

window.addEventListener("resize", function () {
  var n = $("yg-boxes").getAttribute("data-n");
  if (n && !$("yg-boxes").hidden) fitBoxes(parseInt(n, 10));
});

function giveHint() {
  if (state.phase !== "write" || state.hintLevel >= 2) return;
  state.hintLevel++;
  HubSound.tap();
  $("hint-btn").textContent = state.hintLevel === 1 ? "💡 İlk Harf" : "💡 İpucu";
  if (state.hintLevel >= 2) $("hint-btn").disabled = true;
  renderBoxes();
}

/* ---------- Süre ---------- */

function startTimer() {
  stopTimer();
  state.deadline = Date.now() + state.duration * 1000;
  state.lastTick = -1;
  updateTimer();
  state.timerId = setInterval(updateTimer, 100);
}

function stopTimer() {
  if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
}

function updateTimer() {
  var leftMs = Math.max(state.deadline - Date.now(), 0);
  var secs = Math.ceil(leftMs / 1000);
  $("timer-bar").style.width = (leftMs / (state.duration * 1000) * 100) + "%";
  $("timer-bar").classList.toggle("low", secs <= 3);
  $("yg-time").textContent = secs > 0 ? secs + " sn" : "";
  if (secs <= 3 && secs > 0 && secs !== state.lastTick) {
    state.lastTick = secs;
    HubSound.tick();
  }
  if (leftMs <= 0) goShow();
}

function goShow() {
  if (state.phase !== "write") return;
  stopTimer();
  state.phase = "show";
  $("timer-bar").style.width = "0%";
  $("yg-time").textContent = "";
  $("yg-card").className = "play-card yg-card phase-show";
  $("yg-show").hidden = false;
  $("write-actions").hidden = true;
  $("show-actions").hidden = false;
  HubSound.timeUp();
  updatePhaseChip();
}

/* ---------- Açılış ---------- */

function reveal() {
  if (state.phase !== "show") return;
  state.phase = "reveal";
  $("yg-card").className = "play-card yg-card phase-reveal";
  $("yg-show").hidden = true;
  $("show-actions").hidden = true;
  $("replay-btn").hidden = true;
  // Dikte modunda Türkçesi açılışta görünür.
  $("yg-label").textContent = "Türkçesi";
  $("yg-clue").textContent = state.word.tr;
  $("yg-clue").classList.remove("muted");
  renderBoxes();
  updatePhaseChip();

  var n = state.word.en.replace(/[^a-z]/gi, "").length;
  later(function () {
    state.phase = "done";
    HubSound.correct();
    // Dikte modunda kelime içeriğin parçası: sessizde de okunur. Diğerinde
    // ses kapalıysa okunmaz (Harf Karıştır ile aynı).
    if (speechOk && (hasAudioPrompt() || !HubSound.isMuted())) HubSpeech.speak(state.word.en);
    $("rate-actions").hidden = false;
    updatePhaseChip();
  }, n * FLIP_STEP + 450);
}

function rate(value) {
  if (state.phase !== "done") return;
  state.phase = "rated";
  state.results.push({ word: state.word, rate: value });
  document.querySelectorAll(".yg-rate-btn").forEach(function (b) {
    b.classList.toggle("picked", b.getAttribute("data-rate") === value);
  });
  if (value === "good") HubSound.correct(); else HubSound.tap();
  later(nextWord, 450);
}

function nextWord() {
  cancelSpeech();
  state.index++;
  if (state.index >= state.queue.length) { endRound(); return; }
  showWord();
}

function skipRating() {
  if (state.phase !== "done") return;
  state.phase = "rated";
  state.results.push({ word: state.word, rate: null });
  nextWord();
}

/* Boşluk/Enter: bulunulan aşamadan bir sonrakine. */
function advance() {
  if (state.phase === "write") goShow();
  else if (state.phase === "show") reveal();
  else if (state.phase === "done") skipRating();
}

$("hint-btn").addEventListener("click", giveHint);
$("stop-btn").addEventListener("click", goShow);
$("reveal-btn").addEventListener("click", reveal);
$("next-btn").addEventListener("click", skipRating);
$("replay-btn").addEventListener("click", function () {
  if (state.phase === "write") speakPrompt();
});
document.querySelectorAll(".yg-rate-btn").forEach(function (b) {
  b.addEventListener("click", function () { rate(b.getAttribute("data-rate")); });
});

document.addEventListener("keydown", function (e) {
  if ($("screen-play").hidden) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " " || e.key === "Enter") {
    // Odaktaki düğmenin kendi tıklamasıyla çift ilerleme olmasın.
    e.preventDefault();
    advance();
    return;
  }
  if (state.phase === "done" && (e.key === "1" || e.key === "2" || e.key === "3")) {
    rate({ "1": "good", "2": "half", "3": "few" }[e.key]);
  }
});

/* ---------- Bitiş ---------- */

function struggledWords() {
  return state.results
    .filter(function (r) { return r.rate === "half" || r.rate === "few"; })
    .map(function (r) { return r.word; });
}

function endRound() {
  stopTimer();
  state.phase = "end";
  var counts = { good: 0, half: 0, few: 0, none: 0 };
  state.results.forEach(function (r) { counts[r.rate || "none"]++; });
  var rated = counts.good + counts.half + counts.few;
  var hard = struggledWords();

  var summary = state.results.length + " kelime yazıldı.";
  if (rated > 0) {
    summary += " " + RATE_LABELS.good + ": " + counts.good +
      " · " + RATE_LABELS.half + ": " + counts.half +
      " · " + RATE_LABELS.few + ": " + counts.few;
  }
  $("end-summary").textContent = summary;

  var reviewHtml = "";
  if (hard.length > 0) {
    reviewHtml = '<p class="yg-review-title">Zorlanılan kelimeler</p>' +
      state.results.filter(function (r) { return r.rate === "half" || r.rate === "few"; }).map(function (r) {
        return '<span class="yg-review-item ' + r.rate + '"><strong lang="en">' + esc(r.word.en) + "</strong> " +
          "<span>" + esc(r.word.tr) + "</span></span>";
      }).join("");
  } else if (rated > 0) {
    reviewHtml = '<p class="yg-review-title">Zorlanılan kelime yok — harika! 🎉</p>';
  } else {
    reviewHtml = '<p class="hint">İpucu: Açılıştan sonra "Çoğu / Yarısı / Azı" düğmeleriyle işaretlersen ' +
      "burada zorlanılan kelimeler listelenir.</p>";
  }
  $("end-review").innerHTML = reviewHtml;
  $("replay-struggled-btn").hidden = hard.length === 0;
  $("replay-struggled-btn").textContent = "🔁 Bu " + hard.length + " kelimeyle tekrar oyna";
  $("end-emoji").textContent = hard.length === 0 ? "🏆" : "✍️";

  HubSound.win();
  if (hard.length === 0) HubPlay.confetti();
  showScreen("screen-end");
}

$("replay-struggled-btn").addEventListener("click", function () {
  var hard = struggledWords();
  if (hard.length === 0) return;
  startRound(shuffle(hard.slice()));
});

$("restart-btn").addEventListener("click", function () {
  startRound(shuffle(state.pool.slice()).slice(0, state.wanted));
});

/* ---------- Çıkış ---------- */

document.querySelectorAll('[data-action="back-to-setup"]').forEach(function (btn) {
  btn.addEventListener("click", function () {
    stopTimer();
    generation++;
    state.phase = "idle";
    cancelSpeech();
    showScreen("screen-setup");
  });
});

var picker = HubSetup.unitPicker({ source: CURRICULUM, onChange: updateWordCount });
picker.start();
