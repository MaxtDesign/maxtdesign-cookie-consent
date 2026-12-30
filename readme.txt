=== MaxtDesign Cookie Consent - Google Consent Mode v2 ===

Contributors: slaacr
Donate link: https://github.com/sponsors/MaxtDesign
Tags: cookie-consent, gdpr, google-consent-mode, ccpa, analytics
Requires at least: 5.8
Tested up to: 7.1
Stable tag: 1.11.1
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Free cookie consent that actually controls Google Analytics & Ads (not just a banner). 10x lighter than $50/month alternatives. GDPR/CCPA.


== Description ==

= The MaxtDesign Cookie Consent Manager That Actually Works =

Most WordPress consent plugins either don't actually control tracking (they just show a form) or they're so bloated they slow down your site significantly. **MaxtDesign Cookie Consent is different**: proper Google Consent Mode v2 implementation in under 10KB.

= Why This Plugin? =

**For Site Owners:**
You need CCPA/GDPR compliance but don't want to sacrifice site performance or deal with complex configuration.

**For Developers:**
You want clean, efficient code that follows WordPress standards and doesn't conflict with other plugins.

**For Agencies:**
You manage multiple client sites and need a reliable, lightweight solution that just works.

= Key Features =

**✓ Actually Controls Tracking**
Unlike "checkbox theater" plugins that only show forms, this plugin properly implements Google Consent Mode v2, ensuring GA4 and Google Ads respect user choices.

**✓ Blazing Fast (<10KB)**
Zero performance overhead. No database queries during page load. Pure localStorage-based consent management.

**✓ Three Style Presets**
Choose from Minimal, Modern, or Bold popup styles. Customize colors to match your brand.

**✓ Works Everywhere**
Compatible with any theme. Works with Elementor (optional). Mobile responsive. Accessibility compliant (WCAG 2.1 AA).

**✓ Developer-Friendly**
Clean code following WordPress standards. Two shortcodes for easy integration. No jQuery dependency. Vanilla JavaScript.

**✓ WP Consent API Ready**
Acts as a provider for the WordPress Consent API standard. With the free WP Consent API plugin active, your visitors' choices are respected site-wide by WooCommerce and other consent-aware plugins automatically.

**✓ Privacy-First**
No server-side user tracking. No external API calls. User consent stored locally. GDPR/CCPA compliant by design.

= What is Google Consent Mode v2? =

Google Consent Mode v2 (GCM v2) became mandatory in March 2024 for GA4 and Google Ads in the EU. It's Google's framework for managing user consent signals across their advertising and analytics products.

**This plugin implements all four required consent types:**

* **analytics_storage** - Google Analytics cookies
* **ad_storage** - Advertising cookies  
* **ad_user_data** - User data for advertising
* **ad_personalization** - Personalized advertising

Without proper GCM v2 implementation, your GA4 and Google Ads tracking may be unreliable or non-compliant.

= How It Works =

1. **Visitor arrives** → Consent popup appears (customizable position, style, timing)
2. **User chooses** → Three options: Accept All, Analytics Only, or Decline All
3. **Consent stored** → User choice saved in localStorage (privacy-friendly, no server tracking)
4. **GCM signals updated** → Google Analytics and Ads respect the user's choice immediately
5. **No repeat popup** → Cookie remembers they've seen popup (configurable duration)

= Popup Customization =

**Style Presets:**
* **Minimal** - Clean and subtle
* **Modern** - Rounded and polished  
* **Bold** - Strong and prominent

**Position Options:**
* Top banner
* Bottom banner
* Center modal

**Animation Options:**
* Slide in
* Fade in
* No animation

**Color Customization:**
Primary color picker to match your brand

**Popup Design (1.11.0):**
* Desktop width: 100, 80, 60 or 50 percent, centered. Always full width on tablets and phones.
* Background, text and primary button text colors
* Corner radius from 0 to 24 pixels
* Buttons in your theme font
* Compact button layout with a "Manage options" link to your cookie settings page
* Custom button labels
* Theme template override for developers who want their own markup

