// Mobile Features Module
export class MobileFeatures {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.isPWA = false;
        
    }

    async init() {
        this.setupServiceWorker();
        this.setupPWAFeatures();
        this.setupMobileEventListeners();
        this.setupOfflineSupport();
    }

    async setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                await navigator.serviceWorker.register('/sw.js');
                this.isPWA = true;
                console.log('Service Worker registered');
            } catch (error) {
                console.log('Service Worker registration failed:', error);
            }
        }
    }

    setupPWAFeatures() {
        // Add to homescreen prompt
        this.setupAddToHomeScreen();
        
        // Detect if app is running as PWA
        if (window.matchMedia('(display-mode: standalone)').matches) {
            this.isPWA = true;
            this.enhancePWAExperience();
        }
    }

    setupAddToHomeScreen() {
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            
            // Show install prompt
            this.showInstallPrompt();
        });

        window.addEventListener('appinstalled', () => {
            this.lifeOS.showNotification('LifeOS installed successfully!', 'success');
            this.isPWA = true;
        });
    }

    showInstallPrompt() {
        const installPrompt = document.createElement('div');
        installPrompt.className = 'install-prompt';
        installPrompt.innerHTML = `
            <div class="install-content">
                <h3>Install LifeOS</h3>
                <p>Install for a better experience with offline support</p>
                <div class="install-actions">
                    <button class="btn-secondary" id="cancel-install">Later</button>
                    <button class="btn-primary" id="install-app">Install</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(installPrompt);
        
        document.getElementById('install-app').addEventListener('click', () => {
            this.installPWA();
            installPrompt.remove();
        });
        
        document.getElementById('cancel-install').addEventListener('click', () => {
            installPrompt.remove();
        });
    }

    async installPWA() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                this.lifeOS.showNotification('LifeOS will be installed shortly', 'success');
            }
            
            deferredPrompt = null;
        }
    }

    enhancePWAExperience() {
        // Add PWA-specific enhancements
        document.documentElement.classList.add('pwa-mode');
        
        // Enable enhanced offline features
        this.enableEnhancedOffline();
    }

    setupMobileEventListeners() {
        // Touch gestures for mobile
        this.setupTouchGestures();
        
        // Mobile-specific UI adjustments
        this.optimizeForMobile();
        
        // Battery status monitoring
        this.setupBatteryMonitoring();
    }

    setupTouchGestures() {
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        });
        
        document.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            
            const diffX = touchStartX - touchEndX;
            const diffY = touchStartY - touchEndY;
            
            // Swipe left/right for navigation
            if (Math.abs(diffX) > 50 && Math.abs(diffY) < 50) {
                if (diffX > 0) {
                    this.handleSwipe('left');
                } else {
                    this.handleSwipe('right');
                }
            }
        });
    }

    handleSwipe(direction) {
        const sections = ['dashboard', 'focus', 'projects', 'mindvault', 'habits', 'energy'];
        const currentSection = document.querySelector('.nav-item.active')?.dataset.section || 'dashboard';
        const currentIndex = sections.indexOf(currentSection);
        
        let newIndex;
        if (direction === 'left') {
            newIndex = (currentIndex + 1) % sections.length;
        } else {
            newIndex = (currentIndex - 1 + sections.length) % sections.length;
        }
        
        this.lifeOS.switchSection(sections[newIndex]);
    }

    optimizeForMobile() {
        // Adjust UI for mobile screens
        if (window.innerWidth < 768) {
            document.documentElement.classList.add('mobile-view');
            
            // Simplify UI elements for mobile
            this.simplifyMobileUI();
        }
        
        // Listen for orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleOrientationChange(), 100);
        });
    }

    simplifyMobileUI() {
        // Collapse less important elements on mobile
        const elementsToSimplify = document.querySelectorAll('.card .secondary-content');
        elementsToSimplify.forEach(el => {
            el.classList.add('mobile-collapsed');
        });
    }

    handleOrientationChange() {
        // Refresh UI on orientation change
        this.optimizeForMobile();
    }

    setupBatteryMonitoring() {
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                this.updateBatteryStatus(battery);
                
                battery.addEventListener('levelchange', () => {
                    this.updateBatteryStatus(battery);
                });
                
                battery.addEventListener('chargingchange', () => {
                    this.handleChargingStatus(battery.charging);
                });
            });
        }
    }

    updateBatteryStatus(battery) {
        const batteryLevel = battery.level * 100;
        
        // Save battery level for energy optimization
        localStorage.setItem('lifeOS_batteryLevel', batteryLevel.toString());
        
        // Adjust features based on battery level
        if (batteryLevel < 20) {
            this.enableBatterySaver();
        } else {
            this.disableBatterySaver();
        }
    }

    enableBatterySaver() {
        document.documentElement.classList.add('battery-saver');
        
        // Reduce animations and background processes
        this.reduceResourceUsage();
        
        this.lifeOS.showNotification('Battery saver mode enabled', 'info');
    }

    disableBatterySaver() {
        document.documentElement.classList.remove('battery-saver');
    }

    reduceResourceUsage() {
        // Reduce update frequency
        clearInterval(this.lifeOS.updateIntervals?.datetime);
        this.lifeOS.updateIntervals.datetime = setInterval(() => this.lifeOS.updateDateTime(), 300000); // 5 minutes
        
        // Disable non-essential features
        if (this.lifeOS.modules.rss) {
            this.lifeOS.modules.rss.stopAutoRefresh();
        }
    }

    handleChargingStatus(isCharging) {
        if (isCharging) {
            // Device is charging - can enable more features
            document.documentElement.classList.add('charging');
        } else {
            document.documentElement.classList.remove('charging');
        }
    }

    setupOfflineSupport() {
        // Monitor online/offline status
        window.addEventListener('online', () => {
            this.handleOnlineStatus();
        });
        
        window.addEventListener('offline', () => {
            this.handleOfflineStatus();
        });
        
        // Initial status check
        if (!navigator.onLine) {
            this.handleOfflineStatus();
        }
    }

    handleOfflineStatus() {
        document.documentElement.classList.add('offline');
        this.lifeOS.showNotification('You are offline - using cached data', 'warning');
        
        // Disable features that require internet
        if (this.lifeOS.modules.ai) {
            this.lifeOS.modules.ai.disable();
        }
        
        if (this.lifeOS.modules.rss) {
            this.lifeOS.modules.rss.disableAutoRefresh();
        }
    }

    handleOnlineStatus() {
        document.documentElement.classList.remove('offline');
        this.lifeOS.showNotification('Back online - syncing data', 'success');
        
        // Re-enable online features
        if (this.lifeOS.modules.ai) {
            this.lifeOS.modules.ai.enable();
        }
        
        if (this.lifeOS.modules.rss) {
            this.lifeOS.modules.rss.enableAutoRefresh();
        }
        
        // Sync any pending changes
        this.syncPendingChanges();
    }

    syncPendingChanges() {
        // Sync any data that was saved while offline
        const pendingSync = JSON.parse(localStorage.getItem('lifeOS_pendingSync') || '[]');
        
        if (pendingSync.length > 0) {
            this.lifeOS.showNotification(`Syncing ${pendingSync.length} pending changes`, 'info');
            // Implement sync logic here
            localStorage.removeItem('lifeOS_pendingSync');
        }
    }

    // Push notifications
    async setupPushNotifications() {
        if ('Notification' in window && 'serviceWorker' in navigator) {
            const permission = await Notification.requestPermission();
            
            if (permission === 'granted') {
                this.subscribeToPushNotifications();
            }
        }
    }

    async subscribeToPushNotifications() {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: this.urlBase64ToUint8Array('YOUR_VAPID_PUBLIC_KEY')
            });
            
            // Send subscription to your server
            await this.sendSubscriptionToServer(subscription);
        } catch (error) {
            console.log('Push subscription failed:', error);
        }
    }

    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/\-/g, '+')
            .replace(/_/g, '/');
        
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    async sendSubscriptionToServer(subscription) {
        // Send to your backend server
        await fetch('/api/push-subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subscription)
        });
    }

    sendLocalNotification(title, options) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, options);
        }
    }
}

// Initialize mobile features
