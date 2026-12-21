/*
 * Fiil Halleri — V1 / V2 / V3 pratiği.
 *
 * Kaynak: data/verbs.js (VERBS). Ünite seçici yok; fiiller seviyeye (A1/A2/B1)
 * ve "düzenli fiilleri de kat" seçeneğine göre süzülür.
 *
 * Üç tür:
 *  - find     "Yalın Hâli Bul" (LGS tarzı): örnek cümlede V2 vurgulanır,
 *             şıklar "V1 · Türkçe". Çeldiriciler V2'si / V1'i biçimce benzeyen
 *             fiillerden seçilir (fell → fall / feel).
 *  - complete "Üçlüyü Tamamla": V1 + Türkçe verilir, V2 ya da V3 boş.
 *             Şıklar öğrencinin gerçekte yaptığı hatalardan üretilir
 *             (buyed, bringed, stoped, studyed, putted, went↔gone).
 *  - cards    "Hızlı Kartlar": V1 → çevir → V2/V3/Türkçe; "Tekrar" denen
 *             kart 3 kart sonra yeniden gelir.
 * find/complete tek kişi (seri) ya da 2-4 takım (sırayla) oynanır.
 */

var state = {
  type: "find",        // find | complete | cards
  style: "solo",       // solo | team
  pool: [],
  count: 10,
  // soru modları
  queue: [], index: 0, total: 0,
  q: null,             // {verb, correct, options[], answered}
  score: 0, streak: 0, bestStreak: 0,
  missed: [],          // verb nesneleri (tekil)
  teams: [], used: [],
  // kartlar
  deck: [], cardFlipped: false, knownFirst: 0, againCount: 0, deckSize: 0
};

var generation = 0;
function later(fn, ms) {
  var g = generation;
  setTimeout(function () { if (g === generation) fn(); }, ms);
}

var showScreen = HubSetup.screenSwitcher();
var shuffle = HubSetup.shuffle;
var esc = HubPlay.escapeHtml;
var $ = function (id) { return document.getElementById(id); };
var canSpeak = HubSpeech.available();

HubSound.bindToggle($("sound-toggle"));

var LEVEL_NAMES = { A1: "Temel", A2: "Orta-alt", B1: "Orta" };

/* ---------- Yardımcılar ---------- */

// "was/were" + alt -> kabul edilen tüm yazımlar (küçük harf)
function formsOf(verb, which) {
  var list = verb[which].split("/");
  if (which !== "v1" && verb.alt) list = list.concat(verb.alt);
  return list.map(function (f) { return f.toLowerCase(); });
}

function tripleText(v) {
  return v.v1 + " – " + v.v2 + " – " + v.v3;
}

function tripleHtml(v, highlight) {
  return ["v1", "v2", "v3"].map(function (k) {
    var alt = (k !== "v1" && v.alt) ? v.alt : [];
    var extra = alt.length ? ' <small class="fh-alt">(' + esc(alt.join(", ")) + ")</small>" : "";
    return '<span class="fh-form' + (k === highlight ? " hl" : "") + '">' + esc(v[k]) + extra + "</span>";
  }).join('<span class="fh-dash">–</span>');
}

function speakVerb(v) {
  if (!canSpeak) return;
  HubSpeech.speak(v.v1 + ", " + v.v2.replace("/", ", ") + ", " + v.v3);
}

function selectedLevels() {
  return Array.prototype.slice.call(document.querySelectorAll("#level-checkboxes input:checked"))
    .map(function (i) { return i.value; });
}

function buildPool() {
  var levels = selectedLevels();
  var withRegular = $("include-regular").checked;
  return VERBS.filter(function (v) {
    return levels.indexOf(v.level) !== -1 && (withRegular || !v.regular);
  });
}

function radioValue(name) {
  var c = document.querySelector('input[name="' + name + '"]:checked');
  return c ? c.value : null;
}

/* ---------- Kurulum ---------- */