= Shortcodes =

**Display Current Status:**

`[mdcc_consent_status]`

Shows consent chips: "Analytics: On/Off" and "Ads: On/Off"

**Manage Consent Interface:**

`[mdcc_manage_consent title="Your Privacy Choices"]`

Full consent management with Accept/Analytics/Decline buttons and current status display.

Both shortcodes update in real-time when consent changes.

= Optional Elementor Integration =

Prefer to use a custom Elementor popup? Simply enter your Elementor Popup ID in settings, and the plugin will use your custom popup instead while maintaining proper GCM v2 functionality.

= Technical Specifications =

* **Size:** <10KB total (CSS + JS combined, gzipped)
* **Performance:** Zero database queries during page load
* **Storage:** localStorage-based (no server-side user tracking)
* **Dependencies:** None (vanilla JavaScript, no jQuery)
* **Compatibility:** WordPress 5.8+, PHP 7.4+
* **Standards:** WCAG 2.1 AA accessible, mobile responsive

= Perfect For =

* WordPress sites using GA4 or Google Ads
* CCPA/GDPR compliance requirements
* Performance-conscious developers
* Agency client sites needing scalable consent management
* Anyone tired of bloated consent plugins

= What This Plugin Doesn't Do =

* **Not a cookie scanner** - Doesn't automatically detect all cookies on your site
* **Not a full compliance suite** - Focuses on consent management for Google tracking
* **Not multi-platform tracking** - Free version handles GA4/Ads only (Pro version coming with Facebook, Hotjar, etc.)

For comprehensive cookie auditing and multi-platform tracking control, consider our Pro version (launching 2025).

= Coming in Pro Version =

* Facebook Pixel control
* Hotjar tracking control
* LinkedIn Insight Tag
* TikTok Pixel
* Custom script control
* Consent analytics dashboard
* Geolocation-based prompts
* White-label mode for agencies


== Installation ==

= Automatic Installation =

1. Log in to your WordPress admin panel
2. Go to **Plugins > Add New**
3. Search for "MaxtDesign Cookie Consent"
4. Click **Install Now** on this plugin
5. Click **Activate**
6. Go to **Settings > Cookie Consent** to configure

= Manual Installation =

1. Download the plugin ZIP file
2. Log in to your WordPress admin panel
3. Go to **Plugins > Add New > Upload Plugin**
4. Click **Choose File** and select the ZIP file
5. Click **Install Now**
6. Click **Activate Plugin**
7. Go to **Settings > Cookie Consent** to configure

= Configuration =

After activation:

1. **Go to Settings > Cookie Consent**
2. **Choose a style preset** (Minimal, Modern, or Bold)
3. **Select position** (Top, Bottom, or Center)
4. **Customize primary color** to match your brand
5. **Edit popup text** if desired (or keep defaults)
6. **Save settings**

That's it! The consent popup will now appear to visitors.

= Adding Google Analytics or Google Ads =

This plugin manages consent and ensures Google tracking respects user choices. You still need to add your GA4 or Google Ads tracking code.

**Recommended Setup (Google Tag Manager):**

1. Install your GTM container snippet in your theme's `<head>` section (as Google instructs)
2. Configure your GA4/Ads tags in GTM (most tags respect consent by default)
3. Our plugin automatically implements Google Consent Mode v2
4. Your tags will only fire after user grants consent

**Alternative (Direct GA4 or Site Kit by Google):**

You can also use Site Kit by Google plugin or add GA4 tracking code directly. The consent signals work with any Google tracking implementation.

**Important:** The plugin provides the consent framework. It does NOT automatically add Google Analytics or Ads tracking to your site. You must add tracking separately using one of the methods above.

**Troubleshooting:**

If tracking still fires before consent, check **Settings > Cookie Consent > Advanced Settings** and ensure "Inject Default Consent State" is enabled (it should be by default). If it's disabled, tracking may fire before consent is granted.

= Using Shortcodes =

**Display consent status anywhere:**

