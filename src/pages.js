// Alp Tek — sayfa tanımları
const site = {
  name: 'Alp Tek',
  url: 'https://alp.my.to',
  // Google AdSense yayıncı kimliğiniz (ör. 'ca-pub-1234567890123456'). Boşsa reklam alanları hiç gösterilmez.
  adsenseClient: '',
  // Google Search Console doğrulama kodu (HTML etiketi yöntemi, yalnızca content değeri)
  googleVerify: '',
};

const groups = [
  { id: 'ana', label: '' },
  { id: 'saat', label: 'Saat' },
  { id: 'sinif', label: 'Sınıf Araçları' },
  { id: 'sayac', label: 'Geri Sayım' },
  { id: 'hesap', label: 'Hesaplama Araçları' },
  { id: 'zaman', label: 'Zamanlayıcılar' },
  { id: 'oyun', label: 'Oyunlar' },
];

// Ortak geri sayım bileşeni
const cd = (extra = '') => `<div class="countdown" ${extra}>
  <div class="cd-u"><b data-u="d">00</b><span>GÜN</span></div>
  <div class="cd-u"><b data-u="h">00</b><span>SAAT</span></div>
  <div class="cd-u"><b data-u="m">00</b><span>DAKİKA</span></div>
  <div class="cd-u"><b data-u="s">00</b><span>SANİYE</span></div>
</div>`;

const counterTool = (c) => `<section class="card counter-card" data-counter data-target="${c.target}" data-from="${c.from}" data-name="${c.name}"${c.auto ? ` data-auto="${c.auto}"` : ''}>
  <div class="counter-top"><span class="pill live"><i></i>CANLI</span><span class="muted" data-target-text>${c.when}</span></div>
  <h2 class="counter-title">${c.heading}</h2>
  ${cd()}
  <div class="done-msg" hidden>🎉 ${c.doneMsg || 'Beklenen an geldi!'}</div>
  <div class="progress"><div class="progress-bar" data-progress></div></div>
  <div class="progress-meta"><span data-progress-text>%0 tamamlandı</span><span data-total-text></span></div>
  <div class="row-actions">
    <button class="btn" data-ics>${'Takvime ekle'}</button>
    <button class="btn" data-share-counter>Paylaş</button>
    <button class="btn ghost" data-fullscreen>Tam ekran</button>
  </div>
</section>
${c.extra || ''}`;

