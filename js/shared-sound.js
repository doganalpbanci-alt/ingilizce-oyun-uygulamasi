/*
 * Ortak ses efektleri (Web Audio, dosyasız, offline).
 *
 * Bütün oyunlar bunu yükler (eski oyunların kendi sounds.js kopyaları
 * 2026-12'de buraya taşındı). Sessiz ayarı tek anahtarda (`hub-muted`):
 * öğretmen bir oyunda sesi kapatınca hepsinde kapalı kalır.
 *
 * Kullanım:
 *   <script src="../../js/shared-sound.js"></script>
 *   HubSound.bindToggle(document.getElementById("sound-toggle"));
 *   HubSound.correct(); HubSound.wrong(); HubSound.win(); ...
 *
 * iPad/Safari (özellikle ana ekrana eklenmiş PWA) notu:
 * Ses bağlamı ancak GERÇEK bir kullanıcı hareketi içinde, eşzamanlı olarak
 * oluşturulup resume() edilirse açılır; bazı iOS sürümleri ayrıca o hareket
 * içinde bir kaynak düğümünün başlatılmasını ister (tek örneklik sessiz
 * tampon). Bu yüzden sayfadaki ilk dokunuş/tuşta (capture aşamasında,
 * oyunun kendi dinleyicilerinden önce) bağlam açılır; bağlam "running"
 * olunca dinleyiciler kaldırılır. iOS uygulama arka plana gidince bağlamı
 * askıya alır ("suspended"/"interrupted") — sayfa tekrar görünür olunca
 * dinleyiciler yeniden kurulur. Sesler, bağlam çalışmıyorsa resume()
 * bitene kadar bekletilir (askıdayken planlanan düğümler Safari'de
 * sessizce düşebiliyor).
 */
