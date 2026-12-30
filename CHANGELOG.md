# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project adheres to Semantic Versioning.

## [Unreleased]

## [1.11.1] - Unreleased

### Fixed
- With a country policy endpoint (`mdcc_country_endpoint`), the runtime no longer sends a denied `gtag('consent','update')` while the lookup is pending. That update ended Google's `wait_for_update` window, so the first page view on every page left as refused (`gcs=G100`) even when the answer allowed measurement. The runtime now sends one update when the answer, an error or the timeout arrives.
- `wait_for_update` is 2500 ms when an endpoint is set: the earlier 500 ms for the runtime to load plus the lookup's own 2000 ms limit. It stays 500 ms otherwise.
- If the inline Consent Mode default is switched off or filtered to a grant, or another script granted consent through `dataLayer`, the runtime still denies as soon as it loads, as before.
## [1.11.0] - Unreleased

Not on wordpress.org yet. The default rendering is unchanged: every new setting defaults to the earlier behavior. Plan and evidence: `docs/plan-popup-design-system.md`, `docs/STATE.md`.

### Added
- **Country endpoint and GPC** (the 1.11.0 candidate, `f91fd87`): Global Privacy Control takes precedence over saved grants. Optional same-origin country policy endpoint through the `mdcc_country_endpoint` filter; unknown or failed responses require opt-in. Popup CSS and JS load only for visitors who need the dialog, through an inline loader under 1 KB. Choices are kept in memory when browser storage is unavailable.
- **Popup Design settings**, all stored in `mdcc_settings`: `popup_desktop_width` (100, 80, 60, 50), `popup_bg_color`, `popup_text_color`, `popup_button_text_color`, `popup_radius` (0 to 24), `popup_inherit_font`. They print as CSS variables on `.mdcc-popup`, and only when they differ from the defaults.
- **CSS variables** the stylesheet reads, each with the earlier value as fallback: `--mdcc-primary`, `--mdcc-hover`, `--mdcc-btn-fg`, `--mdcc-bg`, `--mdcc-fg`, `--mdcc-r`, `--mdcc-w`.
- **Compact button layout**: `popup_buttons` (`standard` or `compact`), `manage_page_id`, and the labels `label_accept`, `label_manage`, `label_decline`, `label_analytics`. Per visitor, from `mdccConsent.bannerMode()`: `optin` sees Manage options, Decline and Accept; `optout` sees the link with the opt-out wording and Got it; `none` sees no popup. Without a published cookie settings page the popup renders Standard.
- **Theme template override**: `templates/popup.php`, overridden by `yourtheme/maxtdesign-cookie-consent/popup.php`. Filters `mdcc_popup_template` and `mdcc_manage_url`. The settings screen reports an override and warns when it is older than the bundled template.
- Tests: `tests/popup-baseline.cjs`, `popup-design.cjs`, `popup-visitor-modes.cjs`, `popup-template-test.php`, `popup-settings-test.php`, `packaging-test.php`.

### Changed
- The inline primary-colour block (345 B on every page) is gone. A default site prints no inline style for the popup.
- In the Compact layout the popup does not open on the cookie settings page itself.
- The Close button no longer draws an outline on mouse hover. Buttons no longer draw the 2 px outline on mouse focus. Keyboard focus keeps the 3 px `:focus-visible` outline.
- `tools/prepare-svn.sh` stages the trunk from `php bin/build-zip.php --list`, the same allow-list the zip uses.

### Fixed
- A custom Primary Color is applied again. In the candidate the inline block printed before the lazily loaded stylesheet and lost to it.
- `tools/prepare-svn.sh` left `popup-loader.js` and `popup-loader.min.js` out of the staged trunk.
- `npm run prepare-svn` called a missing `tools/prepare-svn.ps1` on Windows.

### Footprint
- Caps unchanged. Core (popup.min.css + consent-runtime.min.js) 10,168 of 10,240 B. Full dialog 13,942 of 14,336 B. Inline loader 481 B. Inline design block 0 B by default, 267 B with every field set.