function renderLevels() {
  var box = $("level-checkboxes");
  box.innerHTML = "";
  ["A1", "A2", "B1"].forEach(function (lvl) {
    var n = VERBS.filter(function (v) { return v.level === lvl && !v.regular; }).length;
    var label = document.createElement("label");
    label.className = "unit-checkbox";
    var input = document.createElement("input");
    input.type = "checkbox";
    input.value = lvl;
    input.checked = lvl !== "B1";
    input.addEventListener("change", updateCount);
    var span = document.createElement("span");
    span.textContent = lvl + " · " + LEVEL_NAMES[lvl] + " (" + n + " düzensiz fiil)";
    label.appendChild(input);
    label.appendChild(span);
    box.appendChild(label);
  });
}

function updateCount() {
  var pool = buildPool();
  var reg = pool.filter(function (v) { return v.regular; }).length;
  $("verb-count").textContent = pool.length === 0
    ? "Henüz fiil seçilmedi."
    : pool.length + " fiil seçili" + (reg ? " (" + reg + " düzenli)" : "") + ".";
}

function updateSetupFields() {
  var type = radioValue("game-type");
  var cards = type === "cards";
  $("play-style-field").hidden = cards;
  $("team-names-field").hidden = cards || radioValue("play-style") !== "team";
  $("count-label").textContent = cards ? "Destede kaç kart olsun?" : "Kaç soru?";
}

document.querySelectorAll('input[name="game-type"], input[name="play-style"]').forEach(function (r) {
  r.addEventListener("change", updateSetupFields);
});
$("include-regular").addEventListener("change", updateCount);

function setupError(msg) {
  var el = $("setup-error");
  el.textContent = msg || "";
  el.hidden = !msg;
}

$("start-btn").addEventListener("click", function () {
  var pool = buildPool();
  if (pool.length < 4) {
    setupError(pool.length === 0 ? "En az bir seviye seçmelisin." : "Oyun için en az 4 fiil gerekli — başka bir seviye de ekle.");
    return;
  }
  state.type = radioValue("game-type");
  state.style = state.type === "cards" ? "solo" : radioValue("play-style");
  state.pool = pool;
  state.count = parseInt($("count-select").value, 10);
  if (state.style === "team") {
    var teams = HubPlay.parseTeams($("team-names"));
    if (teams.length < 2 || teams.length > 4) {
      setupError("Takım modu için 2 ile 4 arasında takım adı yaz.");
      return;
    }
    state.teams = teams;
  }
  setupError("");
  startGame();
});

document.querySelectorAll('[data-action="back-to-setup"]').forEach(function (btn) {
  btn.addEventListener("click", function () {
    generation++;
    if (canSpeak && window.speechSynthesis) window.speechSynthesis.cancel();
    showScreen("screen-setup");
  });
});

$("restart-btn").addEventListener("click", startGame);

function startGame() {
  generation++;
  state.missed = [];
  if (state.type === "cards") startCards();
  else startQuiz();
}

/* ---------- Yanlış hâl üretimi (Üçlüyü Tamamla) ---------- */

var VOWELS = "aeiou";
function isVowel(c) { return VOWELS.indexOf(c) !== -1; }

// Öğrencinin kuralı yanlış ya da gereksiz uyguladığı biçimler.
function naiveForms(v1, regular) {
  var last = v1.charAt(v1.length - 1);
  var prev = v1.charAt(v1.length - 2);
  var prev2 = v1.charAt(v1.length - 3);
  var out = [];
  out.push(last === "e" ? v1 + "d" : v1 + "ed");                        // buyed, taked, studyed
  if (last === "y") out.push(v1.slice(0, -1) + "ied");                 // flied, plaied, enjoied
  if (!isVowel(last) && "wxy".indexOf(last) === -1 && isVowel(prev) && !isVowel(prev2)) {
    out.push(v1 + last + "ed");                                         // putted, visitted, openned
  }
  if (last === "e") { if (regular) out.push(v1 + "ed"); }              // arriveed
  else if (regular) out.push(v1 + "d");                                 // traveld, playd
  return out;
}

// i -> a / u kalıbının (sing-sang-sung) yanlış genellenmesi: bring -> brang, brung
function vowelSwaps(v1) {
  var i = v1.lastIndexOf("i");
  if (i === -1) return [];
  return [v1.slice(0, i) + "a" + v1.slice(i + 1), v1.slice(0, i) + "u" + v1.slice(i + 1)];
}