const counters = [
  {
    id: 'lgs', slug: 'lgs-sayaci', nav: 'LGS Sayacı', icon: 'cap', short: '13 Haziran 2027',
    title: '2027 LGS Geri Sayım Sayacı', name: '2027 LGS', heading: 'LGS\'ye kalan süre',
    target: '2027-06-13T09:30:00+03:00', from: '2026-09-14T09:00:00+03:00', when: 'Sınav: 13 Haziran 2027 Pazar, 09:30',
    desc: '2027 LGS\'ye kaç gün kaldı? Liselere Geçiş Sistemi merkezi sınavına kalan süreyi gün, saat, dakika ve saniye olarak canlı takip edin.',
    keywords: 'lise sınav 8. sınıf meb',
    article: `<h2>2027 LGS ne zaman?</h2><p>Millî Eğitim Bakanlığı'nın 2027 Yılı Sınav Uygulama Takvimi'ne göre LGS kapsamındaki merkezî sınav <strong>13 Haziran 2027 Pazar</strong> günü yapılacak. Sınav, sözel ve sayısal olmak üzere iki oturumdan oluşur; ilk oturum genellikle sabah 09:30'da başlar.</p><h2>Sayaç neyi gösteriyor?</h2><p>Yukarıdaki sayaç, atomik saat sunucularıyla senkronize edilmiş zamana göre sınava kalan süreyi saniye saniye gösterir. İlerleme çubuğu ise 2026-2027 eğitim yılının başlangıcından (14 Eylül 2026) sınav gününe kadar geçen sürenin yüzdesidir. "Takvime ekle" düğmesiyle sınav tarihini telefonunuzun takvimine tek dokunuşla ekleyebilirsiniz.</p><h2>Son haftalar için ipucu</h2><p>Kalan gün sayısını haftalık hedeflere bölmek motivasyonu artırır. <a href="/pomodoro/">Pomodoro zamanlayıcısı</a> ile 25 dakikalık odaklanma bloklarıyla çalışabilir, <a href="/kronometre/">kronometre</a> ile deneme sınavı sürelerinizi ölçebilirsiniz.</p>`,
    faq: [['2027 LGS hangi gün?', '13 Haziran 2027 Pazar günü yapılacaktır.'], ['LGS başvuruları ne zaman?', 'Başvuru tarihleri MEB tarafından sınav kılavuzuyla duyurulur; güncel bilgiyi meb.gov.tr üzerinden takip edin.']],
  },
  {
    id: 'yks', slug: 'yks-sayaci', nav: 'YKS Sayacı', icon: 'pen', short: '19-20 Haziran 2027',
    title: '2027 YKS (TYT) Geri Sayım Sayacı', name: '2027 YKS (TYT)', heading: 'YKS\'ye (TYT) kalan süre',
    target: '2027-06-19T10:15:00+03:00', from: '2026-06-21T10:15:00+03:00', when: 'TYT: 19 Haziran 2027 Cumartesi, 10:15',
    desc: '2027 YKS\'ye kaç gün kaldı? TYT, AYT ve YDT oturumlarına kalan süreyi canlı ve saniye hassasiyetinde takip edin.',
    keywords: 'tyt ayt ydt üniversite ösym',
    extra: `<section class="card"><h3 class="card-title">Oturumlar</h3><div class="mini-counters">
      <div class="mini" data-mini="2027-06-19T10:15:00+03:00"><b>TYT</b><span>19 Haziran 2027 · 10:15</span><em data-left>—</em></div>
      <div class="mini" data-mini="2027-06-20T10:15:00+03:00"><b>AYT</b><span>20 Haziran 2027 · 10:15</span><em data-left>—</em></div>
      <div class="mini" data-mini="2027-06-20T15:45:00+03:00"><b>YDT</b><span>20 Haziran 2027 · 15:45</span><em data-left>—</em></div>
      <div class="mini" data-mini="2027-02-04T10:00:00+03:00"><b>Başvuru</b><span>4 Şubat – 2 Mart 2027</span><em data-left>—</em></div>
    </div><p class="muted small">Saatler ÖSYM'nin önceki yıllardaki uygulamasına göre gösterilmiştir; kesin saatler sınav giriş belgesinde yer alır.</p></section>`,
    article: `<h2>2027 YKS ne zaman?</h2><p>ÖSYM'nin 2027 sınav takvimine göre Yükseköğretim Kurumları Sınavı <strong>19-20 Haziran 2027</strong> tarihlerinde üç oturum hâlinde yapılacak: Temel Yeterlilik Testi (TYT) 19 Haziran Cumartesi, Alan Yeterlilik Testleri (AYT) ve Yabancı Dil Testi (YDT) 20 Haziran Pazar günü. Başvurular 4 Şubat – 2 Mart 2027 arasında alınacak, sonuçların 21 Temmuz 2027'de açıklanması planlanıyor.</p><h2>Neden bu sayaç?</h2><p>Sayaç, cihazınızın saatine değil atomik zaman sunucularına göre çalışır; telefonunuzun saati birkaç saniye geri ya da ileri olsa bile doğru kalan süreyi görürsünüz. Ayrıca her oturum için ayrı mini sayaçlar ve başvuru başlangıcına kalan süre gösterilir.</p>`,
    faq: [['2027 TYT hangi gün?', '19 Haziran 2027 Cumartesi günü yapılacaktır.'], ['AYT ve YDT ne zaman?', 'Her iki oturum da 20 Haziran 2027 Pazar günü yapılacaktır.']],
  },
  {
    id: 'okul', slug: 'okul-kapanis-sayaci', nav: 'Okul Kapanış Sayacı', icon: 'book', short: '25 Haziran 2027',
    title: 'Okulların Kapanmasına Kaç Gün Kaldı? (2027)', name: 'Yaz tatili (karne günü)', heading: 'Yaz tatiline kalan süre',
    target: '2027-06-25T00:00:00+03:00', from: '2026-09-14T00:00:00+03:00', when: 'Karne günü: 25 Haziran 2027 Cuma',
    desc: 'Okullar ne zaman kapanıyor? 2026-2027 eğitim öğretim yılı sonuna, yaz tatiline ve karne gününe kalan süreyi canlı takip edin.',
    keywords: 'karne yaz tatili meb okul',
    article: `<h2>Okullar ne zaman kapanacak?</h2><p>MEB'in 2026-2027 çalışma takvimine göre eğitim öğretim yılı <strong>25 Haziran 2027 Cuma</strong> günü sona erecek ve öğrenciler yıl sonu karnelerini bu gün alacak. Birinci dönem 22 Ocak 2027'de bitiyor; yarıyıl tatili 25 Ocak – 5 Şubat 2027 arasında. İkinci ara tatil ise 8-12 Mart 2027 tarihlerinde.</p><p>İlerleme çubuğu, 14 Eylül 2026'daki açılıştan bu yana eğitim yılının ne kadarının geride kaldığını gösterir. Yarıyıl tatiline ayrı bir sayaçla bakmak için <a href="/yariyil-tatili-sayaci/">Yarıyıl Tatili Sayacı</a>'nı kullanabilirsiniz.</p>`,
  },
  {
    id: 'yariyil', slug: 'yariyil-tatili-sayaci', nav: 'Yarıyıl Tatili Sayacı', icon: 'sun', short: '22 Ocak 2027', badge: 'Yeni',
    title: 'Yarıyıl (15 Tatil) Geri Sayım Sayacı 2027', name: 'Yarıyıl tatili (karne)', heading: 'Yarıyıl tatiline kalan süre',
    target: '2027-01-22T00:00:00+03:00', from: '2026-09-14T00:00:00+03:00', when: 'Karne: 22 Ocak 2027 Cuma · Tatil: 25 Ocak – 5 Şubat',
    desc: '15 tatile kaç gün kaldı? 2026-2027 birinci dönem sonuna, karne gününe ve yarıyıl tatiline kalan süre.',
    keywords: 'sömestr 15 tatil karne şubat',
    article: `<h2>Yarıyıl tatili ne zaman?</h2><p>2026-2027 eğitim öğretim yılının birinci dönemi <strong>22 Ocak 2027 Cuma</strong> günü sona eriyor ve öğrenciler ilk dönem karnelerini alıyor. Yarıyıl tatili 25 Ocak – 5 Şubat 2027 arasında; hafta sonlarıyla birlikte yaklaşık 16 gün sürüyor. İkinci dönem 8 Şubat 2027 Pazartesi günü başlıyor.</p>`,
  },
  {
    id: 'ramazan', slug: 'ramazan-bayrami', nav: 'Ramazan Bayramı', icon: 'moon', short: '9 Mart 2027',
    title: '2027 Ramazan Bayramı Geri Sayım', name: '2027 Ramazan Bayramı', heading: 'Ramazan Bayramı\'na kalan süre',
    target: '2027-03-09T00:00:00+03:00', from: '2026-03-20T00:00:00+03:00', when: '1. gün: 9 Mart 2027 Salı · Arefe: 8 Mart',
    desc: '2027 Ramazan Bayramı ne zaman, kaç gün kaldı? Bayramın ilk gününe kalan süreyi canlı takip edin, tatil günlerini öğrenin.',
    keywords: 'şeker bayramı bayram arefe diyanet',
    doneMsg: 'Bayramınız mübarek olsun!',
    article: `<h2>2027 Ramazan Bayramı ne zaman?</h2><p>Diyanet İşleri Başkanlığı'nın dini günler takvimine göre 2027 Ramazan Bayramı'nın ilk günü <strong>9 Mart 2027 Salı</strong>'dır. Arefe 8 Mart Pazartesi (yarım gün), bayram 9-11 Mart arasında üç gün sürer. Bayramın tarihleri MEB'in ikinci ara tatiliyle (8-12 Mart) çakıştığı için öğrenciler için uzun bir tatil dönemi oluşur.</p><p>Bütün 2027 resmî tatillerini ve köprü olasılıklarını <a href="/resmi-tatiller/">Resmî Tatiller 2027</a> sayfasında görebilirsiniz.</p>`,
  },
  {
    id: 'kurban', slug: 'kurban-bayrami', nav: 'Kurban Bayramı', icon: 'star', short: '16 Mayıs 2027',
    title: '2027 Kurban Bayramı Geri Sayım', name: '2027 Kurban Bayramı', heading: 'Kurban Bayramı\'na kalan süre',
    target: '2027-05-16T00:00:00+03:00', from: '2026-05-27T00:00:00+03:00', when: '1. gün: 16 Mayıs 2027 Pazar · Arefe: 15 Mayıs',
    desc: '2027 Kurban Bayramı ne zaman, kaç gün kaldı? Bayramın ilk gününe kalan süre, arefe ve tatil günleri.',
    keywords: 'bayram arefe diyanet kurban',
    doneMsg: 'Bayramınız mübarek olsun!',
    article: `<h2>2027 Kurban Bayramı ne zaman?</h2><p>Diyanet'in 2027 takvimine göre Kurban Bayramı <strong>16 Mayıs 2027 Pazar</strong> günü başlar ve 19 Mayıs Çarşamba günü sona erer. Arefe 15 Mayıs Cumartesi'dir. Bayramın dördüncü günü 19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı ile aynı güne denk gelir.</p>`,
  },
  {
    id: 'yilbasi', slug: 'yilbasi-sayaci', nav: 'Yılbaşı Sayacı', icon: 'gift', short: 'Yeni yıla kalan',
    title: 'Yılbaşı Geri Sayım Sayacı', name: 'Yılbaşı', heading: 'Yeni yıla kalan süre', auto: 'newyear',
    target: '2027-01-01T00:00:00+03:00', from: '2026-01-01T00:00:00+03:00', when: '1 Ocak 2027 Cuma, 00:00',
    desc: 'Yılbaşına kaç gün kaldı? Yeni yıla kalan süreyi atomik saat hassasiyetinde gün, saat, dakika ve saniye olarak izleyin.',
    keywords: 'yeni yıl 2027 noel',
    doneMsg: 'Mutlu yıllar! 🎆',
    article: `<h2>Yeni yıla kaç gün kaldı?</h2><p>2026'yı 31 Aralık Perşembe gecesi uğurlayıp 2027'ye <strong>1 Ocak 2027 Cuma</strong> günü saat 00:00'da gireceğiz. Sayaç İstanbul saatine (UTC+3) göre çalışır ve yılbaşı geçtikten sonra otomatik olarak bir sonraki yıla ayarlanır — her yıl aynı adresi kullanabilirsiniz.</p><p>İpucu: Gece yarısı geri sayımını büyük ekranda göstermek için "Tam ekran" düğmesini kullanın; ekran kapanmaz.</p>`,
  },
];

