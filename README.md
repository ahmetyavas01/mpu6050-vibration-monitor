# ESP32 Vibration Monitor

Modern bir Electron.js masaüstü uygulaması ile ESP32 titreşim sensörü verilerini gerçek zamanlı olarak izleyin.

## Özellikler

🌊 **Gerçek Zamanlı İzleme**: ESP32'den 100ms'de bir veri alır
📊 **Canlı Grafik**: Chart.js ile güzel görselleştirme
🔗 **Bağlantı Durumu**: Anlık bağlantı durumu göstergesi
📈 **İstatistikler**: Maksimum, ortalama, frekans bilgileri
🎨 **Modern Arayüz**: Beyaz ve temiz tasarım
⚡ **Yüksek Performans**: Optimize edilmiş veri işleme

## Kurulum

1. **Node.js Bağımlılıklarını Yükleyin**:
   ```bash
   npm install
   ```

2. **Uygulamayı Başlatın**:
   ```bash
   npm start
   ```

   Geliştirme modu için:
   ```bash
   npm run dev
   ```

## Kullanım

1. **ESP32 Bağlantısı**: Uygulamanın sağ panelinde ESP32'nizin IP adresini girin
2. **İzleme Başlatma**: "İzlemeyi Başlat" butonuna tıklayın
3. **Veri Görüntüleme**: Sol panelde gerçek zamanlı grafik, sağ panelde istatistikler görünür
4. **Bağlantı Durumu**: Üst sağ köşede bağlantı durumunu kontrol edin

## ESP32 Kodunuz

Uygulamanız şu endpoint'i kullanır:
- **URL**: `http://YOUR_ESP32_IP/data`
- **Method**: GET
- **Response**: `{"vibration": 1.23}`

Mevcut ESP32 kodunuz bu formatta veri sunuyor, bu yüzden ek değişiklik gerekmez.

## Teknik Detaylar

### Dosya Yapısı
```
electron_1/
├── main.js           # Ana Electron process
├── preload.js        # Güvenli IPC köprüsü
├── index.html        # UI layout
├── renderer.js       # Frontend JavaScript
├── package.json      # Bağımlılıklar
└── README.md         # Dokümantasyon
```

### Kullanılan Teknolojiler
- **Electron.js**: Masaüstü uygulama framework'ü
- **Chart.js**: Grafik görselleştirme
- **Axios**: HTTP istekleri
- **Modern CSS**: Gradient'ler, backdrop-filter, flexbox/grid

### Performans Optimizasyonları
- Maksimum 100 veri noktası tutma
- Chart animasyonlarını kapatma
- Efficient DOM updates
- Memory-friendly data handling

## Sorun Giderme

### Bağlantı Problemi
- ESP32'nin WiFi'ye bağlı olduğundan emin olun
- IP adresinin doğru olduğunu kontrol edin
- Firewall ayarlarını kontrol edin

### Yavaş Performans
- Çok fazla veri noktası varsa sayıyı azaltın (maxDataPoints)
- Chart update sıklığını ayarlayın

## Özelleştirme

### Veri Güncelleme Sıklığı
`main.js` dosyasında interval süresini değiştirebilirsiniz:
```javascript
dataInterval = setInterval(fetchVibrationData, 100); // 100ms
```

### Maksimum Veri Noktası
`renderer.js` dosyasında veri tutma sayısını ayarlayabilirsiniz:
```javascript
this.maxDataPoints = 100; // Son 100 veri
```

### Tema Renkleri
`index.html` içindeki CSS değişkenlerini düzenleyerek tema renklerini değiştirebilirsiniz.

## Lisans

MIT License - Özgürce kullanabilir ve değiştirebilirsiniz.
