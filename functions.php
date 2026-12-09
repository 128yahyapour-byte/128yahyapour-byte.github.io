<?php
/**
 * vakil — راه‌اندازی قالب بلوکی
 *
 * @package vakil
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * پشتیبانی‌ها و ویژگی‌های قالب.
 */
function vakil_setup() {
	load_theme_textdomain( 'vakil', get_template_directory() . '/languages' );

	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'custom-logo', array( 'height' => 64, 'width' => 64, 'flex-height' => true, 'flex-width' => true ) );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
}
add_action( 'after_setup_theme', 'vakil_setup' );

/**
 * دسته‌بندی الگوهای قالب.
 */
function vakil_pattern_categories() {
	register_block_pattern_category(
		'vakil',
		array( 'label' => __( 'وکیل', 'vakil' ) )
	);

	register_block_pattern_category(
		'vakil-sections',
		array( 'label' => __( 'بخش‌های سایت وکیل', 'vakil' ) )
	);
}
add_action( 'init', 'vakil_pattern_categories' );

/**
 * بارگذاری فونت و استایل‌ها.
 */
function vakil_assets() {
	$version = wp_get_theme()->get( 'Version' );
	$dir     = get_template_directory();
	$uri     = get_template_directory_uri();

	wp_enqueue_style(
		'vakil-fonts',
		'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&display=swap',
		array(),
		null
	);

	wp_enqueue_style( 'vakil-style', get_stylesheet_uri(), array( 'vakil-fonts' ), $version );

	wp_enqueue_style(
		'vakil-main',
		$uri . '/assets/css/main.css',
		array( 'vakil-style' ),
		file_exists( $dir . '/assets/css/main.css' ) ? (string) filemtime( $dir . '/assets/css/main.css' ) : $version
	);

	wp_enqueue_script(
		'vakil-main',
		$uri . '/assets/js/main.js',
		array(),
		file_exists( $dir . '/assets/js/main.js' ) ? (string) filemtime( $dir . '/assets/js/main.js' ) : $version,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'vakil_assets' );