function wrongFormsFor(verb, which) {
  var accepted = formsOf(verb, which);
  var other = which === "v2" ? "v3" : "v2";
  var first = [];
  if (!verb.regular && verb[other] !== verb[which]) first.push(verb[other]);   // I have went
  (verb.traps || []).forEach(function (t) { first.push(t); });
  var naive = naiveForms(verb.v1, verb.regular);
  first.push(naive.shift());                                                    // buyed
  var rest = naive.concat([verb.v1]);
  if (!verb.regular) {
    rest = rest.concat(vowelSwaps(verb.v1));
    if (which === "v3") rest.push(verb.v1 + "en");
    else if (!/ed$/.test(verb.v2)) rest.push(verb.v2.split("/")[0] + "ed");   // taughted
  }
  var fallback = [/(s|sh|ch|x)$/.test(verb.v1) ? verb.v1 + "es" : verb.v1 + "s", verb.v1 + "ing"];
  var seen = {};
  var result = [];
  function take(list) {
    list.forEach(function (f) {
      var key = f.toLowerCase();
      if (result.length >= 3 || seen[key]) return;
      // "got/gotten" gibi çift yazımın herhangi bir parçası doğruysa çeldirici olamaz.
      if (key.split("/").some(function (part) { return accepted.indexOf(part) !== -1; })) return;
      seen[key] = true;
      result.push(f);
    });
  }
  take(first);
  take(shuffle(rest));
  take(fallback);
  return result;
}

/* ---------- Benzer fiil çeldiricileri (Yalın Hâli Bul) ---------- */