Place `[mdcc_consent_status]` in any page, post, or widget to show current consent state.

**Add consent management interface:**

Place `[mdcc_manage_consent]` in your privacy policy page or footer to let users change their preferences.

= Optional: Elementor Integration =

1. Create a custom Elementor popup with your consent buttons
2. Add the appropriate button actions (see documentation)
3. Go to **Settings > Cookie Consent**
4. Enter your Elementor Popup ID in the **Elementor Integration** section
5. Save settings

Your custom popup will now be used instead of the built-in popup.


== Frequently Asked Questions ==

= What is Google Consent Mode v2? =

Google Consent Mode v2 is Google's framework for managing user consent across their advertising and analytics products. It became mandatory in March 2024 for sites using GA4 or Google Ads in the EU.

This plugin properly implements all four required consent types: analytics_storage, ad_storage, ad_user_data, and ad_personalization.

= Does this plugin scan for cookies automatically? =

No. This plugin manages consent for Google Analytics and Google Ads tracking. It doesn't automatically detect other cookies on your site.

If you need comprehensive cookie scanning and declaration, consider a full compliance suite like Complianz or CookieYes.

= Where is consent data stored? =

User consent choices are stored in their browser's localStorage. Nothing is stored on your server or sent to external services. This is the most privacy-friendly approach.

= Does this work with Google Tag Manager? =

Yes! The plugin updates Google Consent Mode signals that GTM respects. Your GA4 and Google Ads tags in GTM will automatically respect user consent choices.

= Does this plugin actually block Google Analytics and Ads tracking? =

Yes! As of version 1.7.1, the plugin properly implements Google Consent Mode v2 with correct timing.

**How it works:**

1. **Before any tracking loads:** The plugin injects `gtag('consent', 'default', {...})` in your page `<head>` with all consent set to 'denied'
2. **GTM/GA4 loads:** These scripts respect the 'denied' consent state and don't track
3. **User makes choice:** When user clicks "Accept All", "Analytics Only", or "Decline All"
4. **Consent updates:** Plugin calls `gtag('consent', 'update', {...})` with the user's choice
5. **Tracking fires:** Only if user granted consent

**For Google Tag Manager users:**

Simply install your GTM snippet as normal (in `<head>` as Google instructs). Our plugin handles the consent signaling automatically. Your GTM tags will respect the consent state.

**Admin Control:**

The default consent injection is enabled by default but can be disabled in **Settings > Cookie Consent > Advanced Settings** if you need to manually control consent defaults or if you experience conflicts.

**Verification:**

Open your browser's developer console and look for `[MDCC]` debug messages (if `WP_DEBUG` is enabled) showing consent state changes. You can also use Google Tag Manager's Preview mode to verify tags only fire after consent is granted.

= How can I verify the plugin is blocking tracking correctly? =

**Using Google Tag Manager Preview Mode:**

1. Open your site in a private browsing window
2. Enable GTM Preview mode for your container
3. Before clicking any consent button, check the Preview panel
4. Tags should show "Not Fired" or "Consent Denied" status
5. Click "Accept All" - tags should fire immediately
6. Click "Decline All" on another test - tags should remain blocked

**Using Google Analytics Realtime:**

1. Open GA4 Realtime report in a separate browser window
2. Visit your site in a private browsing window
3. Click "Decline All" when the popup appears
4. Your visit should NOT appear in Realtime
5. Open a new private window and click "Accept All"
6. Your visit should now appear in Realtime within seconds

**Using Browser Console:**

If you have `WP_DEBUG` enabled in wp-config.php, open the browser console (F12) and look for `[MDCC]` log messages showing consent state initialization and changes.

**Using Page Source:**

1. Right-click page and select "View Page Source"
2. Search for "gtag('consent', 'default'"
3. You should see this appear BEFORE your GTM snippet
4. This confirms the plugin is setting default consent before tracking loads

= Does this work with WooCommerce? =

Yes. The plugin is theme and plugin agnostic. It works with WooCommerce, Elementor, and any other WordPress plugins.

