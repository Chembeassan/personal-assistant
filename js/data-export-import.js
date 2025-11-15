// Data Export/Import Module
export class DataManager {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        
    }

    init() {
        this.setupDataEventListeners();
    }

    setupDataEventListeners() {
        document.getElementById('export-data')?.addEventListener('click', () => this.exportData());
        document.getElementById('import-data')?.addEventListener('change', (e) => this.importData(e));
        document.getElementById('backup-now')?.addEventListener('click', () => this.createBackup());
    }

    exportData() {
        const data = {
            userData: this.lifeOS.userData,
            focusTasks: this.lifeOS.focusTasks,
            habits: this.lifeOS.habits,
            projects: this.lifeOS.projects,
            notes: this.lifeOS.notes,
            energyLogs: this.lifeOS.energyLogs,
            calendarEvents: this.lifeOS.calendarEvents,
            settings: this.lifeOS.settings,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `lifeos-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.lifeOS.showNotification('Data exported successfully!', 'success');
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (this.validateImportData(data)) {
                    if (confirm('This will replace all current data. Continue?')) {
                        this.processImportData(data);
                        this.lifeOS.showNotification('Data imported successfully!', 'success');
                        setTimeout(() => location.reload(), 1000);
                    }
                } else {
                    this.lifeOS.showNotification('Invalid backup file', 'error');
                }
            } catch (error) {
                this.lifeOS.showNotification('Error importing data', 'error');
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }

    validateImportData(data) {
        return data && 
               data.userData !== undefined && 
               data.focusTasks !== undefined && 
               data.habits !== undefined;
    }

    processImportData(data) {
        Object.keys(data).forEach(key => {
            if (key !== 'exportDate' && key !== 'version') {
                localStorage.setItem(`lifeOS_${key}`, JSON.stringify(data[key]));
            }
        });
    }

    createBackup() {
        this.exportData();
    }

    // Auto-backup functionality
    setupAutoBackup() {
        // Create backup every 7 days
        const lastBackup = localStorage.getItem('lifeOS_lastBackup');
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        if (!lastBackup || new Date(lastBackup) < oneWeekAgo) {
            this.exportData();
            localStorage.setItem('lifeOS_lastBackup', new Date().toISOString());
        }
    }
}

// Initialize data manager
