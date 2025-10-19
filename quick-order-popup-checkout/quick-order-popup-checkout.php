<?php

/**
 * Quick Order Popup Checkout
 *
 * @package   QuickOrderPopupCheckout
 * @author    MD Najmus Shadat
 * @license   GPL-2.0+
 *
 * @wordpress-plugin
 * Plugin Name: Quick Order Popup Checkout
 * Plugin URI:  https://github.com/devnajmus/quick-order-popup-checkout
 * Description: A WooCommerce extension for quick order and checkout via popup.
 * Version:     1.0.0
 * Author:      MD Najmus Shadat
 * Author URI:  https://github.com/devnajmus
 * Text Domain: quick-order-popup-checkout
 * Domain Path: /languages
 * License:     GPL-2.0+
 * License URI: http://www.gnu.org/licenses/gpl-2.0.txt
 */

// If this file is called directly, abort.
if (!defined('WPINC')) {
    die;
}

// Check if WooCommerce is active
if (!in_array('woocommerce/woocommerce.php', apply_filters('active_plugins', get_option('active_plugins')))) {
    add_action('admin_notices', function () {
        echo '<div class="error"><p>';
        esc_html_e('Quick Order Popup Checkout requires WooCommerce to be installed and activated.', 'quick-order-popup-checkout');
        echo '</p></div>';
    });
    return;
}

// Define plugin constants
define('QOPC_VERSION', '1.0.0');
define('QOPC_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('QOPC_PLUGIN_URL', plugin_dir_url(__FILE__));
define('QOPC_PLUGIN_BASENAME', plugin_basename(__FILE__));

// Require the main loader class
require_once QOPC_PLUGIN_DIR . 'includes/class-qopc-loader.php';

/**
 * Run the plugin.
 *
 * @since 1.0.0
 */
function run_quick_order_popup_checkout()
{
    $plugin = QOPC_Loader::get_instance();
    $plugin->run();
}

/**
 * Plugin activation hook.
 *
 * @since 1.0.0
 */
function activate_quick_order_popup_checkout()
{
    QOPC_Loader::activate();
}

/**
 * Plugin deactivation hook.
 *
 * @since 1.0.0
 */
function deactivate_quick_order_popup_checkout()
{
    QOPC_Loader::deactivate();
}

// Register activation & deactivation hooks
register_activation_hook(__FILE__, 'activate_quick_order_popup_checkout');
register_deactivation_hook(__FILE__, 'deactivate_quick_order_popup_checkout');

// Initialize the plugin
run_quick_order_popup_checkout();
