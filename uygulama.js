/* Ari'nin AGS Rehberi — ARAYÜZ
   Ekranlar: Bugün · Plan · Konular · Netlerim  (+ Ayarlar, giriş sayfaları) */
(function () {
  'use strict';
  var M = window.Motor; M.kur();
  var T = M.tarih;
  var SURUM = '2.1';
  var ANAHTAR = 'ari-ags-v1';
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var GK = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  /* ================= DURUM ================= */
  var bellekModu = false;
  function yeniDurum() {
    return { v: 1, kurulum: bugun(), izlendi: {}, soru: {}, tekrar: {}, ekstra: {}, netler: [], ruh: {}, gunSure: {}, paketler: {},
      aktivite: {}, gorulen: {}, rozetler: {}, kaynaklar: [], pazarCalis: {}, ayar: { gece: 'oto' }, sonYedek: null, kapatilan: {}, basvurdu: false, temizlenen: [] };
  }
  function yukle() {
    try {
      var s = localStorage.getItem(ANAHTAR);
      if (s) { var d = JSON.parse(s); return Object.assign(yeniDurum(), d); }
    } catch (e) { bellekModu = true; }
    return null;
  }
  var S = yukle();
  var ilkAcilis = !S;
  if (!S) S = yeniDurum();
  var yeniSurum = !ilkAcilis && S.gorulenSurum !== '2.0';

  /* Sürüm 2 veri temizliği: iki kez kaydedilmiş aynı testler ve doğru/yanlış girilmeden
     "hepsi boş" kaydedilmiş testler ayıklanır. Silinenler kaybolmaz, S.temizlenen içinde saklanır
     (Ayarlar → "Temizlenen kayıtları geri getir"). */
  function veriTemizle() {
    if (S.temizlik1) return;
    var gorulen = {}, tut = [], at = [];
    (S.netler || []).forEach(function (n) {
      if (n.tur === 'konu') {
        var anahtar = [n.tarih, n.konu, n.d, n.y, n.b].join('|');
        if (gorulen[anahtar] || (n.d === 0 && n.y === 0)) { at.push(n); return; }
        gorulen[anahtar] = 1;
      }
      tut.push(n);
    });
    S.netler = tut; S.temizlenen = (S.temizlenen || []).concat(at);
    S.temizlik1 = { tarih: T.str(new Date()), adet: at.length };
  }
  veriTemizle();
  function kaydet() {
    try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) { bellekModu = true; }
  }

  // Gün dönümü sabah 04:00 — gece vardiyasından sonra çalışınca gün karışmasın
  function bugun() { return T.str(new Date(Date.now() - 4 * 3600 * 1000)); }
  var BUGUN = bugun();

  /* ================= YARDIMCILAR ================= */
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uzunTarih(s) { var d = T.parse(s); return d.getDate() + ' ' + AYLAR[d.getMonth()] + ' ' + GUNLER[d.getDay()]; }
  function kisaTarih(s) { var d = T.parse(s); return d.getDate() + ' ' + AYLAR[d.getMonth()]; }
  function dkYaz(dk) { dk = Math.round(dk); if (dk < 60) return dk + ' dk'; var s = Math.floor(dk / 60), m = dk % 60; return s + ' sa' + (m ? ' ' + m + ' dk' : ''); }
  function yuzde(x) { return Math.round((x || 0) * 100); }
  function renk(ders) { return (M.DERS[ders] || {}).renk || '#999'; }
  function sec(liste, n) { return liste[((n % liste.length) + liste.length) % liste.length]; }
  function doldur(t, o) { return t.replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function gunSirasi(s) { return T.fark('2026-01-01', s); }
  function hiz(h) { return h && h !== 1 ? '<span class="hiz">' + String(h).replace('.', ',') + 'x</span>' : ''; }
  var IKON = {
    oynat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    tik: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    kalem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    ok: '<svg class="ok-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    sol: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
    sag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    petek: '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M25 10l17 10v20L25 50 8 40V20zM62 10l17 10v20L62 50 45 40V20zM43 45l17 10v20L43 85 26 75V55zM80 45l17 10v20L80 85 63 75V55z"/></svg>'
  };
  function hexSvg(oran, r) {
    // bal ile dolan altıgen
    var id = 'h' + Math.random().toString(36).slice(2, 8);
    var y = 100 - Math.max(0, Math.min(1, oran)) * 100;
    return '<svg viewBox="0 0 88 100"><defs><clipPath id="' + id + '"><path d="M44 3l40 23v48L44 97 4 74V26z"/></clipPath></defs>' +
      '<path d="M44 3l40 23v48L44 97 4 74V26z" fill="var(--zemin2)"/>' +
      '<g clip-path="url(#' + id + ')"><rect class="bal" x="0" y="' + y + '" width="88" height="100" fill="' + (r || 'var(--bal)') + '" opacity=".9"/></g>' +
      '<path d="M44 3l40 23v48L44 97 4 74V26z" fill="none" stroke="' + (r || 'var(--bal)') + '" stroke-opacity=".5" stroke-width="3"/></svg>';
  }
  function halka(oran, yazi) {
    var c = 2 * Math.PI * 26, o = Math.max(0, Math.min(1, oran));
    return '<div class="halka"><svg viewBox="0 0 64 64"><circle class="iz" cx="32" cy="32" r="26"/><circle class="dolu" cx="32" cy="32" r="26" stroke-dasharray="' + c + '" stroke-dashoffset="' + c + '" data-hedef="' + (c * (1 - o)) + '"/></svg><b>' + yazi + '</b></div>';
  }
  function halkalariCanlandir(k) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      $$('.halka .dolu', k).forEach(function (el) { el.style.strokeDashoffset = el.getAttribute('data-hedef'); });
      $$('.cubuk i[data-w], .uyum-cubuk i[data-w]', k).forEach(function (el) { el.style.width = el.getAttribute('data-w'); });
      yolKur(k);
      $$('.donut circle[data-dash]', k).forEach(function (el) { el.setAttribute('stroke-dasharray', el.getAttribute('data-dash')); });
      $$('[data-say]', k).forEach(function (el) {
        var hedef = +el.getAttribute('data-say'), bas = performance.now();
        if (!hedef || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { el.textContent = hedef; return; }
        (function adim(t) { var o = Math.min(1, (t - bas) / 800); el.textContent = Math.round(hedef * (1 - Math.pow(1 - o, 3))); if (o < 1) requestAnimationFrame(adim); })(bas);
      });
    }); });
  }
  function cubuk(oran, r) { return '<div class="cubuk"><i style="width:0;background:' + (r || 'var(--bal)') + '" data-w="' + Math.max(oran > 0 ? 2 : 0, yuzde(oran)) + '%"></i></div>'; }

  /* ================= GECE MODU ================= */
  function geceUygula() {
    var a = S.ayar.gece || 'oto', s = new Date().getHours();
    var gece = a === 'acik' || (a === 'oto' && (s >= 21 || s < 6));
    document.documentElement.classList.toggle('gece', gece);
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', gece ? '#15120E' : '#FAF6EE');
  }

  /* ================= PAKET ================= */
  function bugununSimi() {
    // bugün tamamlananlar paketin içinde görünsün diye simülasyondan çıkarılır
    var kopya = JSON.parse(JSON.stringify({ izlendi: S.izlendi, tekrar: S.tekrar, ekstra: S.ekstra, netler: S.netler }));
    [kopya.izlendi, kopya.tekrar, kopya.ekstra].forEach(function (o) { Object.keys(o).forEach(function (k) { if (o[k] === BUGUN) delete o[k]; }); });
    return M.simDurum(kopya);
  }
  function seciliSure(f) {
    if (S.gunSure[BUGUN]) return S.gunSure[BUGUN];
    if (S.ruh[BUGUN] === 'yorgun') return f.hafif;
    return M.gunVarsayilan(BUGUN, f);
  }

  function bugunPaket() {
    var f = M.faz(BUGUN); if (!f) return null;
    var dk = seciliSure(f);
    var p = S.paketler[BUGUN];
    if (p && p.dk === dk && (p.surum === SURUM || tumOgeler(p).some(ogeBitti))) return p;
    var yeni = M.gunPaketi(BUGUN, bugununSimi(), dk, { durum: S, tatilYok: !!S.pazarCalis[BUGUN] });
    yeni.surum = SURUM; yeni.pazar = !!S.pazarCalis[BUGUN]; yeni.bonus = (p && p.bonus) || [];
    S.paketler[BUGUN] = yeni;
    // eski paketleri hafif tut: 60 günden eskileri sil
    Object.keys(S.paketler).forEach(function (k) { if (T.fark(k, BUGUN) > 60) delete S.paketler[k]; });
    kaydet();
    return yeni;
  }
  function ogeBitti(o) {
    if (o.tip === 'video') return !!S.izlendi[o.id];
    if (o.tip === 'tekrar') return !!S.tekrar[o.id];
    return !!S.ekstra[o.id];
  }
  function tumOgeler(p) { return p ? p.ogeler.concat(p.bonus || []) : []; }

  /* ================= PLAN ÖNBELLEĞİ ================= */
  var planCache = null;
  function plan() {
    if (!planCache) planCache = M.simule(S, BUGUN, bugunPaket());
    return planCache;
  }
  function degisti() { planCache = null; kaydet(); }

  /* ================= İŞARETLEME ================= */
  function ogeTamamla(o, deger) {
    var hedef = o.tip === 'video' ? S.izlendi : o.tip === 'tekrar' ? S.tekrar : S.ekstra;
    var once = !!hedef[o.id];
    if (deger === undefined) deger = !once;
    if (deger === once) return;
    var dk = o.dk || (M.U[o.id] ? M.U[o.id].dk : 15);
    var konuOnce = o.konu ? M.konuBitti(o.konu, S.izlendi) : false;
    var bolumId = o.tip === 'video' ? M.U[o.id].bolum : null;
    var bolumOnce = bolumId ? bolumBitti(bolumId) : false;
    if (deger) { hedef[o.id] = BUGUN; S.aktivite[BUGUN] = (S.aktivite[BUGUN] || 0) + dk; }
    else { delete hedef[o.id]; S.aktivite[BUGUN] = Math.max(0, (S.aktivite[BUGUN] || 0) - dk); }
    degisti();
    if (deger && o.tip === 'video') {
      if (!konuOnce && M.konuBitti(o.konu, S.izlendi)) {
        konfeti(70);
        toast(doldur(sec(KOC.konuBitti, gunSirasi(BUGUN)), { konu: M.K[o.konu].ad }));
      }
      if (!bolumOnce && bolumBitti(bolumId)) { setTimeout(function () { konfeti(180); }, 300); }
      else if (M.U[o.id].zor >= 3) {
        setTimeout(function () { toast('Zor bir dersi bitirdin. 60 saniyelik mola?', 'Mola', molaAc); }, 900);
      }
    }
    setTimeout(kutlamaKontrol, 700);
  }
  function bolumBitti(bid) { return M.B[bid].birimler.every(function (id) { return S.izlendi[id]; }); }
  var KOC = window.KOC;

  /* ================= ROZET & SÜRPRİZ ================= */
  function kazanilanlar() {
    var k = {}, il = M.ilerleme(S), z = M.zincir(S, BUGUN), sr = M.toplamSoru(S);
    if (Object.keys(S.izlendi).length) k.ilk_video = 1;
    if (Object.keys(M.K).some(function (kid) { return M.K[kid].tur !== 'giris' && M.konuBitti(kid, S.izlendi); })) k.ilk_konu = 1;
    [10, 25, 50, 75, 100].forEach(function (y) { if (il * 100 >= y - 0.01) k['yuzde_' + y] = 1; });
    [3, 7, 14, 30].forEach(function (y) { if (z >= y) k['zincir_' + y] = 1; });
    [100, 500, 1000, 2500].forEach(function (y) { if (sr >= y) k['soru_' + y] = 1; });
    if (S.netler.some(function (n) { return n.tur === 'deneme'; })) k.deneme_1 = 1;
    if (BUGUN >= window.FAZLAR[1].bas) k.faz_2 = 1;
    Object.keys(M.B).forEach(function (bid) { if (bolumBitti(bid)) { k['ders_' + bid] = 1; k['bolum_' + bid] = 1; } });
    k['tarih_' + BUGUN] = 1;
    return k;
  }
  var kuyrukModal = [];
  function kutlamaKontrol() {
    var k = kazanilanlar();
    Object.keys(k).forEach(function (id) {
      if (id.indexOf('tarih_') === 0 || id.indexOf('bolum_') === 0) return;
      if (S.rozetler[id]) return;
      S.rozetler[id] = BUGUN;
      var r = (window.ROZETLER || []).filter(function (x) { return x.id === id; })[0];
      if (!r && id.indexOf('ders_') === 0) { var b = M.B[id.slice(5)]; r = { id: id, ad: b.ad, s: b.ad + ' bölümünün tamamını bitirdin!' }; }
      if (r && !(ilkAcilis && id === 'faz_2')) kuyrukModal.push({ tur: 'rozet', r: r });
    });
    (window.SURPRIZLER || []).forEach(function (n) {
      if (!n.aktif || S.gorulen[n.id]) return;
      if (k[n.tetik]) { S.gorulen[n.id] = BUGUN; kuyrukModal.push({ tur: 'not', n: n }); }
    });
    kaydet();
    siradakiModal();
  }
  var modalAcik = false;
  function siradakiModal() {
    if (modalAcik || !kuyrukModal.length) return;
    var m = kuyrukModal.shift(); modalAcik = true;
    if (m.tur === 'rozet') {
      ortaAc('<div class="rozet-hex">' + hexSvg(1) + '</div><div class="etiket">Yeni rozet</div><h2>' + esc(m.r.ad) + '</h2><p>' + esc(m.r.s) + '</p><button class="btn ana tam" data-a="ortaKapat">Devam</button>');
      konfeti(120);
    } else {
      ortaAc('<div class="zarf"><div class="govde"></div><div class="kalp">💌</div><div class="kapak"></div></div><div class="etiket">' + esc(m.n.kimden) + '\'dan bir notun var</div>' +
        '<div style="height:12px"></div><p class="mektup">' + esc(m.n.metin) + '</p><div class="mektup-kimden">— ' + esc(m.n.kimden) + '</div><button class="btn bal tam" data-a="ortaKapat">Teşekkürler</button>');
    }
  }

  /* ================= KATMANLAR ================= */
  var katman = $('#katman');
  var SHEET_UST = '<div class="tutamac"></div><button class="sheet-kapat" data-a="sheetKapat" aria-label="Kapat">×</button>';
  function sheetAc(html, sinif) {
    var mevcut = $('.sheet.acik', katman);
    if (mevcut && !mevcut.classList.contains('kapaniyor')) {
      var kaydirma = mevcut.scrollTop;
      mevcut.className = 'sheet acik ' + (sinif || ''); mevcut.innerHTML = SHEET_UST + html;
      mevcut.scrollTop = kaydirma; return mevcut;
    }
    sheetKapat(true);
    var p = document.createElement('div'); p.className = 'perde'; p.setAttribute('data-a', 'sheetKapat');
    var s = document.createElement('div'); s.className = 'sheet ' + (sinif || ''); s.innerHTML = SHEET_UST + html;
    katman.appendChild(p); katman.appendChild(s);
    requestAnimationFrame(function () { p.classList.add('acik'); s.classList.add('acik'); });
    return s;
  }
  function sheetKapat(hemen) {
    var p = $('.perde', katman), s = $('.sheet', katman);
    if (!s) return;
    if (molaZamanlayici) { clearInterval(molaZamanlayici); molaZamanlayici = null; }
    if (hemen === true) { $$('.perde:not(.orta-perde), .sheet', katman).forEach(function (x) { x.remove(); }); return; }
    p && p.classList.remove('acik'); s.classList.remove('acik'); s.classList.add('kapaniyor');
    setTimeout(function () { p && p.remove(); s.remove(); }, 340);
  }
  function ortaAc(html) {
    var o = document.createElement('div'); o.className = 'ortala'; o.innerHTML = '<div class="kutu">' + html + '</div>';
    var p = document.createElement('div'); p.className = 'perde orta-perde';
    katman.appendChild(p); katman.appendChild(o);
    requestAnimationFrame(function () { p.classList.add('acik'); o.classList.add('acik'); });
  }
  function ortaKapat() {
    var o = $('.ortala', katman), p = $('.orta-perde', katman);
    if (o) { o.classList.remove('acik'); p && p.classList.remove('acik'); setTimeout(function () { o.remove(); p && p.remove(); modalAcik = false; siradakiModal(); }, 300); }
  }
  var sorCb = null;
  function sor(baslik, aciklama, sec, cb) {
    sec = sec || {}; sorCb = cb; modalAcik = true;
    ortaAc('<h2>' + esc(baslik) + '</h2>' + (aciklama ? '<p>' + esc(aciklama) + '</p>' : '') +
      (sec.girdi ? '<input class="yaz" id="sorGirdi" placeholder="' + esc(sec.girdi) + '" style="margin-bottom:16px" autocomplete="off">' : '') +
      '<div class="satir"><button class="btn ince" style="flex:1" data-a="sorIptal">Vazgeç</button><button class="btn ' + (sec.tehlike ? '' : 'ana') + '" style="flex:1;' + (sec.tehlike ? 'background:var(--uyari);color:#fff' : '') + '" data-a="sorTamam">' + esc(sec.tamam || 'Tamam') + '</button></div>');
    setTimeout(function () { var g = $('#sorGirdi'); if (g) g.focus(); }, 350);
  }
  var toastZ;
  function toast(msg, eylemAd, eylem) {
    var t = $('.toast'); if (t) t.remove();
    t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (eylemAd ? '<button>' + esc(eylemAd) + '</button>' : '');
    document.body.appendChild(t);
    if (eylem) t.querySelector('button').onclick = function () { t.remove(); eylem(); };
    requestAnimationFrame(function () { t.classList.add('acik'); });
    clearTimeout(toastZ); toastZ = setTimeout(function () { t.classList.remove('acik'); setTimeout(function () { t.remove(); }, 400); }, eylemAd ? 5200 : 3200);
  }

  /* ================= KONFETİ (altıgen bal parçacıkları) ================= */
  var kv = $('#konfeti'), kx = kv.getContext('2d'), parc = [], kAnim = null;
  function konfeti(n) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    kv.width = innerWidth * devicePixelRatio; kv.height = innerHeight * devicePixelRatio; kv.style.width = innerWidth + 'px'; kv.style.height = innerHeight + 'px';
    var renkler = ['#E3A43A', '#F2C46B', '#D9765F', '#2E9184', '#4F6D9A', '#6E9A57', '#8A6FA8'];
    for (var i = 0; i < n; i++) parc.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .42, vx: (Math.random() - .5) * 11, vy: -Math.random() * 13 - 4,
      r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: renkler[i % renkler.length], o: 1 });
    if (!kAnim) kAnim = requestAnimationFrame(kAdim);
  }
  function kAdim() {
    var d = devicePixelRatio; kx.setTransform(d, 0, 0, d, 0, 0); kx.clearRect(0, 0, innerWidth, innerHeight);
    parc = parc.filter(function (p) { return p.o > 0.02 && p.y < innerHeight + 40; });
    parc.forEach(function (p) {
      p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.vy > 2) p.o -= .012;
      kx.save(); kx.globalAlpha = p.o; kx.translate(p.x, p.y); kx.rotate(p.a); kx.fillStyle = p.c; kx.beginPath();
      for (var i = 0; i < 6; i++) { var aa = Math.PI / 3 * i; kx.lineTo(Math.cos(aa) * p.r, Math.sin(aa) * p.r); }
      kx.closePath(); kx.fill(); kx.restore();
    });
    kAnim = parc.length ? requestAnimationFrame(kAdim) : (kx.clearRect(0, 0, innerWidth, innerHeight), null);
  }

  /* ================= ÜST BİLGİ ================= */
  function ustYaz() {
    $('#ustTarih').textContent = uzunTarih(BUGUN);
    var g = T.fark(BUGUN, window.SINAV.tarih);
    $('#ustGeri').innerHTML = g > 0 ? 'AGS\'ye <b class="num">' + g + '</b> gün' : g === 0 ? 'Bugün sınav günü 🤲' : 'Sınav tamamlandı';
  }

  /* ================= BUGÜN ================= */
  function kocMesaji(f) {
    var dun = T.ekle(BUGUN, -1), n = gunSirasi(BUGUN);
    if (S.ruh[BUGUN] === 'yorgun') return sec(KOC.yorgun, n);
    if (dun >= S.kurulum && T.gunNo(dun) !== window.TATIL_GUNU && !S.aktivite[dun] && Object.keys(S.aktivite).length) return sec(KOC.dunKacti, n);
    var aday = [];
    // trend
    var enIyi = null;
    Object.keys(M.K).forEach(function (kid) {
      var l = M.konuIstat(S, kid).liste; if (l.length < 2) return;
      var a = l[0], b = l[l.length - 1], ta = a.d + a.y + a.b, tb = b.d + b.y + b.b; if (!ta || !tb) return;
      var fa = a.d / ta, fb = b.d / tb;
      if (fb - fa >= 0.1 && T.fark(b.tarih, BUGUN) <= 7 && (!enIyi || fb - fa > enIyi.f)) enIyi = { f: fb - fa, k: kid, a: yuzde(fa), b: yuzde(fb) };
    });
    if (enIyi) aday.push(doldur(sec(KOC.trend, n), { konu: M.K[enIyi.k].ad, a: enIyi.a, b: enIyi.b }));
    var z = M.zincir(S, BUGUN);
    if (z >= 3) aday.push(doldur(sec(KOC.zincir, n), { n: z }));
    var h = M.haftaDk(S, BUGUN);
    if (h.bu > h.onceki && h.onceki > 0) aday.push(doldur(KOC.hafta[0], { dk: h.bu, fark: h.bu - h.onceki }));
    // tahmin: ilk bitmemiş bölüm
    var pl = plan(), oncelik = null;
    var tumBolum = [];
    (f ? f.slotlar : []).forEach(function (sl) {
      if (sl.kuyruk) tumBolum = tumBolum.concat(sl.kuyruk);
      if (sl.dongu) sl.dongu.forEach(function (g) { tumBolum = tumBolum.concat(window.GRUPLAR[g].bolumler); });
    });
    [tumBolum].some(function (liste) { return liste.some(function (b) { if (!bolumBitti(b) && M.B[b] && pl.bolumBitis[b] && M.bolumIlerleme(S, b) > 0) { oncelik = b; return true; } }); });
    if (oncelik) aday.push(doldur(sec(KOC.tahmin, n), { bolum: M.B[oncelik].ad, tarih: kisaTarih(pl.bolumBitis[oncelik]) }));
    aday.push(doldur(sec(KOC.genel, n), { gun: T.fark(BUGUN, window.SINAV.tarih), yuzde: yuzde(M.ilerleme(S)) }));
    if (!Object.keys(S.izlendi).length) return doldur(sec(KOC.karsilama, n), { isim: window.ISIM });
    return sec(aday, n);
  }
  function selamYaz() {
    var s = new Date().getHours();
    return (s < 5 ? 'İyi geceler' : s < 12 ? 'Günaydın' : s < 18 ? 'İyi günler' : 'İyi akşamlar') + ', ' + esc(window.ISIM);
  }

  function ogeHtml(o, sira) {
    var bitti = ogeBitti(o), r = renk(o.ders), ust = '', ad = '', detay = '', eylem = '';
    if (o.tip === 'video') {
      var u = M.U[o.id], soru = u.soru;
      ust = esc(M.DERS[u.ders].ad) + ' · ' + esc(M.K[u.konu].ad);
      ad = esc(u.ad);
      detay = u.izleDk + ' dk video' + hiz(u.hiz) + ' · ' + soru + ' soru';
      var soruOk = S.soru[o.id];
      eylem = '<a class="mini izle" href="' + M.ytLink(u) + '" target="_blank" rel="noopener">' + IKON.oynat + 'İzle</a>' +
        '<button class="mini ' + (soruOk ? 'ok' : '') + '" data-a="soruGir" data-id="' + o.id + '">' + IKON.kalem + (soruOk ? soru + ' soru ✓' : soru + ' soru çöz') + '</button>';
    } else if (o.tip === 'tekrar') {
      var ts = o.soru || window.TEKRAR_SORU || 15;
      ust = esc(M.DERS[o.ders].ad) + ' · ' + (o.aralik === 'z' ? 'Güçlendirme' : 'Kısa tekrar');
      ad = esc(M.K[o.konu].ad);
      detay = 'Notlarına 5 dk göz at, sonra ' + ts + ' soru çöz · ' + o.dk + ' dk';
      eylem = '<button class="mini" data-a="konuTest" data-konu="' + o.konu + '" data-soru="' + ts + '">' + IKON.kalem + 'Sonucu gir</button>';
    } else if (o.tip === 'calisma') {
      ust = esc(M.DERS[o.ders].ad) + ' · Soru çalışması';
      ad = esc(M.K[o.konu].ad);
      detay = '~' + o.soru + ' soru · ' + o.dk + ' dk';
      eylem = '<button class="mini" data-a="konuTest" data-konu="' + o.konu + '" data-soru="' + o.soru + '">' + IKON.kalem + 'Sonucu gir</button>';
    } else if (o.tip === 'sorugunu') {
      r = renk('mat'); ust = 'Matematik · ' + (o.neden === 'mantik' ? 'Mantık günü' : 'Soru günü');
      ad = o.neden === 'mantik' ? 'Bugün mantık var; yeni matematik yok, pekiştirme var' : 'Bugün yeni konu yok, pekiştirme var';
      detay = (o.konular || []).map(function (k) { return M.K[k].ad; }).join(', ') + ' · ~' + o.soru + ' soru';
      eylem = '<button class="mini" data-a="konuTest" data-konu="' + ((o.konular || [])[0] || '') + '" data-soru="' + Math.min(40, o.soru) + '">' + IKON.kalem + 'Sonucu gir</button>';
    } else if (o.tip === 'deneme') {
      r = 'var(--murekkep)'; ust = o.tur === 'mini' ? 'Mini deneme' : 'Deneme günü';
      ad = o.tur === 'mini' ? 'Bildiğin derslerden kısa bir deneme' : 'Tam deneme · 80 soru, 110 dk';
      detay = o.tur === 'mini' ? 'Bitirdiğin derslerden 30-40 soru · sonra yanlışlarına bak' : 'Ardından 30-40 dk yanlış analizi';
      eylem = '<button class="mini izle" data-a="denemeBasla" data-id="' + o.id + '">Başla</button>';
    }
    return '<div class="oge ' + (bitti ? 'bitti' : '') + '" style="--i:' + (sira || 0) + '" data-oge="' + esc(o.id) + '"><span class="renk" style="background:' + r + '"></span>' +
      '<div class="govde"><div class="hat">' + ust + '</div><div class="ad">' + ad + '</div><div class="detay">' + detay + '</div><div class="eylem">' + eylem + '</div></div>' +
      '<button class="tik ' + (bitti ? 'on' : '') + '" data-a="tikla" data-id="' + esc(o.id) + '" aria-label="Tamamlandı">' + IKON.tik + '</button></div>';
  }
  function ogeSoru(o) { return o.tip === 'video' ? (M.U[o.id] ? M.U[o.id].soru : 0) : (o.soru || (o.tip === 'tekrar' ? (window.TEKRAR_SORU || 15) : 0)); }

  function sozKarti() {
    var L = window.SOZLER, s = sec(L, gunSirasi(BUGUN) * 7);
    var tur = { ayet: 'Ayet-i Kerîme', hadis: 'Hadis-i Şerîf', dua: 'Dua', soz: 'Günün sözü' }[s.t];
    return '<div class="kart soz"><span class="petek-arka">' + IKON.petek + '</span><div class="tur">' + tur + '</div><blockquote>' + esc(s.s) + '</blockquote><cite>' + esc(s.k) + '</cite></div>';
  }
  function hayalKarti() {
    var n = gunSirasi(BUGUN);
    var konular = ['kardes', 'sinif', 'akademi', 'gelecek'], konu = konular[Math.floor(n / 2) % 4];
    var L = window.HAYAL.filter(function (h) { return h.konu === konu; });
    var h = sec(L, Math.floor(n / 8));
    return '<div class="kart hayal"><div class="etiket">Bir gün</div><p>' + esc(h.s) + '</p></div>';
  }

  // Söz ve "Bir gün" kartı tek kartta, günaşırı
  function notKarti() { return gunSirasi(BUGUN) % 2 ? sozKarti() : hayalKarti(); }

  function bannerlar(alt) {
    var out = '', ust = '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    var cerceve = window.self !== window.top;
    if (ios && !standalone && !cerceve && !S.kapatilan.kur)
      out += '<div class="banner"><div style="flex:1"><b>Önemli:</b> Rehberi uygulama gibi kullanmak ve kayıtlarının kaybolmaması için Safari\'de alttaki <b>Paylaş</b> düğmesine dokun → <b>Ana Ekrana Ekle</b>. Sonra hep o simgeden aç.</div><button class="kapat" data-a="bannerKapat" data-k="kur">×</button></div>';
    if (bellekModu && !cerceve) out += '<div class="banner"><div><b>Dikkat:</b> Bu tarayıcı kayıt yapmaya izin vermiyor. Lütfen rehberi Safari\'den, ana ekrana ekleyerek aç.</div></div>';
    var s = window.SINAV;
    if (BUGUN >= T.ekle(s.basvuruBas, -14) && BUGUN <= s.gecBasvuru && !S.basvurdu)
      out += '<div class="kart" style="border-left:3px solid var(--uyari)"><div class="etiket" style="color:var(--uyari)">AGS başvurusu</div><p style="margin:6px 0 12px">Başvurular <b>' + kisaTarih(s.basvuruBas) + ' – ' + kisaTarih(s.basvuruBit) + '</b> arasında (geç başvuru: ' + kisaTarih(s.gecBasvuru) + '). ÖSYM AİS üzerinden yapılır.</p><div class="satir"><a class="btn ince" href="' + takvimLink() + '" download="AGS-takvim.ics">Takvime ekle</a><button class="btn ana" data-a="basvurdum">Başvurdum ✓</button></div></div>';
    var yedekGun = S.sonYedek ? T.fark(S.sonYedek, BUGUN) : 99;
    ust = out; out = '';
    if ((M.uzunGun(BUGUN) || yedekGun > 8) && Object.keys(S.aktivite).length && yedekGun >= 6 && T.fark(S.kurulum, BUGUN) >= 6 && S.kapatilan.yedek !== BUGUN)
      out += '<div class="kart"><div class="etiket">Haftalık</div><h3 style="font-size:18px;margin:4px 0 6px">Haftanı Mert Hoca\'ya gönder</h3><p class="alt-yazi" style="margin:0 0 12px">Raporun ve yedeğin WhatsApp\'tan gider. Telefonuna bir şey olsa bile hiçbir şey kaybolmaz.</p>' +
        '<div class="satir" style="flex-wrap:wrap"><button class="btn ana" data-a="raporGonder">Raporu gönder</button><button class="btn ince" data-a="yedekPaylas">Yedeği gönder</button><button class="btn" style="color:var(--soluk)" data-a="bannerKapat" data-k="yedek" data-gun="1">Sonra</button></div></div>';
    return alt ? out : ust;
  }

  function saatYaz(d) { return d % 60 ? String(d / 60).replace('.', ',') + ' sa' : (d / 60) + ' saat'; }
  function sureSatiri(f) {
    var secili = seciliSure(f), yorgun = S.ruh[BUGUN] === 'yorgun', liste = f.sureler.slice();
    var uz = M.gunVarsayilan(BUGUN, f); if (liste.indexOf(uz) < 0) liste.push(uz);
    liste.sort(function (a, b) { return a - b; });
    var h = '<div class="sure-satir"><span class="sure-et">Bugün vaktim</span><div class="secim kaydir">';
    liste.forEach(function (d) { h += '<button class="chip ' + (!yorgun && secili === d ? 'secili' : '') + '" data-a="sure" data-v="' + d + '">' + saatYaz(d) + '</button>'; });
    h += '<button class="chip ' + (yorgun ? 'secili' : '') + '" data-a="yorgun">😴 Yorgunum</button></div></div>';
    return h;
  }
  var ilkCizim = true;
  function renderBugun() {
    var el = $('#s-bugun'), f = M.faz(BUGUN), h = '';
    if (f) h += bannerlar();
    if (!f) {
      var g = T.fark(BUGUN, window.SINAV.tarih);
      h += '<div class="selam"><h1>' + (g === 0 ? 'Bugün o gün, ' + esc(window.ISIM) : 'Emeğine sağlık, ' + esc(window.ISIM)) + '</h1><p>' +
        (g === 0 ? 'Bildiğin her şey yanında. Derin bir nefes al, soruları sırayla ve sakin çöz. Kalbin hızlıysa bu heyecan senin enerjin.' : 'Aylardır verdiğin emek bir yere gitmez. Şimdi sonuçları bekleme vakti; kendine iyi bak.') + '</p></div>' + sozKarti();
      el.innerHTML = h; return;
    }
    h += '<div class="selam"><h1>' + selamYaz() + '</h1><p>' + esc(kocMesaji(f)) + '</p></div>';

    var p = bugunPaket(), og = tumOgeler(p);
    var top = 0, yap = 0, soru = 0; og.forEach(function (o) { top += o.dk; soru += ogeSoru(o); if (ogeBitti(o)) yap += o.dk; });
    var hepsi = og.length && og.every(ogeBitti);
    h += '<div class="kart ana-kart' + (ilkCizim ? ' canli' : '') + '" id="paket"><div class="paket-ust">' + halka(top ? yap / top : 0, (top ? yuzde(yap / top) : 0) + '%') +
      '<div><div class="etiket">' + esc(f.ad) + (M.uzunGun(BUGUN) ? ' · <b style="color:var(--bal-koyu)">Uzun gün</b>' : '') + (p && p.mantikGunu ? ' · <b style="color:' + renk('tr') + '">Mantık günü, matematik yok</b>' : '') + '</div><h2>Bugünkü paketin</h2><div class="alt-yazi num">' + og.length + ' iş · ~' + dkYaz(top) + (soru ? ' · ' + soru + ' soru' : '') + '</div></div></div>';
    h += sureSatiri(f);
    if (!og.length) h += '<p class="ipucu">Bugün için planlanmış iş kalmadı. Takip sekmesinden soru çözüp sonuç girebilirsin.</p>';
    og.forEach(function (o, i) { h += ogeHtml(o, i); });
    h += '</div>';
    if (hepsi) {
      h += '<div class="kart tamam-kart"><div class="buyuk">🍯</div><h2>' + esc(doldur(sec(KOC.paketBitti, gunSirasi(BUGUN)), { isim: window.ISIM })) + '</h2>' +
        '<p class="alt-yazi">Yarınki paketin, bugün bitirdiklerine göre hazırlanacak.</p><button class="btn ince" data-a="bonus">Biraz daha çalışmak istiyorum</button></div>';
    }
    h += bannerlar(true) + notKarti();
    h += '<div style="text-align:center;margin:18px 0 6px"><button class="mini" data-a="mola">🌿 Mini mola</button></div>';
    el.innerHTML = h; ilkCizim = false;
    halkalariCanlandir(el);
  }

  /* ================= PLAN ================= */
  var planGorunum = 'hafta', haftaKaydir = 0, aySecim = null, ayKaydir = 0;
  function gunOgeleri(s) {
    if (s < BUGUN) { var p = S.paketler[s]; return p ? tumOgeler(p) : []; }
    var g = plan().gunler[s]; return g ? tumOgeler(g) : [];
  }
  function ogeKisa(o) {
    if (o.tip === 'video') return M.K[o.konu].ad;
    if (o.tip === 'tekrar') return 'Tekrar · ' + M.K[o.konu].ad;
    if (o.tip === 'calisma') return 'Soru · ' + M.K[o.konu].ad;
    if (o.tip === 'sorugunu') return 'Matematik soru günü';
    if (o.tip === 'deneme') return o.tur === 'mini' ? 'Mini deneme' : 'Tam deneme';
    return '';
  }
  function grupla(og) {
    // aynı konudan birden çok video → tek satır
    var out = [], son = {};
    og.forEach(function (o) {
      var key = o.tip + ':' + (o.konu || o.id);
      if (o.tip === 'video' && son[key]) { son[key].n++; son[key].dk += o.dk; son[key].bitti = son[key].bitti && ogeBitti(o); return; }
      var x = { o: o, n: 1, dk: o.dk, bitti: ogeBitti(o) }; out.push(x); son[key] = x;
    });
    return out;
  }
  /* Yolculuk: başlangıçtan sınava kıvrılan bal yolu */
  var YOL_D = 'M18 150 C 72 150, 66 64, 126 64 S 188 142, 240 130 S 302 58, 324 50';
  function zamanSeridi() {
    var F = window.FAZLAR, bas = F[0].bas, son = window.SINAV.tarih, top = T.fark(bas, son);
    var f = function (s) { return Math.max(0, Math.min(1, T.fark(bas, s) / top)); };
    var duraklar = [
      { ad: 'Tempo', tarih: kisaTarih(F[1].bas), f: f(F[1].bas), yer: 'ust' },
      { ad: 'Konular biter', tarih: kisaTarih(window.HEDEF_BITIS), f: f(window.HEDEF_BITIS), ana: 1, yer: 'alt' },
      { ad: 'Final', tarih: kisaTarih(F[2].bas), f: f(F[2].bas), yer: 'sol' },
      { ad: 'Sınav', tarih: kisaTarih(son), f: 1, sinav: 1, yer: 'ust' }
    ];
    var sinava = T.fark(BUGUN, son), konulara = T.fark(BUGUN, window.HEDEF_BITIS);
    var h = '<div class="yol-ust"><div><div class="etiket">Yolculuk</div><div class="yol-gun"><b>' + Math.max(0, sinava) + '</b>gün sınava</div></div>' +
      (konulara > 0 ? '<div class="yol-chip">◆ Konuların bitmesine <b>' + konulara + '</b> gün</div>' : '') + '</div>';
    h += '<div class="yol"><svg viewBox="0 0 340 196" role="img" aria-label="Sınava giden yol: bugün yolun yüzde ' + yuzde(f(BUGUN)) + '\'inde" data-oran="' + f(BUGUN) + '" data-duraklar=\'' + esc(JSON.stringify(duraklar)) + '\'>' +
      '<path class="yol-iz" d="' + YOL_D + '"/><path class="yol-kalan" d="' + YOL_D + '"/><path class="yol-dolu" d="' + YOL_D + '"/><g class="yol-noktalar"></g></svg></div>';
    h += '<div class="yol-alt"><span><i style="background:var(--bal)"></i>geçilen</span><span><i style="background:var(--bal-acik);box-shadow:inset 0 0 0 2px var(--bal-koyu)"></i>konu bitiş hedefi</span><span>Sonrası: soru, tekrar, deneme</span></div>';
    return h;
  }
  function hexNokta(x, y, r) {
    var p = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i - Math.PI / 2; p.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); } return p.join(' ');
  }
  function yolKur(k) {
    $$('.yol svg', k || document).forEach(function (svg) {
      var p = svg.querySelector('.yol-dolu'); if (!p || !p.getTotalLength) return;
      var L = p.getTotalLength(), oran = +svg.getAttribute('data-oran');
      p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.3,.8,.3,1)';
      p.style.strokeDashoffset = L * (1 - oran);
      var h = '', d = JSON.parse(svg.getAttribute('data-duraklar'));
      d.forEach(function (x, i) {
        var pt = p.getPointAtLength(L * x.f), gecti = x.f <= oran, r = x.ana || x.sinav ? 10 : 7.5;
        var tx = Math.max(34, Math.min(306, pt.x)), ty = x.yer === 'alt' ? pt.y + r + 16 : pt.y - r - 22, anc = 'middle';
        if (x.yer === 'sol') { tx = pt.x - r - 9; ty = pt.y + 2; anc = 'end'; }
        h += '<g class="durak' + (gecti ? ' gecti' : '') + (x.ana ? ' ana' : '') + (x.sinav ? ' sinav' : '') + '" style="--i:' + i + '"><polygon points="' + hexNokta(pt.x, pt.y, r) + '"/>' +
          '<text x="' + tx + '" y="' + ty + '" text-anchor="' + anc + '"><tspan class="ad">' + esc(x.ad) + '</tspan><tspan class="tr" x="' + tx + '" dy="13">' + esc(x.tarih) + '</tspan></text></g>';
      });
      var b = p.getPointAtLength(L * oran);
      h += '<g class="bugun-im"><circle class="hale" cx="' + b.x + '" cy="' + b.y + '" r="9"/><circle class="nokta" cx="' + b.x + '" cy="' + b.y + '" r="6.5"/>' +
        '<text x="' + Math.max(24, b.x) + '" y="' + (b.y - 16) + '" text-anchor="middle">bugün</text></g>';
      svg.querySelector('.yol-noktalar').innerHTML = h;
    });
  }
  function renderPlan() {
    var el = $('#s-plan'), h = '';
    h += '<div class="selam"><h1>Plan</h1><p>Plan her gün yaptıklarına göre kendini yeniden hesaplar.</p></div>';
    h += '<div class="kart">' + zamanSeridi() + '</div>';
    h += '<div class="segment"><button class="' + (planGorunum === 'hafta' ? 'secili' : '') + '" data-a="planGor" data-v="hafta">Hafta</button><button class="' + (planGorunum === 'ay' ? 'secili' : '') + '" data-a="planGor" data-v="ay">Ay</button><button class="' + (planGorunum === 'bitis' ? 'secili' : '') + '" data-a="planGor" data-v="bitis">Dersler</button></div>';
    if (planGorunum === 'hafta') h += haftaHtml();
    else if (planGorunum === 'ay') h += ayHtml();
    else h += bitisHtml();
    el.innerHTML = h; halkalariCanlandir(el);
  }
  function haftaBasi(s) { var g = T.gunNo(s); return T.ekle(s, -((g + 6) % 7)); }
  function haftaHtml() {
    var pzt = T.ekle(haftaBasi(BUGUN), haftaKaydir * 7), h = '';
    h += '<div class="hafta-nav"><button data-a="hafta" data-v="-1" aria-label="Önceki hafta">' + IKON.sol + '</button><b style="font-family:var(--serif)">' + kisaTarih(pzt) + ' – ' + kisaTarih(T.ekle(pzt, 6)) + '</b><button data-a="hafta" data-v="1" aria-label="Sonraki hafta">' + IKON.sag + '</button></div>';
    for (var i = 0; i < 7; i++) {
      var s = T.ekle(pzt, i), og = gunOgeleri(s), cls = s === BUGUN ? 'bugun' : s < BUGUN ? 'gecmis' : '';
      var toplam = og.reduce(function (a, o) { return a + o.dk; }, 0);
      h += '<div class="gun ' + cls + '"><div class="gb"><b>' + GUNLER[T.gunNo(s)] + '</b><small>' + kisaTarih(s) + (toplam ? ' · ' + dkYaz(toplam) : '') + (M.uzunGun(s) ? ' · uzun gün' : '') + '</small>' + (s === BUGUN ? '<span class="bosluk"></span><small style="color:var(--bal-koyu);font-weight:700">BUGÜN</small>' : '') + '</div>';
      if (s > window.SINAV.tarih) { h += '<small class="alt-yazi">—</small></div>'; continue; }
      if (s === window.SINAV.tarih) { h += '<ul><li>🤲 AGS sınav günü</li></ul></div>'; continue; }
      if (!og.length) h += '<small class="alt-yazi">' + (T.gunNo(s) === window.TATIL_GUNU ? '🌿 Dinlenme' : s < BUGUN ? (S.aktivite[s] ? 'Çalışıldı · ' + dkYaz(S.aktivite[s]) : s < S.kurulum ? '—' : 'Kayıt yok') : '—') + '</small>';
      else {
        h += '<ul>';
        grupla(og).forEach(function (x) {
          h += '<li class="' + (x.bitti && s <= BUGUN ? 'ok' : '') + '"><span class="nokta" style="background:' + (x.o.tip === 'deneme' ? 'var(--murekkep)' : renk(x.o.ders)) + '"></span>' + esc(ogeKisa(x.o)) + (x.n > 1 ? ' <small class="alt-yazi">×' + x.n + '</small>' : '') + '</li>';
        });
        h += '</ul>';
      }
      h += '</div>';
    }
    h += '<button class="btn ince tam" style="margin-top:8px" data-a="yazdir">🖨 Bu haftayı yazdır</button>';
    return h;
  }
  function ayHtml() {
    var b = T.parse(BUGUN); b.setDate(1); b.setMonth(b.getMonth() + ayKaydir);
    var yil = b.getFullYear(), ay = b.getMonth(), ilk = T.str(b);
    var gunSay = new Date(yil, ay + 1, 0).getDate(), bos = (b.getDay() + 6) % 7;
    var pl = plan(), bitisler = {};
    window.DERSLER.forEach(function (d) { var t = dersBitis(pl, d.id).tarih; if (t && t >= BUGUN) (bitisler[t] = bitisler[t] || []).push(d.id); });
    var h = '<div class="hafta-nav"><button data-a="ay" data-v="-1">' + IKON.sol + '</button><b style="font-family:var(--serif)">' + AYLAR[ay] + ' ' + yil + '</b><button data-a="ay" data-v="1">' + IKON.sag + '</button></div><div class="kart" style="padding:12px"><div class="ay">';
    ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].forEach(function (g) { h += '<div class="hb">' + g + '</div>'; });
    for (var i = 0; i < bos; i++) h += '<div class="g bos"></div>';
    var SN = window.SINAV;
    for (var d = 1; d <= gunSay; d++) {
      var s = T.ekle(ilk, d - 1), og = gunOgeleri(s), cls = [];
      if (s === BUGUN) cls.push('bugun');
      if (T.gunNo(s) === window.TATIL_GUNU && !og.length) cls.push('tatil');
      if (s === SN.tarih) cls.push('sinav');
      if (s >= SN.basvuruBas && s <= SN.basvuruBit) cls.push('basvuru');
      if (s === aySecim) cls.push('secili');
      var dersler = {}; og.forEach(function (o) { if (o.ders) dersler[o.ders] = 1; });
      var isaret = '';
      if (og.some(function (o) { return o.tip === 'deneme'; })) isaret += '◆';
      if (bitisler[s]) isaret += '★';
      h += '<button class="g ' + cls.join(' ') + '" data-a="aySec" data-v="' + s + '">' + d + '<span class="noktalar">' + Object.keys(dersler).map(function (k) { return '<i style="background:' + renk(k) + '"></i>'; }).join('') + '</span>' + (isaret ? '<span class="isaret">' + isaret + '</span>' : '') + '</button>';
    }
    h += '</div><div class="lejant">' + window.DERSLER.map(function (d) { return '<span><i style="background:' + d.renk + '"></i>' + d.kisa + '</span>'; }).join('') + '<span>◆ deneme</span><span>★ ders biter</span><span><i style="background:none;box-shadow:0 0 0 1.5px var(--uyari) inset;border-radius:3px"></i>başvuru</span></div></div>';
    if (aySecim && aySecim.slice(0, 7) === ilk.slice(0, 7)) {
      var og2 = gunOgeleri(aySecim);
      h += '<div class="gun"><div class="gb"><b>' + uzunTarih(aySecim) + '</b></div>';
      if (aySecim === SN.tarih) h += '<ul><li>🤲 AGS sınav günü</li></ul>';
      else if (!og2.length) h += '<small class="alt-yazi">' + (T.gunNo(aySecim) === window.TATIL_GUNU ? '🌿 Dinlenme günü' : 'Plan yok') + '</small>';
      else { h += '<ul>'; grupla(og2).forEach(function (x) { h += '<li class="' + (x.bitti && aySecim <= BUGUN ? 'ok' : '') + '"><span class="nokta" style="background:' + (x.o.tip === 'deneme' ? 'var(--murekkep)' : renk(x.o.ders)) + '"></span>' + esc(ogeKisa(x.o)) + (x.n > 1 ? ' <small class="alt-yazi">×' + x.n + '</small>' : '') + '</li>'; }); h += '</ul>'; }
      if (bitisler[aySecim]) h += '<p class="alt-yazi" style="margin:8px 0 0">★ ' + bitisler[aySecim].map(function (b) { return M.B[b].ad; }).join(', ') + ' bu gün bitiyor</p>';
      h += '</div>';
    }
    return h;
  }
  // Bir dersin tahmini bitişi: o derse ait konu bölümlerinin en geç bitişi (son tekrar videoları hariç)
  function dersBitis(pl, did) {
    var bolumler = Object.keys(M.B).filter(function (b) {
      return M.B[b].ders === did && !M.B[b].konular.every(function (k) { return M.K[k].tur === 'tekrar'; });
    });
    if (bolumler.every(bolumBitti)) return { bitti: true };
    var m = null;
    for (var i = 0; i < bolumler.length; i++) { var t = pl.bolumBitis[bolumler[i]]; if (!t) return { tarih: null }; if (!m || t > m) m = t; }
    return { tarih: m };
  }
  function bitisHtml() {
    var pl = plan(), h = '<div class="kart">', HD = window.HEDEF_BITIS;
    var liste = window.DERSLER.map(function (d) { return { d: d, b: dersBitis(pl, d.id) }; });
    liste.sort(function (x, y) { var a = x.b.bitti ? '0' : (x.b.tarih || '9'), b = y.b.bitti ? '0' : (y.b.tarih || '9'); return a < b ? -1 : a > b ? 1 : 0; });
    liste.forEach(function (x) {
      var o = M.dersIlerleme(S, x.d.id).oran, gec = x.b.tarih && x.b.tarih > HD ? T.fark(HD, x.b.tarih) : 0;
      h += '<div class="bitis-satir"><div class="ba"><b style="font-size:15px">' + esc(x.d.ad) + '</b> <small class="alt-yazi">· ' + x.d.soru + ' soru</small>' + cubuk(o, x.d.renk) + '</div><div class="bt">' +
        (x.b.bitti ? '<b style="color:var(--iyi)">✓ bitti</b>' : x.b.tarih ? 'tahmini<br><b style="color:' + (gec ? 'var(--uyari)' : 'var(--murekkep)') + '">' + kisaTarih(x.b.tarih) + '</b>' + (gec ? '<br><small style="color:var(--uyari)">hedeften ' + gec + ' gün geç</small>' : '') : '—') + '</div></div>';
    });
    h += '</div><p class="ipucu">Tahminler varsayılan sürelerle hesaplanır: normal gün 2 saat, Pazartesi 4 saat; 16 Ocak\'tan sonra 5 saat. Hedef: bütün konular ' + kisaTarih(HD) + '\'a kadar. Gerçek temponu Takip sekmesinde görebilirsin.</p>';
    return h;
  }

  /* ================= KONULAR ================= */
  var dersAcik = null, konuAcik = {};
  function renderKonular() {
    var el = $('#s-konular'), h = '';
    if (dersAcik) { el.innerHTML = dersDetay(dersAcik); halkalariCanlandir(el); return; }
    var il = M.ilerleme(S), kalanSn = M.toplamSn() * (1 - il);
    h += '<div class="selam"><h1>Konular</h1></div>';
    h += '<div class="kart genel">' + halka(il, yuzde(il) + '%') + '<div><div class="etiket">Toplam yol</div><div style="font-family:var(--serif);font-size:20px;margin:2px 0">' +
      Object.keys(S.izlendi).filter(function (k) { return M.U[k]; }).length + ' / ' + M.TUM.length + ' ders</div><div class="alt-yazi">Kalan video ≈ ' + Math.round(kalanSn / 3600) + ' saat</div></div></div>';
    window.DERSLER.forEach(function (d) {
      var p = M.dersIlerleme(S, d.id);
      var konular = Object.keys(M.K).filter(function (k) { return M.K[k].ders === d.id; });
      var biten = konular.filter(function (k) { return M.konuBitti(k, S.izlendi); }).length;
      h += '<button class="ders-kart" data-a="dersAc" data-v="' + d.id + '"><span class="hex">' + hexSvg(p.oran, d.renk) + '</span><span class="bilgi"><b>' + d.ad + '</b><span class="alt-yazi">' + biten + ' / ' + konular.length + ' konu · sınavda ' + d.soru + ' soru</span>' + cubuk(p.oran, d.renk) + '</span><span class="yuzde">%' + yuzde(p.oran) + '</span></button>';
    });
    el.innerHTML = h; halkalariCanlandir(el);
  }
  function dersDetay(did) {
    var d = M.DERS[did], h = '<button class="geri-btn" data-a="dersKapat">' + IKON.sol + 'Konular</button>';
    h += '<div class="selam" style="padding-top:2px"><h1>' + esc(d.ad) + '</h1><p>Sınavda ' + d.soru + ' soru · %' + yuzde(M.dersIlerleme(S, did).oran) + ' tamamlandı</p></div>';
    var konular = Object.keys(M.K).filter(function (k) { return M.K[k].ders === did; });
    h += '<div class="kart"><div class="petek">';
    konular.forEach(function (kid) { var ki = M.konuIlerleme(S, kid); h += '<span class="h" title="' + esc(M.K[kid].ad) + '">' + hexSvg(ki.n / ki.top, d.renk) + '</span>'; });
    h += '</div></div>';
    Object.keys(M.B).filter(function (b) { return M.B[b].ders === did; }).forEach(function (bid) {
      var b = M.B[bid];
      h += '<div class="bolum-bas"><h3>' + esc(b.ad) + '</h3><div class="alt-yazi">' + esc(b.hoca) + (b.hiz !== 1 ? ' · önerilen hız ' + String(b.hiz).replace('.', ',') + 'x' : '') + '</div></div>';
      b.konular.forEach(function (kid) {
        var k = M.K[kid], ki = M.konuIlerleme(S, kid), ist = M.konuIstat(S, kid), acik = konuAcik[kid];
        var rb = ist.basari === null ? '' : '<span class="rozetcik" style="background:' + (ist.basari >= .7 ? 'color-mix(in srgb,var(--iyi) 16%,transparent);color:var(--iyi)' : ist.basari >= .5 ? 'var(--bal-acik);color:var(--bal-koyu)' : 'color-mix(in srgb,var(--uyari) 15%,transparent);color:var(--uyari)') + '">%' + yuzde(ist.basari) + '</span>';
        h += '<div class="konu ' + (acik ? 'acik' : '') + '"><button data-a="konuAc" data-v="' + kid + '"><span class="hex" style="width:22px;height:25px;flex:none">' + hexSvg(ki.n / ki.top, d.renk) + '</span><span class="kad">' + esc(k.ad) + '</span>' + rb + '<span class="say">' + ki.n + '/' + ki.top + '</span>' + IKON.ok + '</button><div class="videolar">';
        k.birimler.forEach(function (id) {
          var u = M.U[id], on = !!S.izlendi[id];
          h += '<div class="video"><button class="tik ' + (on ? 'on' : '') + '" data-a="videoTik" data-id="' + id + '">' + IKON.tik + '</button><span class="vad">' + esc(u.ad) + '<small>' + u.izleDk + ' dk' + (on ? ' · ' + kisaTarih(S.izlendi[id]) : '') + '</small></span><a class="oynat" href="' + M.ytLink(u) + '" target="_blank" rel="noopener" aria-label="YouTube\'da aç">' + IKON.oynat + '</a></div>';
        });
        h += '<div class="satir" style="padding:8px 4px 2px"><button class="mini" data-a="konuTest" data-konu="' + kid + '" data-soru="10">' + IKON.kalem + 'Test sonucu gir</button>' + (ist.top ? '<span class="alt-yazi" style="font-size:12.5px">' + ist.top + ' soru · ' + ist.d + 'D ' + ist.y + 'Y ' + ist.b + 'B</span>' : '') + '</div></div></div>';
      });
    });
    return h;
  }

  /* ================= NETLERİM ================= */
  function dersBasari(did, gun) {
    var d = 0, y = 0, b = 0;
    S.netler.forEach(function (n) { if (n.tur === 'konu' && M.K[n.konu] && M.K[n.konu].ders === did && (!gun || T.fark(n.tarih, BUGUN) <= gun)) { d += n.d; y += n.y; b += n.b; } });
    var t = d + y + b; return { t: t, o: t ? d / t : null };
  }
  function denemeNet(n) {
    var top = 0; Object.keys(n.dersler || {}).forEach(function (k) { var x = n.dersler[k]; top += x.d - x.y / window.SINAV.yanlisOrani; }); return top;
  }

  function degisimYaz(a, b) {
    if (!b) return '';
    return '<span class="fark ' + (a >= b ? 'arti' : '') + '">geçen hafta bu zamana: ' + b + '</span>';
  }
  function donut(parcalar) {
    var R = 34, C = 2 * Math.PI * R, top = parcalar.reduce(function (a, p) { return a + p.v; }, 0), bas = 0;
    var s = '<svg class="donut" viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + R + '" fill="none" stroke="var(--cizgi)" stroke-width="11"/>';
    if (top) parcalar.forEach(function (p) {
      var uz = C * p.v / top;
      s += '<circle cx="42" cy="42" r="' + R + '" fill="none" stroke="' + p.r + '" stroke-width="11" stroke-dasharray="0 ' + C + '" data-dash="' + Math.max(0, uz - 1.5) + ' ' + C + '" stroke-dashoffset="' + (-bas) + '" transform="rotate(-90 42 42)"/>';
      bas += uz;
    });
    return s + '</svg>';
  }
  function enIyiTrend(gun) {
    var enIyi = null;
    Object.keys(M.K).forEach(function (kid) {
      var l = M.konuIstat(S, kid).liste; if (l.length < 2) return;
      var a = l[0], b = l[l.length - 1], ta = a.d + a.y + a.b, tb = b.d + b.y + b.b; if (!ta || !tb) return;
      var fa = a.d / ta, fb = b.d / tb;
      if (fb - fa >= 0.1 && T.fark(b.tarih, BUGUN) <= gun && (!enIyi || fb - fa > enIyi.f)) enIyi = { f: fb - fa, k: kid, a: yuzde(fa), b: yuzde(fb) };
    });
    return enIyi;
  }
  function haftaOzetKarti() {
    var hf = M.haftaDk(S, BUGUN), pzt = hf.pzt, paz = T.ekle(pzt, 6);
    var gi = T.fark(pzt, BUGUN), onBas = T.ekle(pzt, -7), onSon = T.ekle(onBas, gi), onDk = 0;
    for (var i = 0; i <= gi; i++) onDk += S.aktivite[T.ekle(onBas, i)] || 0;
    var dd = M.dersDakika(S, pzt, paz), soru = M.soruAraligi(S, pzt, paz), onSoru = M.soruAraligi(S, onBas, onSon);
    var parcalar = window.DERSLER.map(function (d) { return { id: d.id, ad: d.kisa, r: d.renk, v: dd[d.id] || 0 }; });
    if (dd.deneme) parcalar.push({ id: 'deneme', ad: 'Deneme', r: 'var(--murekkep)', v: dd.deneme });
    var h = '<div class="kart"><div class="etiket">Bu hafta · ' + kisaTarih(pzt) + ' – ' + kisaTarih(paz) + '</div><div class="ozet-ust">' + donut(parcalar) +
      '<div class="ozet-sayi"><div><b class="num" data-say="' + hf.bu + '">0</b><small>dakika</small>' + degisimYaz(hf.bu, Math.round(onDk)) + '</div>' +
      '<div><b class="num" data-say="' + soru + '">0</b><small>soru girildi</small>' + degisimYaz(soru, onSoru) + '</div></div></div>';
    var dolu = parcalar.filter(function (p) { return p.v; });
    h += '<div class="lejant" style="margin-top:12px">' + (dolu.length ? dolu.map(function (p) { return '<span><i style="background:' + p.r + '"></i>' + p.ad + ' ' + dkYaz(p.v) + '</span>'; }).join('') : '<span>Bu hafta henüz kayıt yok</span>') + '</div>';
    var tr = enIyiTrend(14), u = M.uyum(S, BUGUN), geri = null;
    u.dersler.forEach(function (d) { if (!d.bitti && d.gun > 3 && (!geri || d.gun > geri.gun)) geri = d; });
    if (tr || geri) {
      h += '<div class="ozet-not">';
      if (tr) h += '<div><span style="color:var(--iyi)">↑</span> En çok gelişen: <b>' + esc(M.K[tr.k].ad) + '</b> (%' + tr.a + ' → %' + tr.b + ')</div>';
      if (geri) h += '<div><span style="color:var(--uyari)">●</span> Biraz ilgi bekliyor: <b>' + esc(M.DERS[geri.id].ad) + '</b></div>';
      h += '</div>';
    }
    return h + '</div>';
  }
  function uyumKarti() {
    var u = M.uyum(S, BUGUN), g = u.genel, ort = Math.round(M.tempoOrt(S, BUGUN, 14));
    var baslik = g.bitti ? 'Bütün konular bitti' : Math.abs(g.gun) <= 1 ? 'Tam planındasın' : g.gun > 0 ? g.gun + ' günlük iş birikti' : (-g.gun) + ' gün öndesin';
    var h = '<div class="kart"><div class="etiket">' + kisaTarih(u.hedef) + ' hedefi · konu videoları</div><h3 class="uyum-bas">' + baslik + '</h3>';
    if (!g.bitti) h += '<p class="alt-yazi" style="margin:4px 0 10px">Bugüne kadar yolun %' + yuzde(u.ideal) + '\'ini bitirmek planlanıyordu; sen %' + yuzde(g.oran) + '\'indesin.</p>';
    window.DERSLER.forEach(function (d) {
      var x = u.dersler.filter(function (y) { return y.id === d.id; })[0];
      var yazi = x.bitti ? '<b style="color:var(--iyi)">✓ bitti</b>' : x.oran >= 0.9 ? '<b style="color:var(--iyi)">bitmek üzere</b>' : Math.abs(x.gun) <= 1 ? 'planda' : x.gun > 0 ? '<b style="color:var(--uyari)">' + x.gun + ' gün geride</b>' : '<b style="color:var(--iyi)">' + (-x.gun) + ' gün önde</b>';
      h += '<div class="uyum-satir"><span class="ba">' + d.kisa + '</span><div class="uyum-cubuk"><i style="width:0;background:' + d.renk + '" data-w="' + Math.max(x.oran > 0 ? 2 : 0, yuzde(x.oran)) + '%"></i><em style="left:' + yuzde(u.ideal) + '%"></em></div><span class="uy">' + yazi + '</span></div>';
    });
    h += '<p class="alt-yazi" style="font-size:12.5px;margin:10px 0 0">Çizgi: bugün olman planlanan yer. ';
    var fz = M.faz(BUGUN);
    if (!g.bitti && fz) h += 'Plan şu an günde <b>' + dkYaz(fz.varsayilan) + '</b> (Pazartesi ' + dkYaz(fz.uzun) + ') çalışmanı öngörüyor; son 2 haftada günde ortalama <b>' + dkYaz(ort) + '</b> çalıştın.' + (BUGUN < window.FAZLAR[1].bas ? ' 16 Ocak\'tan sonra plan günde 5 saate çıkıyor.' : '');
    return h + '</p></div>';
  }
  function renderNetler() {
    var el = $('#s-netler'), h = '';
    h += '<div class="selam"><h1>Takip</h1><p>Haftan, hedefe uzaklığın ve netlerin. Ne kadar çok sonuç girersen tablo o kadar isabetli.</p></div>';
    h += '<div class="satir" style="gap:10px;margin:14px 0"><button class="btn ana" style="flex:1" data-a="konuTest">+ Test sonucu</button><button class="btn bal" style="flex:1" data-a="denemeGir">+ Deneme</button></div>';
    h += haftaOzetKarti() + uyumKarti();
    h += '<div class="ikili"><div class="kart"><div class="etiket">Derslere göre başarı</div><div style="margin-top:8px">';
    window.DERSLER.forEach(function (d) {
      var b = dersBasari(d.id);
      h += '<div class="ders-basari"><span class="ba">' + d.kisa + '</span>' + cubuk(b.o || 0, d.renk) + '<span class="yuzde">' + (b.o === null ? '<small class="alt-yazi">—</small>' : '%' + yuzde(b.o)) + '</span></div>';
    });
    h += '</div><p class="alt-yazi" style="font-size:12.5px;margin:8px 0 0">Başarı = doğru ÷ çözülen soru · Toplam ' + M.toplamSoru(S) + ' soru</p></div>';
    var den = S.netler.filter(function (n) { return n.tur === 'deneme'; }).sort(function (a, b) { return a.tarih < b.tarih ? -1 : 1; });
    h += '<div class="kart grafik"><div class="etiket">Deneme netlerin</div>';
    if (!den.length) h += '<p class="ipucu">İlk denemeni girdiğinde netlerinin yükselişini burada göreceksin.</p>';
    else h += cizgiGrafik(den.map(function (n) { return { e: kisaTarih(n.tarih).replace(/ \S+$/, function (m) { return ' ' + m.trim().slice(0, 3); }), v: denemeNet(n) }; }));
    h += '</div></div>';
    var zayif = Object.keys(M.K).map(function (k) { var i = M.konuIstat(S, k); return { k: k, i: i }; }).filter(function (x) { return (x.i.top >= 8 && x.i.basari < 0.6) || x.i.denemeYanlis >= 2; }).sort(function (a, b) { return (a.i.basari === null ? 0.5 : a.i.basari) - (b.i.basari === null ? 0.5 : b.i.basari); }).slice(0, 6);
    h += '<div class="kart"><div class="etiket">Güçlendirilecek konular</div><div style="margin-top:6px">';
    if (!zayif.length) h += '<p class="ipucu">Şimdilik dikkat isteyen konu yok. 👏</p>';
    zayif.forEach(function (x) { h += '<div class="zayif"><span class="nokta" style="width:9px;height:9px;border-radius:50%;background:' + renk(M.K[x.k].ders) + '"></span><span style="flex:1">' + esc(M.K[x.k].ad) + (x.i.denemeYanlis ? ' <small class="alt-yazi">· denemede ' + x.i.denemeYanlis + ' kez</small>' : '') + '</span><span class="yuzde" style="color:var(--uyari)">' + (x.i.basari === null ? '' : '%' + yuzde(x.i.basari)) + '</span></div>'; });
    h += '</div><p class="alt-yazi" style="font-size:12.5px;margin:8px 0 0">Bu konular otomatik olarak tekrar listene eklenir.</p></div>';
    h += '<div class="kart duz"><div class="etiket">Analiz raporu</div><p class="alt-yazi" style="margin:6px 0 12px">Bütün çalışma ve net verilerin tek bir metinde. Mert Hoca\'ya gönderirsen ayrıntılı eksik analizi çıkarabilir.</p>' +
      '<div class="satir"><button class="btn ana" style="flex:1" data-a="raporGonder">📤 Mert Hoca\'ya gönder</button><button class="btn ince" data-a="raporKopyala">Kopyala</button></div></div>';
    var son = S.netler.slice().sort(function (a, b) { return a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : (b.ts || 0) - (a.ts || 0); }).slice(0, 15);
    h += '<div class="kart"><div class="etiket">Son kayıtlar</div><div style="margin-top:6px">';
    if (!son.length) h += '<p class="ipucu">Henüz kayıt yok.</p>';
    son.forEach(function (n) {
      var baslik, alt;
      if (n.tur === 'deneme') { baslik = 'Deneme' + (n.kaynak ? ' · ' + esc(n.kaynak) : ''); alt = kisaTarih(n.tarih) + ' · ' + denemeNet(n).toFixed(2).replace('.', ',') + ' net'; }
      else { baslik = esc(M.K[n.konu] ? M.K[n.konu].ad : n.konu); alt = kisaTarih(n.tarih) + ' · ' + n.d + 'D ' + n.y + 'Y ' + n.b + 'B'; }
      h += '<div class="kayit"><span class="nokta" style="width:9px;height:9px;border-radius:50%;background:' + (n.tur === 'deneme' ? 'var(--murekkep)' : renk(M.K[n.konu] && M.K[n.konu].ders)) + '"></span><span class="ka">' + baslik + '<small>' + alt + '</small></span><button class="sil" data-a="netSil" data-id="' + n.id + '" aria-label="Sil">×</button></div>';
    });
    h += '</div></div>';
    el.innerHTML = h; halkalariCanlandir(el);
  }

  function cizgiGrafik(v) {
    var W = 320, H = 130, maxV = Math.max(20, Math.ceil(Math.max.apply(null, v.map(function (x) { return x.v; })) / 10) * 10 + 5), n = v.length;
    var xs = function (i) { return n === 1 ? W / 2 : 16 + i * (W - 32) / (n - 1); }, ys = function (y) { return H - 18 - (Math.max(0, y) / maxV) * (H - 34); };
    var yol = v.map(function (p, i) { return (i ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + ys(p.v).toFixed(1); }).join(' ');
    var alan = yol + ' L' + xs(n - 1) + ' ' + (H - 18) + ' L' + xs(0) + ' ' + (H - 18) + ' Z';
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '"><path class="alan" d="' + alan + '"/><path class="cizgi" d="' + yol + '"/>';
    v.forEach(function (p, i) { s += '<circle class="nokta" cx="' + xs(i) + '" cy="' + ys(p.v) + '" r="4.5"/>'; if (i === n - 1 || n <= 6) s += '<text x="' + xs(i) + '" y="' + (ys(p.v) - 10) + '" text-anchor="middle" style="font-weight:700;fill:var(--murekkep)">' + p.v.toFixed(1).replace('.', ',') + '</text>'; if (n <= 8 || i % Math.ceil(n / 6) === 0) s += '<text x="' + xs(i) + '" y="' + (H - 2) + '" text-anchor="middle">' + esc(p.e) + '</text>'; });
    return s + '</svg>';
  }

  /* ================= NET GİRİŞ SAYFALARI ================= */
  function stepper(ad, deger, max) {
    return '<div class="stepper" data-st="' + ad + '"><button data-a="st" data-y="-1">−</button><input type="number" inputmode="numeric" min="0" max="' + (max || 200) + '" value="' + deger + '" data-alan="' + ad + '"><button data-a="st" data-y="1">+</button></div>';
  }
  var netForm = null;
  function konuTestAc(kid, soru, birimId) {
    var sabit = !!(kid && M.K[kid]);
    var d0 = sabit ? M.K[kid].ders : (sonDers() || 'mat');
    netForm = { tur: 'konu', ders: d0, konu: sabit ? kid : null, birim: birimId || null, toplam: Math.max(1, +soru || 10), y: 0, b: 0, sabit: sabit, degis: false };
    konuTestCiz();
  }

  function sonDers() { var n = S.netler.filter(function (x) { return x.tur === 'konu' && M.K[x.konu]; }).pop(); return n ? M.K[n.konu].ders : null; }
  function konuTestCiz() {
    var f = netForm, h = '<h2>Test sonucu</h2>';
    var konular = Object.keys(M.K).filter(function (k) { return M.K[k].ders === f.ders && M.K[k].tur !== 'giris'; });
    konular.sort(function (a, b) { var ia = M.konuIlerleme(S, a).n > 0 ? 0 : 1, ib = M.konuIlerleme(S, b).n > 0 ? 0 : 1; return ia - ib; });
    if (!f.konu || M.K[f.konu].ders !== f.ders) f.konu = konular[0];
    if (f.sabit && !f.degis) {
      h += '<div class="konu-baslik"><span class="nokta" style="background:' + renk(f.ders) + '"></span><div style="flex:1;min-width:0"><b>' + esc(M.K[f.konu].ad) + '</b><small>' + esc(M.DERS[f.ders].ad) + '</small></div><button class="mini" data-a="nfDegis">Değiştir</button></div>';
    } else {
      h += '<div class="alan-et">Ders</div><div class="secim kaydir">' + window.DERSLER.map(function (d) { return '<button class="chip ' + (f.ders === d.id ? 'secili' : '') + '" data-a="nfDers" data-v="' + d.id + '">' + d.kisa + '</button>'; }).join('') + '</div>';
      h += '<div class="alan-et">Konu</div><select class="sec" data-a="nfKonu">' + konular.map(function (k) { return '<option value="' + k + '" ' + (k === f.konu ? 'selected' : '') + '>' + esc(M.K[k].ad) + (M.konuIlerleme(S, k).n ? '' : ' (henüz başlanmadı)') + '</option>'; }).join('') + '</select>';
    }
    h += '<div class="alan-et">Kaç soru çözdün?</div><div class="secim kaydir">' + [10, 15, 20, 25, 30, 40].map(function (n) { return '<button class="chip ' + (f.toplam === n ? 'secili' : '') + '" data-a="nfSoru" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div>';
    h += '<div class="adim"><span class="ae">Soru sayısı</span>' + stepper('toplam', f.toplam) + '</div>';
    h += '<div class="adim"><span class="ae" style="color:var(--uyari)">Yanlış</span>' + stepper('y', f.y || 0) + '</div>';
    h += '<div class="adim"><span class="ae">Boş<small>işaretlemediğin</small></span>' + stepper('b', f.b || 0) + '</div>';
    h += '<div class="net-ozet" id="nfOzet"></div>';
    h += '<button class="btn ana tam" id="nfKaydetBtn" data-a="nfKaydet">Kaydet</button>';
    sheetAc(h);
    nfOzet();
  }

  function nfDegerler() {
    var g = function (a) { var i = $('.sheet input[data-alan="' + a + '"]'); return i ? Math.max(0, parseInt(i.value, 10) || 0) : 0; };
    var toplam = g('toplam'), y = g('y'), b = g('b');
    return { toplam: toplam, y: y, b: b, d: Math.max(0, toplam - y - b) };
  }

  function nfOzet() {
    var v = nfDegerler(), net = v.d - v.y / window.SINAV.yanlisOrani;
    var o = $('#nfOzet'); if (!o) return;
    var uyari = v.y + v.b > v.toplam;
    o.innerHTML = '<div><b class="num" style="color:var(--iyi)">' + (uyari ? '—' : v.d) + '</b><small>Doğru</small></div><div><b class="num">' + (uyari ? '—' : net.toFixed(2).replace('.', ',')) + '</b><small>Net</small></div><div><b class="num">' + (v.toplam && !uyari ? '%' + yuzde(v.d / v.toplam) : '—') + '</b><small>Başarı</small></div>' +
      (uyari ? '<div style="flex-basis:100%;color:var(--uyari);font-size:13px">Yanlış + boş, soru sayısından fazla olamaz</div>' : '');
    o.style.flexWrap = 'wrap';
    var btn = $('#nfKaydetBtn'); if (btn) btn.textContent = uyari ? 'Kaydet' : 'Kaydet · ' + v.d + ' doğru, ' + v.y + ' yanlış';
  }

  var kayitKilidi = 0;
  function nfKaydet() {
    var v = nfDegerler(), f = netForm;
    if (Date.now() - kayitKilidi < 1500) return;
    if (!v.toplam) { toast('Soru sayısını gir'); return; }
    if (v.y + v.b > v.toplam) { toast('Yanlış + boş, soru sayısını geçemez'); return; }
    if (!v.d && !v.y) { toast('Hepsi boş görünüyor. Yanlış ya da boş sayısını kontrol et.'); return; }
    var son = S.netler[S.netler.length - 1];
    if (son && son.tur === 'konu' && son.konu === f.konu && son.tarih === BUGUN && son.d === v.d && son.y === v.y && son.b === v.b && Date.now() - (son.ts || 0) < 10 * 60000) {
      toast('Bu sonuç az önce kaydedildi'); sheetKapat(); return;
    }
    kayitKilidi = Date.now();
    S.netler.push({ id: 'n' + Date.now().toString(36), tur: 'konu', tarih: BUGUN, konu: f.konu, d: v.d, y: v.y, b: v.b, ts: Date.now() });
    if (f.birim) S.soru[f.birim] = BUGUN;
    degisti(); sheetKapat();
    var oran = v.d / v.toplam;
    toast(oran >= .8 ? 'Kaydedildi. %' + yuzde(oran) + ' — çok iyi!' : oran >= .5 ? 'Kaydedildi. %' + yuzde(oran) + ', sağlam gidiyor.' : 'Kaydedildi. Bu konuyu birkaç gün sonra kısa bir tekrarla güçlendireceğiz.');
    renderAktif(); setTimeout(kutlamaKontrol, 500);
  }

  var denemeForm = null;
  function denemeGirAc(ogeId) {
    denemeForm = { oge: ogeId || null, yk: {} };
    var h = '<h2>Deneme sonucu</h2><p class="alt-yazi" style="margin-top:-6px">Her ders için doğru ve yanlış sayısını yaz; çözmediğin dersi boş bırak. Klavye kendiliğinden sonraki kutuya geçer.</p>';
    h += '<div class="d-tablo"><div class="d-bas"><span></span><span style="color:var(--iyi)">Doğru</span><span style="color:var(--uyari)">Yanlış</span></div>';
    window.DERSLER.forEach(function (d) {
      h += '<div class="d-satir"><span class="de"><i style="background:' + d.renk + '"></i>' + d.kisa + '<small>' + d.soru + ' soru</small></span>' +
        '<input class="d-giris" type="number" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" min="0" max="' + d.soru + '" data-dg="' + d.id + '_d" placeholder="–" aria-label="' + d.kisa + ' doğru">' +
        '<input class="d-giris" type="number" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" min="0" max="' + d.soru + '" data-dg="' + d.id + '_y" placeholder="–" aria-label="' + d.kisa + ' yanlış"></div>';
    });
    h += '</div><div class="net-ozet" id="dOzet"></div><div id="dYanlis"></div><button class="btn ana tam" data-a="denemeKaydet">Kaydet</button>';
    sheetAc(h); dOzet();
  }

  function dDegerler() {
    var o = {};
    window.DERSLER.forEach(function (d) {
      var di = $('.sheet input[data-dg="' + d.id + '_d"]'), yi = $('.sheet input[data-dg="' + d.id + '_y"]');
      if (!di || (di.value === '' && yi.value === '')) return;
      var dd = Math.min(d.soru, Math.max(0, parseInt(di.value, 10) || 0)), yy = Math.min(d.soru - dd, Math.max(0, parseInt(yi.value, 10) || 0));
      o[d.id] = { d: dd, y: yy, b: d.soru - dd - yy };
    });
    return o;
  }

  var dYanlisAnahtar = '';
  function dOzet() {
    var el = $('#dOzet'); if (!el) return;
    var v = dDegerler(), d = 0, y = 0, n = 0;
    Object.keys(v).forEach(function (k) { d += v[k].d; y += v[k].y; n += v[k].d + v[k].y + v[k].b; });
    el.innerHTML = '<div><b class="num">' + d + '</b><small>Doğru</small></div><div><b class="num">' + y + '</b><small>Yanlış</small></div><div><b class="num">' + (d - y / window.SINAV.yanlisOrani).toFixed(2).replace('.', ',') + '</b><small>Net / ' + (n || 80) + '</small></div>';
    // yanlış yapılan derslerin konuları
    var dersler = window.DERSLER.filter(function (dd) { return v[dd.id] && v[dd.id].y > 0; });
    var anahtar = dersler.map(function (dd) { return dd.id; }).join(',');
    if (anahtar === dYanlisAnahtar) return;
    dYanlisAnahtar = anahtar;
    var h = '';
    if (dersler.length) {
      h += '<div class="alan-et">Yanlış yaptığın konular <span style="font-weight:400">(isteğe bağlı, dokunarak seç)</span></div>';
      dersler.forEach(function (dd) {
        var konular = Object.keys(M.K).filter(function (k) { return M.K[k].ders === dd.id && M.K[k].tur === 'konu'; });
        var baslanan = konular.filter(function (k) { return M.konuIlerleme(S, k).n > 0; });
        (baslanan.length ? baslanan : konular).length;
        h += '<div class="yk-ders"><span style="color:' + dd.renk + '">●</span> ' + dd.kisa + '</div><div class="secim yk">' + (baslanan.length ? baslanan : konular).map(function (k) {
          return '<button class="chip ' + (denemeForm.yk[k] ? 'secili' : '') + '" data-a="dYk" data-v="' + k + '">' + esc(M.K[k].ad) + '</button>';
        }).join('') + '</div>';
      });
    }
    $('#dYanlis').innerHTML = h;
  }

  function denemeKaydet() {
    if (Date.now() - kayitKilidi < 1500) return;
    var v = dDegerler();
    var top = 0; Object.keys(v).forEach(function (k) { top += v[k].d + v[k].y; });
    if (!top) { toast('En az bir ders için sonuç gir'); return; }
    kayitKilidi = Date.now();
    var yk = Object.keys(denemeForm.yk || {}).filter(function (k) { return denemeForm.yk[k] && v[M.K[k].ders]; });
    S.netler.push({ id: 'n' + Date.now().toString(36), tur: 'deneme', tarih: BUGUN, dersler: v, yanlisKonular: yk, ts: Date.now() });
    if (denemeForm && denemeForm.oge) S.ekstra[denemeForm.oge] = BUGUN;
    dYanlisAnahtar = '';
    degisti(); sheetKapat(); konfeti(90);
    toast('Deneme kaydedildi. Şimdi yanlışlarına bakma zamanı — en değerli kısım orası.');
    renderAktif(); setTimeout(kutlamaKontrol, 600);
  }

  function denemeBasla(id) {
    var D = window.DENEME_ONCESI;
    var h = '<h2>' + esc(D.baslik) + '</h2><p class="alt-yazi" style="margin-top:-4px">' + esc(D.aciklama) + '</p><textarea class="yaz birak" id="kafa" placeholder="Aklımdan geçenler…"></textarea>' +
      '<p style="font-family:var(--serif);font-size:16.5px;margin:14px 2px">' + esc(D.heyecan) + '</p>' +
      '<div class="satir"><button class="btn ana" style="flex:1" data-a="biraktim" data-id="' + id + '">Bıraktım</button><button class="btn ince" data-a="denemeGir" data-id="' + id + '">Sonucu gir</button></div>';
    sheetAc(h);
  }

  /* Mini mola */
  var molaZamanlayici = null;
  function molaAc() {
    var Mo = window.MOLA;
    sheetAc('<h2 style="text-align:center">' + esc(Mo.baslik) + '</h2><div class="nefes" id="nefes"><div class="halo"></div><div class="daire"></div><div class="say" id="nefesSay">60</div></div><div class="nefes-yazi" id="nefesYazi">Hazır olduğunda başla</div><button class="btn ana tam" data-a="molaBasla">Başla</button>');
  }
  function molaBasla(btn) {
    var n = $('#nefes'); if (!n) return;
    btn.style.display = 'none'; n.classList.add('calis');
    var bas = Date.now(), A = window.MOLA.adimlar;
    if (molaZamanlayici) clearInterval(molaZamanlayici);
    molaZamanlayici = setInterval(function () {
      var g = (Date.now() - bas) / 1000, kalan = Math.max(0, 60 - Math.floor(g)), faz = g % 10;
      var y = $('#nefesYazi'), s = $('#nefesSay'); if (!y) { clearInterval(molaZamanlayici); return; }
      s.textContent = kalan;
      y.textContent = faz < 4 ? A[0] : faz < 5 ? A[1] : A[2];
      if (kalan <= 0) { clearInterval(molaZamanlayici); molaZamanlayici = null; n.classList.remove('calis'); y.textContent = window.MOLA.bitis; s.textContent = '✓'; }
    }, 200);
  }

  /* ================= RAPOR ================= */
  function rapor() {
    var L = [], SN = window.SINAV, f = M.faz(BUGUN), GKISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    L.push('# AGS HAZIRLIK RAPORU — ' + window.ISIM + ' (rehber sürüm ' + SURUM + ')');
    L.push('Rapor tarihi: ' + uzunTarih(BUGUN) + ' · Sınav: ' + kisaTarih(SN.tarih) + ' 2027 (' + T.fark(BUGUN, SN.tarih) + ' gün kaldı) · Dönem: ' + (f ? f.ad : '-') + ' · Konu bitiş hedefi: ' + kisaTarih(window.HEDEF_BITIS));
    L.push('');
    L.push('Bu bir öğretmen adayının MEB-AGS hazırlık verisidir. Sınav 80 soru: Sözel 15, Sayısal 15, Tarih 6, Türkiye Coğrafyası 6, Eğitim Bilimleri ve TMES 30, Mevzuat 8. 4 yanlış 1 doğruyu götürür. Aday vardiyalı işte çalışıyor (15 Ocak\'a kadar çift vardiya, Pazartesi boş günü); matematik ve eğitim bilimlerinde ön bilgisi az. Lütfen aşağıdaki verilere göre: (1) konu bazında eksik analizi, (2) en çok puan kazandıracak 5 öncelik, (3) önümüzdeki 2 hafta için somut öneriler, (4) çalışma temposu ve düzeni hakkında yorum, (5) gerçekçi ve motive edici kısa bir değerlendirme yaz.');
    L.push('');
    var h = M.haftaDk(S, BUGUN), z = M.zincir(S, BUGUN);
    L.push('## Genel');
    L.push('- Toplam video ilerlemesi: %' + yuzde(M.ilerleme(S)) + ' (' + Object.keys(S.izlendi).filter(function (k) { return M.U[k]; }).length + '/' + M.TUM.length + ' ders)');
    L.push('- Bu hafta: ' + h.bu + ' dk · geçen hafta: ' + h.onceki + ' dk · aralıksız gün: ' + z);
    L.push('- Günlük ortalama çalışma: son 7 gün ' + Math.round(M.tempoOrt(S, BUGUN, 7)) + ' dk · son 14 gün ' + Math.round(M.tempoOrt(S, BUGUN, 14)) + ' dk · son 28 gün ' + Math.round(M.tempoOrt(S, BUGUN, 28)) + ' dk');
    L.push('- Toplam çözülen soru (girilen): ' + M.toplamSoru(S));
    var son4 = [], soru4 = [];
    for (var w = 3; w >= 0; w--) { var hh = M.haftaDk(S, T.ekle(BUGUN, -7 * w)); son4.push(hh.bu); soru4.push(M.soruAraligi(S, hh.pzt, T.ekle(hh.pzt, 6))); }
    L.push('- Son 4 haftanın dakikaları: ' + son4.join(' → '));
    L.push('- Son 4 haftada girilen soru: ' + soru4.join(' → '));
    var ruh = { iyi: 0, orta: 0, yorgun: 0 }; Object.keys(S.ruh).forEach(function (k) { if (T.fark(k, BUGUN) <= 14 && ruh[S.ruh[k]] != null) ruh[S.ruh[k]]++; });
    L.push('- Son 14 günde "Yorgunum" seçilen gün: ' + ruh.yorgun);
    L.push('');
    var u = M.uyum(S, BUGUN), tb = M.tempoBitis(S, BUGUN);
    L.push('## Plan uyumu (' + kisaTarih(u.hedef) + ' konu bitiş hedefine göre)');
    L.push('- Bugüne kadar planlanan: %' + yuzde(u.ideal) + ' · gerçekleşen: %' + yuzde(u.genel.oran) + ' · ' + (u.genel.bitti ? 'bitti' : u.genel.gun > 0 ? u.genel.gun + ' gün geride' : (-u.genel.gun) + ' gün önde'));
    L.push('- Ders ders: ' + u.dersler.map(function (d) { return M.DERS[d.id].kisa + ' ' + (d.bitti ? 'bitti' : d.gun > 0 ? d.gun + ' gün geride' : d.gun < 0 ? (-d.gun) + ' gün önde' : 'planda'); }).join(' · '));
    L.push('- Kalan konu işi (video + soru): ' + Math.round(u.kalanDk / 60) + ' saat · hedefe ' + u.kalanGun + ' gün · gereken ortalama: günde ' + u.gerekliDk + ' dk');
    L.push('- Son 14 günün temposu sürerse konu videoları: ' + (tb ? kisaTarih(tb.tarih) + ' ' + tb.tarih.slice(0, 4) + ' (günde ' + tb.ort + ' dk)' : 'hesaplanamadı (yeterli çalışma kaydı yok)'));
    L.push('');
    L.push('## Çalışma düzeni (son 28 gün)');
    var gunTop = [0, 0, 0, 0, 0, 0, 0], gunSay = [0, 0, 0, 0, 0, 0, 0];
    for (var i = 1; i <= 28; i++) { var d = T.ekle(BUGUN, -i); if (d < S.kurulum) break; var g = T.gunNo(d); gunTop[g] += S.aktivite[d] || 0; gunSay[g]++; }
    L.push('- Haftanın gününe göre ortalama dk: ' + [1, 2, 3, 4, 5, 6, 0].map(function (g) { return GKISA[g] + ' ' + (gunSay[g] ? Math.round(gunTop[g] / gunSay[g]) : '-'); }).join(' · '));
    var dd28 = M.dersDakika(S, T.ekle(BUGUN, -28), BUGUN);
    L.push('- Ders başına dakika: ' + window.DERSLER.map(function (d) { return d.kisa + ' ' + Math.round(dd28[d.id] || 0); }).join(' · ') + (dd28.deneme ? ' · Deneme ' + Math.round(dd28.deneme) : ''));
    var pk = { video: [0, 0], tekrar: [0, 0], soru: [0, 0], deneme: [0, 0] };
    for (var j = 1; j <= 14; j++) {
      var gp = S.paketler[T.ekle(BUGUN, -j)]; if (!gp) continue;
      tumOgeler(gp).forEach(function (o) { var t = o.tip === 'video' ? 'video' : o.tip === 'tekrar' ? 'tekrar' : o.tip === 'deneme' ? 'deneme' : 'soru'; pk[t][0]++; if (ogeBitti(o)) pk[t][1]++; });
    }
    L.push('- Son 14 günde paket tamamlama (yapılan/planlanan): video ' + pk.video[1] + '/' + pk.video[0] + ' · kısa tekrar ' + pk.tekrar[1] + '/' + pk.tekrar[0] + ' · soru çalışması ' + pk.soru[1] + '/' + pk.soru[0] + ' · deneme ' + pk.deneme[1] + '/' + pk.deneme[0]);
    L.push('');
    L.push('## Dersler');
    window.DERSLER.forEach(function (d) {
      var p = M.dersIlerleme(S, d.id), b = dersBasari(d.id), b30 = dersBasari(d.id, 30), y = 0, bs = 0, t = 0, son = '';
      S.netler.forEach(function (n) { if (n.tur === 'konu' && M.K[n.konu] && M.K[n.konu].ders === d.id) { y += n.y; bs += n.b; t += n.d + n.y + n.b; if (n.tarih > son) son = n.tarih; } });
      Object.keys(S.izlendi).forEach(function (id) { if (M.U[id] && M.U[id].ders === d.id && S.izlendi[id] > son) son = S.izlendi[id]; });
      L.push('- ' + d.ad + ' (' + d.soru + ' soru): video %' + yuzde(p.oran) + ' · başarı ' + (b.o === null ? '-' : '%' + yuzde(b.o) + ' (' + b.t + ' soru)') + (t ? ' · yanlış %' + yuzde(y / t) + ' · boş %' + yuzde(bs / t) : '') + ' · son 30 gün ' + (b30.o === null ? '-' : '%' + yuzde(b30.o)) + ' · son çalışma: ' + (son ? kisaTarih(son) + ' (' + T.fark(son, BUGUN) + ' gün önce)' : 'hiç'));
    });
    L.push('');
    L.push('## Konu bazında (konu | video | çözülen | D/Y/B | başarı | net | ilk→son test | denemede yanlış | test geçmişi)');
    var testsiz = [];
    window.DERSLER.forEach(function (d) {
      L.push('### ' + d.ad);
      Object.keys(M.K).filter(function (k) { return M.K[k].ders === d.id && M.K[k].tur !== 'giris'; }).forEach(function (kid) {
        var ki = M.konuIlerleme(S, kid), ist = M.konuIstat(S, kid);
        if (!ki.n && !ist.top && !ist.denemeYanlis) return;
        if (ki.n === ki.top && !ist.top && M.K[kid].tur === 'konu') testsiz.push(M.K[kid].ad);
        var l = ist.liste, ilkSon = '-';
        if (l.length >= 2) { var a = l[0], z2 = l[l.length - 1], ta = a.d + a.y + a.b, tz = z2.d + z2.y + z2.b; ilkSon = '%' + (ta ? yuzde(a.d / ta) : 0) + '→%' + (tz ? yuzde(z2.d / tz) : 0); }
        var gecmis = l.map(function (n) { var t = n.d + n.y + n.b; return kisaTarih(n.tarih) + ':%' + (t ? yuzde(n.d / t) : 0) + '(' + t + ')'; }).join(', ');
        L.push('- ' + M.K[kid].ad + ' | ' + ki.n + '/' + ki.top + ' | ' + ist.top + ' | ' + ist.d + '/' + ist.y + '/' + ist.b + ' | ' + (ist.basari === null ? '-' : '%' + yuzde(ist.basari)) + ' | ' + (ist.top ? ist.net.toFixed(1) : '-') + ' | ' + ilkSon + ' | ' + (ist.denemeYanlis || 0) + ' | ' + (gecmis || '-'));
      });
    });
    var bas = Object.keys(M.K).filter(function (k) { return !M.konuIlerleme(S, k).n; }).length;
    L.push('(Henüz başlanmamış konu sayısı: ' + bas + ')');
    if (testsiz.length) L.push('Videosu bitmiş ama hiç test sonucu girilmemiş konular: ' + testsiz.join(', '));
    L.push('');
    var den = S.netler.filter(function (n) { return n.tur === 'deneme'; }).sort(function (a, b) { return a.tarih < b.tarih ? -1 : 1; });
    L.push('## Denemeler');
    if (!den.length) L.push('- Henüz deneme girilmedi.');
    den.forEach(function (n) {
      L.push('- ' + kisaTarih(n.tarih) + (n.kaynak ? ' (' + n.kaynak + ')' : '') + ': toplam ' + denemeNet(n).toFixed(2) + ' net · ' + window.DERSLER.map(function (d) { var x = (n.dersler || {})[d.id]; return d.kisa + ' ' + (x ? x.d + 'D/' + x.y + 'Y' : '-'); }).join(', ') +
        (n.yanlisKonular && n.yanlisKonular.length ? ' · yanlış konular: ' + n.yanlisKonular.map(function (k) { return M.K[k] ? M.K[k].ad : k; }).join(', ') : ''));
    });
    var pl = plan(); L.push(''); L.push('## Plan tahminleri (varsayılan sürelerle bitiş · hedef ' + kisaTarih(window.HEDEF_BITIS) + ')');
    window.DERSLER.forEach(function (d) { var x = dersBitis(pl, d.id); L.push('- ' + d.ad + ': ' + (x.bitti ? 'bitti' : x.tarih ? kisaTarih(x.tarih) + (x.tarih > window.HEDEF_BITIS ? ' (hedeften geç)' : '') : '-')); });
    if (S.temizlik1 && S.temizlik1.adet) { L.push(''); L.push('Not: Sürüm 2 güncellemesinde ' + S.temizlik1.adet + ' hatalı test kaydı (çift kayıt ya da doğru/yanlış girilmemiş) analizden çıkarıldı.'); }
    L.push(''); L.push('— Ari\'nin AGS Rehberi · Mert Hoca');
    return L.join('\n');
  }

  function paylasMetin(metin, baslik) {
    if (navigator.share) { navigator.share({ title: baslik, text: metin }).catch(function () {}); return; }
    kopyala(metin);
    window.open('https://wa.me/?text=' + encodeURIComponent(metin.slice(0, 3500)), '_blank');
  }
  function kopyala(metin) {
    var tamam = function () { toast('Panoya kopyalandı'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(tamam, function () { eskiKopya(metin); tamam(); });
    else { eskiKopya(metin); tamam(); }
  }
  function eskiKopya(t) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }

  /* ================= YEDEK ================= */
  function yedekMetni() { return JSON.stringify({ uygulama: 'ari-ags', surum: 1, tarih: BUGUN, durum: S }); }
  function yedekPaylas() {
    var ad = 'Ari-AGS-yedek-' + BUGUN + '.json', metin = yedekMetni();
    S.sonYedek = BUGUN; kaydet();
    try {
      var dosya = new File([metin], ad, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [dosya] })) { navigator.share({ files: [dosya], title: 'Ari AGS yedek' }).catch(function () {}); return; }
    } catch (e) {}
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([metin], { type: 'application/json' })); a.download = ad; document.body.appendChild(a); a.click(); a.remove();
    toast('Yedek dosyası indirildi');
  }
  function yedekYukle(metin) {
    try {
      var j = JSON.parse(metin);
      if (j.uygulama !== 'ari-ags' || !j.durum) throw 0;
      sor('Yedek yüklensin mi?', kisaTarih(j.tarih) + ' tarihli yedek, bu cihazdaki kayıtların yerini alacak.', { tamam: 'Yükle' }, function () {
        S = Object.assign(yeniDurum(), j.durum); degisti(); sheetKapat(); renderAktif(); toast('Yedek yüklendi ✓');
      });
    } catch (e) { toast('Bu dosya geçerli bir yedek değil'); }
  }
  function takvimLink() {
    if (/^https?:/.test(location.protocol) && window.self === window.top) return 'takvim.ics';
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(icsMetni());
  }
  function icsMetni() {
    var SN = window.SINAV, f = function (s) { return s.replace(/-/g, ''); };
    var ev = function (id, bas, bit, ad) { return ['BEGIN:VEVENT', 'UID:' + id + '@ari-ags', 'DTSTAMP:20261031T000000Z', 'DTSTART;VALUE=DATE:' + f(bas), 'DTEND;VALUE=DATE:' + f(T.ekle(bit, 1)), 'SUMMARY:' + ad,
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + ad, 'END:VALARM', 'END:VEVENT'].join('\r\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ari AGS Rehberi//TR', ev('basvuru', SN.basvuruBas, SN.basvuruBit, 'AGS başvuruları (ÖSYM AİS)'), ev('gec', SN.gecBasvuru, SN.gecBasvuru, 'AGS geç başvuru günü'),
      ev('sinav', SN.tarih, SN.tarih, 'MEB-AGS sınavı'), ev('sonuc', SN.sonuc, SN.sonuc, 'AGS sonuçları'), 'END:VCALENDAR'].join('\r\n');
  }

  /* ================= AYARLAR ================= */
  function ayarlarAc() {
    var g = S.ayar.gece || 'oto';
    var h = '<h2>Ayarlar</h2><div class="kart" style="padding:4px 14px">' +
      '<button class="ayar-satir" data-a="yedekPaylas">💾<span>Yedeği paylaş<small>WhatsApp, AirDrop ya da Dosyalar\'a kaydet. Diğer cihaza aktarmak için de bu.</small></span></button>' +
      '<label class="ayar-satir" style="cursor:pointer">📥<span style="flex:1">Yedekten yükle<small>Daha önce paylaştığın yedek dosyasını seç</small></span><input type="file" accept=".json,application/json" data-a="yedekDosya" style="display:none"></label>' +
      '<a class="ayar-satir" href="' + takvimLink() + '" download="AGS-takvim.ics" style="text-decoration:none">📅<span>Takvimime ekle<small>Başvuru, sınav ve sonuç tarihleri hatırlatmalı</small></span></a>' +
      '<button class="ayar-satir" data-a="raporGonder">📤<span>Raporu Mert Hoca\'ya gönder</span></button>' +
      ((S.temizlenen || []).length ? '<button class="ayar-satir" data-a="temizGeri">↩️<span>Temizlenen kayıtları geri getir<small>Güncellemede ayıklanan ' + S.temizlenen.length + ' hatalı test kaydı</small></span></button>' : '') + '</div>' +
      '<div class="alan-et">Gece modu</div><div class="segment"><button class="' + (g === 'oto' ? 'secili' : '') + '" data-a="gece" data-v="oto">Otomatik</button><button class="' + (g === 'acik' ? 'secili' : '') + '" data-a="gece" data-v="acik">Açık</button><button class="' + (g === 'kapali' ? 'secili' : '') + '" data-a="gece" data-v="kapali">Kapalı</button></div>' +
      '<p class="alt-yazi" style="font-size:13px">Otomatik: akşam 21.00\'den sonra ekran koyulaşır.</p>' +
      '<div class="kart duz" style="font-size:14px"><b>Ana ekrana ekleme (iPhone)</b><br>Safari\'de bu sayfayı aç → alttaki <b>Paylaş</b> (kare ve ok) → <b>Ana Ekrana Ekle</b>. Sonra hep o simgeden aç; kayıtlar orada tutulur.</div>' +
      '<p class="alt-yazi" style="font-size:12.5px;text-align:center;margin-top:18px">Ari\'nin AGS Rehberi · sürüm ' + SURUM + '<br>Mert Hoca tarafından, sevgiyle hazırlandı.</p>' +
      '<button class="btn tam" style="color:var(--uyari);margin-top:6px" data-a="sifirla">Her şeyi sıfırla</button>';
    sheetAc(h);
  }

  /* ================= YAZDIR ================= */
  function yazdir() {
    var pzt = T.ekle(haftaBasi(BUGUN), haftaKaydir * 7), h = '<div class="fil">Mert Hoca</div><h1>Ari\'nin haftalık planı</h1><div class="alt-yazi">' + kisaTarih(pzt) + ' – ' + kisaTarih(T.ekle(pzt, 6)) + ' · AGS\'ye ' + T.fark(pzt, window.SINAV.tarih) + ' gün</div><table>';
    for (var i = 0; i < 7; i++) {
      var s = T.ekle(pzt, i), og = gunOgeleri(s);
      h += '<tr><th>' + GUNLER[T.gunNo(s)] + '<br><small>' + kisaTarih(s) + '</small></th><td>' + (og.length ? grupla(og).map(function (x) { return '<div><span class="kutucuk"></span>' + esc(ogeKisa(x.o)) + (x.n > 1 ? ' (' + x.n + ' video)' : '') + '</div>'; }).join('') : (T.gunNo(s) === window.TATIL_GUNU ? 'Dinlenme' : '—')) + '</td></tr>';
    }
    $('#yazdir').innerHTML = h + '</table>';
    window.print();
  }

  /* ================= YÖNTEM (gizli) ================= */
  var filigranDokunma = [];
  $('#filigran').addEventListener('click', function () {
    var t = Date.now(); filigranDokunma = filigranDokunma.filter(function (x) { return t - x < 3000; }); filigranDokunma.push(t);
    if (filigranDokunma.length >= 5) { filigranDokunma = []; sheetAc('<div class="yontem">' + window.YONTEM_HTML + '</div>'); }
  });
  $('#filigran').style.pointerEvents = 'auto';

  /* ================= GİRİŞ (ilk açılış) ================= */
  function hosgeldin() {
    ortaAc('<div class="rozet-hex" style="width:90px;height:100px">' + hexSvg(0.62) + '</div><h2>Hoş geldin ' + esc(window.ISIM) + '</h2>' +
      '<p style="text-align:left">Bu rehber her gün sana ne yapacağını söyler; gerisini o düşünür.<br><br>• Her gün <b>kaç saatin olduğunu</b> seç, paketin ona göre hazırlansın.<br>• Videoyu izleyince <b>tikle</b>, soruları çözünce <b>sonucu gir</b>.<br>• Kaçırdığın gün olursa dert etme; plan kendini yeniden düzenler.</p>' +
      '<button class="btn bal tam" data-a="ortaKapat">Başlayalım</button>');
    modalAcik = true;
  }

  function yenilikler() {
    modalAcik = true;
    ortaAc('<div class="rozet-hex" style="width:80px;height:90px">' + hexSvg(0.8) + '</div><h2>Rehberin yenilendi</h2>' +
      '<p style="text-align:left;font-size:15px">• Artık her gün farklı bir sözel ders geliyor; <b>Tarih, Coğrafya, Eğitim ve Mevzuat</b> sırayla.<br>• <b>Pazartesi uzun çalışma günün</b>; deneme de Pazartesi.<br>• Soru hedeflerin arttı.<br>• Sonuç girmek tek dokunuş: sadece <b>yanlış ve boş</b> sayısı.<br>• <b>Takip</b> sekmesinde haftan ve hedefe uzaklığın.<br><br>Bütün ilerlemen yerinde. 🍯</p>' +
      '<button class="btn bal tam" data-a="yenilikKapat">Harika</button>');
  }

  /* ================= SEKME ================= */
  var aktif = 'bugun';
  function renderAktif() {
    ustYaz();
    if (aktif === 'bugun') renderBugun(); else if (aktif === 'plan') renderPlan(); else if (aktif === 'konular') renderKonular(); else renderNetler();
  }
  function sekme(ad) {
    aktif = ad; ilkCizim = true;
    var sy = $('#s-' + ad); if (sy) { sy.classList.add('canli-sayfa'); clearTimeout(sekme.z); sekme.z = setTimeout(function () { sy.classList.remove('canli-sayfa'); }, 1200); }
    $$('nav.alt button').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-sekme') === ad); });
    $$('.sayfa').forEach(function (s) { s.classList.toggle('aktif', s.id === 's-' + ad); });
    renderAktif(); window.scrollTo(0, 0);
  }
  $$('nav.alt button').forEach(function (b) { b.addEventListener('click', function () { sekme(b.getAttribute('data-sekme')); }); });

  /* ================= OLAYLAR ================= */
  function ogeBul(id) { return tumOgeler(S.paketler[BUGUN]).filter(function (o) { return o.id === id; })[0]; }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el) return;
    var a = el.getAttribute('data-a'), v = el.getAttribute('data-v'), id = el.getAttribute('data-id');
    if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type === 'file')) return;
    switch (a) {
      case 'tikla': {
        var o = ogeBul(id); if (!o) return;
        var yeni = !ogeBitti(o);
        ogeTamamla(o, yeni);
        el.classList.toggle('on', yeni); if (yeni) el.classList.add('pop');
        var satir = el.closest('.oge'); if (satir) satir.classList.toggle('bitti', yeni);
        setTimeout(renderBugun, yeni ? 650 : 50);
        break;
      }
      case 'videoTik': {
        var u = M.U[id]; var oo = { id: id, tip: 'video', dk: u.dk, konu: u.konu, ders: u.ders };
        var y2 = !S.izlendi[id]; ogeTamamla(oo, y2); el.classList.toggle('on', y2); if (y2) el.classList.add('pop');
        setTimeout(renderKonular, 500); break;
      }
      case 'soruGir': { var uu = M.U[id]; konuTestAc(uu.konu, uu.soru, id); break; }
      case 'konuTest': konuTestAc(el.getAttribute('data-konu'), el.getAttribute('data-soru')); break;
      case 'denemeGir': denemeGirAc(id || null); break;
      case 'denemeBasla': denemeBasla(id); break;
      case 'biraktim': { var k = $('#kafa'); if (k) { k.classList.add('ucur'); setTimeout(function () { k.value = ''; k.classList.remove('ucur'); k.placeholder = 'Bıraktın. Şimdi sadece sorular var. Başarılar 🤲'; }, 1400); } break; }
      case 'ruh': S.ruh[BUGUN] = v; degisti(); toast(window.MOOD[v]); renderBugun(); if (v === 'yorgun') setTimeout(function () { toast('İstersen önce 60 saniye nefes al.', 'Mola', molaAc); }, 3400); break;
      case 'sure': S.gunSure[BUGUN] = +v; if (S.ruh[BUGUN] === 'yorgun') delete S.ruh[BUGUN]; degisti(); renderBugun(); break;
      case 'yorgun': { var fz = M.faz(BUGUN); if (!fz) break; S.ruh[BUGUN] = 'yorgun'; S.gunSure[BUGUN] = fz.hafif; degisti(); toast(window.MOOD.yorgun); renderBugun(); setTimeout(function () { toast('İstersen önce 60 saniye nefes al.', 'Mola', molaAc); }, 3400); break; }
      case 'yenilikKapat': S.gorulenSurum = '2.0'; kaydet(); ortaKapat(); break;
      case 'temizGeri': sor('Kayıtlar geri gelsin mi?', 'Güncellemede ayıklanan ' + (S.temizlenen || []).length + ' kayıt yeniden analize katılır.', { tamam: 'Geri getir' }, function () { S.netler = S.netler.concat(S.temizlenen || []); S.temizlenen = []; degisti(); sheetKapat(); renderAktif(); toast('Geri getirildi'); }); break;
      case 'nfSoru': nfSakla(); netForm.toplam = +v; konuTestCiz(); break;
      case 'nfDegis': nfSakla(); netForm.degis = true; konuTestCiz(); break;
      case 'dYk': denemeForm.yk[v] = !denemeForm.yk[v]; el.classList.toggle('secili', !!denemeForm.yk[v]); break;
      case 'bonus': {
        var p = S.paketler[BUGUN], sim = M.simDurum(S);
        var mantikVar = tumOgeler(p).some(function (o) { return o.konu && M.K[o.konu] && M.K[o.konu].mantik && o.ders !== 'mat'; });
        var ek = M.gunPaketi(BUGUN, sim, 45, { durum: S, tatilYok: true }).ogeler.filter(function (o) { return (o.tip === 'video' || o.tip === 'calisma') && !(mantikVar && o.ders === 'mat'); });
        var var_ = {}; tumOgeler(p).forEach(function (o) { var_[o.id] = 1; });
        ek = ek.filter(function (o) { return !var_[o.id]; });
        if (!ek.length) { toast('Planlanacak yeni iş kalmadı, harikasın!'); break; }
        p.bonus = (p.bonus || []).concat(ek); degisti(); renderBugun(); toast('Pakete ' + ek.length + ' iş eklendi'); break;
      }
      case 'pazarCalis': S.pazarCalis[BUGUN] = true; degisti(); renderBugun(); break;
      case 'mola': molaAc(); break;
      case 'molaBasla': molaBasla(el); break;
      case 'sheetKapat': sheetKapat(); break;
      case 'ortaKapat': ortaKapat(); break;
      case 'bannerKapat': S.kapatilan[el.getAttribute('data-k')] = el.getAttribute('data-gun') ? BUGUN : true; kaydet(); renderBugun(); break;
      case 'basvurdum': S.basvurdu = true; kaydet(); konfeti(80); toast('Başvuru tamam! Bir adım daha 💪'); renderBugun(); break;
      case 'raporGonder': paylasMetin(rapor(), 'Ari AGS raporu'); S.kapatilan.yedek = BUGUN; kaydet(); break;
      case 'raporKopyala': kopyala(rapor()); break;
      case 'yedekPaylas': yedekPaylas(); break;
      case 'ayarlar': ayarlarAc(); break;
      case 'gece': S.ayar.gece = v; kaydet(); geceUygula(); ayarlarAc(); break;
      case 'sifirla': sor('Her şey silinsin mi?', 'Bütün ilerleme, netler ve notlar silinir. Emin isen kutuya SIFIRLA yaz.', { girdi: 'SIFIRLA', tamam: 'Sil', tehlike: true }, function (v) { if ((v || '').trim().toUpperCase() === 'SIFIRLA') { S = yeniDurum(); degisti(); sheetKapat(); renderAktif(); toast('Sıfırlandı'); } else toast('Silinmedi'); }); break;
      case 'sorTamam': { var cb = sorCb, g = $('#sorGirdi'), val = g ? g.value : ''; sorCb = null; ortaKapat(); if (cb) cb(val); break; }
      case 'sorIptal': sorCb = null; ortaKapat(); break;
      case 'planGor': planGorunum = v; renderPlan(); break;
      case 'hafta': haftaKaydir += +v; renderPlan(); break;
      case 'ay': ayKaydir += +v; aySecim = null; renderPlan(); break;
      case 'aySec': aySecim = aySecim === v ? null : v; renderPlan(); break;
      case 'yazdir': yazdir(); break;
      case 'dersAc': dersAcik = v; konuAcik = {}; renderKonular(); window.scrollTo(0, 0); break;
      case 'dersKapat': dersAcik = null; renderKonular(); window.scrollTo(0, 0); break;
      case 'konuAc': konuAcik[v] = !konuAcik[v]; el.parentNode.classList.toggle('acik', !!konuAcik[v]); break;
      case 'netSil': sor('Bu kayıt silinsin mi?', '', { tamam: 'Sil', tehlike: true }, function () { S.netler = S.netler.filter(function (n) { return n.id !== id; }); degisti(); renderNetler(); }); break;
      case 'st': {
        var st = el.closest('.stepper'), inp = st.querySelector('input'), mx = +inp.max || 200;
        inp.value = Math.max(0, Math.min(mx, (parseInt(inp.value, 10) || 0) + (+el.getAttribute('data-y'))));
        if (navigator.vibrate) navigator.vibrate(5);
        nfOzet(); dOzet(); break;
      }
      case 'nfDers': netForm.ders = v; netForm.konu = null; nfSakla(); konuTestCiz(); break;
      case 'nfKaydet': nfKaydet(); break;
      case 'denemeKaydet': denemeKaydet(); break;
    }
  });
  function nfSakla() { var v = nfDegerler(); netForm.toplam = v.toplam; netForm.y = v.y; netForm.b = v.b; }
  document.addEventListener('input', function (e) {
    if (e.target.closest('.sheet .stepper')) { nfOzet(); dOzet(); }
    if (e.target.classList.contains('d-giris')) {
      var t = e.target, mx = +t.max || 99;
      if (t.value !== '' && +t.value > mx) t.value = mx;
      dOzet();
      if (t.value !== '' && (t.value.length >= 2 || +t.value * 10 > mx)) {
        var hepsi = $$('.sheet .d-giris'), i = hepsi.indexOf(t);
        if (hepsi[i + 1]) hepsi[i + 1].focus();
      }
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-a') === 'nfKonu') netForm.konu = t.value;
    if (t.getAttribute('data-a') === 'yedekDosya' && t.files && t.files[0]) { var r = new FileReader(); r.onload = function () { yedekYukle(r.result); }; r.readAsText(t.files[0]); }
  });

  /* gün değişimi / uygulamaya geri dönüş */
  function tazele() {
    var b = bugun(); geceUygula();
    if (b !== BUGUN) { BUGUN = b; planCache = null; renderAktif(); setTimeout(kutlamaKontrol, 400); }
    else if (aktif === 'bugun') renderBugun();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tazele(); });
  setInterval(function () { geceUygula(); if (bugun() !== BUGUN) tazele(); }, 60000);

  /* ================= BAŞLAT ================= */
  geceUygula();
  kaydet();
  sekme('bugun');
  if (ilkAcilis) { hosgeldin(); S.gorulenSurum = '2.0'; kaydet(); }
  else if (yeniSurum) { yenilikler(); }
  setTimeout(kutlamaKontrol, 800);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && window.self === window.top) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();

