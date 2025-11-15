// UI Components and Theme System
export class UIComponents {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        this.setupThemeSystem();
        this.setupCustomComponents();
        this.setupResponsiveDesign();
        this.injectGlobalStyles();
    }

    // Theme System
    setupThemeSystem() {
        this.currentTheme = localStorage.getItem('lifeOS_theme') || 'light';
        this.applyTheme(this.currentTheme);
        
        // Theme toggle event
        document.getElementById('dark-mode')?.addEventListener('change', (e) => {
            this.toggleTheme(e.target.checked);
        });
    }

    applyTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('lifeOS_theme', theme);
        
        // Update theme toggle state
        const themeToggle = document.getElementById('dark-mode');
        if (themeToggle) {
            themeToggle.checked = theme === 'dark';
        }
    }

    toggleTheme(isDark) {
        this.applyTheme(isDark ? 'dark' : 'light');
    }

    // Custom UI Components
    setupCustomComponents() {
        this.createLoadingSpinner();
        this.createToastNotifications();
        this.createModalSystem();
        this.createTooltipSystem();
    }

    createLoadingSpinner() {
        const style = document.createElement('style');
        style.textContent = `
            .loading-spinner {
                display: inline-block;
                width: 20px;
                height: 20px;
                border: 2px solid #f3f3f3;
                border-top: 2px solid var(--primary-color, #4f46e5);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            .loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 9999;
            }
            
            .loading-content {
                background: white;
                padding: 2rem;
                border-radius: 8px;
                text-align: center;
            }
        `;
        document.head.appendChild(style);
    }

    showLoading(message = 'Loading...') {
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p>${message}</p>
            </div>
        `;
        overlay.id = 'loading-overlay';
        document.body.appendChild(overlay);
        
        return overlay;
    }

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    createToastNotifications() {
        const style = document.createElement('style');
        style.textContent = `
            .toast-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                max-width: 400px;
            }
            
            .toast {
                background: white;
                border-left: 4px solid #4f46e5;
                padding: 12px 16px;
                margin-bottom: 8px;
                border-radius: 4px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                display: flex;
                align-items: center;
                justify-content: space-between;
                animation: slideIn 0.3s ease;
            }
            
            .toast.success {
                border-left-color: #10b981;
            }
            
            .toast.error {
                border-left-color: #ef4444;
            }
            
            .toast.warning {
                border-left-color: #f59e0b;
            }
            
            .toast.info {
                border-left-color: #3b82f6;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            .toast-close {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                margin-left: 12px;
            }
        `;
        document.head.appendChild(style);
        
        // Create toast container
        const container = document.createElement('div');
        container.className = 'toast-container';
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    showToast(message, type = 'info', duration = 5000) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        container.appendChild(toast);
        
        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, duration);
        }
        
        return toast;
    }

    createModalSystem() {
        const style = document.createElement('style');
        style.textContent = `
            .modal {
                display: none;
                position: fixed;
                z-index: 1000;
                left: 0;
                top: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(4px);
            }
            
            .modal-content {
                background-color: var(--bg-card);
                margin: 5% auto;
                padding: 0;
                border-radius: 12px;
                width: 90%;
                max-width: 500px;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
                animation: modalSlideIn 0.3s ease;
            }
            
            .wide-modal {
                max-width: 800px;
            }
            
            @keyframes modalSlideIn {
                from {
                    opacity: 0;
                    transform: translateY(-30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .modal-header {
                padding: 24px 24px 0;
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
            }
            
            .modal-body {
                padding: 24px;
            }
            
            .modal-actions {
                padding: 0 24px 24px;
                display: flex;
                gap: 12px;
                justify-content: flex-end;
            }
        `;
        document.head.appendChild(style);
    }

    createTooltipSystem() {
        const style = document.createElement('style');
        style.textContent = `
            .tooltip {
                position: relative;
                display: inline-block;
            }
            
            .tooltip .tooltip-text {
                visibility: hidden;
                width: 200px;
                background-color: #333;
                color: #fff;
                text-align: center;
                border-radius: 6px;
                padding: 8px;
                position: absolute;
                z-index: 1;
                bottom: 125%;
                left: 50%;
                transform: translateX(-50%);
                opacity: 0;
                transition: opacity 0.3s;
                font-size: 0.875rem;
            }
            
            .tooltip:hover .tooltip-text {
                visibility: visible;
                opacity: 1;
            }
        `;
        document.head.appendChild(style);
    }

    createTooltip(element, text) {
        element.classList.add('tooltip');
        const tooltipText = document.createElement('span');
        tooltipText.className = 'tooltip-text';
        tooltipText.textContent = text;
        element.appendChild(tooltipText);
    }

    // Responsive Design
    setupResponsiveDesign() {
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
        
        // Touch device detection
        this.setupTouchOptimizations();
    }

    handleResize() {
        const width = window.innerWidth;
        const body = document.body;
        
        // Remove existing size classes
        body.classList.remove('mobile-view', 'tablet-view', 'desktop-view');
        
        if (width < 768) {
            body.classList.add('mobile-view');
            this.optimizeForMobile();
        } else if (width < 1024) {
            body.classList.add('tablet-view');
        } else {
            body.classList.add('desktop-view');
        }
    }

    optimizeForMobile() {
        // Collapse secondary information
        const secondaryElements = document.querySelectorAll('.secondary-info, .optional-column');
        secondaryElements.forEach(el => {
            el.classList.add('mobile-collapsed');
        });
        
        // Enhance touch targets
        const buttons = document.querySelectorAll('button, .btn');
        buttons.forEach(btn => {
            btn.style.minHeight = '44px';
            btn.style.minWidth = '44px';
        });
    }

    setupTouchOptimizations() {
        // Add touch-specific classes for better UX
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            document.documentElement.classList.add('touch-device');
        } else {
            document.documentElement.classList.add('no-touch-device');
        }
    }

    // Custom Form Components
    createCustomSelect(selectElement) {
        const wrapper = document.createElement('div');
        wrapper.className = 'custom-select';
        
        const display = document.createElement('div');
        display.className = 'select-display';
        display.textContent = selectElement.options[selectElement.selectedIndex]?.text || 'Select...';
        
        const dropdown = document.createElement('div');
        dropdown.className = 'select-dropdown';
        
        Array.from(selectElement.options).forEach(option => {
            const item = document.createElement('div');
            item.className = 'select-option';
            item.textContent = option.text;
            item.dataset.value = option.value;
            
            if (option.selected) {
                item.classList.add('selected');
            }
            
            item.addEventListener('click', () => {
                selectElement.value = option.value;
                display.textContent = option.text;
                dropdown.classList.remove('open');
                
                // Update selected state
                dropdown.querySelectorAll('.select-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                item.classList.add('selected');
                
                // Trigger change event
                selectElement.dispatchEvent(new Event('change'));
            });
            
            dropdown.appendChild(item);
        });
        
        display.addEventListener('click', () => {
            dropdown.classList.toggle('open');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!wrapper.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });
        
        wrapper.appendChild(display);
        wrapper.appendChild(dropdown);
        
        selectElement.style.display = 'none';
        selectElement.parentNode.insertBefore(wrapper, selectElement);
        
        return wrapper;
    }

    createCustomCheckbox(checkboxElement) {
        const wrapper = document.createElement('label');
        wrapper.className = 'custom-checkbox';
        
        const checkmark = document.createElement('span');
        checkmark.className = 'checkmark';
        
        const text = document.createElement('span');
        text.className = 'checkbox-text';
        text.textContent = checkboxElement.nextSibling?.textContent || '';
        
        // Remove original label text
        if (checkboxElement.nextSibling && checkboxElement.nextSibling.nodeType === 3) {
            checkboxElement.nextSibling.remove();
        }
        
        wrapper.appendChild(checkboxElement);
        wrapper.appendChild(checkmark);
        wrapper.appendChild(text);
        
        return wrapper;
    }

    // Progress Bars
    createProgressBar(value, max = 100, options = {}) {
        const wrapper = document.createElement('div');
        wrapper.className = 'progress-bar-container';
        
        const bar = document.createElement('div');
        bar.className = 'progress-bar';
        
        const fill = document.createElement('div');
        fill.className = 'progress-fill';
        fill.style.width = `${(value / max) * 100}%`;
        
        if (options.showLabel) {
            const label = document.createElement('div');
            label.className = 'progress-label';
            label.textContent = options.label || `${value}%`;
            wrapper.appendChild(label);
        }
        
        bar.appendChild(fill);
        wrapper.appendChild(bar);
        
        return wrapper;
    }

    // Card Components
    createCard(title, content, options = {}) {
        const card = document.createElement('div');
        card.className = `card ${options.type || ''} ${options.size || ''}`;
        
        if (title) {
            const header = document.createElement('div');
            header.className = 'card-header';
            header.innerHTML = `<h3>${title}</h3>`;
            card.appendChild(header);
        }
        
        const body = document.createElement('div');
        body.className = 'card-body';
        body.innerHTML = content;
        card.appendChild(body);
        
        if (options.actions) {
            const actions = document.createElement('div');
            actions.className = 'card-actions';
            actions.innerHTML = options.actions;
            card.appendChild(actions);
        }
        
        return card;
    }

    // Badge Components
    createBadge(text, type = 'default') {
        const badge = document.createElement('span');
        badge.className = `badge badge-${type}`;
        badge.textContent = text;
        return badge;
    }

    // Empty State Components
    createEmptyState(message, icon = '📝', action = null) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <div class="empty-icon">${icon}</div>
            <div class="empty-message">${message}</div>
            ${action ? `<div class="empty-action">${action}</div>` : ''}
        `;
        return emptyState;
    }

    // Global Styles Injection
    injectGlobalStyles() {
        const styles = `
            [data-theme="dark"] {
                --bg-primary: #111827;
                --bg-secondary: #1f2937;
                --bg-card: #1f2937;
                --text-primary: #f9fafb;
                --text-secondary: #d1d5db;
                --border-color: #374151;
            }
            
            [data-theme="light"] {
                --bg-primary: #ffffff;
                --bg-secondary: #f9fafb;
                --bg-card: #ffffff;
                --text-primary: #1f2937;
                --text-secondary: #6b7280;
                --border-color: #e5e7eb;
            }
            
            .mobile-view .mobile-collapsed {
                display: none;
            }
            
            .touch-device button {
                min-height: 44px;
                min-width: 44px;
            }
            
            /* Custom scrollbars */
            ::-webkit-scrollbar {
                width: 8px;
            }
            
            ::-webkit-scrollbar-track {
                background: var(--bg-secondary);
            }
            
            ::-webkit-scrollbar-thumb {
                background: var(--border-color);
                border-radius: 4px;
            }
            
            ::-webkit-scrollbar-thumb:hover {
                background: var(--text-secondary);
            }
            
            /* Focus styles for accessibility */
            button:focus-visible,
            input:focus-visible,
            select:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 2px;
            }
            
            /* Print styles */
            @media print {
                .no-print {
                    display: none !important;
                }
                
                .card {
                    break-inside: avoid;
                    box-shadow: none;
                    border: 1px solid #ddd;
                }
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    // Utility Functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Animation Helpers
    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start = null;
        function animate(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const opacity = Math.min(progress / duration, 1);
            element.style.opacity = opacity.toString();
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            }
        }
        requestAnimationFrame(animate);
    }

    fadeOut(element, duration = 300) {
        let start = null;
        function animate(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const opacity = Math.max(1 - progress / duration, 0);
            element.style.opacity = opacity.toString();
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        }
        requestAnimationFrame(animate);
    }

    // Localization placeholder
    t(key) {
        // In a real implementation, this would fetch from translation files
        const translations = {
            'greeting.morning': 'Good Morning',
            'greeting.afternoon': 'Good Afternoon',
            'greeting.evening': 'Good Evening',
            'task.completed': 'Completed',
            'task.pending': 'Pending'
        };
        return translations[key] || key;
    }
}

// Initialize UI components
if (typeof lifeOS !== 'undefined') {
    const uiComponents = new UIComponents(lifeOS);
    lifeOS.modules.ui = uiComponents;
}