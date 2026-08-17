# 📺 Profesyonel WebRTC Yayın Sistemi

Modern WebRTC teknolojisini kullanan canlı yayın uygulaması. Yayıncı ve izleyiciler arasında düşük gecikmeli peer-to-peer video streaming.

## 🚀 Özellikler

✅ **WebRTC P2P Streaming** - Doğrudan peer bağlantısı  
✅ **Multi-Peer** - Birden fazla izleyici desteği  
✅ **Socket.IO Signaling** - Gerçek zamanlı sinyal iletişimi  
✅ **Profesyonel UI/UX** - Modern ve responsive tasarım  
✅ **Error Handling** - Kapsamlı hata yönetimi  
✅ **Live Stats** - Bağlantı bilgileri ve istatistikler  
✅ **Türkçe Arayüz** - Tam Türkçe dil desteği  

## 📋 Sistem Gereksinimleri

- Node.js 14+ 
- npm veya yarn
- Modern tarayıcı (Chrome, Firefox, Edge, Safari)
- HTTPS bağlantısı (kameraya erişim için)

## 💾 Kurulum

### 1. Repository'yi Klonla
```bash
git clone https://github.com/Tugrahankotan/kAMRA.git
cd kAMRA
git checkout webrtc-broadcast
```

### 2. Bağımlılıkları Yükle
```bash
npm install
```

### 3. Sunucuyu Başlat
```bash
npm start
```

Sunucu `http://localhost:3000` adresinde çalışacak.

## 🎮 Kullanım

### Yayıncı Olarak Kullanım
1. `http://localhost:3000/broadcaster.html` adresine gidin
2. "▶ Yayını Başlat" butonuna tıklayın
3. Kamera izni verin
4. İzleyiciler bağlandığında sayı artacak

### İzleyici Olarak Kullanım
1. `http://localhost:3000/watcher.html` adresine gidin
2. Aktif yayınları göreceksiniz
3. İstediğiniz yayına "İzle" butonuyla bağlanın
4. Canlı yayını izleyin

## 📁 Proje Yapısı

```
.
├── server.js                 # Express + Socket.IO sunucusu
├── package.json              # npm bağımlılıkları
├── public/
│   ├── broadcaster.html      # Yayıncı arayüzü
│   ├── broadcaster.js        # Yayıncı mantığı
│   ├── watcher.html          # İzleyici arayüzü
│   ├── watcher.js            # İzleyici mantığı
│   └── styles.css            # Stil dosyası
└── README.md                 # Bu dosya
```

## 🔧 Socket.IO Olayları

### Yayıncı Olayları
- `broadcaster` - Yayıncı kaydı
- `offer` - WebRTC offer gönder
- `answer` - WebRTC answer al
- `candidate` - ICE candidate ilet
- `watcher-disconnected` - İzleyici ayrıldı

### İzleyici Olayları
- `watcher` - İzleyici kaydı
- `broadcaster-disconnected` - Yayıncı ayrıldı

## 🌐 Production Deployment

### Heroku'ya Dağıt
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Railway'e Dağıt
```bash
railway login
railway init
railway up
```

### AWS/Azure'ye Dağıt
İlgili sunucu sağlayıcısının Node.js dağıtım rehberini izleyin.

## 🔐 Güvenlik

- ✅ HTTPS kullan (lütfen HTTP kullanma)
- ✅ CORS ayarlarını kontrol et
- ✅ WebRTC şifreli bağlantı (DTLS-SRTP)
- ✅ Input validasyonu yap

## 🐛 Sorun Giderme

### Kamera Çalışmıyor
- HTTPS protokolü kullandığınızdan emin olun
- Tarayıcı izinlerini kontrol edin
- Başka bir uygulamanın kamerayı kullanıp kullanmadığını kontrol edin

### Bağlantı Kurulamıyor
- Socket.IO bağlantısını kontrol edin
- Firewall ayarlarını kontrol edin
- Browser console'da hataları kontrol edin

### Video Görünmüyor
- İzleyiciye yayıncının başlatıldığını bildirin
- WebRTC bağlantı durumunu kontrol edin
- Tarayıcı konsol hatalarını kontrol edin

## 📊 Performans İpuçları

1. **Video Çözünürlüğü** - Bant genişliğine göre ayarlayın
2. **FPS** - 30 FPS ideal, daha fazla bant genişliği tüketir
3. **ICE Servers** - Kendi STUN/TURN sunucularını konfigüre edin
4. **Codec** - H.264 en uyumlu seçenek

## 📚 Kaynaklar

- [WebRTC Docs](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [Socket.IO Docs](https://socket.io/docs/)
- [Express Docs](https://expressjs.com/)

## 📝 Lisans

MIT License - Detaylar için LICENSE dosyasına bakın

## 👨‍💻 Yazar

**Tugrahankotan** - WebRTC & Node.js Developer

## 🤝 Katkı Yap

Katkılar hoş geldiniz! İssue açın veya Pull Request gönderin.

## 📞 İletişim

- GitHub: [@Tugrahankotan](https://github.com/Tugrahankotan)
- Email: [contact@example.com]

---

**⭐ Projeyi beğendiysen Star vermeyi unutma!**