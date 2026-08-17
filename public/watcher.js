class WatcherApp {
    constructor() {
        this.socket = io();
        this.peerConnection = null;
        this.currentBroadcasterId = null;
        
        this.config = {
            iceServers: [
                { urls: ['stun:stun.l.google.com:19302'] },
                { urls: ['stun:stun1.l.google.com:19302'] }
            ]
        };

        this.setupUI();
        this.setupSocketEvents();
        this.loadBroadcasters();
    }

    setupUI() {
        document.getElementById('backBtn').addEventListener('click', () => this.stopWatching());
    }

    setupSocketEvents() {
        this.socket.on('broadcasters', (broadcasters) => {
            this.displayBroadcasters(broadcasters);
        });

        this.socket.on('offer', (broadcasterId, offer) => {
            this.handleOffer(broadcasterId, offer);
        });

        this.socket.on('candidate', (broadcasterId, candidate) => {
            if (this.peerConnection && candidate) {
                this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            }
        });

        this.socket.on('broadcaster-disconnected', () => {
            this.showNotification('Yayıncı bağlantısı kesildi.', 'warning');
            this.stopWatching();
        });
    }

    loadBroadcasters() {
        this.socket.emit('get-broadcasters');
    }

    displayBroadcasters(broadcasters) {
        const list = document.getElementById('broadcastersList');
        list.innerHTML = '';

        if (broadcasters.length === 0) {
            list.innerHTML = '<p class="no-data">Aktif yayın bulunmamaktadır.</p>';
            return;
        }

        broadcasters.forEach(broadcaster => {
            const card = document.createElement('div');
            card.className = 'broadcaster-card';
            card.innerHTML = `
                <div class="card-header">
                    <h3>Yayın</h3>
                    <span class="live-badge">🔴 CANLІ</span>
                </div>
                <div class="card-body">
                    <p>İzleyici: <strong>${broadcaster.viewers}</strong></p>
                </div>
                <button class="btn btn-primary" onclick="app.watchBroadcaster('${broadcaster.id}')">
                    İzle
                </button>
            `;
            list.appendChild(card);
        });
    }

    watchBroadcaster(broadcasterId) {
        this.currentBroadcasterId = broadcasterId;
        document.getElementById('broadcastersList').parentElement.classList.add('hidden');
        document.getElementById('watcherSection').classList.remove('hidden');

        this.socket.emit('watcher', broadcasterId);
    }

    async handleOffer(broadcasterId, offer) {
        try {
            this.peerConnection = new RTCPeerConnection(this.config);

            this.peerConnection.ontrack = (event) => {
                console.log('Track alındı:', event.track);
                document.getElementById('watcherVideo').srcObject = event.streams[0];
                this.updateWatcherStatus('Bağlandı ✓');
            };

            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    this.socket.emit('candidate', broadcasterId, event.candidate);
                }
            };

            this.peerConnection.onconnectionstatechange = () => {
                console.log('Bağlantı durumu:', this.peerConnection.connectionState);
            };

            await this.peerConnection.setRemoteDescription(
                new RTCSessionDescription(offer)
            );

            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);

            this.socket.emit('answer', broadcasterId, this.peerConnection.localDescription);

        } catch (error) {
            console.error('Hata:', error);
            this.showNotification('Bağlantı hatası: ' + error.message, 'error');
        }
    }

    stopWatching() {
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }

        document.getElementById('watcherVideo').srcObject = null;
        document.getElementById('watcherSection').classList.add('hidden');
        document.getElementById('broadcastersList').parentElement.classList.remove('hidden');

        this.loadBroadcasters();
    }

    updateWatcherStatus(status) {
        document.getElementById('watcherStatus').textContent = status;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 3000);
    }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new WatcherApp();
});