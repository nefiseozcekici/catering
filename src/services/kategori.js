/* Musteri menusu icin gorunen kategoriler. Veritabanindaki "grubu" alani cok genis oldugundan
   (ornegin YEMEKLER 128 kalem) yemek adlarindan alt kategori cikarilir. */
const SIRA = ['Tabldot Menüler', 'Çorbalar', 'Et Yemekleri', 'Tavuk ve Balık', 'Makarna', 'Pilav', 'Sebze ve Baklagil',
  'Salata ve Mezeler', 'Börek ve Hamur İşi', 'Kahvaltı', 'Tatlılar', 'Meyve ve Komposto', 'İçecek ve Diğer'];

const GRUP = {
  'TABLDOT': 'Tabldot Menüler', 'ÇORBALAR': 'Çorbalar', 'SALATABAR': 'Salata ve Mezeler', 'TURŞULAR': 'Salata ve Mezeler',
  'BÖREK-PİZZA': 'Börek ve Hamur İşi', 'HAMURİŞİ': 'Börek ve Hamur İşi', 'KAHVALTI': 'Kahvaltı',
  'TATLILAR': 'Tatlılar', 'KEK-PASTA': 'Tatlılar', 'MEYVE PORSİYON': 'Meyve ve Komposto', 'KOMPOSTOLAR': 'Meyve ve Komposto', 'HOŞAFLAR': 'Meyve ve Komposto',
};

const YEMEK_KURALLARI = [
  ['Tavuk ve Balık', /TAVUK|HİNDİ|BALIK|ŞİNİTZEL|SOMON|LEVREK|ÇİPURA/],
  ['Makarna', /MAKARNA|SPAGETT|ERİŞTE|MANTI/],
  ['Pilav', /PİLAV|PILAV/],
  ['Et Yemekleri', /(^| )ET( |$)|ETLİ|KEBAP|KEBABI|KÖFTE|KAVURMA|GULAŞ|IZGARA|TAVA( |$)|ROSTO|CİĞER|KIYMALI|KAPAMA|SOTE|GÜVEÇ|KUZU|DANA|MUSAKKA/],
];

function kategori(y) {
  const g = String(y.grubu || '').toLocaleUpperCase('tr');
  if (GRUP[g]) return GRUP[g];
  if (g === 'YEMEKLER') {
    const ad = String(y.yemek_adi || '').toLocaleUpperCase('tr');
    for (const [k, re] of YEMEK_KURALLARI) if (re.test(ad)) return k;
    return 'Sebze ve Baklagil';
  }
  return 'İçecek ve Diğer';
}

module.exports = { kategori, SIRA };
