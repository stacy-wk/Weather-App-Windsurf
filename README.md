# STAC Weather App

A modern, intuitive weather application that provides real-time weather information for any city worldwide. Built with HTML, CSS, JavaScript frontend and PHP backend.

## Features

- **City Search**: Search for weather by city name with autocomplete suggestions
- **Current Weather Display**: Temperature, weather conditions, humidity, wind speed, UV index
- **Dynamic Backgrounds**: Weather-themed gradients that adapt to current conditions
- **Hourly Forecast**: Next 24 hours weather predictions
- **7-Day Forecast**: Weekly weather outlook with high/low temperatures
- **Favorite Locations**: Bookmark cities for quick access
- **Recent Searches**: Track your search history
- **Weather Notifications**: Optional alerts for rain, temperature changes, and daily summaries
- **Geolocation Support**: Auto-detect weather for your current location
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Color Palette

- **Primary**: Soft Blue (#4A90E2)
- **Secondary**: Sky Blue (#6EC6FF)
- **Accent**: Warm Yellow (#FFC857)
- **Background**: Off-White (#F7F9FC)
- **Card Background**: White (#FFFFFF)
- **Text Primary**: Charcoal (#2E2E2E)
- **Text Secondary**: Cool Grey (#6B7A8F)

## Weather-Themed Gradients

- **Sunny**: #4facfe → #00f2fe
- **Cloudy**: #cfd9df → #e2ebf0
- **Sunset**: #f83600 → #f9d423
- **Storm**: #232526 → #414345

## Requirements

- PHP 7.4 or higher
- Web server (Apache, Nginx, or PHP built-in server)
- Internet connection
- Modern web browser with JavaScript enabled
- OpenWeatherMap API key (included)

## Installation & Setup

### Local Development

1. **Clone or download** the project files to your local machine
2. **Navigate** to the project directory:
   ```bash
   cd STAC-Weather-App
   ```

3. **Start the PHP development server**:
   ```bash
   php -S localhost:8000
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:8000
   ```

### Production Deployment

#### Apache Server

1. Upload all files to your web server
2. Ensure the `api/` directory has proper permissions
3. Make sure mod_rewrite is enabled for clean URLs (optional)

#### Nginx Server

Add this configuration to your nginx config:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/STAC-Weather-App;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        try_files $uri $uri/ /api/weather.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

## API Configuration

The app uses OpenWeatherMap API for weather data. The API key is already configured in the backend:

- **API Key**: bf744cad96054738bc73e9878b52bdca
- **Base URL**: https://api.openweathermap.org/data/2.5

### API Endpoints

- `GET api/weather.php?action=current&city={city}` - Get current weather
- `GET api/weather.php?action=forecast&city={city}` - Get weather forecast
- `GET api/weather.php?action=complete&city={city}` - Get current + forecast
- `GET api/weather.php?action=search&query={query}` - Search cities
- `GET api/weather.php?action=coords&lat={lat}&lon={lon}` - Get weather by coordinates

## Usage

### Basic Usage

1. **Search for a city**: Type any city name in the search bar
2. **View weather**: See current conditions, hourly and weekly forecasts
3. **Save favorites**: Click the heart icon to bookmark cities
4. **Enable notifications**: Go to Settings to configure weather alerts

### Advanced Features

- **Recent Searches**: Click the search bar to see your recent searches
- **Favorites**: Click the heart icon in the header to view saved locations
- **Settings**: Click the gear icon to configure notifications and preferences
- **Geolocation**: Allow location access for automatic weather detection

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security Features

- **API Key Protection**: OpenWeatherMap API key is stored server-side in PHP
- **CORS Headers**: Properly configured for cross-origin requests
- **Input Validation**: All user inputs are validated and sanitized
- **Error Handling**: Comprehensive error handling for API failures

## Testing Checklist

Before deploying, test these key features:

- [ ] **Search Functionality**: Type city names and verify autocomplete suggestions appear
- [ ] **Weather Display**: Current weather shows correctly with temperature, humidity, wind speed
- [ ] **Forecasts**: Hourly and 7-day forecasts populate with data
- [ ] **Favorites**: Add/remove cities and verify they persist after page refresh
- [ ] **Recent Searches**: Verify search history is tracked and accessible
- [ ] **Notifications**: Enable browser permissions and test weather alerts
- [ ] **Geolocation**: Allow location access for automatic weather detection
- [ ] **Responsive Design**: Test on mobile, tablet, and desktop screen sizes
- [ ] **Error Handling**: Try invalid city names and verify error messages appear
- [ ] **API Connectivity**: Verify all weather data loads without CORS errors

## Security Notes

⚠️ **Important**: The OpenWeatherMap API key is currently hardcoded in `api/weather.php`. For production deployment, consider:

1. Move the API key to environment variables
2. Use a secure configuration file outside the web root
3. Implement rate limiting on the API endpoints
4. Add request validation and sanitization

Example environment variable approach:
```php
define('API_KEY', $_ENV['OPENWEATHER_API_KEY'] ?? 'your-default-key');
```

## Data Storage

- **Local Storage**: Used for favorites, recent searches, and settings
- **Session Storage**: Temporary data during app session
- **No Server Database**: All client-side data is stored locally

## Performance Features

- **Debounced Search**: Search suggestions are debounced to reduce API calls
- **Caching**: API responses are cached for 5 minutes
- **Lazy Loading**: Weather data loads only when needed
- **Optimized Images**: Weather icons use emojis for fast loading

## Troubleshooting

### Common Issues

1. **API Not Working**: Ensure your PHP server is running and can make external HTTP requests
2. **CORS Errors**: Check that your server sends proper CORS headers
3. **Location Not Found**: Verify city names are spelled correctly
4. **Notifications Not Working**: Enable browser notifications in settings

### Debug Mode

To enable debug mode, open browser developer tools and check the console for detailed error messages.

## Customization

### Changing Colors

Edit the CSS variables in `css/style.css`:

```css
:root {
    --primary-color: #your-color;
    --secondary-color: #your-color;
    /* ... other variables */
}
```

### Adding New Features

The app is modular and extensible:
- Add new API endpoints in `api/weather.php`
- Extend UI components in `js/app.js`
- Style new elements in `css/style.css`

## License

This project is open source and available under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues and questions:
- Check the troubleshooting section
- Review browser console for errors
- Verify PHP server configuration
- Test API endpoints directly

---

**STAC Weather App** - Modern weather information at your fingertips