var HubSound = (function () {
  var KEY = "hub-muted";
  var ctx = null;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}

  function getCtx() {
    if (!ctx) {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      try { ctx = new AudioCtor(); } catch (e) { return null; }
    }
    return ctx;
  }

  /* ---------- iOS kilit açma ---------- */

  // Kullanıcı hareketi içinde çağrılmalı (eşzamanlı).
  function unlock() {
    var audio = getCtx();
    if (!audio) return;
    if (audio.state !== "running") {
      try {
        var p = audio.resume();
        if (p && p.then) p.then(checkUnlocked, function () {});
      } catch (e) {}
    }
    try {
      var buffer = audio.createBuffer(1, 1, audio.sampleRate);
      var source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.start(0);
    } catch (e) {}
    checkUnlocked();
  }

  // pointerup/touchend/click/keydown tarayıcıların "kullanıcı etkinleştirmesi"
  // saydığı olaylar; pointerdown fare için sayılır, dokunmada erken davranır.
  var GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  var OPTS = { capture: true, passive: true };
  var listening = false;

  function addGestureListeners() {
    if (listening) return;
    listening = true;
    GESTURES.forEach(function (evt) { document.addEventListener(evt, unlock, OPTS); });
  }

  function removeGestureListeners() {
    if (!listening) return;
    listening = false;
    GESTURES.forEach(function (evt) { document.removeEventListener(evt, unlock, OPTS); });
  }

  function checkUnlocked() {
    if (ctx && ctx.state === "running") removeGestureListeners();
  }

  addGestureListeners();

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && (!ctx || ctx.state !== "running")) {
      addGestureListeners();
    }
  });

  /* ---------- Çalma altyapısı ---------- */

  function withCtx(callback) {
    if (muted) return;
    var audio = getCtx();
    if (!audio) return;
    if (audio.state === "running") { callback(audio); return; }
    addGestureListeners();
    try {
      audio.resume().then(function () {
        checkUnlocked();
        if (!muted) callback(audio);
      }).catch(function () {});
    } catch (e) {}
  }

  function envelope(gainNode, startTime, attack, level, hold, release) {
    var g = gainNode.gain;
    g.setValueAtTime(0, startTime);
    g.linearRampToValueAtTime(level, startTime + attack);
    g.setValueAtTime(level, startTime + attack + hold);
    g.linearRampToValueAtTime(0, startTime + attack + hold + release);
  }

  // opts: { attack, release, stopAfter } — varsayılanlar eski sounds.js ile aynı.
  function tone(audio, freq, startTime, duration, type, level, opts) {
    opts = opts || {};
    var lvl = level || 0.2;
    var attack = opts.attack != null ? opts.attack : 0.005;
    var release = opts.release != null ? opts.release : 0.1;
    var osc = audio.createOscillator();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, startTime);
    var gain = audio.createGain();
    envelope(gain, startTime, attack, lvl, duration, release);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(startTime);
    osc.stop(startTime + (opts.stopAfter != null ? opts.stopAfter : duration + 0.2));
  }

  function seq(freqs, step, dur, type, level, opts) {
    withCtx(function (audio) {
      var t = audio.currentTime;
      freqs.forEach(function (f, i) { tone(audio, f, t + i * step, dur, type, level, opts); });
    });
  }

  // Aşağı kayan "olmadı" sesi.
  function slide(from, to, slideTime, hold, release, level, stopAfter) {
    withCtx(function (audio) {
      var t = audio.currentTime;
      var osc = audio.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.linearRampToValueAtTime(to, t + slideTime);
      var gain = audio.createGain();
      envelope(gain, t, 0.005, level, hold, release);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + stopAfter);
    });
  }

  // Hakem düdüğü (Kelime Turnuvası): titreşimli kare dalga.
  function whistleBurst(audio, startTime, duration) {
    var carrier = audio.createOscillator();
    carrier.type = "square";
    carrier.frequency.setValueAtTime(2900, startTime);
    var lfo = audio.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(17, startTime);
    var lfoGain = audio.createGain();
    lfoGain.gain.setValueAtTime(130, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(carrier.frequency);
    var gain = audio.createGain();
    envelope(gain, startTime, 0.01, 0.22, Math.max(duration - 0.06, 0.02), 0.04);
    carrier.connect(gain);
    gain.connect(audio.destination);
    carrier.start(startTime);
    lfo.start(startTime);
    carrier.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }

  function noiseBuffer(audio, duration) {
    var size = Math.floor(audio.sampleRate * duration);
    var buffer = audio.createBuffer(1, size, audio.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // Baykuş "hu-hu" (Kelime Yakala).
  function hootNote(audio, startTime, baseFreq, duration) {
    var osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, startTime);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.7, startTime + duration * 0.5);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.55, startTime + duration);
    var gain = audio.createGain();
    envelope(gain, startTime, 0.05, 0.22, duration - 0.2, 0.1);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  /* ---------- Sessiz ayarı ---------- */

  function setMuted(value) {
    muted = value;
    try { localStorage.setItem(KEY, value ? "1" : "0"); } catch (e) {}
    if (!value) unlock();
  }

  function bindToggle(btn) {
    if (!btn) return;
    function refresh() { btn.textContent = muted ? "🔇" : "🔊"; }
    btn.addEventListener("click", function () { setMuted(!muted); refresh(); });
    refresh();
  }

  var C6_RUN = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];

  return {
    isMuted: function () { return muted; },
    setMuted: setMuted,
    bindToggle: bindToggle,
    unlock: unlock,

    /* Temel sesler (yeni oyunlar) */
    tap:     function () { seq([520], 0, 0.06, "sine", 0.14); },
    undo:    function () { seq([340], 0, 0.06, "sine", 0.1); },
    correct: function () { seq([523.25, 659.25, 783.99], 0.08, 0.14, "triangle", 0.22); },
    wrong:   function () { seq([180], 0, 0.14, "sawtooth", 0.14); },
    tick:    function () { seq([880], 0, 0.05, "square", 0.08); },
    timeUp:  function () { seq([220, 160], 0.14, 0.18, "sawtooth", 0.16); },
    pull:    function () { seq([300, 420], 0.06, 0.08, "square", 0.12); },
    win:     function () { seq(C6_RUN, 0.1, 0.16, "triangle", 0.22); },

    /* Eski oyunlardan taşınan sesler */
    // Kısa iki notalı "doğru harf" (Adam Asmaca).
    hit: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        tone(audio, 784, t, 0.07);
        tone(audio, 1046.5, t + 0.07, 0.1);
      });
    },
    // Aşağı kayan "olmadı" (Adam Asmaca yanlış harf).
    miss: function () { slide(220, 120, 0.22, 0.1, 0.14, 0.18, 0.32); },
    // Daha pes, düdüklü maç için "kaçtı" (Kelime Turnuvası yanlış).
    foul: function () { slide(160, 90, 0.22, 0.1, 0.14, 0.22, 0.3); },
    // Yanlış kelime yakalandı (Kelime Yakala).
    drop: function () { slide(200, 80, 0.28, 0.12, 0.16, 0.2, 0.36); },
    // İnen dört nota, kaybetme (Adam Asmaca).
    lose: function () { seq([392, 349.23, 293.66, 196], 0.2, 0.18, "sawtooth", 0.16); },
    // Oyun bitti (Kelime Yakala).
    gameOver: function () {
      seq([440, 349.23, 293.66, 220], 0.18, 0.14, "sawtooth", 0.16,
        { attack: 0.01, release: 0.12, stopAfter: 0.3 });
    },
    // Kısa zafer arpeji, 5 nota (Adam Asmaca kelimeyi buldu).
    solved: function () { seq(C6_RUN.slice(0, 5), 0.09, 0.12, "triangle", 0.22); },
    // Tur başladı (Çiz Bakalım).
    start: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        tone(audio, 523.25, t, 0.1, "triangle", 0.2, { attack: 0.006 });
        tone(audio, 783.99, t + 0.12, 0.16, "triangle", 0.2, { attack: 0.006 });
      });
    },
    // Parlak dört notalı doğru (Çiz Bakalım bilindi).
    success: function () {
      seq([659.25, 830.61, 987.77, 1318.5], 0.08, 0.12, "triangle", 0.24, { attack: 0.006 });
    },
    // Pas geçildi (Çiz Bakalım).
    pass: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        tone(audio, 330, t, 0.14, "sawtooth", 0.16, { attack: 0.006 });
        tone(audio, 247, t + 0.14, 0.2, "sawtooth", 0.16, { attack: 0.006 });
      });
    },
    // Uzun süre bitti sesi, inen dört nota (Çiz Bakalım).
    buzzer: function () {
      seq([440, 415.3, 392, 330], 0.14, 0.16, "sawtooth", 0.18, { attack: 0.006 });
    },
    // Kelime bulundu (Kelime Avı).
    found: function () { seq([659.25, 880, 1174.66], 0.07, 0.1, "triangle", 0.22); },
    // Tiz üç nota, doğru yakalama (Kelime Yakala).
    sparkle: function () {
      seq([880, 1174.66, 1567.98], 0.06, 0.08, "triangle", 0.22,
        { attack: 0.004, stopAfter: 0.2 });
    },
    // Seviye atlama (Kelime Yakala).
    levelUp: function () {
      seq([523.25, 659.25, 783.99, 1046.5], 0.09, 0.1, "square", 0.16,
        { attack: 0.004, stopAfter: 0.24 });
    },
    // Baykuş ötüşü (Kelime Yakala).
    hoot: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        hootNote(audio, t, 420, 0.3);
        hootNote(audio, t + 0.32, 380, 0.4);
      });
    },
    // Gol (Kelime Turnuvası doğru).
    goal: function () {
      seq([523.25, 659.25, 783.99, 1046.5], 0.08, 0.09, "triangle", 0.25,
        { release: 0.12, stopAfter: 0.25 });
    },
    // Kısa tıkırtı, maç saati (Kelime Turnuvası).
    clock: function () {
      seq([1000], 0, 0.02, "square", 0.12, { attack: 0.002, release: 0.03, stopAfter: 0.08 });
    },
    // Hakem düdüğü (maç başı).
    whistle: function () {
      withCtx(function (audio) { whistleBurst(audio, audio.currentTime, 0.35); });
    },
    // Maç sonu üçlü düdük.
    fullTimeWhistle: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        whistleBurst(audio, t, 0.22);
        whistleBurst(audio, t + 0.32, 0.22);
        whistleBurst(audio, t + 0.64, 0.45);
      });
    },
    // Şampiyonluk: düdük + tribün uğultusu.
    cheer: function () {
      withCtx(function (audio) {
        var t = audio.currentTime;
        whistleBurst(audio, t, 0.2);
        whistleBurst(audio, t + 0.28, 0.2);
        whistleBurst(audio, t + 0.56, 0.4);
        var duration = 2.2;
        var noise = audio.createBufferSource();
        noise.buffer = noiseBuffer(audio, duration);
        var filter = audio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, t);
        filter.Q.setValueAtTime(0.6, t);
        var gain = audio.createGain();
        var s = t + 0.9;
        gain.gain.setValueAtTime(0, s);
        gain.gain.linearRampToValueAtTime(0.28, s + 0.4);
        gain.gain.linearRampToValueAtTime(0.16, s + 1.2);
        gain.gain.linearRampToValueAtTime(0, s + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);
        noise.start(s);
        noise.stop(s + duration);
      });
    }
  };
})();
