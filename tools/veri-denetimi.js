#!/usr/bin/env node
/*
 * Veri denetimi — CLAUDE.md'deki içerik kurallarını tek komutla kontrol eder.
 *
 *   node tools/veri-denetimi.js
 *
 * Tarayıcıda yüklenmez (sw.js PRECACHE'e girmez); yalnızca veri girildikten
 * sonra geliştirici/Claude tarafından çalıştırılır. Hata varsa çıkış kodu 1.
 *
 * Denetlenen kurallar:
 *  1. Aynı sınıf/seviyede iki farklı İngilizce kelime aynı Türkçeyi taşımaz.
 *  2. Bir ünitede aynı kelime (en+tr) iki kez geçmez.
 *  3. Cümleler ≤12 kelime; `structure` geçerli bir yapı id'si.
 *  4. SENTENCES / GRAMMAR üniteleri CURRICULUM'daki id + başlıkla birebir.
 *  5. Gramer maddesi: tek `___`, 4 eleman, şıklar birbirinden farklı.
 *  6. VERBS (varsa): v1 ve tr tekil, örnek cümle ≤12 kelime.
 */
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.join(__dirname, "..");
var files = [
  "data/curriculum.js", "data/twinkl.js",
  "data/sentences.js", "data/twinkl-sentences.js",
  "data/grammar.js", "data/twinkl-grammar.js",
  "data/verbs.js"
];

var ctx = vm.createContext({});
files.forEach(function (f) {
  var p = path.join(root, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8") + "\n;this.__last = 1;", ctx, { filename: f });
});
function pick(name) {
  try { return vm.runInContext("typeof " + name + " !== 'undefined' ? " + name + " : null", ctx); }
  catch (e) { return null; }
}
var CURRICULUM = pick("CURRICULUM");
var SENTENCES = pick("SENTENCES");
var GRAMMAR = pick("GRAMMAR");
var VERBS = pick("VERBS");

var errors = [];
var warnings = [];
function err(m) { errors.push(m); }
function warn(m) { warnings.push(m); }
function wordCount(s) { return s.trim().split(/\s+/).length; }

// 1-2: kelimeler
var wordTotal = 0;
Object.keys(CURRICULUM).forEach(function (g) {
  var grade = CURRICULUM[g];
  var byTr = {};
  grade.units.forEach(function (u) {
    var seen = {};
    u.words.forEach(function (w) {
      wordTotal++;
      if (!w.en || !w.tr) { err(g + "/" + u.id + ": boş en/tr → " + JSON.stringify(w)); return; }
      var k = w.en + "|" + w.tr;
      if (seen[k]) err(g + "/" + u.id + ": tekrar eden kelime " + w.en);
      seen[k] = 1;
      var t = w.tr.trim().toLocaleLowerCase("tr");
      (byTr[t] = byTr[t] || {})[w.en.trim().toLowerCase()] = u.id;
    });
  });
  Object.keys(byTr).forEach(function (t) {
    var ens = Object.keys(byTr[t]);
    if (ens.length > 1) err(g + ": aynı Türkçe '" + t + "' → " + ens.join(", "));
  });
});

// 3-4: cümleler
var unitIndex = {};
Object.keys(CURRICULUM).forEach(function (g) {
  CURRICULUM[g].units.forEach(function (u) { unitIndex[g + "/" + u.id] = u.title; });
});
function checkUnitMatch(kind, g, u) {
  var key = g + "/" + u.id;
  if (!(key in unitIndex)) err(kind + " " + key + ": CURRICULUM'da böyle bir ünite yok");
  else if (unitIndex[key] !== u.title) err(kind + " " + key + ": başlık farklı ('" + u.title + "' ≠ '" + unitIndex[key] + "')");
}
var sentTotal = 0;
if (SENTENCES) Object.keys(SENTENCES).forEach(function (g) {
  SENTENCES[g].units.forEach(function (u) {
    checkUnitMatch("SENTENCES", g, u);
    var ids = {};
    (u.structures || []).forEach(function (s) { ids[s.id] = 1; });
    u.sentences.forEach(function (s) {
      sentTotal++;
      if (wordCount(s.en) > 12) err("SENTENCES " + g + "/" + u.id + ": 12 kelimeyi aşıyor → " + s.en);
      if (!ids[s.structure]) err("SENTENCES " + g + "/" + u.id + ": geçersiz structure '" + s.structure + "'");
      if (!s.tr) err("SENTENCES " + g + "/" + u.id + ": Türkçe yok → " + s.en);
    });
  });
});

// 5: gramer
var gramTotal = 0;
if (GRAMMAR) Object.keys(GRAMMAR).forEach(function (g) {
  GRAMMAR[g].units.forEach(function (u) {
    checkUnitMatch("GRAMMAR", g, u);
    if (!u.rule) warn("GRAMMAR " + g + "/" + u.id + ": kural (rule) yok");
    u.items.forEach(function (it) {
      gramTotal++;
      var where = "GRAMMAR " + g + "/" + u.id + ": ";
      if (it.length !== 4) err(where + "4 eleman değil → " + it[0]);
      if (it[0].split("___").length !== 2) err(where + "tek ___ değil → " + it[0]);
      var opts = it.slice(1).map(function (o) { return o.toLowerCase(); });
      if (new Set(opts).size !== opts.length) err(where + "aynı şık iki kez → " + it[0]);
    });
  });
  Object.keys(CURRICULUM).forEach(function (cg) {
    if (!GRAMMAR[cg]) warn("GRAMMAR: '" + cg + "' için gramer verisi yok");
  });
});

// 6: fiiller
if (VERBS) {
  var v1s = {}, trs = {};
  VERBS.forEach(function (v) {
    if (!v.v1 || !v.v2 || !v.v3 || !v.tr) err("VERBS: eksik alan → " + JSON.stringify(v));
    if (v1s[v.v1]) err("VERBS: v1 tekrar → " + v.v1);
    v1s[v.v1] = 1;
    if (trs[v.tr]) err("VERBS: aynı Türkçe '" + v.tr + "' → " + trs[v.tr] + ", " + v.v1);
    trs[v.tr] = v.v1;
    if (v.ex && wordCount(v.ex) > 12) err("VERBS: örnek 12 kelimeyi aşıyor → " + v.ex);
  });
}

console.log("Kelime: " + wordTotal + " · Cümle: " + sentTotal + " · Gramer: " + gramTotal +
  (VERBS ? " · Fiil: " + VERBS.length : ""));
warnings.forEach(function (w) { console.log("  uyarı: " + w); });
errors.forEach(function (e) { console.log("  HATA: " + e); });
console.log(errors.length ? errors.length + " hata." : "Hata yok ✔");
process.exit(errors.length ? 1 : 0);
