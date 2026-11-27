/* Ari'nin AGS Rehberi — PLAN AYARLARI  (sürüm 2)
   Takvim, dönemler (fazlar), günlük süreler ve ders düzeni buradan yönetilir.
   Burada bir şeyi değiştirmek Arife'nin ilerlemesini SİLMEZ; plan kendini yeniden hesaplar. */

window.SINAV = {
  ad: '2027 MEB-AGS',
  tarih: '2027-05-08',            // AGS (ÖSYM 2027 takvimi)
  basvuruBas: '2027-03-19',
  basvuruBit: '2027-03-29',
  gecBasvuru: '2027-04-06',
  sonuc: '2027-06-11',
  yanlisOrani: 4                  // 4 yanlış 1 doğruyu götürür
};

/* Bütün konu videolarının en geç bitmesi gereken gün.
   Sonrası sadece soru, tekrar ve deneme. Plan uyum göstergesi bu tarihe göre hesaplanır. */
window.HEDEF_BITIS = '2027-03-15';

/* Sınavdaki 6 ders (net takibi bu derslere göre yapılır) */
window.DERSLER = [
  { id: 'tr',  ad: 'Türkçe',            kisa: 'Türkçe',   soru: 15, renk: '#D9765F', tur: 'sozel'  },
  { id: 'mat', ad: 'Matematik',         kisa: 'Mat',      soru: 15, renk: '#4F6D9A', tur: 'sayisal' },
  { id: 'eb',  ad: 'Eğitim Bilimleri',  kisa: 'Eğitim',   soru: 30, renk: '#2E9184', tur: 'sozel'  },
  { id: 'mev', ad: 'Mevzuat',           kisa: 'Mevzuat',  soru: 8,  renk: '#8A6FA8', tur: 'sozel'  },
  { id: 'tar', ad: 'Tarih',             kisa: 'Tarih',    soru: 6,  renk: '#A86A45', tur: 'sozel'  },
  { id: 'cog', ad: 'Türkiye Coğrafyası',kisa: 'Coğrafya', soru: 6,  renk: '#6E9A57', tur: 'sozel'  }
];

/* Sözel dersler "döngü" ile gelir: her gün sıradaki ders seçilir.
   Seçim kuralı: kalan işi çok olan ve uzun süredir çalışılmayan ders öne geçer;
   dün çalışılan ders bugün tekrar gelmez. Grup içindeki bölümler sırayla işlenir. */
window.GRUPLAR = {
  tr:  { ad: 'Türkçe',           bolumler: ['tr'] },
  eb:  { ad: 'Eğitim Bilimleri', bolumler: ['eb-tmes', 'eb-prog', 'eb-temel', 'eb-gel', 'eb-reh', 'eb-tymm', 'eb-ogr', 'eb-olcme'] },
  tar: { ad: 'Tarih',            bolumler: ['tar'] },
  cog: { ad: 'Coğrafya',         bolumler: ['cog'] },
  mev: { ad: 'Mevzuat',          bolumler: ['mev'] }
};
var SOZEL_DONGU = ['tr', 'eb', 'tar', 'cog', 'mev'];

/* Dönemler.
   varsayilan: normal gün dakikası · uzun: uzun gün (Pazartesi) dakikası · hafif: "Yorgunum" günü
   slotlar: günün çalışma hatları. pay = o hatta ayrılan zaman oranı.
     kuyruk: sırayla işlenecek bölümler
     dongu: her gün seçilecek ders grupları · adet: normal günde kaç farklı sözel ders · uzunAdet: uzun günde
   Bitmiş bölümler otomatik atlanır; bir hat boşalırsa zamanı diğer hatlara geçer. */
window.FAZLAR = [
  {
    id: 1, ad: 'Temel Dönem', bas: '2026-10-31', bit: '2027-01-15',
    sureler: [60, 120, 180], varsayilan: 120, uzun: 240, hafif: 25,
    tekrarPay: 0.2,
    slotlar: [
      { ad: 'Matematik', pay: 0.45, kuyruk: ['mat0', 'mat'] },
      { ad: 'Sözel',     pay: 0.55, dongu: SOZEL_DONGU, adet: 1, uzunAdet: 2 }
    ]
  },
  {
    id: 2, ad: 'Tempo Dönemi', bas: '2027-01-16', bit: '2027-04-20',
    sureler: [180, 240, 300, 360], varsayilan: 300, uzun: 360, hafif: 60,
    tekrarPay: 0.2,
    slotlar: [
      { ad: 'Matematik', pay: 0.36, kuyruk: ['mat0', 'mat'] },
      { ad: 'Sözel',     pay: 0.64, dongu: SOZEL_DONGU, adet: 2, uzunAdet: 3 }
    ]
  },
  {
    id: 3, ad: 'Final Dönemi', bas: '2027-04-21', bit: '2027-05-07',
    sureler: [180, 240, 300, 360], varsayilan: 300, uzun: 360, hafif: 60,
    tekrarPay: 0.35,
    slotlar: [
      { ad: 'Son Tekrar', pay: 0.3, kuyruk: ['mev-son'] },
      { ad: 'Matematik',  pay: 0.3, kuyruk: ['mat0', 'mat'] },
      { ad: 'Kalanlar',   pay: 0.4, dongu: SOZEL_DONGU, adet: 2, uzunAdet: 2 }
    ]
  }
];

/* Uzun çalışma günü (0 = Pazar, 1 = Pazartesi …). Sabit dinlenme günü yok (null). */
window.UZUN_GUN = 1;
window.TATIL_GUNU = null;

/* Denemeler: 1. dönemde iki haftada bir Pazartesi mini deneme, sonra her Pazartesi tam deneme. */
window.DENEMELER = {
  mini: ['2026-11-30', '2026-12-14', '2026-12-28', '2027-01-11'],
  haftalikFaz2: 1,                 // 2. dönem: her Pazartesi tam deneme
  faz3Gunler: [1, 3, 5],           // final: Pazartesi, Çarşamba, Cuma
  miniDk: 60, tamDk: 150
};

/* Soru hedefi: her videodan sonra çözülecek soru süresi, video süresinin şu katı kadar.
   Soru sayısı = soru süresi ÷ soru başına dakika (matematikte 1,5 dk, diğerlerinde 1 dk). */
window.SORU_ORANI = { tr: 0.8, mat: 0.85, eb: 0.6, 'eb-olcme': 0.75, mev: 0.45, 'mev-son': 0.3, tar: 0.4, cog: 0.45 };
window.SORU_DK = { mat: 1.5, diger: 1 };
window.SORU_SINIR = { min: 10, max: 40 };

/* Aralıklı tekrar: konu bittikten kaç gün sonra kısa tekrar gelsin */
window.TEKRAR_ARALIK = [1, 7, 30];
window.TEKRAR_DK = 20;            // bir kısa tekrar ≈ 20 dk (5 dk not + 15 soru)
window.TEKRAR_SORU = 15;
window.ZAYIF_ESIK = 0.5;          // bir konuda başarı %50'nin altındaysa 3 gün sonra ek tekrar

/* Mantık konuları: bu konuların olduğu günde yeni matematik konusu gelmez (matematik o gün soru çalışması olur). */
window.MANTIK_KONULAR = ['tr-mantik1', 'tr-mantik2', 'tr-mantik3', 'tr-mantik-soru', 'm-mantik'];
