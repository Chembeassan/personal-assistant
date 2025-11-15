// Calendar Integration Module
export class CalendarIntegration {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.calendarService = null;
        this.init();
    }

    async init() {
        await this.loadCalendarData();
        this.setupCalendarEventListeners();
        this.renderCalendarEvents();
    }

    async loadCalendarData() {
        // Load external calendar data if connected
        if (this.lifeOS.settings.calendarSync) {
            await this.syncWithExternalCalendar();
        }
    }

    setupCalendarEventListeners() {
        document.getElementById('sync-calendar')?.addEventListener('click', () => this.syncCalendar());
        document.getElementById('calendar-sync')?.addEventListener('change', (e) => this.toggleCalendarSync(e.target.checked));
    }

    async syncWithExternalCalendar() {
        // Placeholder for Google Calendar API integration
        try {
            this.lifeOS.showNotification('Syncing with calendar...', 'info');
            
            // Simulated API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // In a real implementation, this would fetch from Google Calendar API
            const externalEvents = await this.fetchGoogleCalendarEvents();
            this.mergeCalendarEvents(externalEvents);
            
            this.lifeOS.showNotification('Calendar synced successfully!', 'success');
        } catch (error) {
            this.lifeOS.showNotification('Calendar sync failed', 'error');
        }
    }

    async fetchGoogleCalendarEvents() {
        // Placeholder for actual Google Calendar API implementation
        return [
            {
                id: 'external-1',
                title: 'Team Meeting',
                date: new Date().toISOString().split('T')[0],
                time: '14:00',
                priority: 'high',
                source: 'google'
            }
        ];
    }

    mergeCalendarEvents(externalEvents) {
        externalEvents.forEach(event => {
            const existingIndex = this.lifeOS.calendarEvents.findIndex(e => e.externalId === event.id);
            if (existingIndex === -1) {
                this.lifeOS.calendarEvents.push({
                    ...event,
                    externalId: event.id,
                    createdAt: new Date().toISOString()
                });
            }
        });
        
        this.lifeOS.saveData('calendarEvents', this.lifeOS.calendarEvents);
        this.renderCalendarEvents();
    }

    renderCalendarEvents() {
        const container = document.getElementById('calendar-events');
        if (!container) return;
        
        container.innerHTML = '';
        
        const today = new Date().toDateString();
        const upcomingEvents = this.lifeOS.calendarEvents
            .filter(event => new Date(event.date).toDateString() >= today)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);
        
        if (upcomingEvents.length === 0) {
            container.innerHTML = '<div class="empty-state">No upcoming events</div>';
            return;
        }
        
        upcomingEvents.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = `calendar-event priority-${event.priority}`;
            const eventDate = new Date(event.date).toLocaleDateString();
            eventElement.innerHTML = `
                <div class="event-title">${event.title}</div>
                <div class="event-details">
                    <span class="event-date">${eventDate}</span>
                    ${event.time ? `<span class="event-time">${event.time}</span>` : ''}
                    ${event.source ? `<span class="event-source">${event.source}</span>` : ''}
                </div>
                ${event.notes ? `<div class="event-notes">${event.notes}</div>` : ''}
            `;
            container.appendChild(eventElement);
        });
    }

    async syncCalendar() {
        if (this.lifeOS.settings.calendarSync) {
            await this.syncWithExternalCalendar();
        } else {
            this.lifeOS.showNotification('Enable calendar sync in settings', 'warning');
        }
    }

    toggleCalendarSync(enabled) {
        this.lifeOS.settings.calendarSync = enabled;
        this.lifeOS.saveData('settings', this.lifeOS.settings);
        
        if (enabled) {
            this.syncWithExternalCalendar();
        }
    }

    // Google Calendar OAuth integration
    async authenticateGoogleCalendar() {
        // OAuth 2.0 implementation for Google Calendar
        const clientId = 'YOUR_GOOGLE_CLIENT_ID';
        const scope = 'https://www.googleapis.com/auth/calendar.events';
        
        // Redirect to Google OAuth
        const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(window.location.origin)}&response_type=token&scope=${encodeURIComponent(scope)}`;
        window.location.href = authUrl;
    }

    handleGoogleAuthCallback() {
        // Handle OAuth callback
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');
        
        if (accessToken) {
            localStorage.setItem('google_calendar_token', accessToken);
            this.lifeOS.showNotification('Google Calendar connected!', 'success');
        }
    }
}

// Initialize calendar integration when LifeOS is ready
if (typeof lifeOS !== 'undefined') {
    const calendarIntegration = new CalendarIntegration(lifeOS);
    lifeOS.modules.calendar = calendarIntegration;
}