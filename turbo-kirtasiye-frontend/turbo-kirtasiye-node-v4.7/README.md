# TURBO KIRTASİYE V4.3

Mevcut arayüzün Node.js + SQLite sürümü. Tarayıcıya dayalı localStorage kaldırıldı.
HTML yalnızca arayüzü oluşturur; JavaScript işlemleri API üzerinden sunucuya
gönderir. SQLite kayıtları sunucunun diskinde saklar.

## Windows'ta başlangıç
1. Node.js 24 veya daha yeni sürümü kurun.
2. ZIP dosyasını bir klasöre çıkarın.
3. BASLAT.bat dosyasına çift tıklayın (alternatif: klasörde terminal açıp npm start).
4. Tarayıcıda http://localhost:3000 adresini açın.
5. Uygulama kullanılırken sunucu penceresi açık kalmalıdır.

Ek npm paketi kurmak gerekmez. Veritabanı ilk çalıştırmada
data/kirtasiye.sqlite konumunda oluşur. İlk açılışta 15 katalog ürünü tanımlanır;
stokları sıfırdır ve satış fiyatları girilmelidir.

## Önceki HTML sürümünden aktarım
Eski HTML dosyanızı, kayıtlarınızın bulunduğu tarayıcıda açın.
Yedekleme bölümünden JSON yedeği indirin. Yeni uygulamada Yedekleme > Yedek seç
ile bu dosyayı yükleyin. Bu işlem mevcut yeni veritabanındaki kayıtları değiştirir;
önce yeni uygulamadaki verilerin de yedeğini alın.

## Dosyalar
- public/index.html: arayüz
- public/app.css: tema ve görünüm
- public/app.js: tarayıcıdaki JavaScript uygulaması
- public/leaf.svg: logo
- public/assets/products: ürün fotoğrafları
- public/shared.js: ortak veri şeması ve normalizasyon
- server.js: yerel HTTP API ve SQLite işlemleri
- data/kirtasiye.sqlite: çalıştırınca otomatik oluşturulur

SQLite'da ürün, satış, stok hareketi, kasa, tedarikçi, alım ve personel için ayrı
tablolar, her kayıt için JSON içeriği ve sıra alanı bulunur. Ayarlar ve veri
sürümü ayrı tabloda saklanır. Güncellemeler tek işlemde tamamlanır; eski sekmeden
yapılan kayıt yeni veriyi ezmez, yenileme ister.

Bu sürüm yerel tek bilgisayar kullanımı içindir: 127.0.0.1 adresine bağlıdır,
internete açılmaz. Personel kayıtları giriş hesabı değildir. Çok bilgisayarlı
veya internet üzerinden kullanım için ayrıca kimlik doğrulama, yetkilendirme,
sunucu tarafı işlem bazlı API ve güvenli dağıtım geliştirilmelidir.
Yedekleme bölümünden düzenli JSON yedeği alın. SQLite dosyasını elle kopyalayacaksanız
önce sunucuyu kapatın (WAL dosyaları dahil tutarlı kopyalama için).

## V4.3 personel profili
Personelin adına veya satırına tıklayın: telefon, doğum tarihi, adres ve maskeli
örnek kimlik bilgisi ile satış toplamları görünür. Kimlik numarasının tamamı
saklanmaz, yalnız son dört rakam tutulur. Yerel veritabanı ve JSON yedekleri
şifreli değildir; gerçek kişisel verileri girmeyin, yalnızca örnek veriler
kullanın. Önceki personel kayıtlarının yeni alanları ilk açılışta boş görünür.
Güncelleme için önce uygulamayı kapatın ve yedeğini alın; mevcut data klasörünü
koruyarak yeni proje dosyalarını eski proje klasörüne kopyalayın.

## V4.4 Mağaza simülasyonu
Sol menüde Mağaza simülasyonu açılır. Başlat, Duraklat, Sıfırla, yaya
yoğunluğu ve hız seçenekleri vardır. Bazı yaya müşteriler içeri girer,
bazıları geçer; bütçe, ilgi, mevcut stok ve kasa sırası sonucu etkiler.
Simülasyon otomatik olarak gerçek envanterin geçici kopyasını alır; satılabilir
ürün yoksa açıkça belirtilen örnek ürün kataloğuna geçer. Deneme modu yalnızca
tarayıcı belleğinde çalışır. Gerçek stok, personel, satış, kasa ve veritabanı
kayıtlarını değiştirmez. Sayfa değiştirilince duraklar, yenilenince sıfırlanır.

## V4.5 3B mağaza
Simülasyonun görünümü özgün WebGL 3B sahneye dönüştürüldü. Kırtasiye
tezgâhı, rafları, kalemler, defterler, kağıt ve ambalajlı ürün modelleri,
yaya karakterleri, eklem hareketli yürüyüş, alışveriş poşetleri, sokak ve
çevre yapıları üç boyutludur. Kamera menüsü, fareyle döndürme ve yakınlaştırma
kullanılabilir. WebGL desteklenmezse eski basit görünüm kullanılabilir.
Harici paket veya internet gerekli değildir. Simülasyon verileri gerçek
veritabanına yazılmaz.

## V4.6 sabit 2B kamera ve sabit yürüyüş hızı
Serbest WebGL 3B kamera kaldırıldı. Mağaza, çevre ve karakterler Canvas 2D ile
izometrik, sabit bir açıdan çizilir. Yaya hızı kişiye göre sabit 1.26–1.48
birim/saniyedir; yürüyüş güzergâhının süresi uzunluğuyla orantılıdır.
Kasa ve raflar için duraklamalar yürüyüşten ayrılır. Hız seçeneği kaldırıldı.
Deneme verileri gerçek stok/kasa kayıtlarına yazılmaz.

## V4.7 personel atamaları ve şehir sahnesi
- Simülasyon ekranında kasiyer, temizlikçi ve güvenlik için üç ayrı aktif
  personel seçin ve Atamaları kaydet düğmesine basın. Atamalar SQLite'daki
  ayarlara kaydedilir; aynı personel iki göreve atanamaz.
- İsimler karakterlerin üzerinde görünür. Atama yoksa görev adı gösterilir.
- Kasiyer kasanın arkasında durur; güvenlik girişte bekler. Temizlikçi
  ilk 7 saniyeden sonra ve yaklaşık 65 saniyelik aralıklarla temizlik turuna çıkar.
- Müşteriler tezgâh ve standların çevresinden geçer. Yollar engel sınırlarına
  göre oluşturulur; hareket ve mobilya çizimi derinliğe göre sıralanır.
- Sabit 2B kamera korunur. Evler, sokak, kaldırımlar ve park edilmiş araçlar eklenir.
- Deneme satışları yine gerçek stok/kasa kayıtlarını değiştirmez.