## [1.10.0] - Unreleased

Ships together with the never-released 1.9.0 extensibility work (below). The default behavior is unchanged: the new **Consent Model** setting defaults to *Opt-in everywhere*, so existing sites upgrade with no change until the owner opts in.

### Added
- **Regional consent model** (Behavior Settings → Consent Model). Three models: *Opt-in everywhere* (GDPR; the default and every earlier version's behavior), *Regional*, and *Opt-out everywhere* (implied consent with an opt-out notice). Under **Regional**, visitors are split into three tiers:
  - **EEA / UK / Switzerland** — opt-in: tracking denied until the visitor accepts (the existing popup).
  - **California** — opt-out, as CCPA/CPRA requires: tracking on by default, a dismissible **"Do Not Sell or Share My Personal Information"** notice, and never re-prompted after opting out. Detected by the Pacific time zone (so WA/OR/part of NV also see the harmless notice).
  - **Everyone else** — implied consent, **no banner at all**.
  - Tracking defaults use Google Consent Mode's own `region` handling (`gtag('consent','default',…)` with a region-scoped denied command), so **Google resolves the visitor's region — nothing is geolocated on your server and pages stay fully cacheable**. The banner decision is a browser time-zone heuristic that fails closed to opt-in. Browsers sending **Global Privacy Control** are always treated as opt-in.
  - The implied-consent tiers still call `wp_set_consent()` with explicit values, so WooCommerce and other WP Consent API consumers see consent there too. The declared consent type follows the model (`optout` only under *Opt-out everywhere*).
- New settings: *Popup Title / Message (opt-out regions)*. New filters: `mdcc_optin_regions` (ISO codes for the GCM region-scoped denied default), `mdcc_optin_timezones`, `mdcc_optout_timezones`. New JS: `mdccConsent.model()`, `mdccConsent.bannerMode()` (`'optin'|'optout'|'none'`), `mdccConsent.requiresOptIn()`; the implied state is flagged `implied: true` on `mdcc:changed`. `mdcc_gcm_default_state` now runs once per emitted default command with a `$region` argument (`null` for the global default, `string[]` for the region-scoped one).

### Privacy
- The Privacy Policy generator content now describes the regional tiers (including the California opt-out notice) and the opt-out model when either is enabled.

## [1.9.0] - Unreleased

### Added
- **Extensibility API** — a public, versioned developer API so add-ons and integrators can hook consent cleanly (the foundation for Cookie Consent Pro, and useful for any third-party integration):
  - **JavaScript** (`window.mdccConsent`, `apiVersion: '1'`): `registerService(id, {category, onGrant, onRevoke})` — consent-gated service loading that fires immediately for the current state and on every change, so load order does not matter; `getCategory(name)`; `on('change', cb)` / `off('change', cb)`; `requireConsent(category, cb)`. All existing methods (`current/stored/acceptAll/acceptAnalyticsOnly/declineAll/reset`) are unchanged.
  - **PHP**: `mdcc_gcm_default_state` (filter — set region-specific GCM defaults), `mdcc_consent_categories` (filter — category labels/metadata exposed to the runtime + UI), `mdcc_tracking_services` (filter — declare consent-gated services), `mdcc_admin_settings_sections` (action — register add-on settings sections/fields), `mdcc_popup_before_actions` (action — inject markup into the popup, e.g. per-category toggles).
- **EU dark-pattern warning** on the "re-prompt on decline" setting — surfaces EDPB/CNIL guidance that re-prompting after a decline approaches a dark pattern.

### Changed
- Nothing removed or altered in existing behavior: the extension API is purely additive and backward-compatible. The consent runtime's on-load behavior and the `mdcc:changed` event are byte-compatible with 1.8.x. Frontend footprint stays within the zero-footprint budget (8.85 KB / 10 KB).

## [1.8.0] - 2026-07-13

### Added
- **WP Consent API bridge** — the plugin is now a first-class provider for the WordPress Consent API (the wp.org standard that WooCommerce and others read). When the free WP Consent API plugin is active, each visitor choice is mirrored onto the standard consent categories via `wp_set_consent()` — `analytics` → `statistics`, `ads` → `marketing`, and strictly-necessary `functional` cookies are always allowed — and the plugin declares the site's consent model as `optin` (GDPR) through the `wp_get_consent_type` filter. This lets other consent-aware plugins respect the same decision with `wp_has_consent()`, replacing owner-asserted consent with real, visitor-controlled consent. Purely additive: with the WP Consent API plugin absent, every path is a no-op and the plugin keeps its existing client-only behavior.
- New **"WP Consent API Integration"** admin toggle (Advanced Settings, default on), with live detection of whether the WP Consent API plugin is active.
- Developer filters: `mdcc_consent_type` (override the declared consent model), `mdcc_consent_api_enabled` (force the JS bridge on/off), and `mdcc_consent_runtime_deps` (declare script dependencies for the consent runtime).
- `mdcc_should_show_popup` filter — lets site developers suppress the consent popup on specific pages or conditions (per page, post type, user role, etc.) without disabling it sitewide. Runs only after all built-in gates pass, so it can turn a "would show" into "don't show" but cannot force the popup on in admin, when disabled, or once already shown.

### Changed
- Extracted the popup's inline behavior JavaScript out of a PHP heredoc in `class-popup-system.php` into a dedicated source file (`assets/js/popup.js`, minified to `popup.min.js` via `npm run build:popup-js`). The script is still inlined into the footer — no new HTTP request — so this is a maintainability/build-tooling change with no behavior change. Edit `popup.js`; never edit the generated `.min.js`.
- In-plugin "Plugin Documentation" link now points to the dedicated docs page (`https://maxtdesign.com/plugins/cookie-consent/docs`) instead of the plugin landing page.

### Privacy
- The Privacy Policy generator content now discloses the WP Consent API bridge and its category mapping when the integration applies.

## [1.7.6] - 2026-06-11

### Changed
- `Plugin URI` now points to the plugin's own page (`https://maxtdesign.com/plugins/cookie-consent`) instead of the WordPress.org listing, and `Author URI` points to `https://maxtdesign.com`. Also aligns Plugin URI with the WordPress.org guideline that it be distinct from the directory listing.
- In-plugin "Documentation & Support" links (Plugin Documentation, FAQ) and the Elementor popup-ID help link now point to the official plugin page.
- Translation README support contact now points to the WordPress.org support forum.

### Removed
- Deleted the stale `README.md` release-checklist from the repository (already excluded from the distributed package; removing it prevents any future re-leak).

## [1.7.5] - 2026-06-11

### Fixed
- Consent popup reappeared on every page load even after the visitor had stored a consent choice. The display decision was server-side only (the `mdcc_popup_shown` cookie gate in `should_show_popup()`); the client behavior script showed the popup unconditionally whenever the markup was present. Under full-page caching the cached HTML (markup + inline JS) is served to every visitor regardless of cookies, so the server gate never re-evaluated and the popup showed every time. Added a client-side `shouldShow()` gate in the popup behavior JS that mirrors the server gate, so the popup stays hidden once consent is stored (or the dismissal cookie is present), and re-shows only on decline when "Re-prompt on Decline" is enabled.
- "Re-prompt on Decline" never re-showed the popup from its own Decline All button. `handleConsentAction('decline-all')` dispatched `mdcc:changed` synchronously while the popup was still visible, and the re-prompt listener guarded on `display === 'none'`, so the guard always failed (`closePopup()` only hides ~300ms later via `setTimeout`). The re-prompt is now driven directly from the Decline All path via `scheduleRepromptOnDecline()`, with the once-per-session flag consumed only on a successful re-show, so unrelated decline events (`reset()`, the `[mdcc_manage_consent]` shortcode) no longer burn the one-shot.

### Added
- `window.mdccConsent.stored()` returns the raw stored consent object, or `null` when no choice has been made yet. Unlike `current()`, this distinguishes "no choice yet" from "declined all", which the popup uses to decide whether to show. Documented in `docs/JAVASCRIPT-API.md`.

## [1.7.4] - 2026-05-28

### Added
- WordPress 7.0 "Armstrong" compatibility (Tested up to: 7.0)
- Privacy Policy generator integration via `wp_add_privacy_policy_content()` — describes localStorage usage, the `mdcc_popup_shown` cookie, and the GCM v2 signalling behaviour
- Admin notice when an Elementor popup ID is configured but Elementor is not active (previously the built-in popup would silently suppress, leaving the site with no consent UI)
- GCM v2 default state now also declares `security_storage`, `functionality_storage`, and `personalization_storage` for completeness

### Changed
- `inject_gcm_default()` now uses `wp_print_inline_script_tag()` instead of a raw `<script>` echo. This composes with Content Security Policy nonce plugins (e.g. via `wp_inline_script_attributes`), preventing the consent default from being silently blocked on CSP-hardened sites.
- Removed `wp_strip_all_tags()` wrappers around `wp_add_inline_script()` / `wp_add_inline_style()` calls. The inputs are internally authored and not user-controlled; strip-tags added no security value and risked silently mangling future JS string literals containing `<`.

### Fixed
- `mdccConsent.reset()` now clears the `mdcc_popup_shown` cookie in addition to the localStorage state. Previously, calling reset from the manage-consent shortcode cleared the stored choice but left the popup hidden, so the user could not be re-prompted.
- First-time visitors no longer get a redundant `gtag('consent','update',{denied})` on page load. The runtime now only fires an `update` call when a stored consent choice exists; on first visit it leaves the inline default state (denied + `wait_for_update:500`) in place. This preserves GCM v2's wait window and keeps cookieless-pings behaviour intact in Advanced mode. Tracking remains fully blocked on first load because the inline default already denies all categories.

## [1.7.3] - 2026-02-28

### Added
- Complete translation template (`.pot`) with all 61 translatable strings extracted from source
- Enables community translation via translate.wordpress.org
- Users can now create translations with Loco Translate or Poedit without any extra setup
- Previous `.pot` was an empty stub — all strings were unreachable by translation tools

## [1.7.2] - 2026-02-11

### Fixed
- **Popup race condition** where JavaScript initialized before popup HTML was rendered via wp_footer
- Changed initialization from `DOMContentLoaded` to window `load` event
- Ensures popup HTML exists in DOM before JavaScript attempts interaction
- Resolves inconsistent popup display, particularly noticeable in Chrome browser

### Technical Changes
- Modified `MDCC_Popup_System::get_popup_javascript()` initialization code
- Replaced `DOMContentLoaded` event listener with `window.addEventListener('load', init)`
- Added inline code comment explaining why `load` event is required vs `DOMContentLoaded`
- The `load` event fires after all content (including wp_footer) is rendered
- Zero functional changes to popup behavior, appearance, or consent functionality

### User Impact
- Popup now appears consistently on all pages
- Fixes intermittent "popup not showing" issue reported by users
- Particularly improves reliability in Chrome (faster JavaScript execution)
- No configuration changes required - fix applies automatically

## [1.7.1] - 2026-02-09

### Fixed
- **CRITICAL:** Google Consent Mode v2 timing issue where GTM/GA4 scripts could execute before consent state was set
- Added `gtag('consent', 'default', {...})` injection in `<head>` before tracking scripts load
- Ensures GDPR/CCPA compliance by preventing tracking before explicit user consent

### Added
- New admin setting: "Inject Default Consent State" in Advanced Settings section
- Setting enabled by default for proper compliance
- Admin can disable if conflicts occur with custom consent implementations
- Help text warning that disabling may cause tracking before consent

### Technical Changes
- New method `MDCC_Consent_Manager::inject_gcm_default()` injects consent default state
- New admin setting field `gcm_inject_default` (boolean, default: true)
- New admin section "Advanced Settings" for technical configuration options
- Runs on `wp_head` priority 1 to execute before all tracking scripts
- Added `wait_for_update: 500` parameter to allow consent-runtime.js time to load
- Setting checked before injection - respects admin configuration
- Zero changes to existing JavaScript API or shortcode functionality

### Documentation
- Updated README.md with fix explanation and admin control section
- Added FAQ entry "Does this plugin actually block Google Analytics and Ads tracking?"
- Added FAQ entry "How can I verify the plugin is blocking tracking correctly?"
- Updated installation section with GTM setup instructions and troubleshooting
- Updated upgrade notice with recommendation to update for compliance

## [1.7.0] - 2025-02-04
### Added
- `docs/SVN-UPLOAD-FILE-LIST.md`: Complete list of files for WordPress.org SVN upload (trunk/tag + assets, exclusions, and workflow)
- Phase 4 testing and validation suite
  - `tests/performance-validation.php`: Validates asset size targets (≤10KB total, popup CSS ≤6KB, runtime JS ≤4KB)
  - `tests/functional-tests.php`: Automated checks for file structure, minification, PHP/JS syntax, CSS content, build system
  - `tests/MANUAL-TESTING-CHECKLIST.md`: Comprehensive manual test guide (performance, visual, functional, responsive, accessibility)
  - `tests/VISUAL-REGRESSION-GUIDE.md`: Screenshot comparison methodology for 9 style×position combinations
  - npm scripts: `npm run test`, `npm run test:performance`, `npm run test:functional`
- Minification build process with SCRIPT_DEBUG support
  - PostCSS + cssnano for CSS minification, Terser for JS
  - Cross-platform build scripts: `tools/build.sh` (Unix/Mac) and `tools/build.ps1` (Windows)
  - Size validation tool: `npm run validate` (<10KB frontend target)
  - WordPress loads `.min` files by default; source files when `SCRIPT_DEBUG = true`
  - BUILD.md documentation for build workflow
- `.svnignore` for WordPress.org distribution (minified assets only)

### Fixed
- Fixed popup re-appearing after decline when "Re-prompt on Decline" is enabled
  - Added visibility check to ensure popup re-appears only after user has closed it
  - Prevents unintended popup display on initial page load with denied consent

### Changed
- Optimized consent-runtime.js: Reduced file size from 6.5KB to 3.9KB (40.7% reduction)
  - Extracted all comments to docs/JAVASCRIPT-API.md for maintainability
  - Removed debug code and optimized variable names (internal only)
  - Maintained 100% functional parity - all consent actions work identically
  - Ready for Phase 3 minification (target: ~2.5KB)
- Renamed plugin display name to "MaxtDesign Cookie Consent - Google Consent Mode v2"
- Updated slug and text domain to `maxtdesign-cookie-consent`
- Updated documentation, licensing, and translation assets to reflect new name
- Refactored all prefixes: `MDLC_/mdlc_/mdlc-` → `MDCC_/mdcc_/mdcc-`
- Updated all option/transient names to `mdcc_*`
- Updated shortcode names to `[mdcc_consent_status]` and `[mdcc_manage_consent]`
- Updated JS global/events/localStorage keys to `window.mdccConsent`, `mdcc:changed`, `mdcc_consent`
- Updated asset handles to `mdcc-*`
- Rewrote readme.txt for SEO with new branding and messaging
- Renamed POT to `maxtdesign-cookie-consent.pot` and updated languages README
- Flattened plugin structure to repository root (removed nested folder)
- Refined .gitignore to include docs in repo; confirmed .svnignore for WP.org
- Readme: Updated Contributors to WordPress.org username `slaacr`

## [1.6.0] - 2025-10-30
### Added
- First public release scaffolding

[Unreleased]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.8.0...HEAD
[1.8.0]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.6...v1.8.0
[1.7.6]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.5...v1.7.6
[1.7.5]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.4...v1.7.5
[1.7.4]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.3...v1.7.4
[1.7.3]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.2...v1.7.3
[1.7.2]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/maxtdesign/maxtdesign-cookie-consent/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/maxtdesign/maxtdesign-cookie-consent/releases/tag/v1.6.0
