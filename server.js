const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(express.static('public'));

// Yayıncılar: { socketId: { id, socket, viewers: Set } }
const broadcasters = new Map();
// İzleyiciler: { socketId: { id, socket, broadcasterId } }
const watchers = new Map();

io.on('connection', (socket) => {
    console.log(`[${new Date().toISOString()}] Yeni bağlantı: ${socket.id}`);

    // Yayıncı kaydı
    socket.on('broadcaster', (broadcasterInfo) => {
        console.log(`[${new Date().toISOString()}] Yayıncı kaydedildi: ${socket.id}`);
        
        const broadcaster = {
            id: socket.id,
            socket: socket,
            viewers: new Set(),
            info: broadcasterInfo || {}
        };
        
        broadcasters.set(socket.id, broadcaster);
        
        // Mevcut yayıncıları listele
        const broadcastersList = Array.from(broadcasters.values()).map(b => ({
            id: b.id,
            viewers: b.viewers.size,
            info: b.info
        }));
        
        io.emit('broadcasters', broadcastersList);
        socket.emit('broadcaster-registered', { id: socket.id });
    });

    // İzleyici kaydı
    socket.on('watcher', (broadcasterId) => {
        console.log(`[${new Date().toISOString()}] İzleyici kaydedildi: ${socket.id} -> ${broadcasterId}`);
        
        const broadcaster = broadcasters.get(broadcasterId);
        if (!broadcaster) {
            socket.emit('error', { message: 'Yayıncı bulunamadı' });
            return;
        }

        const watcher = {
            id: socket.id,
            socket: socket,
            broadcasterId: broadcasterId
        };

        watchers.set(socket.id, watcher);
        broadcaster.viewers.add(socket.id);

        // Yayıncıya yeni izleyici haber ver
        broadcaster.socket.emit('watcher', socket.id);
        
        // Yayıncıya izleyici sayısını güncelle
        io.emit('broadcasters', Array.from(broadcasters.values()).map(b => ({
            id: b.id,
            viewers: b.viewers.size,
            info: b.info
        })));
    });

    // WebRTC Offer
    socket.on('offer', (to, offer) => {
        const watcher = watchers.get(to);
        if (watcher) {
            io.to(to).emit('offer', socket.id, offer);
        }
    });

    // WebRTC Answer
    socket.on('answer', (to, answer) => {
        const broadcaster = broadcasters.get(to);
        if (broadcaster) {
            broadcaster.socket.emit('answer', socket.id, answer);
        }
    });

    // ICE Candidate
    socket.on('candidate', (to, candidate) => {
        io.to(to).emit('candidate', socket.id, candidate);
    });

    // Bağlantı kesildiğinde temizlik
    socket.on('disconnect', () => {
        console.log(`[${new Date().toISOString()}] Bağlantı kesildi: ${socket.id}`);

        // Yayıncı mı?
        if (broadcasters.has(socket.id)) {
            const broadcaster = broadcasters.get(socket.id);
            
            // Tüm izleyicilere bildir
            broadcaster.viewers.forEach(watcherId => {
                io.to(watcherId).emit('broadcaster-disconnected');
            });

            broadcasters.delete(socket.id);
            console.log(`[${new Date().toISOString()}] Yayıncı silindi: ${socket.id}`);
        }

        // İzleyici mi?
        if (watchers.has(socket.id)) {
            const watcher = watchers.get(socket.id);
            const broadcaster = broadcasters.get(watcher.broadcasterId);
            
            if (broadcaster) {
                broadcaster.viewers.delete(socket.id);
                broadcaster.socket.emit('watcher-disconnected', socket.id);
            }

            watchers.delete(socket.id);
            console.log(`[${new Date().toISOString()}] İzleyici silindi: ${socket.id}`);
        }

        // Yayıncı listesini güncelle
        io.emit('broadcasters', Array.from(broadcasters.values()).map(b => ({
            id: b.id,
            viewers: b.viewers.size,
            info: b.info
        })));
    });

    socket.on('error', (error) => {
        console.error(`[${new Date().toISOString()}] Socket hatası (${socket.id}):`, error);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`\n╔════════════════════════════════════════╗`);
    console.log(`║   WebRTC Yayın Sunucusu Başlatıldı   ║`);
    console.log(`║   Port: ${PORT.toString().padEnd(28)}║`);
    console.log(`║   URL: http://localhost:${PORT}${' '.repeat(18 - PORT.toString().length)}║`);
    console.log(`╚════════════════════════════════════════╝\n`);
});

// Hata yönetimi
process.on('uncaughtException', (error) => {
    console.error('Beklenmeyen hata:', error);
});