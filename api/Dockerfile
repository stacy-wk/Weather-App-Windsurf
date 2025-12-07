# Use a PHP + Apache image
FROM php:8.2-apache

# Copy your PHP files into Apache's web root
COPY . /var/www/html/

# Enable Apache rewrite module (optional, safe to include)
RUN a2enmod rewrite
