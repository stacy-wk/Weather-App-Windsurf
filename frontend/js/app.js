// STAC Weather App - Main JavaScript

class WeatherApp {
    constructor() {
        this.apiEndpoint = 'https://weather-app-windsurf-1.onrender.com/weather.php'; // Replaced with live backend url
        this.currentCity = null;
        this.weatherData = null;
        this.favorites = this.loadFavorites();
        this.recentSearches = this.loadRecentSearches();
        this.settings = this.loadSettings();
        this.debounceTimer = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadDefaultCity();
        this.setupNotifications();
    }

    bindEvents() {
        // Search functionality
        const searchInput = document.getElementById('city-search');
        const clearBtn = document.getElementById('clear-search');
        
        searchInput.addEventListener('input', (e) => this.handleSearchInput(e));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearchSubmit();
            }
        });
        
        clearBtn.addEventListener('click', () => this.clearSearch());
        
        // Modal functionality
        document.getElementById('favorites-btn').addEventListener('click', () => this.showFavorites());
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettings());
        document.getElementById('close-favorites').addEventListener('click', () => this.hideFavorites());
        document.getElementById('close-settings').addEventListener('click', () => this.hideSettings());
        
        // Favorite button
        document.getElementById('btn-favorite').addEventListener('click', () => this.toggleFavorite());
        
        // Settings
        document.getElementById('notifications-enabled').addEventListener('change', (e) => {
            this.settings.notificationsEnabled = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('rain-alerts').addEventListener('change', (e) => {
            this.settings.rainAlerts = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('daily-summary').addEventListener('change', (e) => {
            this.settings.dailySummary = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('temperature-alerts').addEventListener('change', (e) => {
            this.settings.temperatureAlerts = e.target.checked;
            this.saveSettings();
        });
        
        // Click outside to close modals
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideFavorites();
                this.hideSettings();
            }
        });
    }

    handleSearchInput(e) {
        const query = e.target.value.trim();
        const clearBtn = document.getElementById('clear-search');
        
        // Show/hide clear button
        clearBtn.classList.toggle('visible', query.length > 0);
        
        // Debounce search suggestions
        clearTimeout(this.debounceTimer);
        if (query.length >= 2) {
            this.debounceTimer = setTimeout(() => {
                this.searchCities(query);
            }, 300);
        } else {
            this.hideSuggestions();
        }
    }

    handleSearchSubmit() {
        const query = document.getElementById('city-search').value.trim();
        if (query.length >= 2) {
            this.searchWeather(query);
            this.hideSuggestions();
        }
    }

    clearSearch() {
        document.getElementById('city-search').value = '';
        document.getElementById('clear-search').classList.remove('visible');
        this.hideSuggestions();
        this.hideRecentSearches();
    }

    async searchCities(query) {
        try {
            this.showSearchLoading();
            const response = await fetch(`${this.apiEndpoint}?action=search&query=${encodeURIComponent(query)}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`); // Error handling for HTTP
            }
            const data = await response.json();
            
            if (data.suggestions && data.suggestions.length > 0) {
                this.showSuggestions(data.suggestions);
            } else {
                this.showNoResults();
            }
        } catch (error) {
            console.error('Error searching cities:', error);
            this.hideSuggestions();
        }
    }

    showSearchLoading() {
        const container = document.getElementById('search-suggestions');
        container.innerHTML = `
            <div class="suggestion-item loading">
                <div class="loading-spinner-small"></div>
                <span>Searching cities...</span>
            </div>
        `;
        container.classList.remove('hidden');
    }

    showSuggestions(suggestions) {
        const container = document.getElementById('search-suggestions');
        container.innerHTML = '';
        
        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>${suggestion.display_name}</span>
            `;
            item.addEventListener('click', () => {
                document.getElementById('city-search').value = suggestion.display_name;
                this.searchWeather(suggestion.name);
                this.hideSuggestions();
            });
            container.appendChild(item);
        });
        
        container.classList.remove('hidden');
    }

    showNoResults() {
        const container = document.getElementById('search-suggestions');
        container.innerHTML = `
            <div class="suggestion-item no-results">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>No cities found</span>
            </div>
        `;
        container.classList.remove('hidden');
    }

    hideSuggestions() {
        document.getElementById('search-suggestions').classList.add('hidden');
    }

    showRecentSearches() {
        const container = document.getElementById('recent-searches');
        container.innerHTML = '';
        
        if (this.recentSearches.length === 0) {
            this.hideRecentSearches();
            return;
        }
        
        const title = document.createElement('div');
        title.className = 'recent-title';
        title.textContent = 'Recent Searches';
        title.style.cssText = 'padding: 0.75rem 1.25rem; font-weight: 600; color: var(--text-secondary); font-size: 0.875rem;';
        container.appendChild(title);
        
        this.recentSearches.slice(0, 5).forEach(search => {
            const item = document.createElement('div');
            item.className = 'recent-item';
            item.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>${search}</span>
            `;
            item.addEventListener('click', () => {
                document.getElementById('city-search').value = search;
                this.searchWeather(search);
                this.hideRecentSearches();
            });
            container.appendChild(item);
        });
        
        container.classList.remove('hidden');
    }

    hideRecentSearches() {
        document.getElementById('recent-searches').classList.add('hidden');
    }

    async searchWeather(city) {
        this.showLoading();
        this.addToRecentSearches(city);
        
        try {
            const response = await fetch(`${this.apiEndpoint}?action=complete&city=${encodeURIComponent(city)}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`); // Error handling for HTTP
            }
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            this.weatherData = data;
            this.currentCity = city;
            this.updateWeatherDisplay(data);
            this.updateFavoriteButton();
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            this.showError(error.message);
        }
    }

    showLoading() {
        document.getElementById('loading-state').style.display = 'flex';
        document.getElementById('weather-content').style.display = 'none';
        document.getElementById('error-state').style.display = 'none';
    }

    showError(message) {
        document.getElementById('error-message').textContent = message;
        document.getElementById('loading-state').style.display = 'none';
        document.getElementById('weather-content').style.display = 'none';
        document.getElementById('error-state').style.display = 'flex';
    }

    updateWeatherDisplay(data) {
        const current = data.current;
        
        // Update location info
        document.getElementById('city-name').textContent = current.name;
        document.getElementById('country').textContent = current.sys.country;
        
        // Update temperature
        document.getElementById('temperature').textContent = Math.round(current.main.temp);
        document.getElementById('feels-like').textContent = Math.round(current.main.feels_like) + '°C';
        document.getElementById('humidity').textContent = current.main.humidity + '%';
        document.getElementById('wind-speed').textContent = Math.round(current.wind.speed * 3.6) + ' km/h';
        document.getElementById('uv-index').textContent = this.calculateUVIndex(current.weather[0].main, current.dt);
        
        // Update weather condition
        document.getElementById('weather-condition').textContent = current.weather[0].description;
        
        // Update weather icon
        this.updateWeatherIcon(current.weather[0].icon, document.getElementById('weather-icon'));
        
        // Update background gradient based on weather
        this.updateWeatherBackground(current.weather[0].main);
        
        // Update forecasts
        this.updateHourlyForecast(data.forecast);
        this.updateWeeklyForecast(data.forecast);
        
        // Show weather content
        document.getElementById('loading-state').style.display = 'none';
        document.getElementById('error-state').style.display = 'none';
        document.getElementById('weather-content').style.display = 'block';
        document.getElementById('weather-content').classList.add('fade-in');
        
        // Check for weather alerts
        this.checkWeatherAlerts(current);
    }

    updateWeatherIcon(iconCode, element) {
        const iconMap = {
            '01d': '☀️', '01n': '🌙',
            '02d': '⛅', '02n': '☁️',
            '03d': '☁️', '03n': '☁️',
            '04d': '☁️', '04n': '☁️',
            '09d': '🌧️', '09n': '🌧️',
            '10d': '🌦️', '10n': '🌧️',
            '11d': '⛈️', '11n': '⛈️',
            '13d': '❄️', '13n': '❄️',
            '50d': '🌫️', '50n': '🌫️'
        };
        
        element.textContent = iconMap[iconCode] || '🌤️';
        element.style.fontSize = '4rem';
    }

    updateWeatherBackground(weatherMain) {
        const container = document.querySelector('.app-container');
        container.className = 'app-container';
        
        switch (weatherMain.toLowerCase()) {
            case 'clear':
                container.classList.add('weather-sunny');
                break;
            case 'clouds':
                container.classList.add('weather-cloudy');
                break;
            case 'rain':
            case 'drizzle':
            case 'thunderstorm':
                container.classList.add('weather-storm');
                break;
            default:
                // Keep default gradient
                break;
        }
    }

    updateHourlyForecast(forecastData) {
        const container = document.getElementById('hourly-slider');
        container.innerHTML = '';
        
        // Get next 24 hours
        const hourlyData = forecastData.list.slice(0, 8);
        
        hourlyData.forEach(item => {
            const date = new Date(item.dt * 1000);
            const hourDiv = document.createElement('div');
            hourDiv.className = 'hourly-item';
            hourDiv.innerHTML = `
                <div class="hourly-time">${date.getHours()}:00</div>
                <div class="hourly-icon">${this.getWeatherEmoji(item.weather[0].icon)}</div>
                <div class="hourly-temp">${Math.round(item.main.temp)}°</div>
            `;
            container.appendChild(hourDiv);
        });
    }

    updateWeeklyForecast(forecastData) {
        const container = document.getElementById('weekly-list');
        container.innerHTML = '';
        
        // Group by day and get daily forecast
        const dailyData = this.groupForecastByDay(forecastData.list);
        
        dailyData.forEach((day, index) => {
            if (index === 0) return; // Skip today
            
            const date = new Date(day.date * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            const dayDiv = document.createElement('div');
            dayDiv.className = 'weekly-item';
            dayDiv.innerHTML = `
                <div class="weekly-day">${dayName}</div>
                <div class="weekly-info">
                    <div class="weekly-icon">${this.getWeatherEmoji(day.icon)}</div>
                    <div class="weekly-condition">${day.condition}</div>
                </div>
                <div class="weekly-temps">
                    <span class="temp-high">${Math.round(day.maxTemp)}°</span>
                    <span class="temp-low">${Math.round(day.minTemp)}°</span>
                </div>
            `;
            container.appendChild(dayDiv);
        });
    }

    groupForecastByDay(forecastList) {
        const dailyData = {};
        
        forecastList.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateKey = date.toDateString();
            
            if (!dailyData[dateKey]) {
                dailyData[dateKey] = {
                    date: item.dt,
                    temps: [],
                    condition: item.weather[0].main,
                    icon: item.weather[0].icon,
                    description: item.weather[0].description
                };
            }
            
            dailyData[dateKey].temps.push(item.main.temp);
        });
        
        return Object.values(dailyData).map(day => ({
            date: day.date,
            maxTemp: Math.max(...day.temps),
            minTemp: Math.min(...day.temps),
            condition: day.description,
            icon: day.icon
        }));
    }

    calculateUVIndex(weatherMain, timestamp) {
        // Simple UV index estimation based on weather condition and time
        const hour = new Date(timestamp * 1000).getHours();
        const isDaytime = hour >= 6 && hour <= 18;
        
        if (!isDaytime) return '0';
        
        switch (weatherMain.toLowerCase()) {
            case 'clear':
                return hour >= 11 && hour <= 15 ? '9' : '6';
            case 'clouds':
                return '3';
            case 'rain':
            case 'drizzle':
                return '1';
            default:
                return '2';
        }
    }

    getWeatherEmoji(iconCode) {
        const iconMap = {
            '01d': '☀️', '01n': '🌙',
            '02d': '⛅', '02n': '☁️',
            '03d': '☁️', '03n': '☁️',
            '04d': '☁️', '04n': '☁️',
            '09d': '🌧️', '09n': '🌧️',
            '10d': '🌦️', '10n': '🌧️',
            '11d': '⛈️', '11n': '⛈️',
            '13d': '❄️', '13n': '❄️',
            '50d': '🌫️', '50n': '🌫️'
        };
        
        return iconMap[iconCode] || '🌤️';
    }

    // Favorites functionality
    toggleFavorite() {
        if (!this.currentCity) return;
        
        const cityData = {
            name: this.currentCity,
            country: this.weatherData.current.sys.country,
            displayName: `${this.currentCity}, ${this.weatherData.current.sys.country}`
        };
        
        const index = this.favorites.findIndex(fav => fav.name === this.currentCity);
        
        if (index === -1) {
            this.favorites.push(cityData);
        } else {
            this.favorites.splice(index, 1);
        }
        
        this.saveFavorites();
        this.updateFavoriteButton();
    }

    updateFavoriteButton() {
        const btn = document.getElementById('btn-favorite');
        const isFavorite = this.favorites.some(fav => fav.name === this.currentCity);
        btn.classList.toggle('active', isFavorite);
    }

    showFavorites() {
        const modal = document.getElementById('favorites-modal');
        const list = document.getElementById('favorites-list');
        
        list.innerHTML = '';
        
        if (this.favorites.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No favorite cities yet</p>';
        } else {
            this.favorites.forEach(favorite => {
                const item = document.createElement('div');
                item.className = 'favorite-item';
                item.innerHTML = `
                    <div class="favorite-info">
                        <div class="favorite-city">${favorite.name}</div>
                        <div class="favorite-country">${favorite.country}</div>
                    </div>
                    <button class="btn-remove-favorite" data-city="${favorite.name}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                `;
                
                item.addEventListener('click', (e) => {
                    if (!e.target.closest('.btn-remove-favorite')) {
                        document.getElementById('city-search').value = favorite.displayName;
                        this.searchWeather(favorite.name);
                        this.hideFavorites();
                    }
                });
                
                item.querySelector('.btn-remove-favorite').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.removeFavorite(favorite.name);
                });
                
                list.appendChild(item);
            });
        }
        
        modal.classList.add('active');
    }

    hideFavorites() {
        document.getElementById('favorites-modal').classList.remove('active');
    }

    removeFavorite(cityName) {
        this.favorites = this.favorites.filter(fav => fav.name !== cityName);
        this.saveFavorites();
        this.showFavorites(); // Refresh the list
        this.updateFavoriteButton();
    }

    // Settings functionality
    showSettings() {
        document.getElementById('settings-modal').classList.add('active');
        this.loadSettingsToUI();
    }

    hideSettings() {
        document.getElementById('settings-modal').classList.remove('active');
    }

    loadSettingsToUI() {
        document.getElementById('notifications-enabled').checked = this.settings.notificationsEnabled;
        document.getElementById('rain-alerts').checked = this.settings.rainAlerts;
        document.getElementById('daily-summary').checked = this.settings.dailySummary;
        document.getElementById('temperature-alerts').checked = this.settings.temperatureAlerts;
    }

    // Storage functionality
    loadFavorites() {
        try {
            return JSON.parse(localStorage.getItem('weatherFavorites') || '[]');
        } catch {
            return [];
        }
    }

    saveFavorites() {
        localStorage.setItem('weatherFavorites', JSON.stringify(this.favorites));
    }

    loadRecentSearches() {
        try {
            return JSON.parse(localStorage.getItem('recentSearches') || '[]');
        } catch {
            return [];
        }
    }

    saveRecentSearches() {
        localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    }

    addToRecentSearches(city) {
        // Remove if already exists
        this.recentSearches = this.recentSearches.filter(search => search !== city);
        
        // Add to beginning
        this.recentSearches.unshift(city);
        
        // Keep only last 10
        this.recentSearches = this.recentSearches.slice(0, 10);
        
        this.saveRecentSearches();
    }

    loadSettings() {
        try {
            return JSON.parse(localStorage.getItem('weatherSettings') || JSON.stringify({
                notificationsEnabled: false,
                rainAlerts: false,
                dailySummary: false,
                temperatureAlerts: false
            }));
        } catch {
            return {
                notificationsEnabled: false,
                rainAlerts: false,
                dailySummary: false,
                temperatureAlerts: false
            };
        }
    }

    saveSettings() {
        localStorage.setItem('weatherSettings', JSON.stringify(this.settings));
    }

    // Notifications
    setupNotifications() {
        if ('Notification' in window) {
            if (Notification.permission === 'default' && this.settings.notificationsEnabled) {
                Notification.requestPermission();
            }
        }
    }

    checkWeatherAlerts(currentWeather) {
        if (!this.settings.notificationsEnabled || Notification.permission !== 'granted') {
            return;
        }
        
        // Rain alert
        if (this.settings.rainAlerts && currentWeather.weather[0].main.includes('Rain')) {
            this.sendNotification('Rain Alert', `It's currently raining in ${currentWeather.name}. Don't forget your umbrella!`);
        }
        
        // Temperature alerts
        if (this.settings.temperatureAlerts) {
            const temp = currentWeather.main.temp;
            if (temp > 35) {
                this.sendNotification('Heat Warning', `Very high temperature (${Math.round(temp)}°C) in ${currentWeather.name}. Stay hydrated!`);
            } else if (temp < 0) {
                this.sendNotification('Cold Warning', `Freezing temperature (${Math.round(temp)}°C) in ${currentWeather.name}. Dress warmly!`);
            }
        }
    }

    sendNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234A90E2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>',
                tag: 'weather-alert'
            });
        }
    }

    // Load default city
    async loadDefaultCity() {
        // Try to get user's location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        const response = await fetch(`${this.apiEndpoint}?action=coords&lat=${position.coords.latitude}&lon=${position.coords.longitude}`);
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`); // Error handling for HTTP
                        }
                        const data = await response.json();
                        
                        if (!data.error) {
                            this.weatherData = data;
                            this.currentCity = data.current.name;
                            this.updateWeatherDisplay(data);
                            this.updateFavoriteButton();
                        }
                    } catch (error) {
                        console.error('Error getting weather for location:', error);
                        this.loadDefaultCityFallback();
                    }
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    this.loadDefaultCityFallback();
                }
            );
        } else {
            this.loadDefaultCityFallback();
        }
    }

    loadDefaultCityFallback() {
        // Load a default city or show search
        const defaultCity = 'London';
        document.getElementById('city-search').value = defaultCity;
        this.searchWeather(defaultCity);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});