const pages = [
  {
    id: 'home', slug: '', group: 'ana', nav: 'Ana Sayfa', icon: 'home', short: '',
    title: 'Alp Tek', desc: 'Alp Tek: canlı İstanbul saati, on ücretsiz tarayıcı oyunu, sınav ve tatil sayaçları, alarm, kronometre ve zaman hesaplama araçları tek yerde.',
    keywords: 'ana sayfa saat kaç oyun sayaç',
    tool: `<section class="hv" id="hv"><canvas id="hvCv" aria-label="Şu anki saate göre değişen İstanbul Boğazı çizimi"></canvas><div class="hv-t"><span class="hv-d"><span id="date">&nbsp;</span><i id="hvSun"></i></span><span class="big-time" id="time">--:--:--</span><div class="hv-b"><button class="btn primary" id="hvFs" data-fullscreen="#hv">Tam ekran saat</button><a class="btn" id="hmPlay" href="/oyunlar/blok-fabrikasi/">Blok Fabrikası oyna</a></div></div><p class="hv-h">Vapura, kediye, evlere dokun.<span> Gökyüzünü yana sürükle, gün ilerlesin.</span></p></section>
<section class="hm-sec"><div class="hm-h"><h2>Oyunlar</h2><a href="/oyunlar/">Tümü</a></div><div id="homeGames" class="hm-games"></div></section>
<section class="hm-sec"><div class="hm-h"><h2>Sınıfta lazım olur</h2></div><div class="sn-r">{{HOME_SINIF}}</div></section>
<section class="hm-sec"><div class="hm-h"><h2>Kaç gün kaldı?</h2></div><div class="gn"><a class="gn-1" id="gn1" href="/yilbasi-sayaci/"><b>–</b><span>&nbsp;</span></a><div class="gn-l" id="gnL">{{HOME_DAYS}}</div></div></section>
<section class="hm-sec"><div class="hm-h"><h2>Bütün araçlar</h2></div><div class="dz">{{HOME_GRID}}</div></section>`,
    article: `<h2>Alp Tek nedir?</h2><p>Alp Tek; doğru saati, oyunları ve günlük zaman araçlarını bir araya getiren ücretsiz bir sitedir. Üyelik gerekmez. Oyun kayıtların ve ayarların kendi cihazında saklanır. Akıllı tahtada, eski telefonda ve yavaş internette de çalışacak şekilde hazırlandı.</p>`,
  },
  {
    id: 'saat', slug: 'canli-saat', group: 'saat', nav: 'Canlı Saat', icon: 'clock', short: 'Tam ekran ve ambiyans',
    title: 'Canlı Saat', lead: 'Saniyesi saniyesine İstanbul saati. Tam ekranda yağmur, şömine ve manzara açabilirsin.', desc: 'Alp Tek canlı saat: atomik sunucularla milisaniye hassasiyetinde senkronize İstanbul saati, saat farkı ölçümü, dünya saatleri, geri sayım sayaçları ve zaman araçları.',
    keywords: 'saat kaç türkiye istanbul atomik',
    tool: `<section class="card hero-clock" id="heroClock">
  <div class="clock-top"><span class="pill live"><i></i>CANLI</span><span class="muted mono small" id="acc">Senkronize ediliyor…</span></div>
  <div class="clock-body">
    <svg class="analog" id="analog" viewBox="0 0 200 200" aria-hidden="true"><circle class="a-face" cx="100" cy="100" r="96"/><g id="ticks"></g><line class="a-h" id="hh" x1="100" y1="100" x2="100" y2="52"/><line class="a-m" id="mh" x1="100" y1="100" x2="100" y2="28"/><line class="a-s" id="sh" x1="100" y1="118" x2="100" y2="20"/><circle class="a-c" cx="100" cy="100" r="4"/></svg>
    <div class="digital">
      <div class="city">İSTANBUL · TÜRKİYE <span class="muted">UTC+03:00</span></div>
      <div class="big-time" id="time" title="Tam ekran için çift tıklayın">--:--:--</div>
      <div class="date" id="date">&nbsp;</div>
    </div>
  </div>
  <div class="chips"><span class="chip" id="diff">Cihaz saatiniz ölçülüyor…</span><span class="chip" id="status">Sunucuya bağlanılıyor…</span></div>
  <div class="toolbar">
    <button class="seg" data-opt="analog" aria-pressed="true">Analog</button>
    <button class="seg" data-opt="ms" aria-pressed="false">Salise</button>
    <button class="seg" data-opt="h12" aria-pressed="false">12 saat</button>
    <button class="seg" id="resync">Yeniden senkronize et</button>
    <button class="seg" data-fullscreen="#heroClock">Tam ekran</button>
    <button class="seg" data-amb="rain" aria-pressed="false">Yağmur</button>
    <button class="seg" data-amb="fire" aria-pressed="false">Şömine</button>
    <button class="seg" data-amb="snow" aria-pressed="false">Kar</button>
    <button class="seg" id="ambView">Manzara</button>
  </div>
</section>
<section class="stats">
  <div class="stat"><span>Senkron kaynağı</span><b id="stSrc">—</b></div>
  <div class="stat"><span>Ağ gecikmesi (RTT)</span><b id="stRtt">—</b></div>
  <div class="stat"><span>Cihaz saat farkı</span><b id="stOff">—</b></div>
  <div class="stat"><span>Yerel saat diliminiz</span><b id="stTz">—</b></div>
</section>`,
    article: `<h1>Canlı saat ve atomik senkronizasyon</h1><p>Bilgisayar ve telefon saatleri, donanımdaki kristal salınımının sıcaklığa göre değişmesi ve işletim sisteminin seyrek senkronizasyonu yüzünden zamanla sapar. Bu sapma günde birkaç saniyeyi bulabilir. Online bilet satışları, borsa açılışları, sınav başvuruları ya da canlı yayın gibi saniyenin önemli olduğu anlarda bu fark can sıkıcı olabilir.</p><h2>Alp Tek saati nasıl doğru tutar?</h2><p>Sayfa açıldığında birden fazla zaman sunucusuna art arda istek gönderilir ve her yanıtın gidiş-dönüş süresi (RTT) ölçülür. En düşük gecikmeli örnek seçilir ve ağ gecikmesinin yarısı düzeltilerek cihazınızın saatiyle gerçek saat arasındaki fark hesaplanır. Gösterilen saat bu farka göre düzeltilir; "Senkronizasyon kesinliği" değeri olası en büyük hatayı belirtir. Senkronizasyon her 10 dakikada bir ve sekmeye geri döndüğünüzde tekrarlanır.</p><h2>Rakiplerinden farkı</h2><ul><li>Analog ve dijital görünüm, salise gösterimi ve 12/24 saat seçeneği</li><li>Çoklu örnekle ölçüm, kaynak ve gecikme bilgisinin açıkça gösterilmesi</li><li>Ekranı açık tutan tam ekran modu (Wake Lock)</li><li>Koyu/açık tema, beş vurgu rengi, favoriler ve Ctrl+K hızlı arama</li><li>Uygulama olarak yüklenebilir (PWA), internet kesildiğinde de araçlar çalışır</li></ul>`,
    faq: [['Türkiye\'de saat kaç dilimi kullanılıyor?', 'Türkiye 2016\'dan bu yana yaz-kış saati uygulamadan sürekli UTC+3 kullanır.'], ['Cihazımın saati neden farklı görünüyor?', 'Cihaz saatleri zamanla sapar. Alp Tek, atomik zaman sunucularıyla aradaki farkı ölçer ve size gerçek saati gösterir.']],
  },
  {
    id: 'dunya', slug: 'dunya-saatleri', group: 'saat', nav: 'Dünya Saatleri', icon: 'globe', short: 'Şehir ekle, farkı gör',
    title: 'Dünya Saatleri', desc: 'Dünya saatleri: Londra, New York, Tokyo, Dubai ve yüzlerce şehrin canlı yerel saati, İstanbul ile saat farkı, gece/gündüz durumu.',
    lead: 'Dünyanın her yerinden şehir ekleyin; yerel saat, İstanbul ile fark ve gece/gündüz durumu canlı güncellenir.',
    keywords: 'saat farkı londra new york tokyo',
    tool: `<section class="card"><div class="add-row"><input id="tzSearch" list="tzList" placeholder="Şehir veya saat dilimi ekle (ör. Paris, Asia/Seoul)"><datalist id="tzList"></datalist><button class="btn primary" id="tzAdd">Ekle</button><button class="btn ghost" id="tzReset">Varsayılana dön</button></div></section>
<section class="world-grid" id="worldGrid"></section>`,
    article: `<h2>Saat farkını doğru hesaplamak</h2><p>Saat dilimleri yalnızca UTC'den sabit bir fark değildir: Avrupa ve Kuzey Amerika'daki birçok ülke yaz saati uygular ve bu geçişler farklı tarihlerde olur. Örneğin Londra ile İstanbul arasındaki fark kışın 3, yazın 2 saattir. Alp Tek, tarayıcınızdaki güncel IANA saat dilimi veritabanını kullandığı için bu geçişleri otomatik hesaba katar.</p><p>Eklediğiniz şehirler tarayıcınızda saklanır; bir sonraki ziyaretinizde aynı listeyle karşılaşırsınız. Toplantı saati belirlemek için <a href="/saat-cevirici/">Saat Dilimi Çevirici</a>'yi deneyin.</p>`,
  },
  {
    id: 'cevirici', slug: 'saat-cevirici', group: 'saat', nav: 'Saat Dilimi Çevirici', icon: 'swap', short: 'Toplantı planla', badge: 'Yeni',
    title: 'Saat Dilimi Çevirici', desc: 'Saat dilimi çevirici: bir tarih ve saati farklı ülkelerin yerel saatine dönüştürün, uluslararası toplantıları kolayca planlayın.',
    lead: 'Bir saati seçin, dünyanın farklı yerlerinde kaça denk geldiğini anında görün.',
    keywords: 'zaman dilimi dönüştür toplantı utc gmt',
    tool: `<section class="card"><div class="form-grid">
  <label>Tarih ve saat<input type="datetime-local" id="cvWhen"></label>
  <label>Kaynak saat dilimi<input id="cvFrom" list="tzList2" value="Europe/Istanbul"></label>
  <label>Hedef ekle<span class="inline"><input id="cvAddIn" list="tzList2" placeholder="ör. America/New_York"><button class="btn" id="cvAdd">Ekle</button></span></label>
</div><datalist id="tzList2"></datalist><div class="row-actions"><button class="btn ghost" id="cvNow">Şimdi</button></div></section>
<section class="card"><div class="conv-list" id="cvList"></div></section>`,
    article: `<h2>Uluslararası toplantılar için</h2><p>Farklı ülkelerdeki ekip arkadaşlarınızla bir görüşme planlarken kaynak saat dilimini ve saati seçmeniz yeterli. Liste, eklediğiniz her şehrin o andaki yerel saatini, tarihini (gün değişiyorsa uyarı ile) ve mesai saatine denk gelip gelmediğini gösterir. Yeşil renk 09:00-18:00, sarı 07:00-09:00 veya 18:00-22:00, kırmızı ise gece saatleridir.</p>`,
  },
  {
    id: 'hafta', slug: 'kacinci-hafta', group: 'saat', nav: 'Kaçıncı Haftadayız?', icon: 'week', short: 'ISO 8601 hafta no',
    title: 'Kaçıncı Haftadayız?', desc: 'Bugün yılın kaçıncı haftası? ISO 8601 standardına göre güncel hafta numarası, yılın kaçıncı günü ve yılın yüzde kaçının tamamlandığı.',
    lead: 'ISO 8601 standardına göre güncel hafta numarası, yıl ve ay ilerlemesi.',
    keywords: 'hafta numarası iso yılın kaçıncı günü',
    tool: `<section class="card center"><div class="eyebrow">GÜNCEL HAFTA</div><div class="big-num" id="wkNo">--</div><div class="muted" id="wkRange">&nbsp;</div></section>
<section class="stats">
  <div class="stat"><span>Yılın günü</span><b id="wkDoy">—</b></div>
  <div class="stat"><span>Yılın bitmesine</span><b id="wkLeft">—</b></div>
  <div class="stat"><span>Yıldaki hafta sayısı</span><b id="wkTotal">—</b></div>
  <div class="stat"><span>Çeyrek</span><b id="wkQ">—</b></div>
</section>
<section class="card"><div class="bar-row"><span>Yıl</span><div class="progress"><div class="progress-bar" id="pYear"></div></div><b id="pYearT">%0</b></div>
<div class="bar-row"><span>Ay</span><div class="progress"><div class="progress-bar" id="pMonth"></div></div><b id="pMonthT">%0</b></div>
<div class="bar-row"><span>Hafta</span><div class="progress"><div class="progress-bar" id="pWeek"></div></div><b id="pWeekT">%0</b></div>
<div class="bar-row"><span>Gün</span><div class="progress"><div class="progress-bar" id="pDay"></div></div><b id="pDayT">%0</b></div></section>
<section class="card"><h3 class="card-title">Bir tarihin hafta numarasını bul</h3><div class="add-row"><input type="date" id="wkPick"><span class="result-inline" id="wkPickOut">—</span></div></section>`,
    article: `<h2>Hafta numarası neye göre hesaplanır?</h2><p>ISO 8601 standardında haftalar pazartesi başlar ve yılın ilk perşembesini içeren hafta 1. hafta kabul edilir. Bu yüzden 1 Ocak bazen önceki yılın 52. veya 53. haftasına düşer. Bir yılda 52 ya da 53 hafta bulunabilir. Avrupa'da ve iş dünyasında proje planları, üretim takvimleri ve teslim tarihleri genellikle bu numaralarla ifade edilir.</p>`,
  },
  ...counters.map((c) => ({ ...c, group: 'sayac', lead: c.desc, tool: counterTool(c) })),
  {
    id: 'gerisayim', slug: 'geri-sayim', group: 'sayac', nav: 'Kendi Sayacını Oluştur', icon: 'hourglass', short: 'Paylaşılabilir sayaç',
    title: 'Geri Sayım Sayacı Oluştur', desc: 'Ücretsiz online geri sayım sayacı: doğum günü, düğün, tatil ya da sınav için kendi sayacınızı oluşturun, link ile paylaşın, kaydedin.',
    lead: 'Etkinliğinizi girin, sayacınızı başlatın; bağlantıyı paylaşın ya da kaydedip istediğiniz zaman geri dönün.',
    keywords: 'geri sayım oluştur doğum günü düğün',
    tool: `<section class="card" id="cdForm"><div class="form-grid">
  <label>Etkinlik adı<input id="cdName" maxlength="60" placeholder="ör. Doğum günüm"></label>
  <label>Tarih<input type="date" id="cdDate"></label>
  <label>Saat<input type="time" id="cdTime" value="00:00"></label>
</div><div class="row-actions"><button class="btn primary" id="cdStart">Başlat</button></div></section>
<section class="card counter-card" id="cdView" hidden data-counter-custom>
  <div class="counter-top"><span class="pill live"><i></i>CANLI</span><span class="muted" id="cdWhen"></span></div>
  <h2 class="counter-title" id="cdTitle"></h2>${cd()}
  <div class="done-msg" hidden>🎉 Beklenen an geldi!</div>
  <div class="row-actions"><button class="btn primary" id="cdSave">Kaydet</button><button class="btn" id="cdShare">Bağlantıyı paylaş</button><button class="btn" id="cdIcs">Takvime ekle</button><button class="btn ghost" data-fullscreen="#cdView">Tam ekran</button><button class="btn ghost" id="cdNew">Yeni sayaç</button></div>
</section>
<section class="card"><h3 class="card-title">Kayıtlı sayaçlarım</h3><div class="saved-list" id="cdSaved"><p class="muted">Henüz kayıtlı sayaç yok.</p></div></section>`,
    article: `<h2>Kişisel geri sayım</h2><p>Doğum günleri, yıl dönümleri, tatil planları veya proje teslimleri… Beklediğiniz her an için saniye hassasiyetinde bir sayaç oluşturabilirsiniz. "Bağlantıyı paylaş" düğmesi, sayacın kendisini içeren bir adres üretir; arkadaşınız linke tıkladığında aynı sayacı görür. "Kaydet" ile sayaçlarınız bu tarayıcıda saklanır ve listeden tek tıkla açılır.</p>`,
  },
  {
    id: 'tatiller', slug: 'resmi-tatiller', group: 'sayac', nav: 'Resmî Tatiller 2027', icon: 'flag', short: 'Tüm tatil günleri', badge: 'Yeni',
    title: '2027 Resmî Tatiller Takvimi', desc: '2027 resmî tatil günleri: Ramazan ve Kurban Bayramı, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim tarihleri ve kalan gün sayısı.',
    lead: 'Türkiye\'deki 2027 resmî tatilleri, hangi güne denk geldikleri ve her birine kalan süre.',
    keywords: 'resmi tatil bayram 2027 köprü',
    tool: `<section class="card next-holiday" id="nhCard"><div class="eyebrow">SIRADAKİ TATİL</div><h2 id="nhName">—</h2><div class="muted" id="nhDate"></div>${cd('id="nhCd"')}</section>
<section class="card"><div class="table-wrap"><table class="table" id="holTable"><thead><tr><th>Tatil</th><th>Tarih</th><th>Gün</th><th>Süre</th><th>Kalan</th></tr></thead><tbody></tbody></table></div><p class="muted small">Arefe günleri öğleden sonra yarım gün tatildir. Dini bayram tarihleri Diyanet İşleri Başkanlığı takvimine göredir.</p></section>`,
    article: `<h2>2027 resmî tatilleri</h2><p>Türkiye'de resmî tatiller sabit tarihli millî bayramlar ile her yıl yaklaşık 11 gün öne kayan dini bayramlardan oluşur. 2027'de Ramazan Bayramı 9-11 Mart (arefe 8 Mart yarım gün), Kurban Bayramı 16-19 Mayıs (arefe 15 Mayıs yarım gün) tarihlerindedir. 19 Mayıs bu yıl Kurban Bayramı'nın dördüncü gününe denk gelir. Cumhuriyet Bayramı'nda 28 Ekim öğleden sonra da yarım gün tatildir.</p>`,
  },
  {
    id: 'kalan', slug: 'kac-gun-kaldi', group: 'hesap', nav: 'Kaç Gün Kaldı?', icon: 'calc', short: 'İleri tarih hesapla',
    title: 'Kaç Gün Kaldı? Hesaplama', desc: 'Kaç gün kaldı hesaplama: seçtiğiniz tarihe kalan gün, hafta, ay, saat ve iş günü sayısını canlı olarak öğrenin.',
    lead: 'Bir tarih seçin; kalan süreyi gün, hafta, ay, saat ve iş günü olarak hesaplayalım.',
    keywords: 'tarihe kalan gün hesapla',
    tool: `<section class="card"><div class="form-grid"><label>Hedef tarih<input type="date" id="klDate"></label><label>Saat (isteğe bağlı)<input type="time" id="klTime" value="00:00"></label></div><div class="row-actions"><button class="btn primary" id="klGo">Hesapla</button></div></section>
<section class="card result-card" id="klOut" hidden><div class="eyebrow">TOPLAM KALAN SÜRE</div><div class="big-num" id="klDays">0</div><div class="muted" id="klHuman"></div>${cd('id="klCd"')}<div class="stats inner"><div class="stat"><span>Hafta</span><b id="klW">—</b></div><div class="stat"><span>Ay (yaklaşık)</span><b id="klM">—</b></div><div class="stat"><span>Saat</span><b id="klH">—</b></div><div class="stat"><span>İş günü</span><b id="klB">—</b></div></div></section>`,
    article: `<h2>Tarihe kalan günü hesaplamak</h2><p>Sınav, tatil, doğum günü ya da bir son başvuru tarihi… Hedef tarihi seçtiğinizde kalan süre canlı olarak saniye saniye güncellenir. Rakip araçlardan farklı olarak hafta sonlarını hariç tutan <strong>iş günü</strong> sayısını da görürsünüz (resmî tatiller hariç tutulmaz). İki tarih arasındaki farkı ayrıntılı görmek için <a href="/tarih-farki/">Tarih Farkı Hesaplama</a>'yı kullanın.</p>`,
  },
  {
    id: 'oldu', slug: 'kac-gun-oldu', group: 'hesap', nav: 'Kaç Gün Oldu?', icon: 'calcheck', short: 'Geçmişten bugüne',
    title: 'Kaç Gün Oldu? Hesaplama', desc: 'Kaç gün oldu hesaplama: geçmiş bir tarihten bugüne geçen gün, hafta, ay, saat ve saniyeyi canlı olarak öğrenin.',
    lead: 'Geçmiş bir tarih seçin; o günden bu yana geçen süre canlı olarak artsın.',
    keywords: 'geçen gün hesapla tanışma yıl dönümü',
    tool: `<section class="card"><div class="form-grid"><label>Başlangıç tarihi<input type="date" id="olDate"></label><label>Saat (isteğe bağlı)<input type="time" id="olTime" value="00:00"></label></div><div class="row-actions"><button class="btn primary" id="olGo">Hesapla</button></div></section>
<section class="card result-card" id="olOut" hidden><div class="eyebrow">GEÇEN TOPLAM SÜRE</div><div class="big-num" id="olDays">0</div><div class="muted" id="olHuman"></div>${cd('id="olCd"')}<div class="stats inner"><div class="stat"><span>Hafta</span><b id="olW">—</b></div><div class="stat"><span>Ay (yaklaşık)</span><b id="olM">—</b></div><div class="stat"><span>Saat</span><b id="olH">—</b></div><div class="stat"><span>Sıradaki yıl dönümü</span><b id="olA">—</b></div></div></section>`,
    article: `<h2>Önemli anların sayacı</h2><p>Tanıştığınız gün, işe başladığınız tarih ya da sigarayı bıraktığınız an… Geçen süre gün, hafta, ay ve saat olarak gösterilir; sayaç canlı olarak artmaya devam eder. Sıradaki yıl dönümüne kaç gün kaldığı da hesaplanır.</p>`,
  },
  {
    id: 'fark', slug: 'tarih-farki', group: 'hesap', nav: 'Tarih Farkı Hesaplama', icon: 'range', short: 'İki tarih arası', badge: 'Yeni',
    title: 'İki Tarih Arası Gün Hesaplama', desc: 'İki tarih arasındaki farkı yıl, ay, gün, hafta ve iş günü olarak hesaplayın; bir tarihe gün ekleyin ya da çıkarın.',
    lead: 'İki tarih arasındaki farkı hesaplayın veya bir tarihe gün ekleyip çıkarın.',
    keywords: 'iki tarih arası gün sayısı iş günü gün ekle',
    tool: `<section class="card"><h3 class="card-title">İki tarih arasındaki fark</h3><div class="form-grid"><label>Başlangıç<input type="date" id="dfA"></label><label>Bitiş<input type="date" id="dfB"></label><label class="check"><input type="checkbox" id="dfInc"> Bitiş gününü dahil et</label></div>
<div class="stats inner"><div class="stat"><span>Toplam gün</span><b id="dfD">—</b></div><div class="stat"><span>Yıl · ay · gün</span><b id="dfYmd">—</b></div><div class="stat"><span>Hafta</span><b id="dfW">—</b></div><div class="stat"><span>İş günü (Pzt-Cuma)</span><b id="dfB2">—</b></div></div></section>
<section class="card"><h3 class="card-title">Tarihe gün ekle / çıkar</h3><div class="form-grid"><label>Tarih<input type="date" id="adBase"></label><label>Gün sayısı<input type="number" id="adN" value="30"></label><label>İşlem<select id="adOp"><option value="1">Ekle</option><option value="-1">Çıkar</option></select></label></div><div class="result-inline big" id="adOut">—</div></section>`,
    article: `<h2>Tarih farkı nasıl hesaplanır?</h2><p>Toplam gün sayısı iki tarih arasındaki takvim günlerini verir. "Yıl · ay · gün" gösterimi, insanların yaş ya da süre ifade ederken kullandığı biçimdir: örneğin 15 Ocak ile 3 Mart arası "1 ay 16 gün"dür. İş günü sayısı yalnızca pazartesi-cuma günlerini sayar; sözleşme ve teslim sürelerinde resmî tatilleri ayrıca düşmeyi unutmayın.</p>`,
  },
  {
    id: 'uyku', slug: 'uyku-hesaplama', group: 'hesap', nav: 'Uyku Hesaplama', icon: 'bed', short: '90 dk döngü',
    title: 'Uyku Döngüsü Hesaplama', desc: 'Uyku hesaplama: 90 dakikalık uyku döngülerine göre ne zaman yatmanız veya kalkmanız gerektiğini hesaplayın, dinç uyanın.',
    lead: '90 dakikalık uyku döngülerine göre en dinç uyanacağınız saatleri bulun.',
    keywords: 'uyku döngüsü kaçta yatmalıyım kaçta kalkmalıyım',
    tool: `<section class="card"><div class="tabs" role="tablist"><button class="tab active" data-tab="wake">Kalkış saatime göre</button><button class="tab" data-tab="now">Şimdi yatıyorum</button></div>
<div class="tab-pane" data-pane="wake"><div class="form-grid"><label>Kaçta uyanmak istiyorsun?<input type="time" id="slWake" value="07:00"></label><label>Uykuya dalma süresi (dk)<input type="number" id="slFall" value="14" min="0" max="60"></label></div><div class="row-actions"><button class="btn primary" id="slGo1">Hesapla</button></div></div>
<div class="tab-pane" data-pane="now" hidden><p class="muted">Şimdi yatağa girersen en dinç uyanabileceğin saatleri hesaplayalım.</p><div class="row-actions"><button class="btn primary" id="slGo2">Hesapla</button></div></div></section>
<section class="card" id="slOut" hidden><h3 class="card-title" id="slHead"></h3><div class="sleep-grid" id="slList"></div><p class="muted small">Ortalama <span id="slFallT">14</span> dakikada uykuya daldığınız varsayılmıştır. Yetişkinler için önerilen 5-6 döngü (7,5-9 saat) vurgulanmıştır.</p></section>`,
    article: `<h2>Uyku döngüsü nedir?</h2><p>Uyku, hafif uyku, derin uyku ve REM evrelerinden oluşan yaklaşık 90 dakikalık döngülerle ilerler. Bir döngünün ortasında, özellikle derin uykudayken uyanmak sersemlik hissine yol açar. Döngünün sonunda uyanmak ise daha dinç hissettirir. Bu araç, belirlediğiniz kalkış saatinden geriye doğru 90 dakikalık döngüleri sayarak yatmanız gereken saatleri ya da şimdiden ileriye doğru sayarak uyanmanız gereken saatleri önerir.</p><p class="muted">Not: Döngü süresi kişiden kişiye 70-120 dakika arasında değişebilir. Bu araç tıbbi tavsiye değildir.</p>`,
  },
  {
    id: 'yas', slug: 'yas-hesaplama', group: 'hesap', nav: 'Yaş Hesaplama', icon: 'user', short: 'Yıl, ay, gün, burç',
    title: 'Detaylı Yaş Hesaplama', desc: 'Yaş hesaplama: doğum tarihinize göre tam yaşınızı yıl, ay, gün olarak; yaşadığınız toplam gün, saat ve sonraki doğum gününüze kalan süreyi öğrenin.',
    lead: 'Doğum tarihinizi girin; yaşınızı, yaşadığınız toplam süreyi ve burcunuzu görün.',
    keywords: 'kaç yaşındayım burç hesapla doğum günü',
    tool: `<section class="card"><div class="form-grid"><label>Doğum tarihi<input type="date" id="ysDate"></label><label>Doğum saati (isteğe bağlı)<input type="time" id="ysTime"></label></div><div class="row-actions"><button class="btn primary" id="ysGo">Hesapla</button></div></section>
<section id="ysOut" hidden><div class="card center"><div class="eyebrow">ŞU ANKİ YAŞINIZ</div><div class="big-num" id="ysAge">0</div><div class="muted" id="ysYmd"></div></div>
<div class="stats"><div class="stat"><span>Sonraki doğum günü</span><b id="ysNext">—</b></div><div class="stat"><span>Yaşanan toplam gün</span><b id="ysDays">—</b></div><div class="stat"><span>Yaşanan toplam saat</span><b id="ysHours">—</b></div><div class="stat"><span>Kalp atışı (tahmini)</span><b id="ysBeats">—</b></div><div class="stat"><span>Burç</span><b id="ysZod">—</b></div><div class="stat"><span>Çin burcu</span><b id="ysChi">—</b></div><div class="stat"><span>Doğduğunuz gün</span><b id="ysDow">—</b></div><div class="stat"><span>Canlı saniye</span><b id="ysSec" class="mono">—</b></div></div></section>`,
    article: `<h2>Tam yaş nasıl hesaplanır?</h2><p>Yaş, doğum tarihinden bugüne kadar geçen tam yıllar, ardından kalan tam aylar ve günler olarak hesaplanır. Doğum saatinizi de girerseniz yaşadığınız toplam saniye canlı olarak artar. Kalp atışı, dakikada ortalama 80 atış varsayımıyla yapılan eğlencelik bir tahmindir.</p>`,
  },
  {
    id: 'unix', slug: 'unix-zaman', group: 'hesap', nav: 'Unix Zaman Damgası', icon: 'code', short: 'Epoch çevirici', badge: 'Yeni',
    title: 'Unix Zaman Damgası Çevirici', desc: 'Unix timestamp (epoch) çevirici: güncel Unix zamanı, epoch saniye/milisaniyeyi tarihe ve tarihi epoch değerine dönüştürün.',
    lead: 'Güncel Unix zamanını görün, epoch ↔ tarih dönüşümü yapın.',
    keywords: 'timestamp epoch unix time çevir',
    tool: `<section class="card center"><div class="eyebrow">ŞU ANKİ UNIX ZAMANI</div><div class="big-num mono" id="uxNow">0</div><div class="muted mono" id="uxNowMs">0</div><div class="row-actions center"><button class="btn" id="uxCopy">Kopyala</button></div></section>
<section class="card"><h3 class="card-title">Epoch → Tarih</h3><div class="add-row"><input id="uxIn" inputmode="numeric" placeholder="ör. 1798000000 veya 1798000000000"></div><div class="conv-out" id="uxOut">—</div></section>
<section class="card"><h3 class="card-title">Tarih → Epoch</h3><div class="add-row"><input type="datetime-local" id="uxDate" step="1"></div><div class="conv-out" id="uxOut2">—</div></section>`,
    article: `<h2>Unix zamanı nedir?</h2><p>Unix zaman damgası, 1 Ocak 1970 00:00:00 UTC'den bu yana geçen saniye sayısıdır. Yazılımcılar tarihleri saat diliminden bağımsız saklamak için bu değeri kullanır. 10 haneli değerler saniye, 13 haneli değerler milisaniye cinsindendir; çevirici bunu otomatik algılar.</p>`,
  },
  {
    id: 'alarm', slug: 'alarm', group: 'zaman', nav: 'Online Alarm', icon: 'bell', short: 'Çoklu alarm, ertele',
    title: 'Online Alarm Saati', desc: 'Online alarm: birden fazla alarm kurun, ses seçin, erteleyin. Alarm çaldığında bildirim alın. Ücretsiz ve kurulum gerektirmez.',
    lead: 'Birden çok alarm kurun, sesini seçin; zamanı gelince sesli uyarı ve bildirim alın.',
    keywords: 'alarm kur uyandır online saat',
    tool: `<section class="card"><div class="alarm-now"><span class="muted">Şu an</span><b class="mono" id="alNow">--:--:--</b></div><div class="form-grid">
  <label>Saat<input type="time" id="alTime" value="07:30"></label>
  <label>Etiket<input id="alLabel" maxlength="40" placeholder="ör. Uyanma"></label>
  <label>Ses<select id="alSound"><option value="classic">Klasik bip</option><option value="digital">Dijital</option><option value="soft">Yumuşak</option><option value="bell">Çan</option></select></label>
</div><div class="row-actions"><button class="btn primary" id="alAdd">Alarm kur</button><button class="btn ghost" id="alTest">Sesi dene</button></div>
<p class="muted small">Alarmın çalması için bu sekme açık kalmalıdır. Bildirim izni verirseniz başka sekmedeyken de uyarı alırsınız.</p></section>
<section class="card"><h3 class="card-title">Alarmlarım</h3><div class="saved-list" id="alList"><p class="muted">Henüz alarm yok.</p></div></section>
<div class="modal" id="alRing" hidden><div class="modal-box ring"><div class="ring-ico">⏰</div><h2 id="alRingT">Alarm</h2><p class="muted" id="alRingL"></p><div class="row-actions center"><button class="btn primary" id="alStop">Durdur</button><button class="btn" id="alSnooze">5 dk ertele</button></div></div></div>`,
    article: `<h2>Online alarm nasıl çalışır?</h2><p>Alarmlarınız tarayıcınızda saklanır ve sayfa açık olduğu sürece atomik saate göre kontrol edilir. Zamanı geldiğinde seçtiğiniz ses çalar, ekranda büyük bir uyarı belirir ve izin verdiyseniz sistem bildirimi gönderilir. Uyanmak, ilaç saatini hatırlamak ya da fırındaki yemeği unutmamak için idealdir. "5 dk ertele" ile alarmı kısa süreliğine erteleyebilirsiniz.</p>`,
  },
  {
    id: 'krono', slug: 'kronometre', group: 'zaman', nav: 'Online Kronometre', icon: 'stopwatch', short: 'Tur, CSV dışa aktar',
    title: 'Online Kronometre', desc: 'Online kronometre: saliseli süre ölçümü, tur (lap) kaydı, en hızlı/en yavaş tur vurgusu, klavye kısayolları ve CSV dışa aktarma.',
    lead: 'Salise hassasiyetinde ölçün, tur kaydedin. Kısayollar: Boşluk başlat/durdur · L tur · R sıfırla.',
    keywords: 'stopwatch süre ölç tur',
    tool: `<section class="card center sw-card" id="swCard"><div class="big-time mono" id="swT">00:00:00<small>.00</small></div><div class="muted mono" id="swLapNow">Tur: 00:00.00</div>
<div class="row-actions center"><button class="btn primary big" id="swStart">Başlat</button><button class="btn big" id="swLap" disabled>Tur</button><button class="btn ghost big" id="swReset" disabled>Sıfırla</button></div></section>
<section class="card"><div class="card-head"><h3 class="card-title">Turlar</h3><button class="btn ghost sm" id="swCsv" disabled>CSV indir</button></div><div class="table-wrap"><table class="table" id="swTable"><thead><tr><th>#</th><th>Tur süresi</th><th>Toplam</th></tr></thead><tbody></tbody></table></div></section>`,
    article: `<h2>Kronometre özellikleri</h2><p>Süre, sekme arka plana geçse veya sayfayı yenileseniz bile kaybolmaz; kronometre başlangıç anını kaydederek hesaplar. Tur kaydettiğinizde en hızlı tur yeşil, en yavaş tur kırmızı ile işaretlenir. Antrenman veya deneme sınavı sonuçlarınızı "CSV indir" ile Excel'e aktarabilirsiniz.</p>`,
  },
  {
    id: 'zamanlayici', slug: 'zamanlayici', group: 'zaman', nav: 'Online Zamanlayıcı', icon: 'timer', short: 'Sesli geri sayım',
    title: 'Online Zamanlayıcı (Timer)', desc: 'Online zamanlayıcı: istediğiniz süreyi ayarlayın, hazır sürelerle tek tıkla başlatın; süre dolduğunda sesli uyarı ve bildirim alın.',
    lead: 'Süreyi ayarlayın ya da hazır sürelerden birini seçin; bittiğinde sesli uyarı alın.',
    keywords: 'timer geri sayım dakika sayacı',
    tool: `<section class="card center tm-card" id="tmCard"><div class="ring-wrap"><svg viewBox="0 0 120 120" class="ring-svg"><circle cx="60" cy="60" r="54" class="ring-bg"/><circle cx="60" cy="60" r="54" class="ring-fg" id="tmRing"/></svg><div class="ring-center"><div class="big-time mono" id="tmT">00:00:00</div><div class="muted small" id="tmEnd">&nbsp;</div></div></div>
<div class="time-inputs" id="tmInputs"><label><input type="number" id="tmH" min="0" max="99" value="0"><span>Saat</span></label><label><input type="number" id="tmM" min="0" max="59" value="5"><span>Dakika</span></label><label><input type="number" id="tmS" min="0" max="59" value="0"><span>Saniye</span></label></div>
<div class="presets"><button data-add="60">+1 dk</button><button data-add="300">+5 dk</button><button data-add="600">+10 dk</button><button data-add="1500">+25 dk</button><button data-set="60">1 dk</button><button data-set="180">3 dk</button><button data-set="900">15 dk</button><button data-set="1800">30 dk</button><button data-set="3600">1 sa</button></div>
<div class="row-actions center"><button class="btn primary big" id="tmStart">Başlat</button><button class="btn big" id="tmPause" disabled>Duraklat</button><button class="btn ghost big" id="tmReset">Sıfırla</button><button class="btn ghost big" data-fullscreen="#tmCard">Tam ekran</button></div></section>`,
    article: `<h2>Zamanlayıcı ile neler yapabilirsiniz?</h2><p>Yemek pişirme, egzersiz setleri, sunum süreleri, çay demleme… Süre dolduğunda tarayıcı sesli uyarı verir ve izin verdiyseniz bildirim gösterir. Sekme başlığında kalan süre görünür, böylece başka bir sekmede çalışırken de takip edebilirsiniz. Odaklanma için özel bir araç arıyorsanız <a href="/pomodoro/">Pomodoro</a>'yu deneyin.</p>`,
  },
  {
    id: 'pomodoro', slug: 'pomodoro', group: 'zaman', nav: 'Pomodoro', icon: 'tomato', short: 'Odaklan, mola ver', badge: 'Yeni',
    title: 'Pomodoro Zamanlayıcı', desc: 'Online Pomodoro zamanlayıcı: 25 dakika odaklan, 5 dakika mola ver. Otomatik döngü, uzun mola, görev etiketi ve günlük sayaç.',
    lead: 'Odaklanma ve mola döngülerini otomatik yönetin. Kısayol: Boşluk başlat/duraklat.',
    keywords: 'ders çalışma odak verimlilik',
    tool: `<section class="card center pomo-card" id="pmCard"><div class="tabs center" id="pmModes"><button class="tab active" data-mode="work">Odak</button><button class="tab" data-mode="short">Kısa mola</button><button class="tab" data-mode="long">Uzun mola</button></div>
<div class="ring-wrap"><svg viewBox="0 0 120 120" class="ring-svg"><circle cx="60" cy="60" r="54" class="ring-bg"/><circle cx="60" cy="60" r="54" class="ring-fg" id="pmRing"/></svg><div class="ring-center"><div class="big-time mono" id="pmT">25:00</div><div class="muted small" id="pmInfo">Bugün 0 pomodoro</div></div></div>
<input id="pmTask" class="task-in" maxlength="60" placeholder="Şu an ne üzerinde çalışıyorsun?">
<div class="row-actions center"><button class="btn primary big" id="pmStart">Başlat</button><button class="btn ghost big" id="pmSkip">Atla</button><button class="btn ghost big" id="pmReset">Sıfırla</button></div></section>
<section class="card"><h3 class="card-title">Ayarlar</h3><div class="form-grid"><label>Odak (dk)<input type="number" id="pmW" value="25" min="1" max="120"></label><label>Kısa mola (dk)<input type="number" id="pmS" value="5" min="1" max="60"></label><label>Uzun mola (dk)<input type="number" id="pmL" value="15" min="1" max="60"></label><label>Uzun mola aralığı<input type="number" id="pmN" value="4" min="2" max="10"></label><label class="check"><input type="checkbox" id="pmAuto" checked> Sonraki aşamayı otomatik başlat</label></div></section>`,
    article: `<h2>Pomodoro tekniği</h2><p>1980'lerin sonunda geliştirilen Pomodoro tekniği, çalışmayı genellikle 25 dakikalık odak bloklarına böler ve her bloktan sonra 5 dakikalık kısa bir mola verir. Dört blokta bir 15-30 dakikalık uzun mola yapılır. Kısa ve sınırlı süreler, işe başlamayı kolaylaştırır ve dikkat dağınıklığını azaltır. Ayarlarınız ve günlük pomodoro sayınız tarayıcınızda saklanır.</p>`,
  },
  {
    id: 'namaz', slug: 'namaz-vakitleri', group: 'zaman', nav: 'Namaz Vakitleri', icon: 'sunrise', short: '81 il, sıradaki vakit', badge: 'Yeni',
    title: 'Namaz Vakitleri', desc: 'Namaz vakitleri: 81 il için bugünkü imsak, güneş, öğle, ikindi, akşam ve yatsı vakitleri ve sıradaki vakte kalan süre.',
    lead: 'İlinizi seçin; bugünün vakitlerini ve sıradaki vakte kalan süreyi görün.',
    keywords: 'ezan imsak iftar sahur akşam ezanı',
    tool: `<section class="card"><div class="add-row"><select id="nmCity"></select><span class="muted small" id="nmSrc"></span></div></section>
<section class="card center"><div class="eyebrow" id="nmNextName">SIRADAKİ VAKİT</div><div class="big-time mono" id="nmLeft">--:--:--</div><div class="muted" id="nmDate">&nbsp;</div></section>
<section class="prayer-grid" id="nmGrid"></section>`,
    article: `<h2>Vakitler nasıl hesaplanıyor?</h2><p>Vakitler, seçtiğiniz ilin koordinatlarına göre Diyanet İşleri Başkanlığı'nın hesaplama yöntemiyle (Türkiye yöntemi) AlAdhan açık zaman servisi üzerinden alınır ve gün boyunca tarayıcınızda saklanır. İlçeler arasında birkaç dakikalık fark olabileceğinden, kesin vakitler için Diyanet'in resmî takvimini esas alınız.</p>`,
  },
  {
    id: 'hakkinda', slug: 'hakkinda', group: 'x', hidden: true, nav: 'Hakkında', icon: 'logo', related: false,
    title: 'Hakkında', desc: 'Alp Tek, Alp Yazılım tarafından geliştirilen ücretsiz canlı saat ve zaman araçları platformudur.',
    tool: `<section class="card article"><p><strong>Alp Tek</strong>, Alp Yazılım tarafından geliştirilen, tamamen ücretsiz ve üyelik gerektirmeyen bir zaman araçları platformudur. Amacımız; atomik saatle senkronize doğru saat, güncel sınav ve bayram sayaçları ve günlük hayatı kolaylaştıran hesaplama araçlarını tek bir sade, hızlı ve reklamı rahatsız etmeyen arayüzde sunmak.</p><h2>İlkelerimiz</h2><ul><li><strong>Doğruluk:</strong> Saat, birden fazla zaman sunucusundan ölçülen farkla düzeltilir; tarihler resmî kaynaklardan (MEB, ÖSYM, Diyanet) alınır.</li><li><strong>Gizlilik:</strong> Girdiğiniz tarihler, alarmlar ve sayaçlar yalnızca sizin tarayıcınızda saklanır.</li><li><strong>Hız:</strong> Site statik olarak sunulur, uygulama gibi yüklenebilir ve çevrimdışı çalışır.</li></ul><p>Öneri ve hata bildirimleriniz bizim için değerlidir.</p></section>`,
  },
  {
    id: 'gizlilik', slug: 'gizlilik', group: 'x', hidden: true, nav: 'Gizlilik Politikası', icon: 'logo', related: false,
    title: 'Gizlilik Politikası', desc: 'Alp Tek gizlilik politikası ve çerez kullanımı.',
    tool: `<section class="card article"><p>Son güncelleme: Aralık 2026</p><h2>Topladığımız veriler</h2><p>Alp Tek üyelik sistemi içermez ve kişisel veri toplamaz. Oluşturduğunuz sayaçlar, alarmlar, favoriler, tema tercihleri ve şehir listeleri yalnızca cihazınızdaki tarayıcı depolamasında (localStorage) saklanır ve sunucularımıza gönderilmez.</p><h2>Üçüncü taraf hizmetler</h2><p>Saat senkronizasyonu için timeapi.io ve kendi sunucumuz, namaz vakitleri için api.aladhan.com servislerine istek gönderilir; bu isteklerde yalnızca teknik bilgiler (IP adresi, tarayıcı bilgisi) ilgili hizmete iletilir. Yazı tipleri Google Fonts üzerinden yüklenir.</p><h2>Reklamlar ve çerezler</h2><p>Sitede Google AdSense reklamları gösterilebilir. Google ve iş ortakları, ziyaretlerinize dayalı reklam sunmak için çerez kullanabilir. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" rel="noopener" target="_blank">Google Reklam Ayarları</a> sayfasından kapatabilirsiniz.</p><h2>Verilerinizi silme</h2><p>Tarayıcınızın site verilerini temizleyerek Alp Tek'in cihazınızda sakladığı tüm bilgileri silebilirsiniz.</p></section>`,
  },
];

pages.push(...require('./games/pages'));

pages.splice(pages.findIndex((x) => x.id === 'hafta') + 1, 0, ...require('./sinif'));
module.exports = { site, groups, pages };
