/* Ari'nin AGS Rehberi — PLANLAMA MOTORU  (sürüm 2)
   Ekran kodu içermez. Konu verisi (veri.js) + plan ayarları (plan.js) + Ari'nin durumu
   alınır, günlük paket ve ileriye dönük plan hesaplanır.
   Sürüm 2: sözel dersler dönüşümlü gelir, Pazartesi uzun gün, mantık + yeni matematik aynı güne düşmez,
   soru hedefleri arttı, 15 Mart hedefine göre plan uyumu ve gerçek tempo tahmini eklendi. */
(function (G) {
  'use strict';
  var GUN_MS = 86400000;

  /* ---------------- tarih yardımcıları ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function str(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function tarih(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function ekle(s, n) { var d = tarih(s); d.setDate(d.getDate() + n); return str(d); }
  function fark(a, b) { return Math.round((tarih(b) - tarih(a)) / GUN_MS); }
  function gunNo(s) { return tarih(s).getDay(); }
  function bugun() { return str(new Date()); }

  /* ---------------- indeksler ---------------- */
  var U = {}, K = {}, B = {}, DERS = {}, TUM = [], TOPLAM_SN = 0, MANTIK = {};

  function soruOrani(b) {
    var O = G.SORU_ORANI || {};
    if (O[b.id] != null) return O[b.id];
    if (O[b.ders] != null) return O[b.ders];
    return b.soruOrani || 0;
  }
  function soruDk(ders) { var D = G.SORU_DK || { mat: 1.5, diger: 1 }; return ders === 'mat' ? D.mat : D.diger; }

  function kur() {
    (G.MANTIK_KONULAR || []).forEach(function (k) { MANTIK[k] = 1; });
    (G.DERSLER || []).forEach(function (d) { DERS[d.id] = d; });
    var SN = G.SORU_SINIR || { min: 10, max: 40 };
    (G.BOLUMLER || []).forEach(function (b) {
      var oran = soruOrani(b);
      var bol = { id: b.id, ad: b.ad, ders: b.ders, hoca: b.hoca, hiz: b.hiz, soruOrani: oran, konular: [], birimler: [], sn: 0 };
      B[b.id] = bol;
      b.konular.forEach(function (k) {
        var kon = { id: k.id, ad: k.ad, zor: k.zor, tur: k.tur, bolum: b.id, ders: b.ders, mantik: !!MANTIK[k.id], birimler: [], sn: 0 };
        K[k.id] = kon; bol.konular.push(k.id);
        k.v.forEach(function (v) {
          var izle = v.sn / 60 / (b.hiz || 1);
          var soru = Math.round(izle * oran / soruDk(b.ders));
          var alt = k.tur === 'tekrar' ? Math.round(SN.min * 0.6) : SN.min;
          soru = Math.max(alt, Math.min(SN.max, soru));
          var u = {
            id: v.id, ad: v.ad, yt: v.yt, bas: v.bas || 0, sn: v.sn,
            konu: k.id, bolum: b.id, ders: b.ders, zor: k.zor, tur: k.tur, hiz: b.hiz || 1, mantik: !!MANTIK[k.id],
            izleDk: Math.max(1, Math.round(izle)), soru: soru,
            dk: Math.max(5, Math.round(izle + soru * soruDk(b.ders)))
          };
          U[u.id] = u; kon.birimler.push(u.id); bol.birimler.push(u.id); TUM.push(u.id);
          kon.sn += v.sn; bol.sn += v.sn; TOPLAM_SN += v.sn;
        });
      });
    });
  }

  function ytLink(u) {
    return 'https://www.youtube.com/watch?v=' + u.yt + (u.bas > 5 ? '&t=' + u.bas + 's' : '');
  }

  /* ---------------- dönem ---------------- */
  function faz(s) {
    var F = G.FAZLAR;
    for (var i = 0; i < F.length; i++) if (s >= F[i].bas && s <= F[i].bit) return F[i];
    if (s < F[0].bas) return F[0];
    return null; // sınav sonrası / sınav günü
  }
  function uzunGun(s) { return G.UZUN_GUN != null && gunNo(s) === G.UZUN_GUN; }
  function tatilGunu(s) { return G.TATIL_GUNU != null && gunNo(s) === G.TATIL_GUNU; }
  function gunVarsayilan(s, f) {
    f = f || faz(s); if (!f) return 0;
    return uzunGun(s) ? (f.uzun || f.varsayilan) : f.varsayilan;
  }

  function denemeTuru(s, f) {
    var D = G.DENEMELER; if (!f) return null;
    if (f.id === 1) return D.mini.indexOf(s) >= 0 ? 'mini' : null;
    if (f.id === 2) return gunNo(s) === D.haftalikFaz2 ? 'tam' : null;
    if (f.id === 3) return D.faz3Gunler.indexOf(gunNo(s)) >= 0 ? 'tam' : null;
    return null;
  }

  /* ---------------- durumdan simülasyon durumu ---------------- */
  function konuBitti(kid, izlendi) {
    var k = K[kid]; for (var i = 0; i < k.birimler.length; i++) if (!izlendi[k.birimler[i]]) return false; return true;
  }
  function konuBitisTarihi(kid, izlendi) {
    var k = K[kid], m = '';
    for (var i = 0; i < k.birimler.length; i++) { var t = izlendi[k.birimler[i]]; if (!t) return null; if (t > m) m = t; }
    return m;
  }

  // İstatistik: konu başına D/Y/B (deneme yanlış etiketleri ayrıca sayılır)
  function konuIstat(durum, kid) {
    var d = 0, y = 0, b = 0, liste = [], denemeYanlis = 0;
    (durum.netler || []).forEach(function (n) {
      if (n.tur === 'konu' && n.konu === kid) { d += n.d; y += n.y; b += n.b; liste.push(n); }
      else if (n.tur === 'deneme' && n.yanlisKonular && n.yanlisKonular.indexOf(kid) >= 0) denemeYanlis++;
    });
    var top = d + y + b;
    return { d: d, y: y, b: b, top: top, basari: top ? d / top : null, net: d - y / G.SINAV.yanlisOrani, liste: liste, denemeYanlis: denemeYanlis };
  }

  function simDurum(durum) {
    var iz = {}; Object.keys(durum.izlendi || {}).forEach(function (k) { iz[k] = durum.izlendi[k]; });
    var tekrarYapildi = {}; Object.keys(durum.tekrar || {}).forEach(function (k) { tekrarYapildi[k] = durum.tekrar[k]; });
    var ekstra = [];
    var sonDusuk = {};
    (durum.netler || []).forEach(function (n) {
      if (n.tur !== 'konu' || !K[n.konu]) return;
      var top = n.d + n.y + n.b;
      if (top >= 8 && n.d / top < G.ZAYIF_ESIK) sonDusuk[n.konu] = n.tarih;
    });
    Object.keys(sonDusuk).forEach(function (kid) {
      ekstra.push({ id: 't:' + kid + ':z' + sonDusuk[kid], konu: kid, vade: ekle(sonDusuk[kid], 3), aralik: 'z' });
    });
    return { izlendi: iz, tekrar: tekrarYapildi, ekstra: ekstra, ekYapildi: Object.assign({}, durum.ekstra || {}) };
  }

  function konuBitisleri(sim) {
    if (sim.kb) return sim.kb;
    sim.kb = {};
    Object.keys(K).forEach(function (kid) {
      if (K[kid].tur === 'tekrar' || K[kid].tur === 'giris') return;
      var bit = konuBitisTarihi(kid, sim.izlendi); if (bit) sim.kb[kid] = bit;
    });
    return sim.kb;
  }
  function vadesiGelenTekrarlar(sim, s) {
    var out = [], kb = konuBitisleri(sim);
    Object.keys(kb).forEach(function (kid) {
      var bit = kb[kid];
      G.TEKRAR_ARALIK.forEach(function (a) {
        var id = 't:' + kid + ':' + a;
        if (sim.tekrar[id]) return;
        var vade = ekle(bit, a);
        if (vade <= s) out.push({ id: id, konu: kid, vade: vade, aralik: a });
      });
    });
    sim.ekstra.forEach(function (e) { if (e.vade <= s && !sim.tekrar[e.id]) out.push(e); });
    out.sort(function (a, b) { return a.vade < b.vade ? -1 : a.vade > b.vade ? 1 : 0; });
    return out;
  }

  /* ---------------- SÖZEL DÖNGÜ ---------------- */
  function grupBirimleri(gid) {
    var g = (G.GRUPLAR || {})[gid], out = [];
    if (!g) return out;
    g.bolumler.forEach(function (bid) { if (B[bid]) out = out.concat(B[bid].birimler); });
    return out;
  }
  function grupKalanDk(gid, sim) {
    var t = 0; grupBirimleri(gid).forEach(function (id) { if (!sim.izlendi[id]) t += U[id].dk; }); return t;
  }
  function grupSon(gid, sim) {
    var m = ''; grupBirimleri(gid).forEach(function (id) { var t = sim.izlendi[id]; if (t && t > m) m = t; }); return m;
  }
  // Bugün hangi sözel dersler gelsin: kalan işi çok + uzun süredir dokunulmamış olan öne geçer, dün çalışılan sona kalır.
  function grupSec(dongu, sim, s, adet, haric) {
    var dun = ekle(s, -1), liste = [];
    dongu.forEach(function (g) {
      if (!G.GRUPLAR[g] || (haric && haric.indexOf(g) >= 0)) return;
      var k = grupKalanDk(g, sim); if (k <= 0) return;
      var son = grupSon(g, sim);
      var bekle = son ? Math.max(0, Math.min(21, fark(son, s))) : 21;
      var puan = (k + 300) * (bekle + 1);
      if (k < 150) puan *= 3; // bitmeye yakın dersi bitir
      liste.push({ g: g, puan: puan, dun: son === dun || son === s });
    });
    liste.sort(function (a, b) { return ((a.dun ? 1 : 0) - (b.dun ? 1 : 0)) || (b.puan - a.puan); });
    return liste.slice(0, adet).map(function (x) { return x.g; });
  }

  /* ---------------- GÜNLÜK PAKET ---------------- */
  // dk: o gün ayrılabilecek dakika. sec.tatilYok: dinlenme günü olsa da paket üret.
  function gunPaketi(s, sim, dk, sec) {
    sec = sec || {};
    var f = faz(s);
    var paket = { tarih: s, dk: dk, ogeler: [], faz: f ? f.id : null, uzun: uzunGun(s) };
    if (!f) { paket.bitti = true; return paket; }
    if (tatilGunu(s) && !sec.tatilYok) { paket.tatil = true; return paket; }

    var kalan = dk;
    var hafif = dk <= f.hafif + 5;
    var uzun = uzunGun(s);

    // Mantık günü: bugün seçilen sözel derslerden birinin sıradaki işi Sözel Mantık ise
    // o gün HİÇ matematik yok (yeni konu, tekrar, soru çalışması dahil). Süre sözel derslere geçer.
    var secilenGruplar = {};
    var mantikGunu = false;
    if (!hafif) f.slotlar.forEach(function (sl) {
      if (!sl.dongu) return;
      var gr = grupSec(sl.dongu, sim, s, uzun ? (sl.uzunAdet || sl.adet || 1) : (sl.adet || 1));
      secilenGruplar[sl.ad] = gr;
      gr.forEach(function (g) {
        var u = siradaki(G.GRUPLAR[g].bolumler, sim, {}, function () { return true; });
        if (u && u.mantik && u.ders !== 'mat') mantikGunu = true;
      });
    });
    // vadesi gelen bir Sözel Mantık tekrarı varsa da bugün mantık günüdür
    var vadeliHam = vadesiGelenTekrarlar(sim, s);
    if (vadeliHam.some(function (t) { return K[t.konu].mantik && K[t.konu].ders !== 'mat'; })) mantikGunu = true;
    paket.mantikGunu = mantikGunu;
    function matYasak(ders) { return mantikGunu && ders === 'mat'; }
    function mantikYasak(kid) { return !mantikGunu && K[kid].mantik && K[kid].ders !== 'mat'; }

    // 1) deneme
    var dt = denemeTuru(s, f);
    if (dt && !hafif) {
      var ddk = dt === 'mini' ? G.DENEMELER.miniDk : G.DENEMELER.tamDk;
      paket.ogeler.push({ id: 'd:' + s, tip: 'deneme', tur: dt, dk: ddk, soru: dt === 'mini' ? 40 : 80 });
      kalan -= ddk;
    }

    // 2) tekrarlar
    function sozMantik(t) { return K[t.konu].mantik && K[t.konu].ders !== 'mat'; }
    // mantık gününde bekleyen bütün Sözel Mantık tekrarları (en çok 3) birlikte yapılır ki matematiksiz gün sayısı az olsun
    var vadeli = vadeliHam.filter(function (t) { return !matYasak(K[t.konu].ders); });
    vadeli = vadeli.filter(sozMantik).slice(0, 3).concat(vadeli.filter(function (t) { return !sozMantik(t); }));
    var mantikTekrarSay = vadeli.filter(sozMantik).length;
    var tekrarButce = hafif ? dk : Math.max(G.TEKRAR_DK, Math.round(dk * f.tekrarPay));
    var tk = 0;
    for (var i = 0; i < vadeli.length; i++) {
      var tdk = K[vadeli[i].konu].ders === 'mat' ? G.TEKRAR_DK + 5 : G.TEKRAR_DK;
      if (i >= mantikTekrarSay && (tk + tdk > tekrarButce + 5 || kalan - tdk < 0 && tk > 0)) break;
      var t = vadeli[i];
      paket.ogeler.push({ id: t.id, tip: 'tekrar', konu: t.konu, aralik: t.aralik, dk: tdk, ders: K[t.konu].ders, soru: G.TEKRAR_SORU });
      tk += tdk; kalan -= tdk;
      if (hafif && tk >= dk - 5) break;
    }
    if (hafif) {
      if (!tk) { // tekrar yoksa en kısa ve kolay sıradaki dersi ver
        var aday = null;
        f.slotlar.forEach(function (sl) {
          var kuyruk = sl.kuyruk || [];
          if (sl.dongu) grupSec(sl.dongu, sim, s, 1).forEach(function (g) { kuyruk = G.GRUPLAR[g].bolumler; });
          var u = siradaki(kuyruk, sim, {}, function (x) { return !matYasak(x.ders) && !(x.mantik && x.ders !== 'mat' && paket.ogeler.length); });
          if (u && (!aday || (u.zor < aday.zor) || (u.zor === aday.zor && u.dk < aday.dk))) aday = u;
        });
        if (aday) { paket.ogeler.push(videoOge(aday, 'Hafif gün')); }
      }
      return paket;
    }

    if (kalan < 15) return paket;

    // 3) hatlar (döngü hatları o günün derslerine açılır)
    var claimed = {};
    var gunIndeks = fark(f.bas, s);
    var slots = [], donguSl = null, secilen = [];
    var matPay = 0, sozelPay = 0;
    f.slotlar.forEach(function (sl) {
      var mat = sl.kuyruk && (sl.kuyruk.indexOf('mat0') >= 0 || sl.kuyruk.indexOf('mat') >= 0);
      if (mantikGunu && mat) matPay += sl.pay; else if (sl.dongu) sozelPay += sl.pay;
    });
    f.slotlar.forEach(function (sl) {
      var mat = sl.kuyruk && (sl.kuyruk.indexOf('mat0') >= 0 || sl.kuyruk.indexOf('mat') >= 0);
      if (mantikGunu && mat) return;
      var pay = sl.pay + (sl.dongu && sozelPay ? matPay * sl.pay / sozelPay : 0);
      var butce = kalan * pay;
      if (sl.dongu) {
        donguSl = sl;
        var gruplar = secilenGruplar[sl.ad] || [];
        secilen = secilen.concat(gruplar);
        if (!gruplar.length) { slots.push({ sl: { ad: sl.ad, kuyruk: [] }, butce: butce, kullan: 0 }); return; }
        gruplar.forEach(function (g) {
          slots.push({ sl: { ad: G.GRUPLAR[g].ad, kuyruk: G.GRUPLAR[g].bolumler, grup: g }, butce: butce / gruplar.length, kullan: 0 });
        });
      } else slots.push({ sl: sl, butce: butce, kullan: 0 });
    });
    var sira = slots.slice();
    if (gunIndeks % 2 === 1) sira.reverse();
    var zorKonu = null;     // gün içinde izin verilen tek zor konu
    var matYeni = false;    // bugün yeni matematik videosu var mı
    var sozelMantik = false;// bugün sözel mantık var mı
    var soruGunuVar = false;

    function uygun(u) {
      if (u.zor >= 3 && zorKonu && u.konu !== zorKonu) return false;
      if (u.ders === 'mat' && (mantikGunu || sozelMantik)) return false;
      if (u.mantik && u.ders !== 'mat' && (!mantikGunu || matYeni)) return false;
      return true;
    }

    function doldur(slot, limit) {
      var kuyruk = slot.sl.kuyruk;
      var ilk = slot.kullan === 0;
      while (slot.kullan < limit) {
        var u = siradaki(kuyruk, sim, claimed, uygun);
        if (!u) {
          // matematik hattı bugün yeni konu alamıyorsa: bitmiş konulardan soru günü
          var bas = siradaki(kuyruk, sim, claimed, function () { return true; });
          if (bas && ilk && !soruGunuVar && !mantikGunu && kuyruk.indexOf('mat0') >= 0 && izlenmisMat(sim)) {
            var sdk = Math.max(25, Math.round(limit));
            paket.ogeler.push({ id: 's:' + s, tip: 'sorugunu', ders: 'mat', dk: sdk, soru: Math.round(sdk / soruDk('mat')), konular: sonMatKonular(sim), neden: sozelMantik ? 'mantik' : 'zor' });
            slot.kullan += sdk; soruGunuVar = true;
          }
          return;
        }
        if (!ilk && slot.kullan + u.dk > limit * 1.1) return;
        if (ilk && u.dk > limit * 2.2 && limit < 30) return;
        paket.ogeler.push(videoOge(u, slot.sl.ad));
        claimed[u.id] = 1; slot.kullan += u.dk; ilk = false;
        if (u.zor >= 3 && !zorKonu) zorKonu = u.konu;
        if (u.ders === 'mat') matYeni = true;
        if (u.mantik && u.ders !== 'mat') sozelMantik = true;
      }
    }
    sira.forEach(function (sl) { doldur(sl, sl.butce); });
    // artan zamanı hâlâ işi olan hatlara dağıt (bir hattın taşması diğerinin boşluğundan düşülür)
    function kullanilan() { return slots.reduce(function (a, sl) { return a + sl.kullan; }, 0); }
    var artan = kalan - kullanilan();
    if (artan > 20) {
      sira.forEach(function (sl) {
        if (artan <= 20) return;
        var once = sl.kullan; doldur(sl, sl.kullan + artan); artan -= (sl.kullan - once);
      });
    }
    var ekKullan = 0;
    // hâlâ zaman arttıysa: bugün seçilmemiş sözel derslerden biri
    if (artan > 20 && donguSl) {
      grupSec(donguSl.dongu, sim, s, 5, secilen).forEach(function (g) {
        if (artan <= 20) return;
        var sl = { sl: { ad: G.GRUPLAR[g].ad, kuyruk: G.GRUPLAR[g].bolumler, grup: g }, butce: 0, kullan: 0 };
        doldur(sl, artan); artan -= sl.kullan; ekKullan += sl.kullan;
      });
    }
    // 4) konular bittiyse / zaman arttıysa: biten konulardan soru çalışması
    if (artan >= 30 && sec.durum) {
      var adaylar = calismaAdaylari(sec.durum, sim, s, sec.istat).filter(function (x) { return !matYasak(K[x.konu].ders) && !mantikYasak(x.konu); });
      var n = Math.min(4, Math.max(1, Math.floor(artan / 40)), adaylar.length);
      for (var c = 0; c < n; c++) {
        var cdk = Math.min(60, Math.round(artan / n));
        var cd = K[adaylar[c].konu].ders;
        paket.ogeler.push({ id: 'c:' + s + ':' + adaylar[c].konu, tip: 'calisma', konu: adaylar[c].konu, ders: cd, dk: cdk, soru: Math.round(cdk / soruDk(cd)) });
      }
    }
    return paket;
  }

  // Biten konular arasından en zayıf / en az test edilenler; aynı dersten üst üste değil
  function calismaAdaylari(durum, sim, s, istat) {
    var liste = [];
    Object.keys(K).forEach(function (kid) {
      var k = K[kid];
      if (k.tur === 'tekrar' || k.tur === 'giris') return;
      if (!konuBittiSim(kid, sim)) return;
      var ist = istat ? (istat[kid] || { basari: null }) : konuIstat(durum, kid);
      var puan = ist.basari === null ? 0.45 : ist.basari;
      puan -= (DERS[k.ders] ? DERS[k.ders].soru : 6) / 300;
      puan -= (ist.denemeYanlis || 0) * 0.05;  // denemede yanlış çıkan konuya öncelik
      puan += (fark(s, '2099-01-01') % 7 === hash(kid) % 7) ? -0.05 : 0;
      liste.push({ konu: kid, puan: puan });
    });
    liste.sort(function (a, b) { return a.puan - b.puan; });
    var out = [], dersler = {};
    liste.forEach(function (x) { var d = K[x.konu].ders; if (!dersler[d] && out.length < 4) { dersler[d] = 1; out.push(x); } });
    return out;
  }
  function konuBittiSim(kid, sim) { return K[kid].birimler.every(function (id) { return sim.izlendi[id]; }); }
  function hash(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); }

  function videoOge(u, hat) {
    return { id: u.id, tip: 'video', dk: u.dk, ders: u.ders, konu: u.konu, bolum: u.bolum, hat: hat, soru: u.soru };
  }

  function siradaki(kuyruk, sim, claimed, filtre) {
    for (var i = 0; i < kuyruk.length; i++) {
      var b = B[kuyruk[i]]; if (!b) continue;
      for (var j = 0; j < b.birimler.length; j++) {
        var id = b.birimler[j];
        if (sim.izlendi[id] || claimed[id]) continue;
        if (filtre(U[id])) return U[id];
        break; // bu bölümün sıradaki dersi uygun değil → sonraki bölüme bak
      }
    }
    return null;
  }
  function izlenmisMat(sim) {
    for (var id in sim.izlendi) if (U[id] && U[id].ders === 'mat') return true; return false;
  }
  function sonMatKonular(sim) {
    var son = {};
    Object.keys(sim.izlendi).forEach(function (id) { var u = U[id]; if (u && u.ders === 'mat') son[u.konu] = sim.izlendi[id]; });
    return Object.keys(son).sort(function (a, b) { return son[b] > son[a] ? 1 : -1; }).slice(0, 3);
  }

  function paketiUygula(sim, paket) {
    konuBitisleri(sim);
    paket.ogeler.forEach(function (o) {
      if (o.tip === 'video') {
        sim.izlendi[o.id] = paket.tarih;
        var k = K[o.konu];
        if (k.tur !== 'tekrar' && k.tur !== 'giris' && !sim.kb[o.konu] && konuBittiSim(o.konu, sim)) sim.kb[o.konu] = paket.tarih;
      }
      else if (o.tip === 'tekrar') sim.tekrar[o.id] = paket.tarih;
      else sim.ekYapildi[o.id] = paket.tarih;
    });
  }

  /* ---------------- İLERİ PLAN (simülasyon) ----------------
     bugunPaketi: bugün için dondurulmuş paket (varsa). dkFn(s, f): o günün dakikası (yoksa varsayılan). */
  function simule(durum, bas, bugunPaketi, dkFn) {
    var sim = simDurum(durum);
    var istat = {}; Object.keys(K).forEach(function (kid) { istat[kid] = konuIstat(durum, kid); });
    var gunler = {}, s = bas;
    var son = ekle(G.SINAV.tarih, -1);
    var guvenlik = 0;
    while (s <= son && guvenlik++ < 400) {
      var p;
      if (s === bas && bugunPaketi) p = bugunPaketi;
      else {
        var f = faz(s); if (!f) break;
        p = gunPaketi(s, sim, dkFn ? dkFn(s, f) : gunVarsayilan(s, f), { durum: durum, istat: istat });
      }
      gunler[s] = p;
      paketiUygula(sim, p);
      s = ekle(s, 1);
    }
    var bitis = {};
    Object.keys(B).forEach(function (bid) {
      var m = null, eksik = false;
      B[bid].birimler.forEach(function (id) {
        var t = durum.izlendi[id] || sim.izlendi[id];
        if (!t) eksik = true; else if (!m || t > m) m = t;
      });
      bitis[bid] = eksik ? null : m;
    });
    return { gunler: gunler, bolumBitis: bitis, sim: sim };
  }

  /* ---------------- genel hesaplar ---------------- */
  function ilerleme(durum) {
    var izlenen = 0;
    Object.keys(durum.izlendi || {}).forEach(function (id) { if (U[id]) izlenen += U[id].sn; });
    return TOPLAM_SN ? izlenen / TOPLAM_SN : 0;
  }
  function dersIlerleme(durum, dersId) {
    var top = 0, iz = 0;
    TUM.forEach(function (id) { var u = U[id]; if (u.ders !== dersId) return; top += u.sn; if (durum.izlendi[id]) iz += u.sn; });
    return { top: top, iz: iz, oran: top ? iz / top : 0 };
  }
  function bolumIlerleme(durum, bid) {
    var b = B[bid], iz = 0; b.birimler.forEach(function (id) { if (durum.izlendi[id]) iz += U[id].sn; });
    return b.sn ? iz / b.sn : 0;
  }
  function konuIlerleme(durum, kid) {
    var k = K[kid], n = 0; k.birimler.forEach(function (id) { if (durum.izlendi[id]) n++; });
    return { n: n, top: k.birimler.length };
  }

  function zincir(durum, s) {
    var n = 0, d = s, ilk = true, guv = 0;
    while (guv++ < 500) {
      if (tatilGunu(d) && !(durum.aktivite || {})[d]) { d = ekle(d, -1); continue; }
      if ((durum.aktivite || {})[d] > 0) n++;
      else if (!ilk) break;
      ilk = false; d = ekle(d, -1);
      if (d < (durum.kurulum || d)) break;
    }
    return n;
  }

  function haftaDk(durum, s) {
    var g = gunNo(s), pzt = ekle(s, -((g + 6) % 7)), top = 0, onceki = 0;
    for (var i = 0; i < 7; i++) {
      top += (durum.aktivite || {})[ekle(pzt, i)] || 0;
      onceki += (durum.aktivite || {})[ekle(pzt, i - 7)] || 0;
    }
    return { bu: Math.round(top), onceki: Math.round(onceki), pzt: pzt };
  }

  function kayitSoru(n) {
    if (n.tur === 'konu') return n.d + n.y + n.b;
    var t = 0; if (n.dersler) Object.keys(n.dersler).forEach(function (k) { var x = n.dersler[k]; t += x.d + x.y + x.b; });
    return t;
  }
  function toplamSoru(durum) {
    var t = 0; (durum.netler || []).forEach(function (n) { t += kayitSoru(n); }); return t;
  }
  function soruAraligi(durum, bas, son) {
    var t = 0; (durum.netler || []).forEach(function (n) { if (n.tarih >= bas && n.tarih <= son) t += kayitSoru(n); }); return t;
  }

  // Tarih aralığında ders başına çalışma dakikası (izlenen video, tekrar, soru çalışması, deneme)
  function dersDakika(durum, bas, son) {
    var o = {};
    function topla(d, dk) { if (d) o[d] = (o[d] || 0) + dk; }
    Object.keys(durum.izlendi || {}).forEach(function (id) { var t = durum.izlendi[id]; if (t < bas || t > son || !U[id]) return; topla(U[id].ders, U[id].dk); });
    Object.keys(durum.tekrar || {}).forEach(function (id) { var t = durum.tekrar[id]; if (t < bas || t > son) return; var kid = id.split(':')[1]; if (K[kid]) topla(K[kid].ders, G.TEKRAR_DK); });
    Object.keys(durum.ekstra || {}).forEach(function (id) {
      var t = durum.ekstra[id]; if (t < bas || t > son) return;
      var p = id.split(':'), dk = 30, d = null, pk = (durum.paketler || {})[p[1]];
      if (pk) { var og = (pk.ogeler || []).concat(pk.bonus || []).filter(function (x) { return x.id === id; })[0]; if (og) { dk = og.dk; d = og.ders || null; } }
      if (p[0] === 'c' && K[p[2]]) d = K[p[2]].ders; else if (p[0] === 's') d = 'mat'; else if (p[0] === 'd') d = 'deneme';
      topla(d, dk);
    });
    return o;
  }

  // Son n günün (bugün hariç) günlük ortalama çalışma dakikası
  function tempoOrt(durum, s, n) {
    var top = 0, gun = 0, bas = durum.kurulum || s;
    for (var i = 1; i <= n; i++) { var d = ekle(s, -i); if (d < bas) break; top += (durum.aktivite || {})[d] || 0; gun++; }
    return gun ? top / gun : 0;
  }

  /* ---------------- PLAN UYUMU (15 Mart hedefine göre) ---------------- */
  function hedefBirimleri(dersId) {
    return TUM.filter(function (id) { var u = U[id]; return u.bolum !== 'mev-son' && (!dersId || u.ders === dersId); });
  }
  function videoOrani(durum, dersId) {
    var top = 0, iz = 0;
    hedefBirimleri(dersId).forEach(function (id) { top += U[id].sn; if (durum.izlendi[id]) iz += U[id].sn; });
    return top ? iz / top : 1;
  }
  function kalanDk(durum, dersId) {
    var t = 0; hedefBirimleri(dersId).forEach(function (id) { if (!durum.izlendi[id]) t += U[id].dk; }); return t;
  }
  function uyum(durum, s) {
    var hedef = G.HEDEF_BITIS, bas = G.FAZLAR[0].bas;
    if (durum.kurulum && durum.kurulum > bas) bas = durum.kurulum;
    var dizi = [], t = 0, d = bas;
    while (d <= hedef) { var f = faz(d); t += f ? gunVarsayilan(d, f) : 0; dizi.push({ s: d, t: t }); d = ekle(d, 1); }
    var top = t || 1;
    function idealOran(gun) {
      if (gun <= bas) return 0; if (gun > hedef) return 1;
      return dizi[fark(bas, gun) - 1].t / top;
    }
    function gunKarsiligi(oran) {
      for (var i = 0; i < dizi.length; i++) if (dizi[i].t / top >= oran - 1e-9) return ekle(dizi[i].s, 1);
      return ekle(hedef, 1);
    }
    function sonuc(oran) {
      if (oran >= 0.999) return { oran: 1, bitti: true, gun: 0 };
      var g = fark(gunKarsiligi(oran), s);   // + geride, − önde
      return { oran: oran, bitti: false, gun: g };
    }
    var genel = sonuc(videoOrani(durum));
    var dersler = (G.DERSLER || []).map(function (dd) { var r = sonuc(videoOrani(durum, dd.id)); r.id = dd.id; r.ideal = idealOran(s); return r; });
    var kalan = kalanDk(durum), kalanGun = Math.max(1, fark(s, hedef) + 1);
    var gerekli = Math.round(kalan / (1 - 0.2) / kalanGun);
    return { hedef: hedef, ideal: idealOran(s), genel: genel, dersler: dersler, kalanDk: kalan, kalanGun: kalanGun, gerekliDk: gerekli };
  }
  // Son 14 günün temposu sürerse konu videoları ne zaman biter
  function tempoBitis(durum, s) {
    var ort = tempoOrt(durum, s, 14); if (ort < 5) return null;
    var gun = Math.ceil(kalanDk(durum) / (ort * 0.8));
    return { ort: Math.round(ort), tarih: ekle(s, gun) };
  }

  G.Motor = {
    kur: kur, U: U, K: K, B: B, DERS: DERS, TUM: TUM,
    toplamSn: function () { return TOPLAM_SN; },
    tarih: { str: str, parse: tarih, ekle: ekle, fark: fark, gunNo: gunNo, bugun: bugun },
    faz: faz, uzunGun: uzunGun, tatilGunu: tatilGunu, gunVarsayilan: gunVarsayilan, denemeTuru: denemeTuru, ytLink: ytLink, soruDk: soruDk,
    simDurum: simDurum, gunPaketi: gunPaketi, simule: simule, vadesiGelenTekrarlar: vadesiGelenTekrarlar, grupSec: grupSec,
    konuIstat: konuIstat, konuBitti: konuBitti, konuBitisTarihi: konuBitisTarihi,
    ilerleme: ilerleme, dersIlerleme: dersIlerleme, bolumIlerleme: bolumIlerleme, konuIlerleme: konuIlerleme,
    zincir: zincir, haftaDk: haftaDk, toplamSoru: toplamSoru, soruAraligi: soruAraligi, kayitSoru: kayitSoru,
    dersDakika: dersDakika, tempoOrt: tempoOrt, uyum: uyum, tempoBitis: tempoBitis, kalanDk: kalanDk, videoOrani: videoOrani
  };
})(typeof window !== 'undefined' ? window : globalThis);
