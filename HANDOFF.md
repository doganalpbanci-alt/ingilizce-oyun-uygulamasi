# İngilizce Hub — Handoff & Yol Planı

Bu dosya oturumdan oturuma güncellenen **canlı** takip dosyasıdır. Durağan
proje bilgisi (mimari, kısıtlar, dosya yapısı) için `CLAUDE.md`'ye bak.

## Nasıl kullanılır

- **Oturum başında:** Bu dosyayı baştan sona oku. "Yol Planı" bölümünden
  hangi fazda kalındığını, hangi adımların işaretli (✅) olduğunu gör.
  "Oturum Günlüğü"nün en altındaki kayıt bir önceki oturumun ne yaptığını
  ve bir sonraki oturumun hedefini söyler.
- **Oturum sonunda:** Tamamlanan adımların checkbox'larını `[x]` yap, ilgili
  fazın durumunu güncelle, ve "Oturum Günlüğü"ne tarih başlıklı yeni bir
  kayıt ekle (ne yapıldı, ne yapılmadı, sıradaki oturumun hedefi ne).
  Yeni açık noktalar çıkarsa Faz 3'teki backlog'a ekle.

## Pivot özeti

2026-08-28'de kullanıcı projenin amacını netleştirdi: hub artık sadece
"kelime oyunu" değil, genel bir **İngilizce oyun ve pratik hub'ı**.

- **Yeni beceri alanları** (Faz 1'de karara bağlandı) — öncelik sırasıyla:
  **1) Cümle kurma  2) Gramer  3) Yazım/spelling**. Telaffuz şimdilik
  kapsam dışı bırakıldı (teknik risk).
- **Kapsam dışı:** soru bankası/quiz modülü, ders anlatım modülü — bunlar
  ayrı bir modül mimarisi olarak eklenmeyecek, her şey mevcut "bağımsız
  oyun/araç klasörü" formatında kalacak.
- **Sınıf kapsamı** (Faz 1'de karara bağlandı): 5-8. sınıf (ortaokul/LGS)
  aynı kalıyor, lise şimdilik yol planına girmiyor.

Detaylar için `CLAUDE.md`.

## Yol Planı (Fazlar)

Yol planı iki paralel iz halinde ilerliyor:
- **A) Hub ve oyunlar** (Faz 0-3) — oyun/pratik türlerini geliştirmek, MEB
  5-8 içeriği.
- **B) Twinkl ESL entegrasyonu** (Faz T0-T3) — özel derslerde kullanılan
  müfredatın aynı oyunlarla çalışılabilir hale gelmesi.

Bu ikisi birbirini beslemek üzere tasarlandı: yeni bir oyun eklendiğinde her
iki müfredat da o oyunda otomatik çalışır, yeni bir müfredat eklendiğinde
tüm oyunlarda otomatik görünür.

---

# A) Hub ve Oyunlar (MEB 5-8)

### Faz 0 — Dokümantasyon ve Temel Kurulum
**Durum: ✅ Tamamlandı (2026-08-28)**
- [x] `CLAUDE.md` güncellendi (proje amacı pivotu yansıtıyor)
- [x] `HANDOFF.md` oluşturuldu (bu dosya)
- [x] Yol planı taslağı (Faz 0-3) çizildi

### Faz 1 — Karar Noktaları ve Mimari Hazırlık
**Durum: ✅ Tamamlandı (2026-08-28)**

Hedef: Pivotun somut gereksinimlerini kullanıcıyla birlikte netleştirmek ve
gerekiyorsa mevcut mimariyi (registry, hub.js, branding metinleri) buna göre
hazırlamak.

Kararlar:
- [x] Yeni beceri alanları: **Gramer, Yazım/spelling, Cümle kurma**.
      Telaffuz kapsam dışı (tarayıcı desteğine bağlı, riskli bulundu).
- [x] Öncelik sırası: **1) Cümle kurma  2) Gramer  3) Yazım/spelling**.
- [x] Sınıf kapsamı: **5-8. sınıf aynı kalıyor**, lise şimdilik yol
      planına girmiyor.
