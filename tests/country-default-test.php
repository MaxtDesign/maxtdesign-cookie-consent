<?php
/**
 * Consent Mode default with and without a country policy endpoint.
 *
 * Runs the real MDCC_Consent_Manager behind small WordPress stubs.
 *
 *   php tests/country-default-test.php          assertions
 *   php tests/country-default-test.php --head   the country endpoint head output
 *                                               and config as JSON, for
 *                                               tests/country-browser.cjs
 *
 * @package MaxtDesign_Cookie_Consent
 */

if ( 'cli' !== PHP_SAPI ) {
	exit( 1 );
}

define( 'ABSPATH', __DIR__ . '/' );
define( 'MDCC_PLUGIN_URL', '/' );
define( 'MDCC_VERSION', 'test' );

$GLOBALS['mdcc_t'] = array();

function add_action() {}
function is_admin() {
	return false;
}
function __( $text ) {
	return $text;
}
function wp_json_encode( $value ) {
	return json_encode( $value );
}
function mdcc_default_settings() {
	return array();
}
function get_option() {
	return $GLOBALS['mdcc_t']['settings'];
}
function apply_filters( $hook, $value, ...$rest ) {
	$filters = $GLOBALS['mdcc_t']['filters'];
	return isset( $filters[ $hook ] ) ? $filters[ $hook ]( $value, ...$rest ) : $value;
}
function wp_print_inline_script_tag( $js ) {
	$GLOBALS['mdcc_t']['js'] = $js;
}
function wp_enqueue_script() {}
function wp_localize_script( $handle, $name, $data ) {
	$GLOBALS['mdcc_t']['config'] = $data;
}

$dir = isset( $argv[2] ) ? $argv[2] : dirname( __DIR__ );
require $dir . '/includes/class-consent-manager.php';

/**
 * Head script and runtime config for one site setup.
 *
 * @param array $settings Plugin settings.
 * @param array $filters  hook => callable.
 * @return array{js: string, config: array}
 */
function render( array $settings, array $filters = array() ) {
	$GLOBALS['mdcc_t'] = array( 'settings' => $settings, 'filters' => $filters, 'js' => '', 'config' => array() );
	$manager           = MDCC_Consent_Manager::get_instance();
	$manager->inject_gcm_default();
	$manager->enqueue_frontend_assets();
	return $GLOBALS['mdcc_t'];
}

$country = array(
	'mdcc_country_endpoint' => function () {
		return '/region/';
	},
);

if ( isset( $argv[1] ) && '--head' === $argv[1] ) {
	$out = render( array( 'consent_model' => 'regional' ), $country );
	echo json_encode( array( 'js' => $out['js'], 'config' => $out['config'] ) );
	exit( 0 );
}

$checks = 0;
$failed = 0;
function check( $condition, $message ) {
	global $checks, $failed;
	++$checks;
	if ( ! $condition ) {
		++$failed;
		echo "FAIL: {$message}\n";
	}
}

$flag = 'window.mdccDenied';

foreach ( array( 'optin', 'regional', 'optout' ) as $model ) {
	$out = render( array( 'consent_model' => $model ), $country );
	check( 1 === substr_count( $out['js'], "gtag('consent', 'default'" ), "{$model} + endpoint: one default" );
	check( false === strpos( $out['js'], '"analytics_storage":"granted"' ), "{$model} + endpoint: default denies" );
	check( false === strpos( $out['js'], '"wait_for_update":500' ) && false !== strpos( $out['js'], '"wait_for_update":2500' ), "{$model} + endpoint: waits for the lookup" );
	check( false !== strpos( $out['js'], $flag ), "{$model} + endpoint: denied default is marked" );
	check( '/region/' === $out['config']['countryEndpoint'], "{$model} + endpoint: runtime gets the endpoint" );

	$out = render( array( 'consent_model' => $model ) );
	check( false === strpos( $out['js'], $flag ), "{$model}, no endpoint: not marked" );
	check( false === strpos( $out['js'], '2500' ) && false !== strpos( $out['js'], '"wait_for_update":500' ), "{$model}, no endpoint: waits 500 ms as before" );
	check( ! isset( $out['config']['countryEndpoint'] ), "{$model}, no endpoint: none in the config" );
}

// A default that does not fully deny must never be marked.
foreach ( array( 'analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization' ) as $signal ) {
	$grant = $country + array(
		'mdcc_gcm_default_state' => function ( $state ) use ( $signal ) {
			$state[ $signal ] = 'granted';
			return $state;
		},
	);
	check( false === strpos( render( array(), $grant )['js'], $flag ), "{$signal} filtered to granted: not marked" );
	$drop = $country + array(
		'mdcc_gcm_default_state' => function ( $state ) use ( $signal ) {
			unset( $state[ $signal ] );
			return $state;
		},
	);
	check( false === strpos( render( array(), $drop )['js'], $flag ), "{$signal} filtered away: not marked" );
}
check( '' === render( array( 'gcm_inject_default' => false ), $country )['js'], 'default switched off: nothing printed, so nothing marked' );

// The wait must cover the runtime's own lookup limit.
preg_match( '/xhr\.timeout = (\d+);/', (string) file_get_contents( $dir . '/assets/js/consent-runtime.js' ), $m );
check( isset( $m[1] ) && MDCC_Consent_Manager::WAIT_COUNTRY_MS === MDCC_Consent_Manager::WAIT_MS + (int) $m[1], 'country wait = runtime wait + lookup timeout' );

echo json_encode( array( 'checks' => $checks, 'failed' => $failed ) ) . "\n";
exit( $failed ? 1 : 0 );
