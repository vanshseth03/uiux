/**
 * BREATHING EMERGENCY APP - JAVASCRIPT
 * =====================================
 * 
 * Architecture:
 * - Vanilla JS with ES6+ features
 * - State machine for screen navigation
 * - Progressive enhancement
 * - Offline-first approach
 * - No external dependencies
 * 
 * Key Features:
 * - Simple screen navigation
 * - Emergency call simulation
 * - Geolocation (when available)
 * - Vibration feedback (when available)
 * - Graceful degradation
 */

(function() {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    
    /**
     * Emergency contacts configuration
     * In production, these would be fetched from user settings
     */
    const CONFIG = {
        emergencyNumber: '112',          // India/EU emergency
        ambulanceNumber: '102',          // India ambulance
        contacts: {
            neighbour: '',               // Would be configured by user
            family: '',
            warden: '',
            doctor: '',
            helpline: '104'              // Health helpline India
        },
        // Vibration patterns (in milliseconds)
        vibration: {
            tap: 10,
            warning: [100, 50, 100],
            emergency: [200, 100, 200, 100, 200]
        }
    };


    // ========================================
    // STATE MANAGEMENT
    // ========================================
    
    /**
     * Simple state machine for app navigation
     */
    const AppState = {
        currentScreen: 'triage',
        selectedSeverity: null,
        emergencyActive: false,
        
        // Valid screen identifiers
        screens: ['triage', 'safety', 'red', 'yellow', 'green'],
        
        /**
         * Update current screen state
         * @param {string} screenId - Target screen identifier
         */
        setScreen(screenId) {
            if (this.screens.includes(screenId)) {
                this.currentScreen = screenId;
            }
        },
        
        /**
         * Store selected severity level
         * @param {string} severity - 'severe' | 'moderate' | 'mild'
         */
        setSeverity(severity) {
            this.selectedSeverity = severity;
        }
    };


    // ========================================
    // DOM UTILITIES
    // ========================================
    
    /**
     * Safely query DOM element
     * @param {string} selector - CSS selector
     * @returns {Element|null}
     */
    function $(selector) {
        return document.querySelector(selector);
    }

    /**
     * Query all matching DOM elements
     * @param {string} selector - CSS selector
     * @returns {NodeList}
     */
    function $$(selector) {
        return document.querySelectorAll(selector);
    }

    /**
     * Hide all screens
     */
    function hideAllScreens() {
        $$('.screen').forEach(screen => {
            screen.classList.remove('active');
            screen.setAttribute('hidden', '');
        });
    }

    /**
     * Show specific screen
     * @param {string} screenId - Screen element ID (without 'screen-' prefix)
     */
    function showScreen(screenId) {
        hideAllScreens();
        
        const screen = $(`#screen-${screenId}`);
        if (screen) {
            screen.classList.add('active');
            screen.removeAttribute('hidden');
            
            // Update state
            AppState.setScreen(screenId);
            
            // Focus management for accessibility
            const heading = screen.querySelector('h1');
            if (heading) {
                heading.setAttribute('tabindex', '-1');
                heading.focus();
            }
            
            // Announce screen change to screen readers
            announceToScreenReader(`Navigated to ${getScreenLabel(screenId)}`);
        }
    }

    /**
     * Get human-readable screen label
     * @param {string} screenId 
     * @returns {string}
     */
    function getScreenLabel(screenId) {
        const labels = {
            triage: 'breathing difficulty assessment',
            safety: 'safety check',
            red: 'emergency help',
            yellow: 'moderate help options',
            green: 'mild discomfort care'
        };
        return labels[screenId] || screenId;
    }


    // ========================================
    // ACCESSIBILITY HELPERS
    // ========================================
    
    /**
     * Announce message to screen readers
     * @param {string} message - Message to announce
     * @param {string} priority - 'polite' | 'assertive'
     */
    function announceToScreenReader(message, priority = 'polite') {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', priority);
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // Remove after announcement
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }


    // ========================================
    // DEVICE FEATURES
    // ========================================
    
    /**
     * Trigger haptic feedback if available
     * @param {number|number[]} pattern - Vibration pattern
     */
    function vibrate(pattern) {
        if ('vibrate' in navigator) {
            try {
                navigator.vibrate(pattern);
            } catch (e) {
                // Silently fail - vibration is enhancement only
            }
        }
    }

    /**
     * Get current GPS location
     * @returns {Promise<GeolocationPosition>}
     */
    function getLocation() {
        return new Promise((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        });
    }

    /**
     * Format location for display/sharing
     * @param {GeolocationPosition} position 
     * @returns {string}
     */
    function formatLocation(position) {
        const { latitude, longitude } = position.coords;
        return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }


    // ========================================
    // EMERGENCY ACTIONS
    // ========================================
    
    /**
     * Initiate emergency call sequence
     * In production, this would trigger actual calls
     */
    async function initiateEmergency() {
        AppState.emergencyActive = true;
        
        // Strong haptic feedback
        vibrate(CONFIG.vibration.emergency);
        
        // Show emergency screen immediately
        showScreen('red');
        
        // Announce emergency to screen reader
        announceToScreenReader('Emergency help is being contacted', 'assertive');
        
        // Attempt to get location
        try {
            const position = await getLocation();
            const locationText = formatLocation(position);
            console.log('Location acquired:', locationText);
            
            // Update UI to show location was acquired
            const locationStatus = $('#screen-red .status-item:nth-child(2) .status-text');
            if (locationStatus) {
                locationStatus.textContent = `Location shared: ${locationText}`;
            }
        } catch (error) {
            console.warn('Location unavailable:', error.message);
        }
        
        // In production, these would trigger actual emergency actions:
        // 1. Call emergency services: window.location.href = `tel:${CONFIG.emergencyNumber}`
        // 2. Send SMS with location to emergency contacts
        // 3. Play pre-recorded voice message
        
        // Simulate emergency call after brief delay
        // This allows user to see the screen before call initiates
        setTimeout(() => {
            if (AppState.emergencyActive) {
                // Uncomment in production:
                // window.location.href = `tel:${CONFIG.emergencyNumber}`;
                console.log('SIMULATED: Calling emergency services');
            }
        }, 2000);
    }

    /**
     * Cancel emergency (if pressed by mistake)
     */
    function cancelEmergency() {
        AppState.emergencyActive = false;
        
        // Light haptic feedback
        vibrate(CONFIG.vibration.tap);
        
        // Return to triage
        showScreen('triage');
        
        announceToScreenReader('Emergency cancelled. Returned to start.');
    }


    // ========================================
    // NAVIGATION HANDLERS
    // ========================================
    
    /**
     * Handle triage button selection
     * @param {string} severity - 'severe' | 'moderate' | 'mild'
     */
    function handleTriageSelection(severity) {
        AppState.setSeverity(severity);
        vibrate(CONFIG.vibration.tap);
        
        if (severity === 'severe') {
            // Go directly to emergency flow
            initiateEmergency();
        } else {
            // Show safety check first
            showScreen('safety');
        }
    }

    /**
     * Handle safety check response
     * @param {boolean} hasWarningSymptoms 
     */
    function handleSafetyResponse(hasWarningSymptoms) {
        vibrate(CONFIG.vibration.tap);
        
        if (hasWarningSymptoms) {
            // Escalate to emergency
            vibrate(CONFIG.vibration.warning);
            initiateEmergency();
        } else {
            // Continue to appropriate flow
            const flow = AppState.selectedSeverity === 'moderate' ? 'yellow' : 'green';
            showScreen(flow);
        }
    }

    /**
     * Escalate from yellow/green to red flow
     */
    function escalateToEmergency() {
        vibrate(CONFIG.vibration.warning);
        initiateEmergency();
    }

    /**
     * Return to triage screen
     */
    function returnToStart() {
        vibrate(CONFIG.vibration.tap);
        AppState.selectedSeverity = null;
        showScreen('triage');
    }


    // ========================================
    // EVENT BINDING
    // ========================================
    
    /**
     * Initialize all event listeners
     */
    function bindEvents() {
        
        // ----- Triage Screen -----
        
        // Triage zone buttons (full-height sections)
        $$('.triage-zone').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const severity = e.currentTarget.dataset.severity;
                handleTriageSelection(severity);
            });
        });
        
        
        // ----- Safety Check Screen -----
        
        const safetyYes = $('#safety-yes');
        if (safetyYes) {
            safetyYes.addEventListener('click', () => {
                handleSafetyResponse(true);
            });
        }
        
        const safetyNo = $('#safety-no');
        if (safetyNo) {
            safetyNo.addEventListener('click', () => {
                handleSafetyResponse(false);
            });
        }
        
        
        // ----- Red Flow (Emergency) -----
        
        const cancelBtn = $('#cancel-emergency');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', cancelEmergency);
        }
        
        
        // ----- Yellow Flow (Moderate) -----
        
        const escalateBtn = $('#escalate-to-red');
        if (escalateBtn) {
            escalateBtn.addEventListener('click', escalateToEmergency);
        }
        
        const yellowBack = $('#yellow-back');
        if (yellowBack) {
            yellowBack.addEventListener('click', returnToStart);
        }
        
        
        // ----- Green Flow (Mild) -----
        
        const switchYellow = $('#switch-yellow');
        if (switchYellow) {
            switchYellow.addEventListener('click', () => {
                vibrate(CONFIG.vibration.tap);
                showScreen('yellow');
            });
        }
        
        const switchRed = $('#switch-red');
        if (switchRed) {
            switchRed.addEventListener('click', escalateToEmergency);
        }
        
        const greenBack = $('#green-back');
        if (greenBack) {
            greenBack.addEventListener('click', returnToStart);
        }
        
        
        // ----- Call Buttons -----
        
        // Set up call buttons with configured numbers
        $$('[data-contact]').forEach(btn => {
            const contactType = btn.dataset.contact;
            const number = CONFIG.contacts[contactType];
            
            if (number) {
                btn.href = `tel:${number}`;
            } else {
                // If no number configured, prevent default and show alert
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    alert(`No ${contactType} contact configured. Please set up your emergency contacts.`);
                });
            }
        });
        
        
        // ----- Keyboard Navigation -----
        
        // Allow Enter and Space to activate buttons (for accessibility)
        $$('button, .btn').forEach(btn => {
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    btn.click();
                }
            });
        });
    }


    // ========================================
    // URL HASH ROUTING (for lock screen simulation)
    // ========================================
    
    /**
     * Handle direct entry via URL hash
     * Allows: app.html#emergency to go directly to red flow
     */
    function handleHashRouting() {
        const hash = window.location.hash.toLowerCase();
        
        if (hash === '#emergency' || hash === '#red') {
            // Direct emergency entry (simulates lock screen action)
            initiateEmergency();
        }
    }

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashRouting);


    // ========================================
    // INITIALIZATION
    // ========================================
    
    /**
     * Initialize the application
     */
    function init() {
        // Bind all event listeners
        bindEvents();
        
        // Check for direct emergency entry
        handleHashRouting();
        
        // Ensure triage screen is shown by default
        if (!window.location.hash) {
            showScreen('triage');
        }
        
        // Log initialization (for debugging)
        console.log('Breathing Emergency App initialized');
        console.log('For emergency simulation, navigate to: #emergency');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }


    // ========================================
    // OFFLINE SUPPORT (Service Worker Registration)
    // ========================================
    
    /**
     * Register service worker for offline capability
     * Note: Service worker file (sw.js) would need to be created separately
     */
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('ServiceWorker registered:', registration.scope);
                })
                .catch(error => {
                    // Service worker registration failed - app still works online
                    console.log('ServiceWorker registration failed (app will work online):', error);
                });
        });
    }

})();
