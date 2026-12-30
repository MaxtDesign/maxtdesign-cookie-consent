(function (window, document) {
    'use strict';

    if (window.mdccConsent) {
        return;
    }

    var config = window.mdccConfig || {
        storageKey: 'mdcc_consent',
        debug: false
    };

    // Public extension API version (window.mdccConsent.apiVersion). Bump on any
    // breaking change to the registerService/on/getCategory/requireConsent surface.
    var API_VERSION = '1';

    // Consent model: 'optin' (GDPR everywhere; pre-1.10 behavior), 'regional'
    // (opt-in in the EEA/UK/CH, implied consent elsewhere) or 'optout'
    // (implied consent everywhere). Unknown/missing values fail closed to optin.
    var MODEL = config.consentModel === 'regional' || config.consentModel === 'optout'
        ? config.consentModel
        : 'optin';

    function debug(msg, data) {
        if (config.debug && console && console.log) {
            console.log(`[MDCC] ${msg}`, data || '');
        }
    }

    // -----------------------------------------------------------------------
    // v1.10.0 region-aware model.
    // The decision is made in the browser because pages are full-page cached:
    // the server cannot vary its output per visitor. Tracking defaults are
    // still governed by Google Consent Mode's own region handling (see
    // MDCC_Consent_Manager::inject_gcm_default); this heuristic only decides
    // whether the visitor gets an opt-in banner or implied consent.
    // -----------------------------------------------------------------------

    var bannerModeMemo; // memoized: neither the time zone nor GPC changes mid-page
    var endpoint = typeof config.countryEndpoint === 'string' && /^\/[a-zA-Z0-9/_-]+$/.test(config.countryEndpoint)
        && config.countryEndpoint.slice(0, 2) !== '//' ? config.countryEndpoint : '';
    var countryMode = 'optin';
    var countryReady = !endpoint;
    var countryRequested = false;
    var readyListeners = [];
    // Keep this page's choice even when browser storage is unavailable.
    var volatileState;

    function privacySignal() {
        return !!(window.navigator && window.navigator.globalPrivacyControl === true);
    }

    function whenReady(cb) {
        if (countryReady) { cb(); } else { readyListeners.push(cb); }
    }

    function resolveCountry() {
        if (!endpoint || countryRequested) { return; }
        countryRequested = true;
        countryReady = false;
        var complete = false;
        function finish(mode) {
            if (complete) { return; }
            complete = true;
            countryMode = mode === 'none' ? 'none' : 'optin';
            countryReady = true;
            propagate(readState());
            var callbacks = readyListeners.splice(0);
            callbacks.forEach(function (cb) { try { cb(); } catch (e) { debug('Ready callback:', e); } });
        }
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', endpoint, true);
            xhr.timeout = 2000; // part of WAIT_COUNTRY_MS in class-consent-manager.php
            xhr.onload = function () {
                var mode;
                try {
                    if (xhr.status === 200 && /^application\/json\b/i.test(xhr.getResponseHeader('Content-Type') || '')) {
                        mode = JSON.parse(xhr.responseText).mode;
                    }
                } catch (e) { /* malformed or unknown country fails closed */ }
                finish(mode);
            };
            xhr.onerror = xhr.ontimeout = xhr.onabort = function () { finish(); };
            xhr.send();
        } catch (e) { finish(); }
    }

    // Does the browser's IANA time zone match a {prefixes, zones} heuristic?
    function timezoneMatches(zones, tz) {
        if (!zones) {
            return false;
        }
        var prefixes = zones.prefixes || [];
        for (var i = 0; i < prefixes.length; i++) {
            if (tz.indexOf(prefixes[i]) === 0) {
                return true;
            }
        }
        return (zones.zones || []).indexOf(tz) !== -1;
    }

    // Which banner THIS visitor gets:
    //   'optin'  -> nothing is granted until they explicitly accept (opt-in popup)
    //   'optout' -> implied consent, shown a "Do Not Sell or Share" opt-out notice
    //   'none'   -> implied consent, no banner at all
    // Under 'regional': EEA/UK/CH time zones -> 'optin'; California (Pacific
    // time zone; CCPA/CPRA is an opt-out law) -> 'optout'; everyone else ->
    // 'none'. Fails closed to 'optin' when the zone is unavailable or the
    // heuristics were not shipped.
    function bannerMode() {
        if (privacySignal()) { return 'none'; }
        if (endpoint) { return readStoredState() ? 'none' : (countryReady ? countryMode : 'optin'); }
        if (bannerModeMemo === undefined) {
            if (MODEL === 'optin') {
                bannerModeMemo = 'optin';
            } else if (MODEL === 'optout') {
                bannerModeMemo = 'optout';
            } else {
                var tz = '';
                try {
                    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
                } catch (e) {
                    tz = '';
                }
                if (!tz || !config.optinTimezones) {
                    bannerModeMemo = 'optin'; // fail closed
                } else if (timezoneMatches(config.optinTimezones, tz)) {
                    bannerModeMemo = 'optin';
                } else if (timezoneMatches(config.optoutTimezones, tz)) {
                    bannerModeMemo = 'optout';
                } else {
                    bannerModeMemo = 'none';
                }
            }
            debug('Consent model ' + MODEL + ', bannerMode:', bannerModeMemo);
        }
        return bannerModeMemo;
    }

    // true  -> nothing is granted until the visitor explicitly accepts
    // false -> implied consent applies until the visitor explicitly declines
    function requiresOptIn() {
        return privacySignal() || bannerMode() === 'optin';
    }

    function readStoredState() {
        if (volatileState !== undefined) { return volatileState; }
        try {
            var stored = localStorage.getItem(config.storageKey);
            if (stored) {
                var parsed = JSON.parse(stored);
                if (typeof parsed === 'object' &&
                    typeof parsed.analytics === 'boolean' &&
                    typeof parsed.ads === 'boolean') {
                    return parsed;
                }
            }
        } catch (e) {
            debug('Error reading consent state:', e);
        }
        return null;
    }

    // Effective state. A stored value always means an explicit choice. With no
    // stored value, an opt-out visitor gets implied consent (flagged so callers
    // can tell it apart from an explicit acceptAll); everyone else gets denied.
    // The implied state is never written to localStorage.
    function readState() {
        if (privacySignal()) { return { analytics: false, ads: false }; }
        var stored = readStoredState();
        if (stored) {
            return stored;
        }
        if (!requiresOptIn()) {
            return { analytics: true, ads: true, implied: true };
        }
        return { analytics: false, ads: false };
    }

    function writeState(state) {
        volatileState = state;
        try {
            localStorage.setItem(config.storageKey, JSON.stringify(state));
            debug('Consent state saved:', state);
        } catch (e) {
            debug('Error saving consent state:', e);
        }
    }

    function updateGCM(state) {
        if (typeof gtag !== 'function') {
            debug('gtag not available, skipping GCM update');
            return;
        }

        try {
            gtag('consent', 'update', {
                'analytics_storage': state.analytics ? 'granted' : 'denied',
                'ad_storage': state.ads ? 'granted' : 'denied',
                'ad_user_data': state.ads ? 'granted' : 'denied',
                'ad_personalization': state.ads ? 'granted' : 'denied'
            });

            debug('GCM v2 updated:', {
                analytics_storage: state.analytics ? 'granted' : 'denied',
                ad_storage: state.ads ? 'granted' : 'denied'
            });
        } catch (e) {
            debug('Error updating GCM:', e);
        }
    }

    // Mirror the visitor's choice onto the WordPress Consent API so other
    // consent-aware plugins (WooCommerce, etc.) respect the same decision.
    // One-way by design: this plugin is the consent provider / source of truth.
    //
    //   functional  -> always 'allow' (strictly-necessary; consent-exempt)
    //   statistics  -> analytics choice
    //   marketing   -> ads choice
    //
    // Guarded twice: config.consentApi is only true when the admin toggle is on
    // AND the WP Consent API plugin is active, and we still confirm the function
    // exists at call time (it is defined by wp-consent-api.js). Absent either,
    // this is a no-op and the plugin keeps its normal client-only behavior.
    function syncConsentAPI(state) {
        if (!config.consentApi || typeof window.wp_set_consent !== 'function') {
            return;
        }
        try {
            window.wp_set_consent('functional', 'allow');
            window.wp_set_consent('statistics', state.analytics ? 'allow' : 'deny');
            window.wp_set_consent('marketing', state.ads ? 'allow' : 'deny');
            debug('WP Consent API synced:', state);
        } catch (e) {
            debug('Error syncing WP Consent API:', e);
        }
    }

    function dispatchChangeEvent(state) {
        try {
            var event = new CustomEvent('mdcc:changed', {
                detail: state,
                bubbles: true,
                cancelable: false
            });
            document.dispatchEvent(event);
            debug('Consent change event dispatched:', state);
        } catch (e) {
            debug('Error dispatching event:', e);
        }
    }

    // -----------------------------------------------------------------------
    // v1.9.0 extension layer — categories, services, listeners.
    // The consent axes stay analytics/ads (they map 1:1 to GCM v2 and the WP
    // Consent API); 'functional' is strictly-necessary and always granted.
    // -----------------------------------------------------------------------

    function categoryGranted(state, name) {
        if (name === 'functional') { return true; }
        if (name === 'analytics') { return state.analytics === true; }
        if (name === 'ads') { return state.ads === true; }
        return false;
    }

    var services = {};        // id -> { category, onGrant, onRevoke, granted }
    var changeListeners = []; // function(state)

    function applyService(id, state) {
        var svc = services[id];
        if (!svc) { return; }
        var granted = categoryGranted(state, svc.category);
        if (granted === svc.granted) { return; } // no transition
        svc.granted = granted;
        try {
            if (granted) {
                if (typeof svc.onGrant === 'function') { svc.onGrant(state); }
            } else if (typeof svc.onRevoke === 'function') {
                svc.onRevoke(state);
            }
        } catch (e) {
            debug('Service "' + id + '" callback error:', e);
        }
    }

    function applyAllServices(state) {
        for (var id in services) {
            if (Object.prototype.hasOwnProperty.call(services, id)) {
                applyService(id, state);
            }
        }
    }

    function notifyListeners(state) {
        for (var i = 0; i < changeListeners.length; i++) {
            try {
                changeListeners[i](state);
            } catch (e) {
                debug('Change listener error:', e);
            }
        }
    }

    // Central fan-out on every state change (user action). Order preserves the
    // pre-1.9.0 behavior (GCM → Consent API → DOM event) and adds services +
    // listeners. NOT run on page load init (see init()), so the mdcc:changed
    // DOM event keeps its "fires on user action only" semantics.
    function propagate(state) {
        updateGCM(state);
        syncConsentAPI(state);
        applyAllServices(state);
        dispatchChangeEvent(state);
        notifyListeners(state);
    }

    function updateConsent(s) {
        if (privacySignal()) { s = { analytics: false, ads: false }; }
        writeState(s);
        propagate(s);
    }

    window.mdccConsent = {
        apiVersion: API_VERSION,
        ready: whenReady,

        current: function () {
            return readState();
        },

        // Returns the raw stored consent object, or null if the visitor has
        // never made a choice. Unlike current(), this distinguishes "no choice
        // yet" (null) from "declined all" ({analytics:false, ads:false}) — the
        // popup needs that distinction to decide whether to show on load.
        stored: function () {
            return readStoredState();
        },

        // Boolean grant for a category ('functional' always true; unknown false).
        getCategory: function (name) {
            return categoryGranted(readState(), name);
        },

        acceptAll: function () {
            updateConsent({
                analytics: true,
                ads: true
            });
        },

        acceptAnalyticsOnly: function () {
            updateConsent({
                analytics: true,
                ads: false
            });
        },

        declineAll: function () {
            updateConsent({
                analytics: false,
                ads: false
            });
        },

        reset: function () {
            volatileState = undefined;
            try {
                localStorage.removeItem(config.storageKey);
                // Also clear the "popup shown" cookie so the popup can reappear
                // after a user-initiated reset. Without this, reset is a no-op
                // visually (state cleared, but popup stays hidden).
                document.cookie = 'mdcc_popup_shown=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
                debug('Consent state reset');
            } catch (e) {
                debug('Error resetting consent:', e);
            }

            // No writeState — reset removes the key. Propagate the effective
            // no-choice state (denied under opt-in; implied consent again for
            // an opt-out visitor) so GCM, the Consent API, services, and
            // listeners all reflect the reset.
            if (endpoint && !countryRequested && !privacySignal()) { resolveCountry(); }
            propagate(readState());
        },

        // --- Consent model (1.10.0) ----------------------------------------

        // 'optin' | 'regional' | 'optout' as configured by the site owner.
        model: function () {
            return MODEL;
        },

        // Which banner this visitor gets: 'optin' | 'optout' | 'none'. Always
        // 'none' when the browser sends Global Privacy Control (denied, no banner);
        // 'optin' under the 'optin' model; 'optout' everywhere under the 'optout' model; under
        // 'regional': EEA/UK/CH zones -> 'optin', Pacific (California) ->
        // 'optout', everyone else -> 'none'.
        bannerMode: bannerMode,

        // Whether THIS visitor must opt in before anything is granted
        // (bannerMode() === 'optin'). Kept for integrations.
        requiresOptIn: requiresOptIn,

        // --- Public extension API (apiVersion 1) ---------------------------

        // Register a consent-gated service. onGrant/onRevoke fire immediately for
        // the current state, then on every transition. Idempotent per id, so
        // load order relative to this runtime does not matter.
        //   registerService('facebook-pixel', {
        //     category: 'ads',
        //     onGrant: function () { /* load pixel */ },
        //     onRevoke: function () { /* stop / no-op */ }
        //   });
        registerService: function (id, opts) {
            if (!id || !opts || !opts.category) {
                debug('registerService: id and opts.category are required');
                return;
            }
            services[id] = {
                category: opts.category,
                onGrant: opts.onGrant,
                onRevoke: opts.onRevoke,
                granted: undefined
            };
            applyService(id, readState());
        },

        unregisterService: function (id) {
            delete services[id];
        },

        // Subscribe to consent changes (event === 'change'), fired with the state.
        on: function (event, cb) {
            if (event === 'change' && typeof cb === 'function') {
                changeListeners.push(cb);
            }
        },

        off: function (event, cb) {
            if (event !== 'change') { return; }
            changeListeners = changeListeners.filter(function (fn) {
                return fn !== cb;
            });
        },

        // Run cb now if the category is granted, else once on the next grant.
        requireConsent: function (category, cb) {
            if (typeof cb !== 'function') { return; }
            if (categoryGranted(readState(), category)) {
                cb();
                return;
            }
            var self = this;
            var wrapped = function (state) {
                if (categoryGranted(state, category)) {
                    self.off('change', wrapped);
                    cb();
                }
            };
            this.on('change', wrapped);
        }
    };

    // May the runtime stay silent while the country is pending? Only when the
    // page's inline default denied all four signals (window.mdccDenied, set by
    // inject_gcm_default) and no entry in dataLayer has granted one since.
    // Exactly 1: an element with that id must not count.
    function deniedSoFar() {
        try {
            return window.mdccDenied === 1 && ![].some.call(window.dataLayer || [], function (entry) {
                return entry && entry[0] === 'consent' && /"a\w+":"g/.test(JSON.stringify(entry[2]));
            });
        } catch (e) { /* unreadable entry: not proven denied, so deny on load */ }
    }

    function init() {
        // Only fire gtag('consent', 'update', ...) if the user has previously
        // made a choice. On a first-time visit there is no stored state, so we
        // leave the inline default state (denied + wait_for_update) in
        // place — this preserves GCM v2's wait window and avoids emitting a
        // redundant update:denied that short-circuits cookieless pings.
        //
        // Services/listeners are not notified here: none can be registered
        // before this runtime defines window.mdccConsent, and registerService
        // applies the current state on registration — so nothing is missed.
        var stored = readStoredState();
        var effective = readState();
        if (stored || privacySignal()) {
            countryReady = true;
            updateGCM(effective);
            // Re-assert the API cookie on load so server-side wp_has_consent()
            // stays correct even on full-page-cached responses.
            syncConsentAPI(effective);
            debug('Consent manager initialized with stored state:', stored);
        } else if (!requiresOptIn()) {
            // Opt-out visitor, no explicit choice: apply implied consent. The
            // GCM update also covers the case where the browser heuristic and
            // Google's IP-based region disagree; the Consent API sync is what
            // un-gates consumers such as WooCommerce. Nothing is stored, so a
            // later explicit choice still wins. mdcc:changed fires once here
            // (detail.implied === true) so integrations that only listen for
            // the event see the implied grant.
            var implied = readState();
            updateGCM(implied);
            syncConsentAPI(implied);
            dispatchChangeEvent(implied);
            debug('Consent manager initialized with implied consent:', implied);
        } else if (MODEL !== 'optin' || endpoint) {
            // Regional model, browser says opt-in, no choice yet: deny in GCM
            // as well. Google's region default is IP-based and may have
            // granted (VPN, travel); the stricter of the two signals wins.
            // Under 'optin' without an endpoint the default is already denied, so this
            // path is skipped to keep 1.9.x behavior byte-identical.
            //
            // Country lookup pending: any update, even a denied one, ends
            // Google's wait_for_update window and sends the first page view as
            // refused. Stay silent; resolveCountry() sends the one update.
            if (!endpoint || !deniedSoFar()) {
                updateGCM(effective);
            }
            syncConsentAPI(effective);
            debug('Opt-in visitor, or country pending; consent denied');
        } else {
            syncConsentAPI(effective);
            debug('No stored consent — letting inline default state ride');
        }
        if (endpoint && !stored && !privacySignal()) { resolveCountry(); }
    }

    init();

})(window, document);
