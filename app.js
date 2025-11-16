// MoneyMaker App - Main JavaScript File
class MoneyMakerApp {
    constructor() {
        this.userData = {
            username: '',
            balance: 0,
            totalEarned: 0,
            checkInEarnings: 0,
            adsEarnings: 0,
            quizEarnings: 0,
            spinEarnings: 0,
            lastCheckIn: null,
            adsWatched: 0,
            todayAds: 0,
            lastAdsDate: null,
            completedQuizzes: [],
            withdrawalHistory: [],
            activities: [],
            joinDate: new Date().toISOString()
        };
        
        this.init();
    }
    
    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.startDailyResetTimer();
    }
    
    // Data Management
    loadUserData() {
        const saved = localStorage.getItem('moneymaker_user');
        if (saved) {
            const savedData = JSON.parse(saved);
            this.userData = { ...this.userData, ...savedData };
        }
    }
    
    saveUserData() {
        localStorage.setItem('moneymaker_user', JSON.stringify(this.userData));
    }
    
    // User Actions
    performCheckIn() {
        const today = new Date().toDateString();
        
        if (this.userData.lastCheckIn === today) {
            return { success: false, message: 'Anda sudah melakukan check-in hari ini!' };
        }
        
        this.userData.lastCheckIn = today;
        this.userData.balance += 50000;
        this.userData.totalEarned += 50000;
        this.userData.checkInEarnings += 50000;
        
        this.addActivity({
            title: 'Daily Check-in',
            type: 'earning',
            amount: 50000,
            timestamp: new Date().toLocaleString('id-ID')
        });
        
        this.saveUserData();
        return { success: true, message: 'Check-in berhasil! Anda mendapatkan Rp 50.000' };
    }
    
    watchAd() {
        if (this.userData.todayAds >= 12) {
            return { success: false, message: 'Anda sudah menonton 12 video hari ini!' };
        }
        
        this.userData.todayAds += 1;
        this.userData.balance += 5000;
        this.userData.totalEarned += 5000;
        this.userData.adsEarnings += 5000;
        
        this.addActivity({
            title: `Menonton iklan #${this.userData.todayAds}`,
            type: 'earning',
            amount: 5000,
            timestamp: new Date().toLocaleString('id-ID')
        });
        
        this.saveUserData();
        return { success: true, message: 'Iklan selesai! Anda mendapatkan Rp 5.000' };
    }
    
    spinWheel() {
        const prizes = [10000, 25000, 50000, 75000, 100000, 150000, 200000, 500000];
        const randomPrize = prizes[Math.floor(Math.random() * prizes.length)];
        
        this.userData.balance += randomPrize;
        this.userData.totalEarned += randomPrize;
        this.userData.spinEarnings += randomPrize;
        
        this.addActivity({
            title: 'Spin & Win',
            type: 'earning',
            amount: randomPrize,
            timestamp: new Date().toLocaleString('id-ID')
        });
        
        this.saveUserData();
        return { success: true, amount: randomPrize, message: `Selamat! Anda mendapatkan ${this.formatRupiah(randomPrize)} dari spin!` };
    }
    
    withdraw(method, number, amount, ownerName) {
        if (amount < 50000) {
            return { success: false, message: 'Minimum penarikan adalah Rp 50.000!' };
        }
        
        if (amount > this.userData.balance) {
            return { success: false, message: 'Saldo tidak cukup!' };
        }
        
        if (amount > 10000000) {
            return { success: false, message: 'Maksimal penarikan per hari adalah Rp 10.000.000!' };
        }
        
        this.userData.balance -= amount;
        this.userData.withdrawalHistory.unshift({
            date: new Date().toLocaleString('id-ID'),
            method: method,
            number: number,
            ownerName: ownerName,
            amount: amount,
            status: 'success'
        });
        
        this.addActivity({
            title: `Penarikan ke ${method.toUpperCase()}`,
            type: 'withdrawal',
            amount: amount,
            timestamp: new Date().toLocaleString('id-ID')
        });
        
        this.saveUserData();
        return { success: true, message: `Penarikan berhasil! ${this.formatRupiah(amount)} telah dikirim ke ${method.toUpperCase()}` };
    }
    
    // Quiz Management
    submitQuizAnswer(questionIndex, isCorrect) {
        if (isCorrect) {
            this.userData.balance += 100000;
            this.userData.totalEarned += 100000;
            this.userData.quizEarnings += 100000;
            this.userData.completedQuizzes.push(questionIndex);
            
            this.addActivity({
                title: `Menjawab soal #${questionIndex + 1} dengan benar`,
                type: 'earning',
                amount: 100000,
                timestamp: new Date().toLocaleString('id-ID')
            });
            
            this.saveUserData();
            return { success: true, amount: 100000, message: 'Jawaban benar! Anda mendapatkan Rp 100.000' };
        } else {
            return { success: false, message: 'Jawaban salah! Coba lagi di soal berikutnya.' };
        }
    }
    
    // Activity Management
    addActivity(activity) {
        this.userData.activities.unshift(activity);
        
        if (this.userData.activities.length > 20) {
            this.userData.activities = this.userData.activities.slice(0, 20);
        }
    }
    
    // Daily Reset
    startDailyResetTimer() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        const msUntilMidnight = tomorrow.getTime() - now.getTime();
        
        setTimeout(() => {
            this.resetDailyCounters();
            
            // Set daily reset
            setInterval(() => {
                this.resetDailyCounters();
            }, 24 * 60 * 60 * 1000);
        }, msUntilMidnight);
    }
    
    // Admin Functions
    getAdminStats() {
        const adminRequests = JSON.parse(localStorage.getItem('admin_requests') || '[]');
        const today = new Date().toDateString();
        
        return {
            totalRequests: adminRequests.length,
            pendingRequests: adminRequests.filter(r => r.status === 'pending').length,
            processingRequests: adminRequests.filter(r => r.status === 'processing').length,
            completedRequests: adminRequests.filter(r => r.status === 'success').length,
            failedRequests: adminRequests.filter(r => r.status === 'failed').length,
            todayTotal: adminRequests
                .filter(r => new Date(r.date).toDateString() === today && r.status === 'success')
                .reduce((sum, r) => sum + r.amount, 0)
        };
    }
    
    processWithdrawalRequest(requestId, action, adminName = 'PMmax Technology Limited') {
        const adminRequests = JSON.parse(localStorage.getItem('admin_requests') || '[]');
        const request = adminRequests.find(r => r.id === requestId);
        
        if (!request) {
            return { success: false, message: 'Permintaan tidak ditemukan' };
        }
        
        switch(action) {
            case 'process':
                request.status = 'processing';
                request.processingDate = new Date().toLocaleString('id-ID');
                request.admin = adminName;
                break;
            case 'complete':
                request.status = 'success';
                request.processedDate = new Date().toLocaleString('id-ID');
                request.admin = adminName;
                break;
            case 'reject':
                request.status = 'failed';
                request.processedDate = new Date().toLocaleString('id-ID');
                request.admin = adminName;
                break;
            default:
                return { success: false, message: 'Aksi tidak valid' };
        }
        
        localStorage.setItem('admin_requests', JSON.stringify(adminRequests));
        return { success: true, message: `Permintaan berhasil ${action}` };
    }
    
    exportAdminData() {
        const adminRequests = JSON.parse(localStorage.getItem('admin_requests') || '[]');
        const userData = this.userData;
        
        return {
            withdrawalRequests: adminRequests,
            userStats: this.getUserStats(),
            exportDate: new Date().toISOString()
        };
    }
    
    resetDailyCounters() {
        this.userData.todayAds = 0;
        this.userData.lastAdsDate = new Date().toDateString();
        this.saveUserData();
    }
    
    // Utility Functions
    formatRupiah(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }
    
    getUserStats() {
        return {
            balance: this.userData.balance,
            totalEarned: this.userData.totalEarned,
            checkInEarnings: this.userData.checkInEarnings,
            adsEarnings: this.userData.adsEarnings,
            quizEarnings: this.userData.quizEarnings,
            spinEarnings: this.userData.spinEarnings,
            completedQuizzes: this.userData.completedQuizzes.length,
            totalAdsWatched: this.userData.adsWatched,
            todayAdsWatched: this.userData.todayAds,
            joinDate: this.userData.joinDate,
            lastCheckIn: this.userData.lastCheckIn
        };
    }
    
    setupEventListeners() {
        // Auto-save data periodically
        setInterval(() => {
            this.saveUserData();
        }, 30000); // Save every 30 seconds
        
        // Handle page visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveUserData();
            }
        });
        
        // Handle beforeunload
        window.addEventListener('beforeunload', () => {
            this.saveUserData();
        });
    }
    
    // User Authentication
    login(username) {
        this.userData.username = username;
        this.saveUserData();
        return true;
    }
    
    logout() {
        localStorage.removeItem('moneymaker_user');
        return true;
    }
    
    isAuthenticated() {
        return !!this.userData.username;
    }
}

// Initialize app
const moneyMakerApp = new MoneyMakerApp();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoneyMakerApp;
}