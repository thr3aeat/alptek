// Alp Tek oyunları — sayfa tanımları
const shell = (id) => `<section class="card game" id="game" data-game="${id}"><p class="g-load">Oyun yükleniyor…</p><noscript>Oyun için JavaScript gerekli.</noscript></section>`;
const common = [
  ['Oyun ücretsiz mi, üyelik gerekiyor mu?', 'Tamamen ücretsizdir; üyelik veya indirme gerekmez. İlerlemeniz cihazınızın tarayıcısında saklanır.'],
  ['Eski telefonda ya da yavaş bilgisayarda çalışır mı?', 'Evet. Oyun kare hızını ölçer, gerekirse çözünürlüğü ve efektleri kendiliğinden düşürür. Üst çubuktaki şimşek düğmesiyle Hafif modu elle de açabilirsiniz.'],
  ['İnternetsiz oynanır mı?', 'Oyunu bir kez açtıktan sonra çevrimdışı da oynayabilirsiniz.'],
  ['Kaydımı başka cihaza taşıyabilir miyim?', 'Oyundaki Ayarlar düğmesinden kayıt kodunu kopyalayıp diğer cihazda yapıştırmanız yeterli.'],
];
const g = (o) => ({ group: 'oyun', tool: shell(o.game), faq: common, ...o });
module.exports = [
  g({ id: 'oyunlar', slug: 'oyunlar', game: 'hub', nav: 'Tüm Oyunlar', icon: 'game', short: '6 özel oyun', title: 'Alp Tek Oyunları', badge: 'YENİ',
    desc: 'Alp Tek\'e özel ücretsiz tarayıcı oyunları: Zaman Atölyesi, Derin Maden, Kadran Savunması, Işık Devresi, Noel Baba Mesaide ve Uçan Terlik. İlerleme kaydedilir, eski cihazlarda da çalışır.',
    lead: 'Yalnızca burada bulabileceğiniz, ilerlemesi kaydedilen altı oyun. İndirme yok, eski cihazlarda da çalışır.', keywords: 'oyun oyna game eğlence',
    article: '<h2>Kaldığınız yerden devam edin</h2><p>Her oyunun kendi teması, kalıcı yükseltmeleri ve bitirdikten sonra da süren bir ilerleme sistemi vardır. Kaydınız cihazınızda otomatik tutulur.</p>' }),
  g({ id: 'atolye', slug: 'oyunlar/zaman-atolyesi', game: 'atolye', nav: 'Zaman Atölyesi', icon: 'gear', short: 'Üretim ve strateji', title: 'Zaman Atölyesi',
    desc: 'Zaman Atölyesi: saat kurarak an üretin, atölyenizi yedi çağ boyunca büyütün, Kronon kazanıp yeniden başlayın. Siz yokken de üretir. Ücretsiz tarayıcı oyunu.',
    lead: 'Saati kur, an üret, yedi çağ boyunca büyü. Siz yokken de çalışır.', keywords: 'oyun idle tıklama clicker üretim',
    article: '<h2>Nasıl oynanır?</h2><p>Büyük saate dokundukça hem an kazanırsınız hem de yayı kurarsınız. Yay gergin oldukça bütün atölye daha hızlı çalışır. Kazandığınız anlarla yeni saatler alın, çağ atlayın ve siparişleri tamamlayıp çark toplayın.</p><h2>Uzun vadeli hedef</h2><p>Yeterince an ürettiğinizde zamanı sıfırlayıp Kronon kazanırsınız. Krononlar kalıcıdır ve sonraki her turu belirgin biçimde hızlandırır.</p>' }),
  g({ id: 'maden', slug: 'oyunlar/derin-maden', game: 'maden', nav: 'Derin Maden', icon: 'pick', short: 'Kazı ve keşif', title: 'Derin Maden',
    desc: 'Derin Maden: kazı robotunuzla beş gezegenin çekirdeğine inin, cevher toplayın, robotunuzu geliştirin, kayıp eserleri bulun. Ücretsiz kazı oyunu.',
    lead: 'Kazı robotunu geliştir, beş gezegenin çekirdeğine in, kayıp eserleri müzene taşı.', keywords: 'oyun kazma maden robot gezegen',
    article: '<h2>Nasıl oynanır?</h2><p>Yön tuşlarıyla ya da ekranda gitmek istediğiniz yöne basılı tutarak kazın. Batarya bitmeden üsse dönün: yük kendiliğinden satılır, robot şarj olur. Lavdan ve gaz ceplerinden uzak durun.</p><h2>Derinleştikçe</h2><p>Her gezegenin katmanları, cevherleri ve canlıları farklıdır. Çekirdeği çıkardığınızda sıradaki gezegen açılır; beşincisinden sonra yeni bir galaksi başlar.</p>' }),
  g({ id: 'kule', slug: 'oyunlar/kadran-savunmasi', game: 'kule', nav: 'Kadran Savunması', icon: 'tower', short: 'Kule savunma', title: 'Kadran Savunması',
    desc: 'Kadran Savunması: altı temalı haritada yedi kuleyle dalgaları durdurun, kuleleri uzmanlaştırın, kalıcı araştırmalar açın. Ücretsiz kule savunma oyunu.',
    lead: 'Altı harita, yedi kule, on dört uzmanlık. Kadranın kalbine kimse ulaşmasın.', keywords: 'oyun kule savunma tower defense strateji',
    article: '<h2>Nasıl oynanır?</h2><p>Boş bir kareye dokunup kule kurun, kuleye dokunup geliştirin. Dördüncü seviyede her kule iki uzmanlıktan birini seçer. Her onuncu dalgada bir dev gelir.</p><h2>Kalıcı ilerleme</h2><p>Her savaş çark kazandırır; çarklarla araştırma yapılır. Otuz dalgayı bitirince sonsuz modda devam edebilirsiniz.</p>' }),
  g({ id: 'noel', slug: 'oyunlar/noel-baba', game: 'noel', nav: 'Noel Baba Mesaide', icon: 'gift', badge: 'YENİ', short: 'Komik teslimat', title: 'Noel Baba Mesaide',
    desc: 'Noel Baba Mesaide: kızağı uçur, hediyeleri bacalara at, terlik fırlatan teyzelerden kaç. Altı temalı, sonsuz geceli ücretsiz yılbaşı oyunu.',
    lead: 'Hediyeleri bacalara at, uyanan teyzelerin terliklerinden kaç.', keywords: 'oyun noel baba yılbaşı christmas komik',
    article: '<h2>Nasıl oynanır?</h2><p>Basılı tutunca kızak yükselir, bırakınca alçalır. Hediyeyi bacaya denk getir; kurabiyelerle kızağı geliştir. Her beşinci gecede Huysuz Kardan Adam gelir.</p>' }),
  g({ id: 'terlik', slug: 'oyunlar/ucan-terlik', game: 'terlik', nav: 'Uçan Terlik', icon: 'flag', badge: 'YENİ', short: 'Mesafe komedisi', title: 'Uçan Terlik',
    desc: 'Uçan Terlik: teyzenin terliğini fırlat, kedilerden sektir, kaçan Rıfkı Amca\'yı yakala. Komik ve ücretsiz mesafe oyunu.',
    lead: 'Rıfkı Amca çöpü atmadan kaçtı. Terliği fırlat, yakala.', keywords: 'oyun komik terlik teyze fırlatma',
    article: '<h2>Nasıl oynanır?</h2><p>Açıyı ve gücü dokunarak seç. Terlik havadayken dokunursan beddua onu ileri iter. Mahalleden Ay yoluna kadar yedi bölge vardır.</p>' }),
  g({ id: 'devre', slug: 'oyunlar/isik-devresi', game: 'devre', nav: 'Işık Devresi', icon: 'circuit', short: 'Sonsuz bulmaca', title: 'Işık Devresi',
    desc: 'Işık Devresi: kabloları çevirip tüm lambaları yakın. Sonsuz bölüm, günlük bulmaca, zamana karşı mod ve sekiz tema. Ücretsiz zekâ oyunu.',
    lead: 'Parçaları çevir, bütün lambaları yak. Sonsuz bölüm, her gün yeni bir bulmaca.', keywords: 'oyun bulmaca zeka puzzle günlük',
    article: '<h2>Nasıl oynanır?</h2><p>Parçaya dokununca saat yönünde çeyrek tur döner. Enerji kaynağından çıkan akım bütün parçalara ulaştığında bölüm biter. Az hamleyle bitirmek üç yıldız kazandırır.</p><h2>Yeni kurallar</h2><p>İlerledikçe kilitli parçalar, kenardan kenara bağlanan tahtalar, birlikte dönen ikizler ve karanlık bölümler eklenir. Üretilen her bölümün çözümü vardır.</p>' }),
];