= Does this integrate with the WP Consent API? =

Yes. As of version 1.8.0 the plugin is a provider for the WordPress Consent API — the wp.org standard that WooCommerce and many other plugins read. Install and activate the free WP Consent API plugin alongside this one, and each visitor choice is automatically shared using the standard consent categories: your Analytics choice maps to "statistics", your Ads choice maps to "marketing", and strictly-necessary "functional" cookies stay always active. Other consent-aware plugins on your site then respect the same decision with no extra configuration.

This integration is enabled by default and can be turned off under Settings > Cookie Consent > Advanced Settings. It has no effect unless the WP Consent API plugin is active, so nothing changes for sites that do not use it.

= Can I customize the popup appearance? =

Yes! Choose from three style presets (Minimal, Modern, Bold), three positions (Top, Bottom, Center), customize the primary color, edit all text, and control animation style.

Since 1.11.0 the Popup Design section adds desktop width, background and text colors, corner radius, theme font on the buttons, custom button labels and a Compact button layout. The plugin does not check your colors for contrast, so make sure the text stays readable on the background you pick.

= How do I set up the Compact button layout? =

Compact shows a "Manage options" link and an "Accept all" button.

1. Create a page, for example "Cookie settings".
2. Add the shortcode `[mdcc_manage_consent]` to that page and publish it.
3. Go to Settings > Cookie Consent > Popup Design and select that page under Cookie settings page.
4. Set Buttons to Compact and save.

Visitors who must give consent before tracking also see a Decline button. Visitors in opt-out regions see the link with the "Do Not Sell or Share My Personal Information" wording and a "Got it" button. If no published page is selected, the popup keeps the standard three buttons.

= Can I change the popup markup from my theme? =

Yes, since 1.11.0. Copy `templates/popup.php` from the plugin folder to `maxtdesign-cookie-consent/popup.php` inside your theme and edit the copy. A child theme is checked before its parent. The comment at the top of the file lists the elements your copy must keep so the buttons keep working. The plugin settings screen shows a notice when your copy is older than the one in the plugin.

= Can I use my own Elementor popup? =

Absolutely. Enter your Elementor Popup ID in settings and the plugin will use your custom popup while maintaining proper consent functionality.

= How do I find my Elementor Popup ID? =

To use a custom Elementor popup with this plugin:

1. In WordPress admin, go to **Templates > Popups**
2. Find your popup in the list
3. Hover over the popup name - you'll see a URL in your browser's status bar
4. The URL will look like: `post.php?post=123&action=elementor`
5. The number after `post=` is your Popup ID (in this example: 123)
6. Enter this number in **Settings > Cookie Consent > Elementor Integration**
7. Your buttons in the Elementor popup must trigger the consent JavaScript functions:
   - Accept All: `mdccConsent.acceptAll()`
   - Analytics Only: `mdccConsent.acceptAnalyticsOnly()`
   - Decline All: `mdccConsent.declineAll()`

Alternatively, edit your popup in Elementor and check the browser URL - the popup ID appears there as well.