function similarity(a, b) {
  var p = 0, s = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  while (s < a.length && s < b.length && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return p + s * 1.5;
}

function findDistractors(verb, shownWord) {
  var source = state.pool.length >= 8 ? state.pool : VERBS;
  var candidates = source.filter(function (c) {
    return c !== verb && formsOf(c, "v2").indexOf(shownWord) === -1;
  }).map(function (c) {
    var score = Math.max(similarity(shownWord, c.v2.split("/")[0]), similarity(shownWord, c.v1)) + Math.random();
    return { verb: c, score: score };
  }).sort(function (a, b) { return b.score - a.score; });
  var picks = shuffle(candidates.slice(0, 6)).slice(0, 2).map(function (x) { return x.verb; });
  var others = shuffle(candidates.slice(6).map(function (x) { return x.verb; }));
  if (others.length) picks.push(others[0]);
  return picks;
}

// Örnek cümlede V2'yi (ya da alt yazımını) bulup vurgular.
function highlightSentence(verb) {
  var forms = formsOf(verb, "v2");
  var parts = verb.ex.split(/(\s+)/);
  var shown = null;
  var html = parts.map(function (p) {
    var m = p.match(/^([^A-Za-z']*)([A-Za-z']+)([^A-Za-z']*)$/);
    if (!shown && m && forms.indexOf(m[2].toLowerCase()) !== -1) {
      shown = m[2].toLowerCase();
      return esc(m[1]) + '<mark class="fh-mark">' + esc(m[2]) + "</mark>" + esc(m[3]);
    }
    return esc(p);
  }).join("");
  return { html: html, word: shown || forms[0] };
}

/* ---------- Soru modları ---------- */

function startQuiz() {
  var team = state.style === "team";
  var wanted = state.count;
  if (team) {
    var n = state.teams.length;
    // Her takım eşit sayıda soru alsın diye takım sayısının katına yuvarlanır.
    var base = wanted === 999 ? state.pool.length : wanted;
    wanted = Math.ceil(base / n) * n;
    state.teams.forEach(function (t) { t.score = 0; });
    state.used = [];
  } else {
    wanted = Math.min(wanted, state.pool.length);
  }
  state.queue = shuffle(state.pool.slice());
  state.total = wanted;
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  $("play-streak-chip").hidden = team;
  $("play-score-chip").hidden = team;
  $("team-scoreboard").hidden = !team;
  $("fh-turn").hidden = !team;
  $("play-streak").textContent = "0";
  $("play-score").textContent = "0";
  if (team) HubPlay.renderScoreboard($("team-scoreboard"), state.teams, false);
  showScreen("screen-play");
  showQuestion();
}

function nextVerb() {
  if (state.style === "team" && state.index >= state.queue.length) {
    return HubPlay.pickFresh(state.pool, state.used);
  }
  var v = state.queue[state.index % state.queue.length];
  if (state.style === "team") state.used.push(v);
  return v;
}

function currentTeam() { return state.teams[state.index % state.teams.length]; }

function showQuestion() {
  var verb = nextVerb();
  var q = { verb: verb, answered: false };
  state.q = q;
  $("play-progress").textContent = "Soru " + (state.index + 1) + " / " + state.total;
  if (state.style === "team") $("fh-turn").textContent = "Sıra: " + currentTeam().name;

  var optionsHtml;
  if (state.type === "find") {
    var hl = highlightSentence(verb);
    $("fh-prompt").textContent = "Vurgulu fiilin yalın hâli (V1) hangisi?";
    $("fh-question").innerHTML = '<p class="fh-sentence" lang="en">' + hl.html + "</p>";
    var opts = shuffle([verb].concat(findDistractors(verb, hl.word)));
    q.correct = verb.v1;
    q.options = opts.map(function (o) { return o.v1; });
    optionsHtml = opts.map(function (o, i) {
      return '<button type="button" class="fh-option fh-option-verb" data-value="' + esc(o.v1) + '">' +
        '<span class="fh-key">' + (i + 1) + "</span>" +
        '<span class="fh-opt-en" lang="en">' + esc(o.v1) + "</span>" +
        '<span class="fh-opt-tr">' + esc(o.tr) + "</span></button>";
    }).join("");
  } else {
    // V2 ve V3 aynıysa (built/built) hangisinin sorulduğu fark etmez; farklıysa rastgele.
    var which = Math.random() < 0.5 ? "v2" : "v3";
    q.which = which;
    q.correct = verb[which];
    var slots = ["v1", "v2", "v3"].map(function (k) {
      if (k === which) return '<span class="fh-form fh-blank" id="fh-blank">?</span>';
      return '<span class="fh-form">' + esc(verb[k]) + "</span>";
    }).join('<span class="fh-dash">–</span>');
    $("fh-prompt").textContent = which === "v2" ? "Geçmiş hâli (V2) hangisi?" : "Üçüncü hâli (V3) hangisi?";
    $("fh-question").innerHTML =
      '<div class="fh-triple-q" lang="en">' + slots + "</div>" +
      '<p class="fh-q-tr">' + esc(verb.tr) + ' <span class="fh-badge">' + (which === "v2" ? "V2 · Past" : "V3 · Past Participle") + "</span></p>";
    var opts2 = shuffle([verb[which]].concat(wrongFormsFor(verb, which)));
    q.options = opts2;
    optionsHtml = opts2.map(function (o, i) {
      return '<button type="button" class="fh-option" data-value="' + esc(o) + '">' +
        '<span class="fh-key">' + (i + 1) + "</span>" +
        '<span class="fh-opt-en" lang="en">' + esc(o) + "</span></button>";
    }).join("");
  }
  $("fh-options").innerHTML = optionsHtml;
  $("fh-options").className = "fh-options" + (q.options.length === 3 ? " three" : "");
  var fb = $("play-feedback");
  fb.textContent = "";
  fb.className = "play-feedback";
  $("fh-answer").hidden = true;
  $("next-btn").hidden = true;
}

$("fh-options").addEventListener("click", function (e) {
  var btn = e.target.closest(".fh-option");
  if (!btn || !state.q || state.q.answered) return;
  answer(btn.getAttribute("data-value"), btn);
});

function answer(value, btn) {
  var q = state.q;
  q.answered = true;
  var correct = value === q.correct;
  var verb = q.verb;
  $("fh-options").querySelectorAll(".fh-option").forEach(function (b) {
    b.disabled = true;
    if (b.getAttribute("data-value") === q.correct) b.classList.add("right");
  });
  if (!correct && btn) btn.classList.add("wrong");
  var blank = $("fh-blank");
  if (blank) {
    blank.textContent = q.correct;
    blank.classList.add(correct ? "ok" : "fix");
  }

  var box = $("fh-answer");
  box.innerHTML =
    '<div class="fh-answer-triple" lang="en">' + tripleHtml(verb, state.type === "find" ? "v1" : q.which) + "</div>" +
    '<div class="fh-answer-tr">' + esc(verb.tr) + "</div>" +
    '<div class="fh-answer-ex" lang="en">' + esc(verb.ex3 || verb.ex) + "</div>" +
    (canSpeak ? '<button type="button" class="ghost-btn small fh-speak">🔊 Dinle</button>' : "");
  box.className = "fh-answer " + (correct ? "good" : "bad");
  box.hidden = false;

  var fb = $("play-feedback");
  if (correct) {
    HubSound.correct();
    fb.className = "play-feedback good";
  } else {
    HubSound.wrong();
    fb.className = "play-feedback bad";
    if (state.missed.indexOf(verb) === -1) state.missed.push(verb);
    speakVerb(verb);
  }

  var last = state.index + 1 >= state.total;
  if (state.style === "solo") {
    if (correct) {
      state.score++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      fb.textContent = state.streak >= 3 ? "🔥 " + state.streak + " doğru üst üste!" : "✅ Doğru!";
      later(advance, 1500);
    } else {
      state.streak = 0;
      fb.textContent = "❌ Doğrusu: " + q.correct;
    }
    $("play-streak").textContent = state.streak;
    $("play-score").textContent = state.score;
    $("next-btn").textContent = last ? "Bitir →" : "Devam →";
    $("next-btn").hidden = correct;
  } else {
    var team = currentTeam();
    if (correct) {
      team.score++;
      fb.textContent = "✅ Doğru! " + team.name + " +1";
    } else {
      fb.textContent = "❌ Olmadı — doğrusu: " + q.correct;
    }
    HubPlay.renderScoreboard($("team-scoreboard"), state.teams, false);
    $("next-btn").textContent = last ? "Sonuçları Gör →" :
      "Sıradaki: " + state.teams[(state.index + 1) % state.teams.length].name + " →";
    $("next-btn").hidden = false;
  }
}

$("fh-answer").addEventListener("click", function (e) {
  if (e.target.closest(".fh-speak") && state.q) speakVerb(state.q.verb);
});

$("next-btn").addEventListener("click", function () { generation++; advance(); });

function advance() {
  state.index++;
  if (state.index >= state.total) { endQuiz(); return; }
  showQuestion();
}

function endQuiz() {
  var scoreboard = $("end-scoreboard");
  if (state.style === "team") {
    var best = 0;
    state.teams.forEach(function (t) { best = Math.max(best, t.score); });
    var winners = state.teams.filter(function (t) { return t.score === best; });
    $("end-emoji").textContent = "🏆";
    $("end-title").textContent = winners.length > 1
      ? "Berabere: " + winners.map(function (t) { return t.name; }).join(" & ")
      : winners[0].name + " kazandı!";
    $("end-summary").textContent = state.total + " soru soruldu.";
    HubPlay.renderScoreboard(scoreboard, state.teams, true);
    scoreboard.hidden = false;
    HubSound.win();
    HubPlay.confetti();
  } else {
    scoreboard.hidden = true;
    var pct = state.score / state.total;
    $("end-emoji").textContent = pct >= 0.8 ? "🏆" : (pct >= 0.5 ? "👏" : "💪");
    $("end-title").textContent = state.score + " / " + state.total + " doğru";
    $("end-summary").textContent = "En uzun seri: " + state.bestStreak + " 🔥";
    if (pct >= 0.5) { HubSound.win(); HubPlay.confetti(); }
  }
  renderReview("Tekrar bakılacak fiiller");
  showScreen("screen-end");
}

function renderReview(title) {
  var el = $("end-review");
  if (state.missed.length === 0) {
    el.innerHTML = '<p class="fh-review-title">Hiç yanlış yok — harika! 🎉</p>';
    return;
  }
  el.innerHTML = '<p class="fh-review-title">' + esc(title) + " (" + state.missed.length + ")</p>" +
    state.missed.map(function (v, i) {
      return '<div class="fh-review-item"><span lang="en"><strong>' + esc(tripleText(v)) + "</strong></span>" +
        "<span>" + esc(v.tr) + "</span>" +
        (canSpeak ? '<button type="button" class="ghost-btn small fh-review-speak" data-i="' + i + '" aria-label="Dinle">🔊</button>' : "") +
        "</div>";
    }).join("");
}

$("end-review").addEventListener("click", function (e) {
  var b = e.target.closest(".fh-review-speak");
  if (b) speakVerb(state.missed[parseInt(b.getAttribute("data-i"), 10)]);
});

/* ---------- Hızlı Kartlar ---------- */

var REPEAT_GAP = 3;   // "Tekrar" denen kart kaç kart sonra geri gelsin

function startCards() {
  var n = Math.min(state.count, state.pool.length);
  state.deck = shuffle(state.pool.slice()).slice(0, n).map(function (v) { return { verb: v, seen: 0 }; });
  state.deckSize = n;
  state.knownFirst = 0;
  state.againCount = 0;
  showScreen("screen-cards");
  showCard();
}

function showCard() {
  var card = state.deck[0];
  var v = card.verb;
  state.cardFlipped = false;
  $("flashcard").classList.remove("flipped");
  $("card-level").textContent = v.level + (v.regular ? " · düzenli" : "");
  $("card-v1").textContent = v.v1;
  $("card-triple").innerHTML = tripleHtml(v, null);
  $("card-tr").textContent = v.tr;
  $("card-ex").textContent = v.ex;
  $("cards-progress").textContent = "Kalan kart: " + state.deck.length;
  $("cards-known").textContent = state.knownFirst;
  $("cards-again").textContent = state.againCount;
  $("card-again").disabled = true;
  $("card-known").disabled = true;
}

function flipCard() {
  state.cardFlipped = !state.cardFlipped;
  $("flashcard").classList.toggle("flipped", state.cardFlipped);
  if (state.cardFlipped) {
    HubSound.tap();
    $("card-again").disabled = false;
    $("card-known").disabled = false;
  }
}

$("flashcard").addEventListener("click", flipCard);
$("card-speak").addEventListener("click", function () {
  if (state.deck.length) speakVerb(state.deck[0].verb);
});

$("card-known").addEventListener("click", function () {
  if (!state.cardFlipped) return;
  var card = state.deck.shift();
  if (card.seen === 0) state.knownFirst++;
  HubSound.correct();
  nextCard();
});

$("card-again").addEventListener("click", function () {
  if (!state.cardFlipped) return;
  var card = state.deck.shift();
  card.seen++;
  state.againCount++;
  if (state.missed.indexOf(card.verb) === -1) state.missed.push(card.verb);
  state.deck.splice(Math.min(REPEAT_GAP, state.deck.length), 0, card);
  HubSound.undo();
  nextCard();
});

function nextCard() {
  if (state.deck.length === 0) { endCards(); return; }
  showCard();
}

function endCards() {
  $("end-scoreboard").hidden = true;
  var pct = state.knownFirst / state.deckSize;
  $("end-emoji").textContent = pct >= 0.8 ? "🏆" : (pct >= 0.5 ? "👏" : "💪");
  $("end-title").textContent = "Deste bitti!";
  $("end-summary").textContent = state.deckSize + " karttan " + state.knownFirst + " tanesini ilk seferde bildin.";
  if (pct >= 0.5) { HubSound.win(); HubPlay.confetti(); }
  renderReview("Tekrar dediğin fiiller");
  showScreen("screen-end");
}

/* ---------- Klavye (tahtaya bağlı klavye / bilgisayar) ---------- */

document.addEventListener("keydown", function (e) {
  if (e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) return;
  if (!$("screen-play").hidden) {
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4 && state.q && !state.q.answered) {
      var btn = $("fh-options").querySelectorAll(".fh-option")[n - 1];
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (e.key === "Enter" && !$("next-btn").hidden) {
      e.preventDefault();
      $("next-btn").click();
    }
  } else if (!$("screen-cards").hidden) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); flipCard(); }
    else if (e.key === "ArrowRight") $("card-known").click();
    else if (e.key === "ArrowLeft") $("card-again").click();
  }
});

/* ---------- Başlat ---------- */

if (!canSpeak) $("card-speak").hidden = true;
renderLevels();
updateCount();
updateSetupFields();