- [x] Branding metinleri kontrol edildi (`index.html` tagline'ı: "Oyunlar,
      kelime çalışması ve ders araçları — hepsi tek merkezde.") — zaten
      genel bir dil kullanıyor, kelime-özel vurgu yok. Değişiklik
      gerekmedi.
- [x] `games-registry.js` şemasına **`skill`** alanı eklendi (tüm 7 mevcut
      kayıt `skill: "kelime"` aldı) + `SKILL_LABELS` haritası eklendi.
      `js/hub.js` artık `GAMES` içindeki farklı `skill` değerlerinden
      otomatik bir filtre/sekme satırı (`#skill-filter`) üretiyor; tek
      skill varken satır gizli kalıyor (bkz. `renderSkillFilter`).
      `index.html`'e `#skill-filter` konteyneri, `css/style.css`'e
      `.skill-filter` / `.skill-chip` stilleri eklendi.
      Playwright ile doğrulandı: (a) bugünkü 1-skill durumda satır gizli,
      sayaçlar doğru (6 oyun / 1 araç / 1181 kelime), konsol hatası yok;
      (b) geçici 2. bir skill enjekte edilip filtre sekmelerinin doğru
      göründüğü ve doğru filtrelediği test edildi, sonra test verisi geri
      alındı (kalıcı değişiklik yok).

### Faz 2 — İlk Yeni Oyun/Pratik Türü: Cümle Kurma
**Durum: ✅ Oyun tamamlandı (2026-09-09) — içerik pilot aşamasında**

Hedef: İlk kelime-dışı oyunu tasarlayıp hub'a eklemek — **cümle kurma**
(Faz 1'de belirlenen öncelik). Konsept: karışık sırada verilen kelimelerden
doğru İngilizce cümleyi kurma.

Kullanıcı kararları: cümleler **ünite kazanımındaki konu/işlev/yapıya bağlı**
olmalı (rastgele cümle işe yaramaz); **hem tek kişilik hem sınıfça** mod;
**hem tıklama hem sürükleme**; içerik **tek ünite pilot** olarak başlasın;
yapı/kazanım taslağını Claude hazırlayıp öğretmen onaylayacak.

Adımlar:
- [x] Oyun konsepti ve kuralları netleştirildi (yukarıdaki kararlar)
- [x] `data/sentences.js` oluşturuldu — `SENTENCES[sınıf].units[]` içinde
      `structures[]` (kazanım) + `sentences[]`; 5. sınıf Ünite 1 için
      4 yapı / 15 cümle (**TASLAK, öğretmen onayı bekliyor**)
- [x] `games/cumle-kurma/` yazıldı (index.html + style.css + script.js +
      sounds.js). Tıkla-yerleştir + pointer-event tabanlı sürükle-bırak
      (iPad uyumlu, HTML5 DnD kullanılmadı), yapı rozeti + Türkçe anlam
      ipucu, sıfırla/geç/kontrol butonları, yanlışta shake + tekrar deneme.
- [x] Tek kişilik mod (skor + seri) ve takım modu (tur rotasyonu, süre
      sayacı, puan + zaman bonusu, skor tablosu, şampiyon ekranı)
- [x] `js/games-registry.js`'e `skill: "cumle-kurma"` ile kaydedildi,
      `SKILL_LABELS`'a eklendi → hub'daki filtre satırı ilk kez göründü
- [x] `sw.js` PRECACHE + `CACHE_VERSION` → `v3`
- [x] Playwright ile uçtan uca test: solo akış (3 cümle, doğru/yanlış/
      sıfırla/tekrar), takım akışı (2 takım × 2 tur, süre dolması, pas
      geçme), sürükleyerek yeniden sıralama, hub filtresi + karttan
      navigasyon, iPad yatay/dikey taşma kontrolü — konsol hatası yok
- [x] Kalan 37 MEB ünitesinin cümleleri eklendi (2026-11-18, 193 cümle,
      gramer veritabanıyla aynı yapı eşleştirmesi) — MEB 38/38 ünite
- [ ] **Açık:** öğretmen cümleleri onaylasın

### Faz 3 — Genişleme ve Bakiye Maddeler
**Durum: ⬜ Başlanmadı / sürekli açık**

#### ✅ Denetim hataları — 2026-09-17'de düzeltildi
- [x] **Cümle Kurma tek kişilik modda "Kontrol Et" kilitlenmiyor.** ✅ DÜZELTİLDİ Doğru
      cevaptan sonra `setTimeout(advanceSolo, 900)` kuruluyor ama buton açık
      kalıyor; her ek tıklama tekrar doğru sayılıp yeni bir ilerleme
      zamanlıyor. Testte 5 hızlı tıklama = **50 puan + 5 cümle atlandı**
      (olması gereken 10 puan / 1 cümle). Akıllı tahtada çocuk üst üste
      dokununca gerçekleşir. Takım modu etkilenmiyor (ekran hemen değişiyor).
      → Çözüm: doğru cevap sonrası bir `locked` bayrağı + `checkBtn.disabled`.
- [x] **Eşanlamlı çakışması (MEB verisi).** ✅ DÜZELTİLDİ Aynı ünite içinde iki farklı
      İngilizce kelimenin Türkçesi birebir aynı: **16 grup**. Örn. 8/Ünite 2'de
      `amusing`/`entertaining` = "eğlenceli". Ölçüm: 8/Ünite 2 + 12 çift ile
      60 denemenin **%27'sinde** tahtada aynı Türkçeyi taşıyan iki kart
      çıkıyor → öğrenci doğru eşleştirdiğini sanıp "yanlış" yiyor. Adam
      Asmaca'da da tek ipucuna birden çok geçerli cevap oluyor.
      → Seçenekler: (a) havuz kurulurken Türkçeye göre de tekilleştir,
      (b) çakışan çevirilere ayırt edici ek yaz ("çöp (garbage)"),
      (c) oyunlar eşanlamlıların hepsini doğru kabul etsin.
      Twinkl verisinde bu sorun yok (denetlendi, 0 çakışma).
- [x] **Oyun ekranlarında çıkış yok.** ✅ DÜZELTİLDİ Kelime Turnuvası'nda `screen-bracket`,
      `screen-match`, `screen-champion`; Kelime Yakala'da `screen-game`;
      Çiz Bakalım'da `screen-turn` + `screen-draw`; Cümle Kurma'da
      `screen-turn` ekranlarında "← Seçimi Değiştir" yok. Turnuva başlayınca
      öğretmen maçtan çıkamıyor (tek çıkış: sayfayı terk eden üstteki
      "Menüye Dön"). Diğer 4 oyunda bu buton var — desen tutarsız.

#### 🟡 Denetimde çıkan iyileştirme notları
- [x] **Kod tekrarı (en büyük bakım riski).** ✅ DÜZELTİLDİ `populateGrades`,
      `populateUnits`, `getCheckedUnitIds`, `shuffle`, `showScreen` **8
      oyunda ayrı ayrı** duruyor; kurulum ekranı CSS bloğu (`.panel`,
      `.unit-checkbox`, `.primary-btn`, `.ghost-btn`) **8 dosyada** kopya.
      Twinkl `<optgroup>` değişikliği bu yüzden 8 dosyaya dokunmayı
      gerektirdi. → `js/shared-setup.js` + `css/setup.css` çıkarılabilir;
      "her oyun bağımsız" kuralı korunur çünkü ikisi de hub'ın ortak
      varlıkları (tıpkı `css/style.css` gibi).
- [x] ✅ 2026-11-18 (tek anahtar: `hub-muted`) **Ses ayarı oyun başına ayrı.** 6 farklı localStorage anahtarı
      (`ky-muted`, `kt-muted`, `aa-muted`, `cb-muted`, `kav-muted`,
      `cmk-muted`). Öğretmen bir oyunda sesi kapatınca diğerinde geri
      açılıyor. → Tek ortak anahtar (`hub-muted`).
- [x] ✅ 2026-12-22 (HubSound ilk dokunuşta kilidi açıyor, düğme kaldırıldı) **"Sesi Etkinleştir" düğmesi sadece Kelime Turnuvası'nda.** iPad'de
      standalone modda Web Audio kilidi için eklenmişti; aynı sorun diğer
      5 sesli oyunda da olabilir. iPad testinden sonra karar verilmeli.
- [ ] **Klavye desteği 8 oyunun 2'sinde** (Adam Asmaca, Kelime Yakala).
      Akıllı tahtada klavye kullanılmıyor olabilir; düşük öncelik.
- [ ] (Kısmen: yeni 4 oyun + Kelime Kartları'nda var, eski 6 oyunda yok)
      **İngilizce içerikte `lang="en"` yok.** Ekran okuyucu/TTS İngilizce
      kelimeleri Türkçe fonetikle okur. İleride sesli okuma eklenirse şart.
- [x] ✅ 2026-11-18 ("1758 kelime (MEB 1181 · Twinkl 577)") **Hub rozeti iki müfredatı tek sayıda topluyor** ("📖 1758 kelime").
      MEB 1181 + Twinkl 577 ayrı gösterilebilir.

#### Denetimde SORUNSUZ çıkanlar (2026-09-10)
- `file://` çift tıklama: hub + 8 oyunun tamamı, konsol hatası yok
- PWA: 44 dosya önbellekte, uçak modunda hub ve oyunlar tam açılıyor
- `sw.js` PRECACHE listesi diskle **birebir** (eksik/fazla yok)
- iPad yatay, iPad dikey ve telefon (390px): hiçbir oyunda yatay taşma yok
- Sınır durumları: 7 kelimelik derste 9 kelime istenince net hata mesajı
- Adam Asmaca aynı harfe tekrar basmayı, Kelime Avı aynı kelimeyi tekrar
  bulmayı engelliyor; Kelime Yakala'nın rAF döngüsü tek ve bayrak korumalı
- Twinkl verisi: kaynağa %100 sadık, 0 belirsiz çeviri

Backlog (yeni maddeler oturumlar ilerledikçe buraya eklenecek):
- [ ] iPad'de gerçek Safari'de PWA doğrulaması (kullanıcı yapacak: kısayolu
      sil → siteyi Safari'de aç → "Ana Ekrana Ekle" → uçak modunda test)
- [ ] 7. sınıf çevirilerinin öğretmen tarafından gözden geçirilmesi
- [ ] `data/sentences.js` 5/Ünite 1 cümlelerinin öğretmen onayı
- [x] ✅ Cümle Kurma için kalan MEB üniteleri (2026-11-18)
- [x] ✅ `kelime-eslestirme`'ye ses efekti; `kelime-kartlari`'na ses efekti
      yerine 🔊 sesli okuma (2026-11-18)
- [x] ✅ `README.md` güncellemesi (2026-11-18)
- [x] ✅ Gramer ve Yazım/spelling oyunları (2026-11-18: Gramer Kulesi,
      Harf Karıştır; ayrıca Halat Çekme + Doğru mu Yanlış mı gramer modu)
- [ ] `data/grammar.js` + `data/twinkl-grammar.js` maddelerinin öğretmen onayı
      (özellikle 5. sınıf 2024 tema yapısı → yapı eşleştirmesi tahmine dayalı)
- [x] ✅ 2026-12-22 Eski 6 oyunun `sounds.js`'lerini `js/shared-sound.js`'e taşımak
      (çalışıyorlar; acil değil, bakım kolaylığı)
- [ ] ⚠️ **Depo görünürlüğü kararı** — depo public, Twinkl içeriği herkese
      açık yayınlanıyor. Kullanıcı "şimdilik kalsın, sonra ilgilenmemiz
      gerekir" dedi. Seçenekler: public kalması, private'a çekilip Pages
      için alternatif yayın yolu kurulması, ya da Twinkl verisinin depodan
      ayrılması.
- [ ] Twinkl kelime çevirilerinin öğretmen tarafından gözden geçirilmesi
- [x] ✅ 2026-11-18 ("🔀 Karışık" seçeneği, tüm oyunlarda) Çoklu seviye seçimi (tekrar dersi için "Level 1+2+3 karışık") —
      seçici şu an tek seviye; MEB tarafında da 5. ve 6. sınıf birlikte
      seçilemiyor

### Faz 4 — Sınıf gerçeklerine uyum + kelime çalışması (2026-12-21)
**Durum: ✅ Tamamlandı (2026-12-21)** — içerik taslak, öğretmen onayı bekliyor

Kaynak: öğretmenin ders sistemi (ders-paketi / lgs-etut / sinif-gozlemi /
veli-raporu skill'leri) incelendi. Hub'a yansıyan sınıf kuralları:
- **Sırada eşli/grup etkinlik yok; el kaldırmaya dayalı format yok** →
  "herkes aynı anda cevaplar" (parmakla oylama, yaz-sonra-göster, koro).
  Takım modu isteğe bağlı kalır, varsayılan bireysel.
- **LGS:** öğrenciler bildikleri fiilin V2/V3'ünü tanımıyor (etütlere 2026-11-18'de
  "fiilin yalın hâli" bölümü eklenmiş) → fiil halleri veritabanı + oyunu.
- **Özel ders:** bireysel, Twinkl, öğrenciler L1 → L2-L3 geçişinde → tek
  kişilik kelime çalışması (tekrar sistemi) öncelikli.
- Twinkl L6-15 (Faz T2/T3) **hâlâ kaynak PDF bekliyor**, bu fazda yok.

İş paketleri (her biri ayrı alt oturum, ayrı klasör; ortak dosyaları ana
oturum birleştirir):
- [x] **4.1 🖐️ Parmakla Oyla** (`games/parmakla-oyla`, kelime + gramer) —
      tahtada 4 numaralı büyük şık, 3-2-1 geri sayım, bütün sınıf parmakla
      gösterir, sonra cevap açılır. Puan yok/isteğe bağlı.
- [x] **4.2 ✍️ Yaz ve Göster** (`games/yaz-goster`, yazım) — Türkçe ipucu +
      süre, herkes defterine/mini tahtasına yazar, "Göster" ile doğru yazım
      harf harf açılır ve sesli okunur.
- [x] **4.3 🔁 Fiil Halleri** (`data/verbs.js` + `games/fiil-halleri`, gramer)
      — düzensiz fiiller V1/V2/V3 + Türkçe; V2/V3'ten yalın hâli bulma,
      cümle içinde tanıma (LGS biçimi).
- [x] **4.4 📚 Kelime Kartları → kelime çalışma** — Leitner kutuları
      (Biliyorum/Tekrar), "zor kelimeler" destesi, yazarak/seçmeli test,
      ünite bazında ilerleme (localStorage, öğrenci adı yok).
- [x] **4.5 Veri denetim aracı** (`tools/veri-denetimi.js`, node) — CLAUDE.md
      kurallarını (aynı Türkçe çakışması, ≤12 kelime, tek `___`, id/başlık
      eşleşmesi) tek komutla denetler.
- [x] **4.7 Veri genişletme** — Twinkl L1-5: ders başına 4 gramer maddesi →
      10, ~3 cümle → 8 (özel derste tek ders seçilince oyun tekrara düşüyordu).
      MEB: ünite başına 7 madde → 10, 5 cümle → 8. Hepsi TASLAK.
- [x] **4.6 Birleştirme** — registry, `sw.js`, README/CLAUDE.md, uçtan uca test.

### Faz 5 — Bakım + yeni sınıf oyunu (2026-12-22)
**Durum: ✅ Tamamlandı (2026-12-22)** — Faz 4 PR #3 ile main'e alındı, canlı sitede doğrulandı.

- [x] **5.1 🎱 Kelime Tombala** (`games/kelime-tombala`, kelime) — öğrenciler
      tahtadaki listeden 9 kelimeyi kâğıda yazar; tahta Türkçe anlamı (ya da sesli
      İngilizcesini) çağırır, herkes kendi kâğıdında işaretler. Bireysel, aynı anda,
      hazırlıksız ("Ekstra Vaktin Var mı?" için de uygun).
- [x] **5.2 Ses birleştirme** — eski 6 oyunun `sounds.js`'i `js/shared-sound.js`'e
      taşınır; iOS ses kilidi (ilk dokunuşta AudioContext açma) ortak katmanda.
- [x] **5.3 `.field span` düzeltmesi** (`css/setup.css`) — radyo kartı başlıkları
      alt satıra iniyor; bütün oyunlar görsel test edilerek ortak düzeltme.
- [x] **5.4 Kelime Kartları:** yazarak testte tr = en olan girdiler (Vietnam,
      pizza) atlanır.
- [x] **5.5 Belgeler** — CLAUDE.md Twinkl tablosundaki eski cümle sayıları.

---

# B) Twinkl ESL Curriculum Entegrasyonu (Özel Dersler)

**Bağlam (2026-09-09):** Öğretmen özel derslerinde **Twinkl ESL Curriculum**
kullanıyor ve aynı içeriği bu hub'daki oyunlarla tekrar ettirmek istiyor.
Kaynak doküman: Twinkl "ESL Curriculum — Guidance/Overview" (49 sayfa PDF,
kullanıcı tarafından gönderildi, 2026-09-09'da incelendi).

## Kaynak analizi (PDF'ten çıkan yapı)

- **15 seviye**, CEFR **A1 → B2** eşlemesi:
  L1-2 = A1 · L3-5 = A1-A2 · L6-7 = A2 · L8-10 = B1 · L11-12 = B1-B2 ·
  L13-15 = B2
- Her seviye **12 ders**; **6. ve 12. dersler review** (yeni içerik yok)
  → seviye başına **10 içerik dersi**, toplam **150 ders**
- Her dersin üç bileşeni var ve üçü de bizim veri modelimize birebir oturuyor:
  | Twinkl sütunu | Bizim karşılığımız |
  |---|---|
  | Ders başlığı (örn. "What Time Is It?") | `units[].title` |
  | Topic & Key Sentences (hedef yapı/işlev + örnek cümleler) | `SENTENCES` → `structures[]` + `sentences[]` |
  | Vocabulary (virgülle ayrılmış liste) | `CURRICULUM` → `units[].words[]` |
- **Level 8'den itibaren** her derste ayrıca **"Idiom spotlight"** (1-2 deyim)
  → yaklaşık **80 deyim** ek içerik
- Tahmini hacim: **L1-5 ≈ 580 kelime**, **L6-15 ≈ 800 kelime** →
  toplam **~1400 kelime** (mevcut MEB veritabanı 1181 kelime; yani hub'ın
  içeriği kabaca ikiye katlanır)
- Twinkl'ın kendi oyun platformu **yalnızca Level 1-5**'i kapsıyor →
  **Level 6-15 için oyunlaştırma bu hub'da olacak**, gerçek bir boşluk
  dolduruyor (ayrıca bizimki offline + Türkçe destekli)

### Veriye dönüştürürken dikkat edilecek 3 tuzak
1. **Yer tutucu kelime listeleri:** "numbers 1-20", "days of the week",
   "January - December" gibi girdiler tek kelime değil — gerçek listelere
   açılmalı (one…twenty, Monday…Sunday, January…December).
2. **Çok kelimeli ifadeler:** "go to the cinema", "turn your mic on/off"
   gibi girdiler var. Kelime Avı zaten sadece tek parçalı/harf-içeren
   kelimeleri ızgaraya alıyor (mevcut filtre bunu hallediyor), diğer
   oyunlarda sorun değil.
3. **Uzun anahtar cümleler:** L8+ cümleleri 15-25 kelimeye çıkabiliyor
   (örn. "It was surprising that we got on like a house on fire, because
   we hadn't spoken much before."). Cümle Kurma tahtada bu uzunlukta
   zorlaşır → veri girerken **≤12 kelimelik** cümleler tercih edilmeli,
   uzun olanlar ya kısaltılmalı ya da oyuna bir "cümle uzunluğu" filtresi
   eklenmeli.

## Mimari karar (doğrulandı)

Her oyun sınıf listesini `Object.keys(CURRICULUM)` ile üretip
`CURRICULUM[key].label` ve `.units[]` okuyor. Dolayısıyla:

- Twinkl seviyeleri `CURRICULUM`'a **`twinkl-1` … `twinkl-15`** anahtarlarıyla
  eklenirse **hiçbir oyunun mantığı değişmeden** tüm oyunlarda seçilebilir olur.
- Tek sorun UX: 4 MEB sınıfı + 15 Twinkl seviyesi = 19 düz seçenek. Çözüm:
  kayıtlara `group` alanı eklenip her oyunun `populateGrades()` fonksiyonu
  `<optgroup>` üretecek şekilde güncellenir (oyun başına ~8 satır, 7 oyun).
- Dosyalar: **`data/twinkl.js`** (CURRICULUM'a ekler) ve
  **`data/twinkl-sentences.js`** (SENTENCES'a ekler); ikisi de
  `curriculum.js` / `sentences.js`'ten **sonra** yüklenmeli. Böylece
  `curriculum.js` şişmez, tek veri modeli korunur.
- Her oyunun `index.html`'ine ilgili `<script src>` + `sw.js` PRECACHE +
  `CACHE_VERSION` artışı.

## Kararlar (2026-09-09, kullanıcı)
- [x] **Türkçe karşılık:** Yazılacak. Twinkl kelimelerine Türkçe anlam
      eklenir → mevcut 7 oyun hiç değişmeden çalışır. (Çeviriler bu proje
      için eklendi, öğretmen onayından geçmedi.)
- [x] **Seviye önceliği:** **Level 1'den sırayla** ilerlenecek.
- [x] **Deyimler:** **Ayrı beceri** olarak (`skill: "deyim"`) — hub'da kendi
      filtre sekmesi olacak; L8'e gelindiğinde uygulanacak.
- [x] **Depo görünürlüğü:** Şimdilik **public kalıyor**, ama bu bilinçli bir
      erteleme — ⚠️ **ileride ele alınacak açık madde** (aşağıdaki backlog'da).

## Faz T0 — İskelet + Level 1 pilotu
**Durum: ✅ Tamamlandı (2026-09-09)**
- [x] `data/twinkl.js` oluşturuldu; **Level 1**'in 10 içerik dersi girildi
      (**111 kelime** + Türkçe karşılıkları). "numbers 1-20" yer tutucusu
      gerçek listeye açıldı (one…twenty). Review dersleri (6, 12) atlandı.
      Dosya, `CURRICULUM`'a `twinkl-1` anahtarıyla ekleniyor (IIFE + guard).
- [x] `group` alanı eklendi: MEB kayıtlarına "MEB Ortaokul (5-8. Sınıf)",
      Twinkl'a "Twinkl ESL (Özel Ders)". **8 oyunun** `populateGrades()`
      fonksiyonu `<optgroup>` üretecek şekilde güncellendi (7 CURRICULUM
      oyunu + `cumle-kurma`'nın SENTENCES varyantı — ileride Twinkl
      cümleleri gelince hazır olsun diye).
- [x] 7 oyunun + hub'ın `index.html`'ine `<script src=".../data/twinkl.js">`
- [x] `sw.js` PRECACHE + `CACHE_VERSION` → `v4`
- [x] Playwright doğrulaması:
      - 7 oyunun hepsinde açılır liste iki optgroup gösteriyor, Twinkl
        Level 1 seçilebiliyor, 10 ders listeleniyor
      - MEB regresyonu temiz (5. sınıf hâlâ 8 ünite)
      - Hub kelime sayacı 1181 → **1292** (MEB 1181 + Twinkl L1 111)
      - Kelime Avı Twinkl L1 ile bulmaca üretiyor (111 kelimenin 105'i
        ızgaraya uygun; "the UK", "pencil case", "Türkiye" gibi çok
        parçalı/aksanlı girdiler mevcut filtre tarafından eleniyor — beklenen)
      - Kelime Eşleştirme Twinkl dersiyle kart üretiyor
      - iPad yatay/dikey taşma yok, konsol hatası yok

## Faz T1 — Level 1-5 tamamlama (A1-A2)
**Durum: ✅ Tamamlandı (2026-09-09)**
- [x] Level 2-5 kelimeleri (+ Türkçe) → `data/twinkl.js`
      (L2: 112, L3: 119, L4: 114, L5: 109 → Level 1-5 toplam **565 kelime**,
      50 ders). "numbers 20-100", "days of the week", "January-December"
      gibi yer tutucular gerçek listelere açıldı; L2 ders 10'daki
      "turn your mic on/off" gibi çift komutlar ayrı girdilere bölündü.
- [x] Level 1-5 anahtar cümleleri → `data/twinkl-sentences.js`
      (**154 cümle**, 50 ders; her ders = 1 ünite + 1 yapı). Twinkl'ın
      kalıpları ("I'm from…") dersin kendi kelimeleriyle örneklendi.
      En uzun cümle 8 kelime — ≤12 kuralına uygun.
- [x] `games/cumle-kurma/index.html`'e `twinkl-sentences.js` eklendi
- [x] `sw.js` PRECACHE + `CACHE_VERSION` → `v5`
- [x] Ünite `id`/`title` çapraz kontrolü: 50 dersin tamamı `twinkl.js` ile
      birebir eşleşiyor, geçersiz `structure` referansı yok (script ile
      doğrulandı)
- [x] Playwright doğrulaması:
      - Cümle Kurma'da iki optgroup, 5 Twinkl seviyesi seçilebiliyor;
        L3 seçiminde 10 ders / 10 yapı / 29 cümle listeleniyor
      - Tek kişilik akış (3 cümle) ve takımlı akış (2 takım × 2 tur) uçtan
        uca çalışıyor
      - 7 kelime oyununun hepsinde L1-L5 seçilebiliyor (her biri 10 ders),
        MEB 8. sınıf regresyonu temiz
      - Adam Asmaca Twinkl L1 "Renkler" dersinde Türkçe ipucu ("kırmızı")
        gösteriyor
      - Hub kelime sayacı 1292 → **1746** (MEB 1181 + Twinkl 565)
      - Konsol hatası yok

## Faz T2 — Level 6-10 (A2-B1)
**Durum: ⬜ Başlanmadı — sıradaki iş**
- [ ] Kelime + Türkçe karşılık (Level 6, 7, 8, 9, 10 → `data/twinkl.js`)
- [ ] Anahtar cümleler (`data/twinkl-sentences.js`) — **≤12 kelime kuralı**;
      L8'den itibaren Twinkl'ın cümleleri uzuyor, kısaltılarak girilecek
- [ ] **Level 8'de deyimler başlıyor** → `skill: "deyim"` kararının
      uygulanacağı nokta (aşağıdaki nota bak)
- [ ] Bu noktada Twinkl'ın kendi platformunun kapsamadığı alan başlıyor

**Deyim kararının uygulanması (L8'e gelince):** Deyimler ayrı beceri olacak.
Ama `skill` alanı `games-registry.js`'te **oyunlara** ait, veriye değil —
yani "deyim" bir beceri olarak hub'da görünsün diye ya deyimlerle çalışan
ayrı bir oyun/araç eklenmeli, ya da veri tarafına da bir etiket
mekanizması kurulmalı. Faz T2'nin başında bu netleştirilmeli.

## Faz T3 — Level 11-15 (B1-B2) + Deyimler
**Durum: ⬜ Başlanmadı**
- [ ] Kelime + cümle verisi
- [ ] ~80 "Idiom spotlight" deyiminin veriye girmesi + yukarıdaki
      deyim kararının uygulanması

## Oturum Günlüğü

### Oturum 2026-08-28 — Dokümantasyon pivotu (Faz 0)
- Branch (`claude/ingilizce-hub-devam-1c0xgn`) ve `data/curriculum.js`
  sayıları doğrulandı (5. sınıf 8 ünite/529, 6. sınıf 10/144, 7. sınıf
  10/144, 8. sınıf 10/364, toplam 1181 kelime) — önceki özetle birebir
  eşleşiyor.
- Kullanıcıyla pivot netleştirildi: proje "kelime oyunu hub'ı"ndan
  "İngilizce oyun ve pratik hub'ı"na çevriliyor. Kapsam dışı: soru
  bankası/quiz modülü, ders anlatım modülü. Sınıf kapsamı (5-8 / lise)
  kararı ertelendi.
- `CLAUDE.md` pivotu yansıtacak şekilde yeniden yazıldı.
- `HANDOFF.md` (bu dosya) oluşturuldu, yol planı Faz 0-3 olarak taslaklandı.
- Kod değişikliği yapılmadı — kullanıcı bu oturumda yalnızca dokümantasyon
  istedi.
- **Sıradaki oturumun hedefi:** Faz 1 — beceri alanı ve sınıf kapsamı
  kararlarını kullanıcıyla netleştirmek.

### Oturum 2026-08-28 (devam) — Faz 1 tamamlandı
- Kullanıcıyla Faz 1 kararları netleştirildi (bkz. yukarıdaki Faz 1 bölümü):
  beceri alanları = Gramer, Yazım/spelling, Cümle kurma; öncelik sırası =
  Cümle kurma → Gramer → Yazım; sınıf kapsamı 5-8 aynı kalıyor; hub'a
  şimdiden skill filtreleme altyapısı kurulması istendi.
- Kod değişikliği yapıldı:
  - `js/games-registry.js`: her kayda `skill: "kelime"` eklendi,
    `SKILL_LABELS` haritası eklendi.
  - `js/hub.js`: `renderSkillFilter()` eklendi — `GAMES`'teki farklı
    `skill` değerlerinden otomatik filtre/sekme satırı üretir, tek skill
    varken satır gizli kalır; `render()` artık `activeSkill`'e göre
    filtreliyor.
  - `index.html`: `#skill-filter` konteyneri eklendi (main'in başında).
  - `css/style.css`: `.skill-filter` / `.skill-chip` stilleri eklendi.
  - `CLAUDE.md` güncellendi: pivot bölümü karar edilen beceri
    alanları/önceliği ve sınıf kapsamını yansıtıyor; "yeni oyun ekleme"
    adımlarına `skill` alanı ve `SKILL_LABELS` notu eklendi.
- Test: Playwright ile doğrulandı — bugünkü tek-skill durumda filtre satırı
  gizli, sayaçlar doğru (6 oyun/1 araç/1181 kelime), konsol hatası yok;
  geçici olarak 2. bir skill enjekte edilip sekmelerin doğru göründüğü ve
  doğru filtrelediği test edildi, ardından test verisi geri alındı
  (`git diff` ile kalıcı değişiklik olmadığı teyit edildi).
- `sw.js` `CACHE_VERSION` artırılmadı — yeni bir dosya eklenmedi, sadece
  zaten precache'te olan dosyalar (`index.html`, `css/style.css`,
  `js/games-registry.js`, `js/hub.js`) düzenlendi; network-first strateji
  zaten güncel sürümü online kullanıcıya taşıyacak.
- Commit (`948db0c`) edilip `claude/ingilizce-hub-devam-1c0xgn` branch'ine push edildi.
- **Sıradaki oturumun hedefi:** Faz 2 — Cümle Kurma oyununun konseptini
  kullanıcıyla netleştirip inşa etmek (bkz. yukarıdaki Faz 2 adımları).

### Oturum 2026-09-09 — Faz 2 (Cümle Kurma) + Twinkl planı
**Yapılanlar:**
- **Cümle Kurma oyunu inşa edildi ve push edildi** (commit `5f698ce`).
  Detaylar yukarıdaki Faz 2 bölümünde. Hub'daki beceri filtresi (Faz 1'de
  kurulmuştu) ilk kez gerçek veriyle devreye girdi.
- `data/sentences.js` oluşturuldu — 5. sınıf Ünite 1, 4 yapı / 15 cümle,
  **TASLAK** (öğretmen onayı bekliyor).
- Kullanıcı **Twinkl ESL Curriculum "Guidance/Overview"** PDF'ini gönderdi
  (49 sayfa). Tamamı okundu ve analiz edildi → yeni **B izi (Faz T0-T3)**
  yol planına eklendi. Kritik bulgular:
  - 15 seviye × 12 ders, 6 ve 12 review → **150 içerik dersi**
  - Ders yapısı (başlık / key sentences / vocabulary) mevcut veri modelimize
    birebir oturuyor
  - Tahmini **~1400 kelime + ~80 deyim** (mevcut veritabanının ~1.2 katı)
  - `CURRICULUM`'a yeni üst anahtar eklemek **oyun kodu değiştirmeden**
    çalışıyor — sadece `<optgroup>` için küçük bir UX değişikliği gerekiyor
  - L8+ anahtar cümleleri çok uzun (15-25 kelime) → Cümle Kurma için
    ≤12 kelime kuralı önerildi
- `CLAUDE.md` güncellendi: iki ders ortamı (okul + özel ders), cümle
  veritabanı bölümü, Cümle Kurma içerik tablosuna eklendi, `CACHE_VERSION`
  notu v3, `CURRICULUM`'a anahtar ekleme deseni belgelendi.
- `HANDOFF.md` (bu dosya) A/B izlerine ayrıldı, Twinkl analizi + fazları
  eklendi.

**Yapılmayanlar / açık:**
- Twinkl verisinin hiçbiri henüz girilmedi — önce 3 karar gerekiyor
  (Türkçe karşılık? seviye önceliği? deyimler nereye?), bkz. B izi
  "Karara bağlanacak açık sorular".
- Kullanıcı, "course overview atacağım" dedi; bu PDF geldi ve incelendi.
  Daha ayrıntılı materyal (ders PPT'leri / worksheet'ler) gelirse veri
  girişi hızlanır ama zorunlu değil — bu PDF veri girişi için yeterli.

- **Faz T0 aynı oturumda tamamlandı** (kullanıcı 4 kararı da verdi):
  `data/twinkl.js` + Level 1 (111 kelime), optgroup desteği 8 oyunda,
  script/precache/sürüm güncellemeleri, Playwright doğrulaması. Detaylar
  yukarıdaki Faz T0 bölümünde.
- **Faz T1 de aynı oturumda tamamlandı:** Level 2-5 kelimeleri (454 kelime,
  Level 1-5 toplamı 565) ve Level 1-5 anahtar cümleleri (154 cümle, 50 ders)
  girildi; Cümle Kurma'nın Twinkl tarafı açıldı; `CACHE_VERSION` → `v5`.
  Detaylar yukarıdaki Faz T1 bölümünde. Hub artık **1746 kelime** içeriyor.
- **Sıradaki oturumun hedefi:** Faz T2 — Level 6-10. İlk iş, Level 8'de
  başlayan deyimler için `skill: "deyim"` kararının nasıl uygulanacağını
  netleştirmek (bkz. Faz T2 altındaki not), sonra seviye seviye veri girişi.
- **Kullanıcıdan beklenen:** Twinkl Level 1-5 kelime çevirilerini ve
  cümlelerini gözden geçirmesi; ayrıca iPad'de PWA doğrulaması hâlâ açık.

### Oturum 2026-09-10 — İçerik denetimi + seçim davranışı düzeltmesi
Kullanıcı "kelime ve ifadeler gerçekten uysun" diyerek Twinkl verisinin
doğruluğunu istedi. Yapılan denetim ve düzeltmeler:

**1) Kaynak sadakati (script ile, PDF metnine karşı):**
- Veride olup kaynakta olmayan kelime: **0** (43 "eşleşmedi" uyarısının
  32'si bilerek açılan yer tutucular, 3'ü on/off komut ayrımı, 8'i PDF
  satır kırılması kaynaklı yanlış alarmdı)
- Kaynakta olup veride olmayan: **12 kelime bulundu ve eklendi** —
  `squid`, `park` (L4/D11); `fast, slow, strong, weak, short` (L5/D8);
  `suitcase, have, go` (L5/D9); `South Korea, Space X` (L5/D11).
  Bunları "başka derste zaten var" diye atlamıştım; öğretmen tek ders
  seçtiğinde eksik kalıyorlardı. → **577 kelime** (önce 565)

**2) Çeviri denetimi (577 kelimenin tamamı elden geçti):**
- **Belirsizlik (kritik):** L2'de `run/running`, `swim/swimming`,
  `read/reading`, `write/writing`, `drive/driving` çiftleri aynı Türkçeye
  düşüyordu → eşleştirme/asmacada iki kart aynı ipucunu veriyordu.
  -ing biçimleri sürekli hâle çevrildi (`koşmak` → `koşuyor` vb., 9 kelime).
- **Yanlış/yanıltıcı (4):** `athlete` atlet→**sporcu** (TR'de fanila
  anlamı var), `older` daha yaşlı→**daha büyük (yaşça)** (bebek/çocuk/
  ergen sıralamasında yanlıştı), `teenager`→ergen (genç), `noon`
  öğlen→öğle vakti.
- **İpucu olarak işe yaramayanlar (5):** tr = en olan `oval`, `tablet`,
  `bungee jumping`, `scooter`, `diplomat` açıklama aldı.
- **Türkçe kalitesi (4):** `drones` dronelar→dronlar, `trainers`→spor
  ayakkabılar, `paintbrushes`→boya fırçaları, `park`→park (yeşil alan).
- Kalan 6 tr=en (Türkiye, Vietnam, pizza, panda, ramen, paella) gerçekten
  Türkçede de aynı — dokunulmadı.

**3) Cümle denetimi (154 cümle):**
- Hepsi ≤12 kelime kuralına uygun (en uzun 8).
- Her cümlenin kendi dersinin kelimesini/anahtar sorusunu kullandığı
  script ile doğrulandı.
- 5 düzeltme: `Onlar elmalar/patatesler` → `Onlar elma/patates` (Türkçede
  çoğul isim tekrar çoğullanmaz), `Those are bikes` → "Şunlar bisiklet"
  (işaret zamiri ayrımı), `She baked a cake` → "bir kek pişirdi",
  ve `We saw a big whale` → **`We ate at a restaurant`** (whale o dersin
  değil D7'nin kelimesiydi).

**4) Seçim davranışı tutarlılığı:**
- Cümle Kurma'da dersler "hepsi seçili" başlıyordu, 7 kelime oyununda
  "hiçbiri seçili değil". Cümle Kurma **işaretsiz başlayacak** şekilde
  hizalandı (öğretmen genelde tek ders seçiyor; "hepsi seçili" fazladan
  bir "Temizle" dokunuşu demekti). Hiç ders seçilmemişken yapı bölümü
  artık "Önce yukarıdan en az bir ders seç." ipucu gösteriyor.

**Test:** 8 oyunun tamamı aynı davranışta (10 ders, 0 varsayılan işaretli);
Cümle Kurma'da boş seçim → hata mesajı, 1 ders seçimi → yapı otomatik
işaretleniyor, 3 cümlelik tur uçtan uca oynandı; 7 kelime oyununda L1-L5 +
MEB 5/8 regresyonu temiz; Adam Asmaca L2/D8'de düzeltilmiş ipucu
("biniyor") görünüyor; hub sayacı **1758** (MEB 1181 + Twinkl 577).
Konsol hatası yok.

- **Sıradaki oturumun hedefi:** değişmedi — Faz T2 (Level 6-10), önce
  deyim/`skill` kararının uygulanması.

### Oturum 2026-09-10 (devam) — Uçtan uca denetim
Kullanıcı isteğiyle uygulamanın tamamı incelendi ve test edildi. Yöntem:
`file://` + `http://` üzerinden Playwright ile 8 oyunun hepsi oynandı,
sınır durumları zorlandı, PWA çevrimdışı denendi, 3 ekran boyutunda taşma
kontrolü yapıldı, MEB + Twinkl verisi script'le denetlendi, kod tekrarı
ölçüldü.

**Sonuç:** Çökme yok, veri kaybı yok, offline ve `file://` sağlam.
**3 gerçek hata** ve **6 iyileştirme notu** bulundu — hepsi yukarıdaki
Faz 3 bölümüne işlendi. Öne çıkan:
1. Cümle Kurma solo modda "Kontrol Et" kilitlenmiyor → hızlı tıklama
   puanı katlıyor ve cümle atlıyor (reprodüksiyon: 5 tıklama = 50 puan).
2. MEB verisinde ünite içi eşanlamlı çakışması (16 grup) → Eşleştirme'de
   %27 oranında iki kart aynı Türkçeyi taşıyor.
3. 4 oyunun bazı ekranlarında kurulum ekranına dönüş butonu yok.

Kod değişikliği yapılmadı — kullanıcı raporu görüp önceliklendirecek.

- **Sıradaki oturumun hedefi:** kullanıcının seçtiği düzeltmeler; sonrasında
  Faz T2 (Twinkl Level 6-10) kaldığı yerden devam eder.

### Oturum 2026-09-17 — Denetim hatalarının düzeltilmesi (1-4)
Kullanıcı raporu görüp "hepsini sırayla yap, 1'den 4'e kadar" dedi.

**1. Cümle Kurma "Kontrol Et" kilidi.** `state.locked` eklendi; doğru cevapta
`lockBoard()` kontrol/sıfırla/geç düğmelerini kapatıyor, kelime sürükleme de
bloke oluyor, `setupCurrent()` yeni cümlede `unlockBoard()` çağırıyor.
Ölçüm: 6 hızlı tıklama artık 10 puan / 1 cümle (önce 60 puan / 6 cümle).
Yanlış cevap yolu etkilenmiyor (kilit açık kalıyor, tekrar denenebiliyor).

**2. Eşanlamlı çakışması.** 20 grubun tamamı ayrıştırıldı (16'sı ünite içi).
İngilizce sızdıran "(garbage)" tarzı ek yerine gerçek Türkçe ayrımlar
yazıldı: `delicious`=nefis / `tasty`=lezzetli, `seldom`=seyrek /
`rarely`=nadiren, `meal`=öğün / `dish`=yemek, `count on`=bel bağlamak /
`rely on`=-e dayanmak vb. Çöp ailesi kullanım farkıyla verildi
(garbage=çöp, trash=çöp (Amerikan kullanımı), rubbish=çöp (İngiliz
kullanımı), litter=yere atılmış çöp, waste=atık).
Ölçüm: 8/Ünite 2'de 60 denemenin **0'ında** çakışma (önce 16 / %27).
Her iki müfredatta (1758 kelime) ünite içi ve sınıf içi çakışma **sıfır**.

**3. Eksik çıkış düğmeleri.** 9 ekrana eklendi: Turnuva'da bracket/maç/
şampiyon, Kelime Yakala'da oyun, Çiz Bakalım'da sıra/çizim, Cümle Kurma'da
sıra. Turnuva'nın `clearTimer()`'ı artık `taTimerId`'yi de temizliyor ve
çıkış handler'ı onu çağırıyor — yarıda bırakılan maç arka planda ilerlemiyor
(8 sn beklenerek doğrulandı). Kelime Yakala'nın HUD düğmesi dar ekranda
sadece oka dönüyor (`.ghost-btn.small.hud-exit` — tek sınıflı seçici
özgüllükte kaybediyordu). Artık 8 oyunun **her ekranında** çıkış var.

**4. Ortak kod çıkarıldı.**
- `js/shared-setup.js` (`HubSetup`): `shuffle`, `screenSwitcher`,
  `unitPicker` (sınıf açılır listesi + `<optgroup>` + ünite onay kutuları +
  Tümünü Seç/Temizle). 8 oyundan `populateGrades`, `populateUnits`,
  `getCheckedUnitIds`, `shuffle` ve çoğunda `showScreen` kaldırıldı.
  **Dikkat:** `picker.start()` ayrı çağrılır — `onChange` geri çağrısı oyunun
  `picker` değişkenini kullanıyor ve o değişken `unitPicker()` dönmeden
  atanmıyor.
- `css/setup.css`: 28 ortak blok (panel, alanlar, onay kutuları, düğmeler,
  ses düğmesi, konfeti). Oyun başına 16-25 blok silindi. `.screen` genişliği
  ve Turnuva'nın futbol teması oyunlarda kaldı (sonra yüklendiği için kazanır).
- Yükleme sırası: `css/style.css` → `css/setup.css` → oyunun `style.css`'i;
  `shared-setup.js` → oyunun `script.js`'i. `sw.js` → `v6`, iki yeni dosya
  precache'te (46 dosya).

**Test:** 8 oyunda kurulum (optgroup, 10 ders, varsayılan işaretsiz, Tümünü
Seç/Temizle, sayaç) + tam oyun akışları (Asmaca, Kelime Avı, Turnuva
şampiyona kadar, Çiz Bakalım, Eşleştirme, Kartlar, Cümle Kurma solo+takım);
`file://` hub + 8 oyun; PWA çevrimdışı (hub 1758 kelime, oyun açılıyor);
1180/820/390px taşma yok; `sw.js` PRECACHE diskle birebir; konsol hatası yok.

- **Sıradaki oturumun hedefi:** Faz T2 — Twinkl Level 6-10. İlk iş Level 8'de
  başlayan deyimler için `skill: "deyim"` kararının nasıl uygulanacağı.

### Oturum 2026-11-18 — Otonom geliştirme: 5 yeni oyun + gramer veritabanı
Kullanıcı "limit dolana kadar geliştir, yönetim sende" dedi (uyumadan önce);
kararlar Claude'a bırakıldı. Twinkl L6-10 (Faz T2) **yapılmadı**: kaynak PDF
depoda yok ve "kaynaktaki kelime listesi birebir alınır" kuralı tahminle veri
girmeyi yasaklıyor. Bunun yerine yol planındaki sıradaki beceriler (gramer,
yazım) ve backlog ele alındı.

**Yeni ortak altyapı**
- `js/shared-sound.js` (HubSound), `js/shared-play.js` (HubPlay),
  `js/shared-speech.js` (HubSpeech), `css/play.css`. Yeni oyunlar kendi
  `sounds.js`/skor tablosu/konfeti kodunu yazmıyor.
- `HubSetup.unitPicker(...).setSource(obj)`: aynı oyunda kelime ↔ gramer
  kaynağı değişimi (seçili sınıf korunur).
- Hub: `skill` dizi olabilir; sekmeler `SKILL_LABELS` sırasıyla.
- 6 eski oyunun sessiz ayarı tek anahtara (`hub-muted`) bağlandı.

**Yeni oyunlar (hepsi MEB + Twinkl ile çalışır)**
1. 🔠 **Harf Karıştır** (yazım) — karışık harf kartları, ipucu (puan düşürür),
   klavye, takım modu, çözünce kelime sesli okunur.
2. 🪢 **Halat Çekme** (kelime + gramer) — iki takım tahtanın iki yanında aynı
   soruya yarışır; şık sırası iki tarafta farklı; `pointerdown` ile eşzamanlı
   dokunuş; yanlış veren taraf o soruda kilitlenir.
3. 🧱 **Gramer Kulesi** (gramer) — boşluk doldurma, doğru = kuleye blok,
   yanlışta ünitenin Türkçe kuralı + "Devam"; takım modunda kuleler yan yana.
4. ⚡ **Doğru mu Yanlış mı?** (kelime + gramer) — 30/60/90 sn, seri çarpanı
   (×2/×3), cihazda rekor, sonda yanlış kararlar listesi.

**Yeni içerik (hepsi TASLAK)**
- `data/grammar.js`: MEB 38 ünite, 266 madde; `data/twinkl-grammar.js`:
  50 ders, 200 madde. Ünite başına hedef yapı + tek satır Türkçe kural.
  Script ile doğrulandı: ID/başlık birebir, tek `___`, tekrarsız şıklar.
- `data/sentences.js`: kalan 37 MEB ünitesi, 193 cümle (≤12 kelime).
- Cümle Kurma: `and`/`or` yer değişimini kabul ediyor; iki sırada da doğru
  okunan 6 cümle yeniden yazıldı.

5. 🎡 **Kelime Çarkı** (kelime, konuşma) — görev çarkı + seçili üniteden
   kelime; "Canlandır/Çiz"de kelime gizli gelir; takım girilirse puan tutar.

**📋 İçerik İnceleme aracı (öğretmen onayını hızlandırmak için):** Ünite
seçilir; kelimeler, cümleler ve gramer maddeleri (doğru cevap yeşil,
çeldiriciler gri) tek sayfada listelenir. Satır ⚑ ile işaretlenip not
yazılır (bu cihazda saklanır), "Notları Kopyala" düz metin liste üretir,
"Yazdır" kâğıda döker. **Önerilen akış:** öğretmen inceler → notları kopyalar
→ bir sonraki oturumda Claude'a yapıştırır → düzeltmeler veriye işlenir ve
onaylanan dosyalardan TASLAK notu kaldırılır.

**Karışık seviye seçimi:** Seçicide her müfredatın sonunda "🔀 Karışık"
seçeneği; tüm sınıf/seviyelerin üniteleri başlıkta sınıf adıyla listelenir
("Level 2 · Ders 3 - ..."). `HubSetup` içinde sanal kayıt olarak çözüldü, oyun
kodu değişmedi (yalnızca Cümle Kurma `SENTENCES[gradeKey]` yerine
`picker.grade()` kullanacak şekilde düzeltildi). 13 sayfada test edildi.

**Diğer:** Kelime Eşleştirme'ye ses; Kelime Kartları'na 🔊 sesli okuma; hub
rozetinde MEB/Twinkl ayrımı; README yeniden yazıldı; CLAUDE.md güncellendi;
`sw.js` → `v10` (PRECACHE diskle birebir).

**Test:** Her yeni oyun Playwright ile uçtan uca oynandı (solo + takım, süre
dolması, çıkış, Twinkl + MEB), 1180×820 / 820×1180 / 390px'de yatay taşma yok,
konsol hatası yok. Hub sekme filtresi 4 beceriyle doğrulandı.

**Kullanıcıdan beklenen:**
- Gramer maddelerini ve yeni cümleleri **📋 İçerik İnceleme** aracıyla gözden
  geçirip notları bir sonraki oturuma yapıştırmak (özellikle 5. sınıf: 2024
  tema üniteleri için yapı eşleştirmesi tahmine dayalı).
- Yeni oyunları tahtada/iPad'de denemek (özellikle Halat Çekme'de iki kişinin
  aynı anda dokunması — gerçek çoklu dokunuş ekranında test edilmedi).
- Twinkl L6-10 için kaynak PDF'i tekrar paylaşmak (Faz T2 bunu bekliyor).

- **Sıradaki oturumun hedefi:** kullanıcı geri bildirimi; ardından Faz T2
  (PDF gelirse) veya eski oyunların `shared-sound.js`'e taşınması.

### Oturum 2026-11-19 — Görsel yenileme (hub + tüm oyunlar)
Kullanıcı "siteyi ve oyunları görsel olarak daha çekici hale getir", ardından
"eski 6 oyunu da yeni tarza getir" dedi.

- **Ortak katman** (`css/style.css`, `css/setup.css` sonundaki "Görsel
  cilalama" blokları): beyaz + oklu açılır liste, iki sütunlu kart tarzı
  ünite seçimi, 3B basılan düğmeler, renk tonlu hub kartları + degrade ikon
  kutuları, başlıklarda silik harf deseni, oyun sayfalarında kavisli başlık
  ve üstüne binen "Menüye Dön", hub'da yüzen harfler, nokta desenli arka
  plan, `prefers-reduced-motion` desteği.
- **Oyun içi:** `HubSetup.screenSwitcher` artık ekran değişince en üste
  kaydırıyor (önceden "Başla" sonrası oyun alanı kesik açılıyordu) ve oyun
  ekranında başlığı ince şeride indiriyor (`body.in-game`). Kelime Yakala,
  Turnuva, Çiz Bakalım, Kelime Kartları kendi `showScreen`'lerini bırakıp
  bunu kullanıyor.
- **Oyuna özel:** Eşleştirme kartları (degrade sırt, çevirme/eşleşme
  animasyonu, çip tarzı sayaçlar), Kelime Avı hücreleri (+ ızgara ekran
  yüksekliğine sığıyor), Adam Asmaca ve Turnuva'nın 3B tuş/şıkları, Cümle
  Kurma'nın 3B kelime kartları.
- **Test:** 15 sayfa `file://` 1180×820 ve 820×1180'de hatasız; eski
  oyunlarda oyun ekranı 390px ve 820px'de taşmasız ve en üstten açılıyor;
  Kelime Avı sürükleyerek seçme, Eşleştirme, Cümle Kurma, karışık seçim ve
  yeni oyun testleri tekrar geçti.

### Oturum 2026-12-21 — Faz 4: sınıf kurallarına uyan oyunlar, kelime çalışması, veri ×2
Kullanıcı "bayadır geliştirmiyoruz; ders sistemime, memory'me, sunumlarıma, özel
derslerime bak; otonom geliştir, alt oturumlar aç; yeni oyunlar, database, kelime
çalışma" dedi. Masaüstü klasörleri (NS Koleji, Ortaokul, Genel İngilizce Kelime
Listeleri) Remote Control listesinde ama bilgisayar bulut oturumuna açmıyor
(`not_available`) → Ders Sunumları projesi okunamadı. Ders sistemi bunun yerine
skill'lerden (ders-paketi, lgs-etut, sinif-gozlemi, veli-raporu) ve `teacher-os`
deposundan okundu; çıkan kurallar CLAUDE.md'ye "Oyun tasarlarken sınıf kuralları"
olarak yazıldı. teacher-os (çevrim içi sınıf yönetimi) ile hub bağlanmadı — ayrı
sistem, öğrenci verisi taşıyor.

İş 6 alt oturuma bölündü (her biri kendi klasöründe), ortak dosyaları ana oturum
birleştirdi:
- **🖐️ Parmakla Oyla**, **✍️ Yaz ve Göster**, **🔁 Fiil Halleri** (+ `data/verbs.js`,
  135 fiil) — yeni oyunlar. Hub artık 15 oyun + 2 araç.
- **📚 Kelime Kartları** → Leitner tekrar, ünite ilerlemesi, seçmeli/yazarak test,
  ⭐ Zor Kelimeler (`hub-kk-leitner`).
- **Veri:** gramer 466 → 880 (her ünite/ders 10), cümle 362 → 711 (her ünite ≥8,
  her Twinkl dersi 8). Mevcut veride çeldiricisi de doğru olan 18 gramer maddesi
  düzeltildi (ör. "more safe", "on the bag", "Her name is Can").
- **Cümle Kurma:** sondaki zaman ifadesi / when-if yan cümlesi başa alınınca da doğru
  (mevcut ~25 cümle iki sırada da doğru okunuyordu, oyun birini yanlış sayıyordu).
- `tools/veri-denetimi.js`; eski 7 oyunda İngilizce metne `lang="en"`; kökteki
  3 test ekran görüntüsü (1,6 MB, public) silindi; `sw.js` → `v12` (80 dosya,
  diskle birebir).

**Test:** her alt oturum kendi oyununu Playwright ile uçtan uca oynadı (4 ekran
boyutu, çıkış/zamanlayıcı, Karışık, Twinkl). Ana oturum: hub + 17 sayfa `file://`
konsol hatası/taşma yok, PWA çevrimdışı v12'de yeni oyunlar açılıyor, veri denetimi
"Hata yok". Gerçek iPad / gerçek ses çıkışı test edilmedi.

**Öğretmenin gözden geçirmesi gerekenler (📋 İçerik İnceleme ile):**
- Yeni ~500 gramer maddesi + ~350 cümle (TASLAK). Şüpheli bırakılanlar: 7/U2
  "do swimming" çeldiricisi (İng. İngilizcesinde geçer), 6/U5 "I felt boring",
  "more fast/more small" türü çeldiriciler, kısa cevaplarda yanlış yardımcı fiil.
- `data/verbs.js` Türkçe ayrımları: steal/ring "çalmak", shut/close, do/make,
  take/get/buy.
- Yazarak testte tr = en olan girdiler (Vietnam, pizza) cevabı ele veriyor — ileride
  yazma modundan çıkarılabilir.

**Sıradaki oturumun hedefi:** öğretmen geri bildirimi (İçerik İnceleme notları);
Twinkl L6-15 için PDF gelirse Faz T2. Fırsat varsa: `css/setup.css` `.field span
{display:block}` kuralı radyo kartı başlıklarını alt satıra itiyor (Fiil Halleri
kendi CSS'inde düzeltti) — diğer oyunlar görsel test edilerek ortak düzeltme.

### Oturum 2026-12-22 — Faz 4 yayında, Faz 5: bakım + Kelime Tombala
- PR #3 (Faz 4) kullanıcı isteğiyle main'e birleştirildi; GitHub Pages yayını başarılı.
  Birleşmiş kodda ve canlı sitede 17 sayfa hatasız, `sw.js` v12 yayında.
- Dal main'den yeniden başlatıldı. 2 alt oturum + ana oturum:
  - **🎱 Kelime Tombala** (yeni oyun, 16. oyun): listeden kâğıda kart, tahta Türkçe
    anlamı/sesli kelimeyi çeker (elle ya da 8/12/20 sn otomatik), Kontrol ekranıyla
    1. Çinko → 2. Çinko → Tombala. Bireysel, aynı anda, hazırlıksız.
  - **Ses birleştirme:** eski 6 oyunun `sounds.js`'i silindi, sesler `HubSound`'a
    taşındı (20 yeni efekt, mevcut API aynı). iOS ses kilidi ortak katmanda;
    Kelime Turnuvası'nın "Sesi Etkinleştir" düğmesi kaldırıldı.
  - `css/setup.css`: `.field span` kuralı radyo kartı başlıklarını alt satıra itiyordu
    (Gramer Kulesi, Cümle Kurma, Doğru-Yanlış, Harf Karıştır, Turnuva, Parmakla Oyla,
    Yaz-Göster) → düzeltildi.
  - Kelime Kartları yazarak testte Türkçesi cevabı içeren 25 girdiyi atlıyor.
  - `sw.js` → `v13` (77 dosya, diskle birebir).
- **Test:** 18 sayfa × 3 ekran boyutu tur başlatma testi temiz; ses testi 32/32
  (16 oyun × sesli/sessiz, AudioContext sayacıyla); Tombala testi ALL OK; Kelime
  Kartları 78/78; PWA çevrimdışı v13. Gerçek iPad'de ses kilidi test edilmedi.
- **Sıradaki oturumun hedefi:** iPad'de ses + PWA doğrulaması (kullanıcı), İçerik
  İnceleme notları, Twinkl L6-15 PDF'i.