For more details on setting up button actions, see our [support forum](https://wordpress.org/support/plugin/maxtdesign-cookie-consent/).

= Does this slow down my site? =

No. The entire plugin is under 10KB (CSS + JS combined). It makes zero database queries during page load and has no external dependencies.

= Is this GDPR compliant? =

The plugin provides the technical framework for GDPR-compliant consent management. However, GDPR compliance involves more than just a consent popup (privacy policy, data processing agreements, etc.). 

This plugin handles the consent mechanism properly. Legal compliance is your responsibility.

= What about CCPA compliance? =

The plugin works for CCPA compliance as it provides clear opt-out mechanisms for tracking. However, CCPA has additional requirements (privacy policy language, etc.) beyond technical consent management.

= Can users change their consent after dismissing the popup? =

Yes! Use the `[mdcc_manage_consent]` shortcode anywhere on your site (typically in the footer or privacy policy page) to provide a consent management interface.

= How long is the "popup shown" cookie stored? =

Configurable in settings. Default is 7 days. This prevents the popup from showing repeatedly to the same visitor. Range: 1-365 days.

= Can I re-prompt users who declined tracking? =

Yes. Enable "Re-prompt on Decline" in settings. If users decline all tracking, they'll see the popup again once per browsing session.

= Does this work on mobile? =

Yes. The popup is fully responsive and works on all screen sizes, from large desktop monitors to small mobile phones.

= Is this accessible for screen readers? =

Yes. The plugin follows WCAG 2.1 AA accessibility standards with proper ARIA labels, keyboard navigation, and focus management.

= What if I deactivate the plugin? =

Deactivating the plugin will stop the popup from appearing but won't delete your settings. Reactivating restores your configuration.

= What if I delete the plugin? =

Deleting the plugin removes all settings and data from your database. This action cannot be undone.

= Does this work with caching plugins? =

Yes. The plugin is designed to work with all major caching plugins (WP Rocket, W3 Total Cache, etc.) because it uses client-side JavaScript and localStorage.

= Can I translate this plugin? =

Yes! The plugin is fully translation-ready. Contribute translations at: [https://translate.wordpress.org/projects/wp-plugins/maxtdesign-cookie-consent](https://translate.wordpress.org/projects/wp-plugins/maxtdesign-cookie-consent)

= Where can I get support? =

* **Support Forum:** [https://wordpress.org/support/plugin/maxtdesign-cookie-consent](https://wordpress.org/support/plugin/maxtdesign-cookie-consent)
* **Email:** support@maxtdesign.com (for Pro customers)

== Screenshots ==

1. Admin settings page - Configure popup appearance, content, and behavior with intuitive interface
2. Built-in popup (Minimal style, Bottom position) - Clean, unobtrusive consent request with three clear options
3. Consent status shortcode - Real-time status chips showing current consent state (Analytics: On, Ads: Off)
4. Manage consent shortcode - Full consent management interface for privacy policy pages with all action buttons
5. Mobile responsive design - Popup automatically adapts to mobile screens with stacked buttons
6. Developer console showing GCM v2 signals - Proper Google Consent Mode v2 implementation visible in browser console


== Security ==

Found a security issue? Please report it privately to security@maxtdesign.com rather than posting
in a public support thread. We aim to acknowledge reports within 3 business days and will agree a
disclosure timeline with you.

Please include the plugin version, steps to reproduce, and the impact as you understand it. We will
credit you in the changelog unless you would rather stay anonymous, and we ask that you do not test
against a site you do not own.

This plugin is published on WordPress.org by the account `slaacr`, which is MaxtDesign. The account
name predates the brand and WordPress.org does not support renaming accounts, so the two names
differ. Anything published under `slaacr` is ours.

== Changelog ==

= 1.11.1 =
* Fixed: with a country policy endpoint, Google tags now wait for the country answer. Before, the first page view on every page left as refused, even for visitors the site does not ask for consent.
* With an endpoint, wait_for_update is 2500 ms (the 500 ms the runtime had, plus the lookup's 2000 ms limit). Unknown, failed and slow answers still deny.
* No change for sites without a country policy endpoint.

= 1.11.0 =
* Global Privacy Control takes precedence over saved grants and consent actions.
* Optional same-origin country policy endpoint integration; unknown/error responses require opt-in.
* Load popup presentation assets only when the visitor needs the dialog; keep cached markup independent of visitor cookies.
* Preserve choices in memory when browser storage is unavailable.
* New: Popup Design settings. Set the desktop width (100, 80, 60 or 50 percent), background color, text color, primary button text color, corner radius, and let the buttons use your theme font. Every setting is optional. A site that changes nothing looks the same as before.
* New: Compact button layout. Shows a "Manage options" link to your cookie settings page and an "Accept all" button. Visitors who must give consent before tracking also get a Decline button. The settings screen lists the setup steps. If no published page is selected, the popup keeps the standard three buttons.
* New: optional custom labels for the popup buttons.
* New for developers: theme template override. Copy `templates/popup.php` from the plugin to `yourtheme/maxtdesign-cookie-consent/popup.php` to change the popup markup. Child themes are checked first. The settings screen tells you when your copy is older than the plugin's. New filters: `mdcc_popup_template`, `mdcc_manage_url`.
* New for developers: the popup reads CSS variables (`--mdcc-primary`, `--mdcc-hover`, `--mdcc-btn-fg`, `--mdcc-bg`, `--mdcc-fg`, `--mdcc-r`, `--mdcc-w`), so a theme can style it without overriding plugin rules.
* Fix: a custom Primary Color is applied again.
* Changed: the Close button no longer draws an outline on mouse hover, and buttons no longer draw an outline when clicked with a mouse. Keyboard focus is outlined as before.
* Fix: the wordpress.org package now includes the popup loader script.

= 1.10.1 =
* New: published security contact and vulnerability disclosure policy. Security issues now have a private reporting route (security@maxtdesign.com) instead of a public support thread, with a 3 business day acknowledgement target.
* New: documented that the WordPress.org account `slaacr` is MaxtDesign, so it is clear who publishes this plugin.
* Declared compatibility with WordPress 7.1.
* No functional changes.

= 1.10.0 - 2026-09-12 =
**Regional consent model + developer extensibility API. Default behavior unchanged.**

**Added:**
* Consent Model setting (Behavior Settings). Opt-in everywhere stays the default, so existing sites upgrade with no change. Regional mode splits visitors into three tiers: EEA/UK/Switzerland get the opt-in popup (tracking off until accepted); California gets a "Do Not Sell or Share My Personal Information" opt-out notice with tracking on by default, as CCPA/CPRA requires (detected by the Pacific time zone); everyone else gets implied consent with no banner. Opt-out everywhere applies the notice to all visitors.
* Tracking defaults use Google Consent Mode's own region handling, so Google resolves the visitor's region — nothing is looked up on your server and pages stay fully cacheable. Browsers sending Global Privacy Control are always treated as opt-in. Visitors who opt out are never re-prompted.
* Developer extensibility API: JS registerService / getCategory / on / requireConsent / bannerMode, plus PHP hooks (mdcc_gcm_default_state, mdcc_consent_categories, mdcc_tracking_services, mdcc_admin_settings_sections, mdcc_popup_before_actions, mdcc_optin_regions, mdcc_optin_timezones, mdcc_optout_timezones). Fully backward compatible.
* Caution note on the "re-prompt on decline" setting reflecting EU regulator guidance.

= 1.8.0 - 2026-07-13 =
**WP Consent API integration — real, visitor-controlled consent for the whole site**

**Added:**
* WP Consent API bridge: the plugin is now a first-class provider for the WordPress Consent API (the wp.org standard that WooCommerce and others read). When the free WP Consent API plugin is active, each visitor choice is shared with other consent-aware plugins — Analytics maps to the "statistics" category, Ads maps to "marketing", and strictly-necessary "functional" cookies stay always active. Other plugins can then respect the same decision automatically.
* New "WP Consent API Integration" toggle in Advanced Settings (on by default), with live detection of whether the WP Consent API plugin is active.
* Developer filters: mdcc_consent_type, mdcc_consent_api_enabled, mdcc_consent_runtime_deps, and mdcc_should_show_popup (suppress the popup on specific pages without disabling it sitewide).

**Changed:**
* Popup behavior JavaScript moved from inline PHP into a dedicated, minified source file (assets/js/popup.js). Still inlined into the footer — no extra HTTP request — purely an internal maintainability change with no behavior change.

**Compatibility:**
* Fully additive and backward compatible. Without the WP Consent API plugin installed, the plugin behaves exactly as it did before — nothing changes for existing installs.

= 1.7.6 - 2026-06-11 =
**Link corrections**

**Changed:**
* Plugin homepage and author links now point to the official plugin page at maxtdesign.com
* In-plugin Documentation and FAQ links now point to the official plugin page

= 1.7.5 - 2026-06-11 =
**Popup display fixes**

**Fixed:**
* Consent popup no longer reappears on every page load after a visitor has already accepted or declined. The popup now checks the stored consent choice in the browser before showing, so it stays hidden once a choice is made. This also covers sites using full-page caching, where the previous server-side check could not run for each visitor.
* "Re-prompt on Decline" now works from the popup's own Decline All button. Previously, declining directly in the popup did not re-show it as the setting intends.

= 1.7.4 - 2026-05-28 =
**WordPress 7.0 compatibility, CSP hardening, and reset() bug fix**

**Added:**
* WordPress 7.0 "Armstrong" compatibility (Tested up to: 7.0)
* Privacy Policy generator integration — suggested paragraph auto-populates the WordPress privacy policy tool
* Admin notice when an Elementor popup ID is configured but Elementor is not active (previously the built-in popup silently suppressed)
* GCM v2 default state now also declares security_storage, functionality_storage, and personalization_storage

**Changed:**
* Default consent injection now uses wp_print_inline_script_tag() so it works under Content Security Policy nonce plugins
* Removed unnecessary wp_strip_all_tags() wrappers from inline JS/CSS calls

**Fixed:**
* mdccConsent.reset() now also clears the mdcc_popup_shown cookie so the popup can reappear after a reset
* First-time visitors no longer get a redundant update:denied call on page load — runtime now only fires gtag update when a stored choice exists, preserving GCM v2's wait_for_update window

= 1.7.3 - 2026-02-28 =
**Translation support**

**Added:**
* Complete translation template (.pot) with all 61 translatable strings
* Enables community translation via translate.wordpress.org
* Users can now translate with Loco Translate or Poedit without any extra setup

= 1.7.2 - 2026-02-11 =
**Bug fix for popup display race condition**

**Fixed:**
* Popup race condition where JavaScript initialized before popup HTML was rendered via wp_footer

= 1.7.1 - 2026-02-09 =
**Critical bug fix for Google Consent Mode v2 timing**

**Fixed:**
* Google Consent Mode v2 timing issue - GTM and GA4 scripts now properly blocked until user grants consent
* Added gtag('consent', 'default', {...}) injection in <head> before tracking scripts load
* Ensures compliance with GDPR/CCPA by preventing tracking before explicit user consent

**Added:**
* Admin setting to enable/disable GCM default injection (Advanced Settings section)
* Setting enabled by default for proper compliance
* Option to disable if conflicts occur with custom implementations

**Technical:**
* New method MDCC_Consent_Manager::inject_gcm_default() injects consent default state
* New admin setting 'gcm_inject_default' with checkbox control
* Runs on wp_head priority 1 to execute before all tracking scripts
* wait_for_update parameter (500ms) allows consent-runtime.js to load
* Zero functional changes to existing consent API or shortcodes

= 1.7.0 - 2025-02-04 =
**Build system, testing suite, bug fix, and optimizations**

**Added:**
* Minification build (PostCSS + Terser); WordPress loads .min assets by default, source when SCRIPT_DEBUG is true
* Phase 4 testing suite: performance validation, functional tests, manual testing checklist, visual regression guide
* SVN upload file list and workflow documentation

**Fixed:**
* Popup no longer re-appears on initial load when "Re-prompt on Decline" is enabled (visibility check)

**Changed:**
* consent-runtime.js optimized (~40% size reduction), full parity maintained
* Plugin display name set to "MaxtDesign Cookie Consent - Google Consent Mode v2"; slug/text domain maxtdesign-cookie-consent
* All prefixes refactored to MDCC_/mdcc_/mdcc-; shortcodes [mdcc_consent_status] and [mdcc_manage_consent]

= 1.6.0 - 2025-10-30 =
**Initial public release on WordPress.org**

**Added:**
* Complete standalone consent popup system with three style presets (Minimal, Modern, Bold)
* Google Consent Mode v2 implementation (all four consent types: analytics_storage, ad_storage, ad_user_data, ad_personalization)
* localStorage-based consent storage (zero database queries, privacy-first)
* Admin settings page with popup customization options
* Color picker for primary button color
* Three position options: Top banner, Bottom banner, Center modal
* Three animation options: Slide, Fade, None
* Configurable popup content (title and message)
* Cookie-based "popup shown" tracking (configurable duration: 1-365 days)
* Optional re-prompt on decline (once per session)
* Optional Elementor popup integration
* Two shortcodes: [mdcc_consent_status] and [mdcc_manage_consent]
* Real-time consent status updates (chips update when consent changes)
* Full keyboard accessibility (ESC to close, Tab navigation, focus trap)
* Screen reader support (ARIA labels, role attributes)
* Mobile responsive design
* Complete internationalization support (translation-ready)
* High contrast mode support
* Reduced motion support
* Reset preferences functionality with confirmation

**Technical:**
* Zero external dependencies (vanilla JavaScript, no jQuery)
* <10KB total size (CSS + JS combined, gzipped)
* WCAG 2.1 AA accessible
* WordPress Coding Standards compliant
* Compatible with WordPress 5.8+
* Compatible with PHP 7.4+
* Works with all themes and major plugins


== Upgrade Notice ==

= 1.11.0 =
Adds optional Popup Design settings, a Compact button layout and a theme template override. Global Privacy Control now takes precedence over saved choices. Safe to upgrade: a site that changes no settings shows the same popup as before.

= 1.10.1 =
Documentation and compatibility only. Adds a private security contact and confirms WordPress 7.1 support. No functional changes.

= 1.10.0 =
Adds an optional Consent Model setting (regional / CCPA-style opt-out) and a developer API. Safe to upgrade: the default stays opt-in everywhere, so nothing changes until you choose a different model in Behavior Settings.

= 1.8.0 =
Adds WP Consent API integration so your consent choices are respected site-wide by WooCommerce and other consent-aware plugins. Fully additive — existing installs behave exactly as before, and the integration only activates if you also run the free WP Consent API plugin.

= 1.7.6 =
Minor maintenance: corrects the plugin homepage and in-plugin documentation links. No functional changes.

= 1.7.5 =
Fixes the consent popup reappearing on every page load after a choice was already made (notably on cached sites). Also fixes the optional "Re-prompt on Decline" setting. Recommended update.

= 1.7.4 =
WordPress 7.0 compatible. Fixes the manage-consent reset button so the popup reappears after a reset. Hardens default-consent injection for CSP environments. Recommended update.

= 1.7.3 =
Adds complete translation support. Update to translate button labels and all text into any language using Loco Translate or translate.wordpress.org.

= 1.7.2 =
Fixes popup display race condition causing inconsistent appearance (particularly in Chrome). Recommended update for all users.

= 1.7.1 =
Critical fix for Google Consent Mode v2 timing - GTM/GA4 now properly blocked until consent granted. Adds admin toggle for advanced users. Highly recommended update for GDPR/CCPA compliance.

= 1.7.0 =
Build system with minified assets, testing suite, popup re-prompt fix, and consent-runtime optimization. Upgrade from 1.6.0 for best performance.

= 1.6.0 =
Initial public release. Lightweight consent management with proper Google Consent Mode v2 implementation.


== Privacy Policy ==

MaxtDesign Cookie Consent does not collect, store, or transmit any user data. All consent preferences are stored locally in the user's browser using localStorage. No information is sent to external servers.

However, this plugin manages consent for third-party services (Google Analytics, Google Ads). Those services have their own privacy policies:

* Google Analytics Privacy Policy: https://policies.google.com/privacy
* Google Ads Privacy Policy: https://policies.google.com/technologies/ads

It is your responsibility to include appropriate disclosures in your site's privacy policy about the tracking services you use.


== Support ==

For support, please use the [WordPress.org support forum](https://wordpress.org/support/plugin/maxtdesign-cookie-consent).


== Credits ==

Developed by MaxtDesign - [https://maxtdesign.com](https://maxtdesign.com)

Special thanks to the WordPress community for feedback and testing.


