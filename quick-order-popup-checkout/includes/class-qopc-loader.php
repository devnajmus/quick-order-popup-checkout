<?php

/**
 * The core plugin loader class.
 *
 * @since      1.0.0
 * @package    QuickOrderPopupCheckout
 * @subpackage QuickOrderPopupCheckout/includes
 */

if (!defined('WPINC')) {
    die;
}

/**
 * The core plugin loader class.
 */
class QOPC_Loader
{

    /**
     * The single instance of the class.
     *
     * @var QOPC_Loader
     */
    private static $instance = null;

    /**
     * The admin instance.
     *
     * @var QOPC_Admin
     */
    private $admin;

    /**
     * The frontend instance.
     *
     * @var QOPC_Frontend
     */
    private $frontend;

    /**
     * The ajax handler instance.
     *
     * @var QOPC_Ajax
     */
    private $ajax;

    /**
     * Protected constructor to prevent creating a new instance of the
     * class via the `new` operator from outside of this class.
     */
    protected function __construct()
    {
        $this->load_dependencies();
        $this->init_components();
        $this->setup_hooks();
    }

    /**
     * Main QOPC_Loader Instance.
     *
     * Ensures only one instance of QOPC_Loader is loaded or can be loaded.
     *
     * @return QOPC_Loader Main instance
     */
    public static function get_instance()
    {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Load the required dependencies for this plugin.
     *
     * @return void
     */
    private function load_dependencies()
    {
        require_once QOPC_PLUGIN_DIR . 'includes/class-qopc-admin.php';
        require_once QOPC_PLUGIN_DIR . 'includes/class-qopc-frontend.php';
        require_once QOPC_PLUGIN_DIR . 'includes/class-qopc-ajax.php';
        require_once QOPC_PLUGIN_DIR . 'includes/class-qopc-helpers.php';
    }

    /**
     * Initialize plugin components.
     *
     * @return void
     */
    private function init_components()
    {
        $this->admin = new QOPC_Admin();
        $this->frontend = new QOPC_Frontend();
        $this->ajax = new QOPC_Ajax();
    }

    /**
     * Register all of the hooks related to the plugin functionality.
     *
     * @return void
     */
    private function setup_hooks()
    {
        // All plugin hooks (enqueue scripts, ajax etc) can be added here
        // load_plugin_textdomain() is no longer needed
    }

    /**
     * Run the loader to execute all the hooks with WordPress.
     *
     * @return void
     */
    public function run()
    {
        $this->admin->init();
        $this->frontend->init();
        $this->ajax->init();
    }

    /**
     * Activation hook callback.
     *
     * @return void
     */
    public static function activate()
    {
        // Activation code here
    }

    /**
     * Deactivation hook callback.
     *
     * @return void
     */
    public static function deactivate()
    {
        // Deactivation code here
    }
}
