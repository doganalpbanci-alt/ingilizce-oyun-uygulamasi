# İngilizce Hub — Proje Rehberi (CLAUDE.md)

Bu dosya, bu depoda çalışan Claude Code oturumları için proje rehberidir.
**Her oturuma başlarken bu dosyayı VE `HANDOFF.md`'yi oku.** CLAUDE.md proje
hakkında değişmeyen/az değişen bilgiyi tutar; `HANDOFF.md` ise oturumdan
oturuma güncellenen canlı yol planı ve ilerleme kaydıdır.

## Proje ne, kimin için

Bir İngilizce öğretmeninin **akıllı tahtada ve tablette** sınıfta veya
öğrencinin bireysel çalışmasında kullandığı bir **İngilizce oyun ve pratik
hub'ı**.

Hub **iki ayrı ders ortamına** hizmet ediyor (2026-09-09'da netleşti):

1. **Okul dersleri** — MEB ortaokul müfredatı, 5-8. sınıf (LGS kapsamı).
   Veri kaynağı: `data/curriculum.js` (+ `data/sentences.js`).
2. **Özel dersler** — **Twinkl ESL Curriculum**, Level 1-15 (CEFR A1-B2).
   Öğretmenin özel derslerinde kullandığı hazır müfredat; aynı oyunlarla
   tekrar edilebilmesi için hub'a ikinci bir içerik kaynağı olarak
   ekleniyor (bkz. `HANDOFF.md` Faz T0-T3).

Her iki kaynak da **aynı oyunlar** tarafından kullanılır — oyun başına ayrı
sürüm yok, oyunun içindeki sınıf/seviye seçicisinden hangi müfredatın
çalışılacağı seçilir.

**Pivot (2026-08-28, kullanıcı kararı):** Proje başlangıçta "kelime oyunu
hub'ı" olarak kuruldu. Artık kapsam kelimeyle sınırlı değil — hub, İngilizce
üzerine her türlü **oyun ve pratik aracını** toplayan genel bir merkez.
Beceri alanları: **kelime, cümle kurma, yazım/spelling, gramer** — dördü de
oyunlarla kapsandı (2026-11-18). Bkz. `HANDOFF.md`. Bunlar hep mevcut oyun/pratik
formatında (bağımsız `games/<ad>/` klasörü) eklenecek.

**Kapsam dışı** (kullanıcı netleştirdi): soru bankası/quiz modülü, ders
anlatım modülü, telaffuz pratiği. Bunlar ayrı bir "modül" mimarisi olarak
eklenmeyecek.

**Sınıf kapsamı** (kullanıcı netleştirdi, 2026-08-28): 5-8. sınıf
(ortaokul/LGS) aynı kalıyor, lise şimdilik yol planına girmiyor.

## Oyun tasarlarken sınıf kuralları (öğretmenin ders sisteminden, 2026-12-21)

- **Sırada eşli/grup etkinlik yok; el kaldırmaya dayalı format yok.** Tahtada
  bütün sınıfla oynanan oyunda varsayılan "herkes aynı anda cevaplar" (parmakla
  oylama, yaz-sonra-göster, koro). Takım modu isteğe bağlı, puan varsayılan bireysel.
- **LGS'de hedef dışı kelimeler A1-A2**; LGS kelime eşleştirmesi İngilizce–Türkçe.
- **Özel ders bireysel** (Twinkl, tablette/ekran paylaşımında): tek kişilik mod şart.
- Öğrenci adı ya da kişisel veri hiçbir oyunda istenmez/saklanmaz.

## Değişmez mimari kısıtlar

Bunlar hiçbir zaman ihlal edilmemeli — yeni oyun/pratik eklerken de geçerli:

- Hem **offline** (klasörü kopyala, `index.html`'e çift tıkla, `file://`)
  hem **online** (GitHub Pages) çalışmalı.
- Build adımı yok, `fetch()` yok, `<script type="module">` yok — veriler düz
  JS dosyaları olarak `<script src>` ile yüklenir. Sebep: `file://` üzerinde
  tarayıcılar güvenlik gereği yerel dosya okuma isteklerini ve modülleri
  engeller.
- Her oyun/pratik **bağımsızdır**: kendi `index.html` / `style.css` /
  `script.js` dosyaları. Sınıf/ünite seçimi
  oyunun *içinde* yapılır (öğretmen sınıf değiştirdikçe).
- Ses efektleri Web Audio API ile kod içinde üretilir (ses dosyası yok,
  telif sorunu yok, offline çalışır).

## Klasör yapısı

```
index.html            Hub ana sayfası
css/style.css         Ortak tema (hub + tüm oyunlar) — paylaşılan, değiştirince hepsini test et
data/curriculum.js    Kelime veritabanı (MEB 5-8) — kelime oyunlarının kaynağı
data/sentences.js     Cümle veritabanı (yapı/kazanım bazlı) — Cümle Kurma'nın kaynağı
data/twinkl.js        Twinkl ESL kelimeleri — CURRICULUM'a eklenir (curriculum.js'ten SONRA yüklenir)
data/twinkl-sentences.js  Twinkl ESL cümleleri — SENTENCES'a eklenir (sentences.js'ten SONRA yüklenir)
data/grammar.js       Gramer maddeleri (MEB 5-8) — Gramer Kulesi / Halat Çekme / Doğru-Yanlış
data/twinkl-grammar.js  Twinkl gramer maddeleri — GRAMMAR'a eklenir (grammar.js'ten SONRA)
data/verbs.js         Fiil halleri (V1/V2/V3 + tr + örnek) — Fiil Halleri oyunu
tools/veri-denetimi.js  Node ile çalışan veri denetimi (tarayıcıya yüklenmez, PRECACHE'e girmez)
css/setup.css         Kurulum ekranı ortak stilleri (panel, onay kutuları, düğmeler)
css/play.css          Oyun ekranı ortak stilleri (çipler, süre çubuğu, skor tablosu, konfeti animasyonu)
js/games-registry.js  Hub içerik listesi (yeni oyun/araç = buraya 1 kayıt)
js/shared-setup.js    Ortak kurulum mantığı (HubSetup: sınıf/ünite seçici, showScreen, shuffle, setSource)
js/shared-sound.js    Ortak ses efektleri (HubSound) + ortak sessiz ayarı (`hub-muted`)
js/shared-play.js     HubPlay: konfeti, escapeHtml, takım listesi, skor tablosu, pickFresh
js/shared-speech.js   HubSpeech: İngilizce sesli okuma (cihaz sesi; yoksa düğme gizlenir)
js/hub.js             Kartları kategoriye + beceriye (skill) göre çizer
js/pwa.js             Service worker kaydı (file:// korumalı)
manifest.json, sw.js, icons/
games/<ad>/           Her biri: index.html + style.css + script.js
```

## Kelime veritabanı (`data/curriculum.js`)

Yapı: `CURRICULUM[sınıf].units[].words[] = {en, tr}`

| Sınıf | Ünite | Kelime | Kaynak |
|---|---|---|---|
| 5 | 8 | 529 | MEB kitabı glossary + hikaye/dinleme metinleri |
| 6 | 10 | 144 | MEB kitabı dictionary (birebir) |
| 7 | 10 | 144 | Kitap İng-İng'di, **çeviriler kullanıcıya ait** — öğretmen onayından geçmedi |
| 8 | 10 | 364 | Kitap + ünite ünite web araştırması (LGS kapsamı) |
| **Toplam** | | **1181** | |

Bu sayılar `data/curriculum.js` üzerinde `node -e` ile 2026-08-28'de doğrulandı.
(`README.md`'deki 8. sınıf sayısı — 341 — güncel değil, dikkat.)

Oyunlar sınıf seçer → ünite(ler) çoklu seçer → kelimeler `en+tr` bazında
tekilleştirilerek havuza alınır (her oyunda aynı `buildWordPool` deseni).

**Kritik mimari not:** Her oyun sınıf listesini `Object.keys(CURRICULUM)`
ile üretir ve `CURRICULUM[key].label` / `.units[]` okur. Yani `CURRICULUM`
objesine **yeni bir üst seviye anahtar eklemek** (örn. Twinkl seviyeleri)
hiçbir oyun kodunu değiştirmeden tüm oyunlarda o içeriği seçilebilir yapar.
Yeni içerik kaynağı eklerken bu desen korunmalı.

Kayıtlardaki `group` alanı, oyunlardaki açılır listede `<optgroup>` başlığı
olur ("MEB Ortaokul (5-8. Sınıf)" / "Twinkl ESL (Özel Ders)"). Yeni bir
kaynak eklerken `group` ver, `populateGrades()` gerisini halleder.

## Twinkl ESL veritabanı (`data/twinkl.js` + `data/twinkl-sentences.js`)

`CURRICULUM` ve `SENTENCES` objelerine `twinkl-<seviye>` anahtarlarıyla
eklenir; 15 seviyenin her birinde 12 ders vardır ama **6. ve 12. dersler
review dersi olduğu için veriye girmez** → seviye başına 10 ders.

| Seviye | CEFR | Ders | Kelime | Cümle |
|---|---|---|---|---|
| Level 1 | A1 | 10 | 111 | 80 |
| Level 2 | A1 | 10 | 112 | 80 |
| Level 3 | A1-A2 | 10 | 119 | 80 |
| Level 4 | A1-A2 | 10 | 116 | 80 |
| Level 5 | A1-A2 | 10 | 119 | 80 |
| **Toplam** | | **50** | **577** | **400** |

Level 6-15 henüz girilmedi (bkz. `HANDOFF.md` Faz T2/T3).

- **Türkçe karşılıklar ve cümleler bu proje için yazıldı**, Twinkl tek dilli
  bir müfredat — öğretmen onayından geçmedi.
- Twinkl'ın anahtar cümleleri çoğunlukla kalıptır ("I'm from…"); veriye
  girerken dersin kendi kelimeleriyle örneklenir.
- **Kural:** Cümle Kurma tahtada kurulabilsin diye cümleler **12 kelimeyi
  geçmez**. L8+ anahtar cümleleri 15-25 kelime olabiliyor, kısaltılmalı.
- **Kural:** Kaynaktaki kelime listesi birebir alınır — bir kelime başka
  derste geçiyor diye atlanmaz (öğretmen tek ders seçtiğinde eksik kalır).
- **Kural (her iki müfredat için):** Aynı sınıf/seviyede iki farklı İngilizce
  kelime **aynı Türkçe karşılığa** sahip olmamalı. Eşleştirmede iki kart aynı
  etiketi taşır, asmacada tek ipucuna birden çok geçerli cevap olur. Örn.
  `run`=koşmak iken `running`=koşuyor; `delicious`=nefis iken `tasty`=lezzetli.
  Yeni veri girince şu kontrol çalıştırılmalı: her sınıf için `tr` değerlerini
  grupla, bir `tr` altında birden çok `en` varsa ayrıştır.

## Cümle veritabanı (`data/sentences.js`)

Yapı: `SENTENCES[sınıf].units[] = { id, title, structures[], sentences[] }`
- `structures[] = { id, label }` — ünitenin kazanımındaki dil yapıları
- `sentences[] = { en, tr, structure }` — `structure`, `structures[].id`'lerinden biri

`id`/`title`, `curriculum.js`'teki aynı ünite ile birebir aynı olmalı.
Kelime verisi olan her ünitenin cümle verisi olmak zorunda değil — Cümle
Kurma oyunu yalnızca `SENTENCES`'ta karşılığı olan sınıf/üniteleri listeler.

Mevcut kapsam: **MEB 5-8'in 38 ünitesinin tamamı** (311 cümle, ünite başına ≥8) +
**Twinkl Level 1-5** (50 ders, 400 cümle, ders başına 8 — `data/twinkl-sentences.js`).
Hepsi **taslak**, öğretmen onayından geçmedi (dosya başlarında TASLAK notu var).

- Cümle Kurma, tek kelimelik iki öğenin `and`/`or` etrafında yer değiştirmesini
  doğru kabul eder (`isAcceptable`); ayrıca sondaki zaman ifadesinin ("on Sundays",
  "at seven", "in 1881", "every day", "yesterday") ya da when/if yan cümlesinin başa
  alınmasını da kabul eder (`isFrontable`). Başka türlü iki sırada da doğru okunan
  cümle ("I like A but I don't like B", "X. Y." iki ayrı cümle) **yazma** —
  doğru cevap yanlış sayılır.

## Gramer veritabanı (`data/grammar.js` + `data/twinkl-grammar.js`)

Yapı: `GRAMMAR[sınıf].units[] = { id, title, topic, rule, items[] }`
- `id`/`title` `curriculum.js` / `twinkl.js` ile birebir aynı (her ünite/ders var).
- `topic`: ünitenin hedef yapısı (oyunda rozet), `rule`: yanlıştan sonra çıkan
  tek satır Türkçe kural.
- `items[] = [cümle, doğru, çeldirici1, çeldirici2]`; cümlede tek bir `___`.
  **Doğru cevap her zaman 2. eleman.**
- **Kural:** Çeldirici dilbilgisel olarak YANLIŞ olmalı, "anlamca tuhaf ama
  doğru" olmamalı — yoksa iki doğru şık olur. Doğru mu Yanlış mı oyunu
  çeldiriciyle doldurulmuş cümleyi "yanlış cümle" olarak gösterdiği için bu
  kural orada da kritik.
- Kapsam: MEB 38 ünite / 380 madde (ünite başına 10), Twinkl 50 ders / 500
  madde (ders başına 10). **Taslak.**

## Fiil veritabanı (`data/verbs.js`)

`VERBS[] = { v1, v2, v3, tr, level: "A1"|"A2"|"B1", ex, ex3, regular?, alt?, traps? }`
— 135 fiil (113 düzensiz, 22 yazımı tuzaklı düzenli). `ex` V2'yi, `ex3` V3'ü
bütün kelime olarak içerir. İki doğru yazım: `"was/were"` ya da `alt: ["learnt"]`
(oyun ikisini de kabul eder, çeldirici yapmaz). `tr` tekil olmalı. **Taslak.**

## Veri denetimi

Veri girdikten sonra **`node tools/veri-denetimi.js`** çalıştır: aynı Türkçe
çakışması, tekrar eden kelime, ≤12 kelime, geçersiz `structure`, ünite id/başlık
eşleşmesi, tek `___` ve tekrarsız şıklar, VERBS tekilliği. Hata varsa çıkış 1.

## Mevcut içerik (16 oyun + 2 araç)

| Ad | Klasör | Skill | Not |
|---|---|---|---|
| 🖐️ Parmakla Oyla | `parmakla-oyla` | kelime, gramer | Bütün sınıf aynı anda parmakla cevaplar (el kaldırma yok). Öğretmen "çoğu/yarısı/azı" işaretler → sonda tekrar listesi + "Bunları Tekrar Sor". |
| ✍️ Yaz ve Göster | `yaz-goster` | yazim | Herkes kâğıda yazar, birlikte gösterir; doğru yazım harf harf açılır. Dikte modu (HubSpeech). Zorlanılan kelimelerle tekrar turu. |
| 🎱 Kelime Tombala | `kelime-tombala` | kelime | Öğrenciler tahtadaki listeden kâğıda 3×3/4×4 kart yazar; tahta Türkçe anlamı ya da sesli İngilizcesini çeker (elle/otomatik). Kontrol ekranı: 1. Çinko → 2. Çinko → Tombala. localStorage yok. |
| 🔁 Fiil Halleri | `fiil-halleri` | gramer | `VERBS` kullanır, unit picker yok (A1/A2/B1 seviye seçimi). 3 mod: Yalın Hâli Bul (LGS), Üçlüyü Tamamla (öğrenci hatası çeldiriciler), Hızlı Kartlar. Tek kişi + takımlı. |
| ⚡ Doğru mu Yanlış mı? | `dogru-yanlis` | kelime, gramer | Süreli hızlı karar, seri çarpanı, rekor (localStorage). Klavye ← →. |
| 🧱 Gramer Kulesi | `gramer-kulesi` | gramer | `GRAMMAR` kullanır. Doğru = kuleye blok. Tek kişi + takımlı (2-6 takım). |
| 🔠 Harf Karıştır | `harf-karistir` | yazim | Karışık harflerden kelime yazma, ipucu, klavye, çözünce sesli okuma. |
| 🎡 Kelime Çarkı | `kelime-carki` | kelime | Görev çarkı (söyle/hecele/cümle/canlandır/çiz/bonus/pas), isteğe bağlı takım puanı. CSS `conic-gradient` çark. |
| 🪢 Halat Çekme | `halat-cekme` | kelime, gramer | İki takım aynı tahtada, `pointerdown` (çoklu dokunuş). `picker.setSource` ile kelime↔gramer. |
| 🦉 Kelime Yakala | `kelime-yakala` | kelime | SVG baykuş, requestAnimationFrame döngüsü, can/seri/seviye. Ses var. |
| 🏆 Kelime Turnuvası | `kelime-turnuvasi` | kelime | Eleme ağacı (bye destekli), 2 mod, raunt seçimi. Ses var. |
| 🎯 Adam Asmaca | `adam-asmaca` | kelime | Türkçe ipucu → İngilizce kelime, SVG darağacı. Ses var. |
| 🎨 Çiz Bakalım | `ciz-bakalim` | kelime | Canvas, takım skoru, süre bonusu. Ses var. |
| 🔎 Kelime Avı | `kelime-avi` | kelime | Izgara üretici, 3 zorluk, sürükle veya iki dokunuş. Ses var. |
| 🧩 Kelime Eşleştirme | `kelime-eslestirme` | kelime | Hafıza kartı. Ses: `HubSound`. |
| 🔤 Cümle Kurma | `cumle-kurma` | cumle-kurma | Karışık kelimelerden cümle kurma. Tek kişilik + takımlı mod, tıkla veya sürükle. `data/sentences.js` kullanır. Ses var. |
| 📋 İçerik İnceleme | `icerik-inceleme` | kelime, cumle-kurma, gramer | Araç (öğretmen): kelime/cümle/gramer listesi, ⚑ işaret + not (localStorage `hub-review-flags`), "Notları Kopyala" metni, yazdırma. |
| 📚 Kelime Kartları | `kelime-kartlari` | kelime | Araç: liste + Leitner kartları (Biliyorum/Tekrar, 5 kutu) + çoktan seçmeli/yazarak test + ünite ilerlemesi + ⭐ Zor Kelimeler. localStorage `hub-kk-leitner` (anahtar `meb|twinkl` + en + tr; öğrenci adı yok). |

Bütün oyunlar `js/shared-sound.js` (HubSound) kullanır; oyun başına `sounds.js`
yok (2026-12-22'de eski 6 oyun taşındı). HubSound ilk dokunuşta/tuşta iOS ses
kilidini kendisi açar (`unlock()`), "Sesi Etkinleştir" düğmesine gerek yok.
`skill` tek kod ya da dizi olabilir (`["kelime", "gramer"]`); hub sekmeleri
`SKILL_LABELS` sırasıyla dizilir.

## PWA / service worker

- `sw.js`: same-origin GET istekleri için **network-first / cache-fallback**.
- **Kritik detay:** düz `fetch(request)` tarayıcının HTTP önbelleğini
  kullanır → GitHub Pages `max-age` verdiği için güncelleme PWA'ya
  ulaşmayabilir. Bunun için `new Request(url, {cache: "no-cache"})`
  kullanılıyor — sakın düz `fetch(request)`'e geri dönme.
- **Yeni dosya eklenince:** `sw.js` içindeki `PRECACHE` listesine ekle **ve**
  `CACHE_VERSION`'ı artır (şu an `v13`). İkisi de yapılmazsa yeni dosya
  önbelleğe girmez / eski sürüm servis edilmeye devam eder. (Sadece mevcut
  bir dosyayı düzenlediysen sürüm artırmak şart değil — network-first
  strateji güncel sürümü zaten taşır.)

## Yeni oyun/pratik ekleme deseni

1. `games/` altında yeni bir klasör aç.
2. İçine `index.html`, `style.css`, `script.js` koy.
   Stil sırası: `../../css/style.css` → `../../css/setup.css` →
   `../../css/play.css` → kendi `style.css`'in. Veri için
   `../../data/curriculum.js` + `twinkl.js` (gramer için `grammar.js` +
   `twinkl-grammar.js`). Ses için kendi `sounds.js` yazma:
   `../../js/shared-sound.js` (`HubSound.bindToggle(btn)`, `HubSound.correct()`…);
   konfeti/skor tablosu/takım listesi için `../../js/shared-play.js`.
   Gecikmeli geçişlerde (`setTimeout`) yeni oyunlardaki `later()` +
   `generation` desenini kullan: oyuncu çıkıp yeni oyun başlatırsa eski
   zamanlayıcı yeni oyunu ilerletmesin.
3. **Kurulum ekranını elle yazma** — `../../js/shared-setup.js` yükle ve
   `HubSetup` kullan; sınıf açılır listesi, `<optgroup>`'lar, ünite onay
   kutuları, "Tümünü Seç/Temizle" ve `showScreen` oradan gelir:
   ```js
   var showScreen = HubSetup.screenSwitcher();
   var shuffle = HubSetup.shuffle;
   var picker = HubSetup.unitPicker({ source: CURRICULUM, onChange: updateWordCount });
   picker.start();   // picker ATANDIKTAN sonra çağrılmalı
   ```
   Sonra `picker.grade()`, `picker.checkedUnits()`, `picker.checkedUnitIds()`.
   `showScreen` için de kendi fonksiyonunu yazma, `HubSetup.screenSwitcher()`
   kullan: ekran değişince sayfayı en üste kaydırır ve kurulum dışındaki
   ekranlarda `body.in-game` sınıfı koyar (başlık ince şeride iner). Kurulum
   ekranının id'si bu yüzden `screen-setup` olmalı.
   **Veriye her zaman `picker.grade()` / `picker.checkedUnits()` üzerinden eriş,
   `SOURCE[picker.gradeKey()]` yazma:** seçicide her müfredatın sonunda
   "🔀 Karışık" seçeneği var (`mix:<group>`); o seçiliyken `grade()` tüm
   sınıfların ünitelerini taşıyan sanal bir kayıt döndürür ve `gradeKey()`
   gerçek bir anahtar değildir.
4. Sayfaya `<a class="back-link" href="../../index.html">← Menüye Dön</a>` ekle,
   ayrıca **her ekrana** `data-action="back-to-setup"` taşıyan bir çıkış
   düğmesi koy (kurulum ekranı hariç). Oyun ortasında çıkılabiliyorsa
   handler'da zamanlayıcıları durdur.
5. `js/games-registry.js` içindeki `GAMES` dizisine kaydını ekle
   (`category: "oyun"` veya `"arac"`, ve **`skill`** — hangi İngilizce
   becerisini pratik ettiriyor, örn. `"kelime"`, `"cumle-kurma"`). Yeni bir
   skill kodu kullanıyorsan `SKILL_LABELS` objesine görünür adını da ekle.
   `GAMES` içinde ikinci farklı bir `skill` değeri belirdiği an hub
   ana sayfasında otomatik olarak bir filtre/sekme satırı belirir (bkz.
   `js/hub.js` → `renderSkillFilter`) — elle bir şey açmana gerek yok.
6. `sw.js` → `PRECACHE` listesine yeni dosyaları ekle, `CACHE_VERSION`'ı artır.
7. Playwright ile gerçek tarayıcıda uçtan uca test et (masaüstü + iPad
   yatay/dikey görünüm), konsol hatası olmadığını doğrula.

## Oturum iş akışı (ÖNEMLİ)

Bu proje çok-oturumlu, adım adım bir yol planıyla geliştiriliyor:

- **Her oturumun başında `HANDOFF.md`'yi oku:** hangi fazdayız, bir önceki
  oturum ne yaptı, bu oturumun hedefi ne.
- **Oturum sonunda `HANDOFF.md`'yi güncelle:** tamamlanan adımları işaretle,
  açık kalan noktaları ve bir sonraki oturumun hedefini yaz (Oturum
  Günlüğü'ne yeni bir kayıt ekle).
- Yol planı ve oturum geçmişi burada değil, `HANDOFF.md`'de tutulur — bu
  dosya (CLAUDE.md) durağan proje rehberidir, sık değişmemeli.

## Bilinen açık noktalar / backlog

(Güncel/detaylı takip `HANDOFF.md` → Faz 3'te.)

- iPad'de PWA'nın gerçek Safari'de doğrulanması henüz kullanıcı tarafından yapılmadı.
- 7. sınıf çevirileri kullanıcıya (öğretmene) ait, resmi kaynaktan değil — gözden geçirilebilir.
- `data/sentences.js` ve `data/twinkl-sentences.js` cümleleri **taslak**, öğretmen onayı bekliyor.
- `data/twinkl.js` Türkçe karşılıkları bu proje için yazıldı, öğretmen onayı bekliyor.
- Depo **public** — Twinkl içeriği herkese açık yayınlanıyor, kullanıcı bu kararı erteledi.
- `data/grammar.js` / `data/twinkl-grammar.js` gramer maddeleri **taslak**, öğretmen onayı bekliyor.
