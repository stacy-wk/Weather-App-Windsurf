<?php
// Suppress HTML error output
ini_set('display_errors', 0);
error_reporting(E_ALL);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Simple environment loader for XAMPP
function loadEnv($file) {
    if (!file_exists($file)) {
        return false;
    }
    
    $content = file_get_contents($file);
    if ($content === false) {
        return false;
    }
    
    $lines = explode("\n", $content);
    foreach ($lines as $line) {
        $line = trim($line);
        
        // Skip comments and empty lines
        if (empty($line) || strpos($line, '#') === 0) {
            continue;
        }
        
        // Parse KEY=VALUE format
        if (strpos($line, '=') !== false) {
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value);
            
            // Remove quotes if present
            $value = trim($value, '"\'');
            
            // Set environment variable
            putenv("$key=$value");
            $_ENV[$key] = $value;
            $_SERVER[$key] = $value;
        }
    }
    return true;
}

// Try to load .env file from multiple possible locations
$envLoaded = false;
$envPaths = [
    __DIR__ . '/../.env',           // Project root
    __DIR__ . '/.env',              // Same directory as API
    dirname(__DIR__, 2) . '/.env',  // Two levels up
    $_SERVER['DOCUMENT_ROOT'] . '/STAC-Weather-App/.env'  // Full path
];

foreach ($envPaths as $path) {
    if (loadEnv($path)) {
        $envLoaded = true;
        break;
    }
}

// OpenWeatherMap API configuration
$envApiKey = $_ENV['OPENWEATHER_API_KEY'] ?? getenv('OPENWEATHER_API_KEY');

if (empty($envApiKey)) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Server configuration error: OPENWEATHER_API_KEY is not set in the environment/.env file.'
    ]);
    exit;
}

define('API_KEY', $envApiKey);
define('BASE_URL', $_ENV['OPENWEATHER_BASE_URL'] ?? 'https://api.openweathermap.org/data/2.5');
define('CACHE_DURATION', intval($_ENV['CACHE_DURATION'] ?? 300));

/**
 * Make API request to OpenWeatherMap
 */
function makeWeatherRequest($endpoint, $params = []) {
    $params['appid'] = API_KEY;
    $params['units'] = 'metric'; // Use Celsius
    
    $url = BASE_URL . $endpoint . '?' . http_build_query($params);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error) {
        return ['error' => 'API request failed: ' . $error];
    }
    
    if ($httpCode !== 200) {
        return ['error' => 'API request failed with HTTP code: ' . $httpCode];
    }
    
    $data = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return ['error' => 'Invalid JSON response from API'];
    }
    
    return $data;
}

/**
 * Get current weather for a city
 */
function getCurrentWeather($city) {
    if (empty($city)) {
        return ['error' => 'City name is required'];
    }
    
    $params = ['q' => $city];
    return makeWeatherRequest('/weather', $params);
}

/**
 * Get weather forecast for a city
 */
function getForecast($city) {
    if (empty($city)) {
        return ['error' => 'City name is required'];
    }
    
    $params = ['q' => $city];
    return makeWeatherRequest('/forecast', $params);
}

/**
 * Get complete weather data (current + forecast)
 */
function getCompleteWeather($city) {
    $current = getCurrentWeather($city);
    if (isset($current['error'])) {
        return $current;
    }
    
    $forecast = getForecast($city);
    if (isset($forecast['error'])) {
        return $forecast;
    }
    
    return [
        'current' => $current,
        'forecast' => $forecast
    ];
}

/**
 * Search for cities with autocomplete
 */
function searchCities($query) {
    if (empty($query) || strlen($query) < 2) {
        return ['suggestions' => []];
    }
    
    // Use geocoding API for city search
    $url = "http://api.openweathermap.org/geo/1.0/direct?q=" . urlencode($query) . "&limit=5&appid=" . API_KEY;
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error || $httpCode !== 200) {
        return ['suggestions' => []];
    }
    
    $data = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return ['suggestions' => []];
    }
    
    $suggestions = [];
    foreach ($data as $location) {
        $suggestions[] = [
            'name' => $location['name'],
            'country' => $location['country'] ?? '',
            'state' => $location['state'] ?? '',
            'lat' => $location['lat'] ?? 0,
            'lon' => $location['lon'] ?? 0,
            'display_name' => $location['name'] . 
                             (isset($location['state']) ? ', ' . $location['state'] : '') . 
                             ', ' . ($location['country'] ?? '')
        ];
    }
    
    return ['suggestions' => $suggestions];
}

/**
 * Get weather by coordinates
 */
function getWeatherByCoords($lat, $lon) {
    if (!is_numeric($lat) || !is_numeric($lon)) {
        return ['error' => 'Invalid coordinates'];
    }
    
    $params = [
        'lat' => floatval($lat),
        'lon' => floatval($lon)
    ];
    
    $current = makeWeatherRequest('/weather', $params);
    if (isset($current['error'])) {
        return $current;
    }
    
    $forecast = makeWeatherRequest('/forecast', $params);
    if (isset($forecast['error'])) {
        return $forecast;
    }
    
    return [
        'current' => $current,
        'forecast' => $forecast
    ];
}

// Main API router
try {
    $action = $_GET['action'] ?? '';
    $response = ['error' => 'Invalid action'];
    
    switch ($action) {
        case 'current':
            $city = $_GET['city'] ?? '';
            $response = getCurrentWeather($city);
            break;
            
        case 'forecast':
            $city = $_GET['city'] ?? '';
            $response = getForecast($city);
            break;
            
        case 'complete':
            $city = $_GET['city'] ?? '';
            $response = getCompleteWeather($city);
            break;
            
        case 'search':
            $query = $_GET['query'] ?? '';
            $response = searchCities($query);
            break;
            
        case 'coords':
            $lat = $_GET['lat'] ?? '';
            $lon = $_GET['lon'] ?? '';
            $response = getWeatherByCoords($lat, $lon);
            break;
            
        case 'debug':
            $response = [
                'env_loaded' => $envLoaded,
                'api_key_source' => $envLoaded ? 'env_file' : 'environment',
                'api_key_length' => strlen(API_KEY),
                'api_key_first_8' => substr(API_KEY, 0, 8),
                'cache_duration' => CACHE_DURATION,
                'base_url' => BASE_URL,
                'env_api_key' => $_ENV['OPENWEATHER_API_KEY'] ?? 'not_found'
            ];
            break;
            
        default:
            if ($_SERVER['REQUEST_METHOD'] === 'GET' && empty($action)) {
                // Default to complete weather if city is provided
                $city = $_GET['city'] ?? '';
                if (!empty($city)) {
                    $response = getCompleteWeather($city);
                } else {
                    $response = ['error' => 'Please specify an action or city parameter'];
                }
            }
            break;
    }
    
    // Add cache headers
    header('Cache-Control: public, max-age=' . CACHE_DURATION);
    
    echo json_encode($response);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Internal server error: ' . $e->getMessage()]);
}
?>
