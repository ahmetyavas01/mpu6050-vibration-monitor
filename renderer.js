class VibrationMonitor {
    constructor() {
        this.chart = null;
        this.isMonitoring = false;
        this.vibrationData = [];
        this.maxDataPoints = 100; // Son 100 veri noktası
        this.stats = {
            max: 0,
            sum: 0,
            count: 0,
            lastUpdateTime: Date.now()
        };
        
        this.initializeChart();
        this.setupEventListeners();
        this.setupDataListener();
    }

    initializeChart() {
        const ctx = document.getElementById('vibrationChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Vibration (g)',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Gerçek Zamanlı Titreşim Verileri',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Zaman'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Titreşim (g)'
                        },
                        min: 0,
                        max: 3,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                animation: {
                    duration: 0 // Gerçek zamanlı için animasyonu kapat
                }
            }
        });
    }

    setupEventListeners() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const espIP = document.getElementById('espIP');

        startBtn.addEventListener('click', () => this.startMonitoring());
        stopBtn.addEventListener('click', () => this.stopMonitoring());
        
        espIP.addEventListener('change', (e) => {
            window.electronAPI.updateESP32IP(`http://${e.target.value}`);
        });
    }

    setupDataListener() {
        window.electronAPI.onVibrationData((data) => {
            this.handleVibrationData(data);
        });
    }

    async startMonitoring() {
        try {
            await window.electronAPI.startMonitoring();
            this.isMonitoring = true;
            this.updateButtonStates();
            this.resetStats();
        } catch (error) {
            console.error('Monitoring başlatma hatası:', error);
        }
    }

    async stopMonitoring() {
        try {
            await window.electronAPI.stopMonitoring();
            this.isMonitoring = false;
            this.updateButtonStates();
        } catch (error) {
            console.error('Monitoring durdurma hatası:', error);
        }
    }

    updateButtonStates() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        
        if (this.isMonitoring) {
            startBtn.disabled = true;
            startBtn.textContent = 'İzleme Aktif';
            stopBtn.disabled = false;
        } else {
            startBtn.disabled = false;
            startBtn.textContent = 'İzlemeyi Başlat';
            stopBtn.disabled = true;
        }
    }

    handleVibrationData(data) {
        const { vibration, timestamp, connected, error } = data;
        
        // Bağlantı durumunu güncelle
        this.updateConnectionStatus(connected, error);
        
        if (connected && vibration !== undefined) {
            // Veri noktası ekle
            this.addDataPoint(vibration, timestamp);
            
            // İstatistikleri güncelle
            this.updateStats(vibration);
            
            // UI'yi güncelle
            this.updateUI(vibration);
        }
    }

    updateConnectionStatus(connected, error) {
        const statusIndicator = document.getElementById('statusIndicator');
        const statusText = document.getElementById('statusText');
        
        if (connected) {
            statusIndicator.className = 'status-indicator connected';
            statusText.textContent = 'Bağlı';
        } else {
            statusIndicator.className = 'status-indicator disconnected';
            statusText.textContent = error ? `Hata: ${error}` : 'Bağlantı Kesildi';
        }
    }

    addDataPoint(vibration, timestamp) {
        const timeLabel = new Date(timestamp).toLocaleTimeString();
        
        // Veri ekle
        this.vibrationData.push({ value: vibration, time: timeLabel, timestamp });
        
        // Maksimum veri noktası sayısını aş
        if (this.vibrationData.length > this.maxDataPoints) {
            this.vibrationData.shift();
        }
        
        // Chart'ı güncelle
        this.updateChart();
    }

    updateChart() {
        const labels = this.vibrationData.map(d => d.time);
        const data = this.vibrationData.map(d => d.value);
        
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = data;
        
        // Y ekseni maksimumunu dinamik olarak ayarla
        const maxValue = Math.max(...data, 1);
        this.chart.options.scales.y.max = Math.max(3, maxValue * 1.2);
        
        this.chart.update('none'); // Animasyon olmadan güncelle
    }

    updateStats(vibration) {
        this.stats.count++;
        this.stats.sum += vibration;
        this.stats.max = Math.max(this.stats.max, vibration);
        
        const now = Date.now();
        const timeDiff = now - this.stats.lastUpdateTime;
        this.stats.lastUpdateTime = now;
        
        // Frekans hesaplama (yaklaşık)
        const frequency = timeDiff > 0 ? Math.round(1000 / timeDiff) : 0;
        
        // İstatistikleri UI'da göster
        document.getElementById('maxVibration').textContent = this.stats.max.toFixed(2);
        document.getElementById('avgVibration').textContent = (this.stats.sum / this.stats.count).toFixed(2);
        document.getElementById('dataCount').textContent = this.stats.count;
        document.getElementById('frequency').textContent = frequency;
    }

    updateUI(vibration) {
        const currentVibration = document.getElementById('currentVibration');
        currentVibration.textContent = vibration.toFixed(2);
        
        // Yüksek titreşim için görsel uyarı
        const metricCard = currentVibration.closest('.metric-card');
        if (vibration > 2.0) {
            metricCard.style.background = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)';
        } else if (vibration > 1.5) {
            metricCard.style.background = 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)';
        } else {
            metricCard.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    }

    resetStats() {
        this.stats = {
            max: 0,
            sum: 0,
            count: 0,
            lastUpdateTime: Date.now()
        };
        
        this.vibrationData = [];
        
        // UI'yi sıfırla
        document.getElementById('currentVibration').textContent = '0.00';
        document.getElementById('maxVibration').textContent = '0.00';
        document.getElementById('avgVibration').textContent = '0.00';
        document.getElementById('dataCount').textContent = '0';
        document.getElementById('frequency').textContent = '0';
        
        // Chart'ı temizle
        this.chart.data.labels = [];
        this.chart.data.datasets[0].data = [];
        this.chart.update();
    }
}

// Uygulama başlatıldığında VibrationMonitor'u initialize et
document.addEventListener('DOMContentLoaded', () => {
    const monitor = new VibrationMonitor();
    
    // Global erişim için window objesine ekle
    window.vibrationMonitor = monitor;
});

