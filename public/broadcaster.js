class BroadcasterApp {
    constructor() {
        this.socket = io();
        this.peerConnections = new Map();
        this.stream = null;
        this.broadcasterId = null;
        
        this.config = {
            iceServers: [
                { urls: ['stun:stun.l.google.com:19302'] },
                { urls: ['stun:stun1.l.google.com:19302'] }
            ]
        };

        this.videoConstraints = {
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                frameRate: { ideal: 30 }
            },
            audio: false
        };

        this.setupUI();
        this.setupSocketEvents();
    }

    setupUI() {
        document.getElementById('startBtn').addEventListener('click', () => this.startBroadcast());
        document.getElementById('stopBtn').addEventListener('click', () => this.stopBroadcast());
    }

    setupSocketEvents() {
        this.socket.on('connect', () => {
            this.updateStatus('online', 'Sunucuya Bağlandı');
            this.broadcasterId = this.socket.id;
            document.getElementById('broadcasterId').textContent = this.broadcasterId.substring(0, 8) + '...';
        });

        this.socket.on('disconnect', () => {
            this.updateStatus('offline', 'Sunucudan Ayrıldı');
            this.stopBroadcast();
        });

        this.socket.on('watcher', (watcherId) => {
            console.log('Yeni izleyici:', watcherId);
            this.createPeerConnection(watcherId);
        });

        this.socket.on('answer', (watcherId, answer) => {
            const peerConnection = this.peerConnections.get(watcherId);
            if (peerConnection) {
                peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
            }
        });

        this.socket.on('candidate', (watcherId, candidate) => {
            const peerConnection = this.peerConnections.get(watcherId);
            if (peerConnection && candidate) {
                peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            }
        });

        this.socket.on('watcher-disconnected', (watcherId) => {
            console.log('İzleyici ayrıldı:', watcherId);
            this.closePeerConnection(watcherId);
        });

        this.socket.on('error', (error) => {
            console.error('Hata:', error);
            this.showNotification('Hata: ' + error.message, 'error');
        });
    }

    async startBroadcast() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia(this.videoConstraints);
            document.getElementById('video').srcObject = this.stream;
            
            const settings = this.stream.getVideoTracks()[0].getSettings();
            document.getElementById('resolution').textContent = 
                `${settings.width}x${settings.height}`;
            document.getElementById('fps').textContent = settings.frameRate + ' FPS';

            this.socket.emit('broadcaster', {
                startTime: new Date(),
                resolution: `${settings.width}x${settings.height}`
            });

            this.updateUI(true);
            this.startStatsMonitoring();
            this.showNotification('Yayın başlatıldı! 🎬', 'success');

        } catch (error) {
            this.showNotification('Kamera erişim hatası. HTTPS kullandığınızdan emin olun.', 'error');
            console.error(error);
        }
    }

    stopBroadcast() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        this.peerConnections.forEach((pc, id) => this.closePeerConnection(id));

        document.getElementById('video').srcObject = null;
        document.getElementById('resolution').textContent = '-';
        document.getElementById('fps').textContent = '-';
        document.getElementById('viewerCount').textContent = '0';

        this.updateUI(false);
        this.showNotification('Yayın durduruldu.', 'info');
    }

    createPeerConnection(watcherId) {
        const peerConnection = new RTCPeerConnection(this.config);
        this.peerConnections.set(watcherId, peerConnection);

        this.stream.getTracks().forEach(track => {
            peerConnection.addTrack(track, this.stream);
        });

        peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.socket.emit('candidate', watcherId, event.candidate);
            }
        };

        peerConnection.onconnectionstatechange = () => {
            console.log('Bağlantı durumu:', peerConnection.connectionState);
            const count = Array.from(this.peerConnections.values()).filter(
                pc => pc.connectionState === 'connected'
            ).length;
            document.getElementById('viewerCount').textContent = count;
        };

        peerConnection.createOffer()
            .then(sdp => peerConnection.setLocalDescription(sdp))
            .then(() => {
                this.socket.emit('offer', watcherId, peerConnection.localDescription);
            })
            .catch(error => console.error('Offer hatası:', error));
    }

    closePeerConnection(watcherId) {
        const peerConnection = this.peerConnections.get(watcherId);
        if (peerConnection) {
            peerConnection.close();
            this.peerConnections.delete(watcherId);
        }
    }

    startStatsMonitoring() {
        setInterval(async () => {
            if (!this.stream || this.stream.getTracks().length === 0) return;

            const stats = await this.peerConnections.values().next().value?.getStats();
            // Stats analizi yapılabilir
        }, 1000);
    }

    updateUI(isRunning) {
        document.getElementById('startBtn').disabled = isRunning;
        document.getElementById('stopBtn').disabled = !isRunning;
    }

    updateStatus(status, message) {
        const badge = document.getElementById('connectionStatus');
        badge.className = 'status-badge ' + status;
        badge.textContent = '● ' + message;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BroadcasterApp();
});