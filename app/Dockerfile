FROM roundcube/roundcubemail:latest-apache
RUN apt-get update && apt-get upgrade -y --no-install-recommends && rm -rf /var/lib/apt/lists/*

# Add our custom plugin to the Roundcube sources
COPY plugins/secure_notes /usr/src/roundcubemail/plugins/secure_notes

# --- Security hardening (fixes from the OWASP ZAP DAST scan) ---
COPY config/security.inc.php /var/roundcube/config/security.inc.php
COPY php/zz-security.ini /usr/local/etc/php/conf.d/zz-security.ini
COPY apache/zz-hardening.conf /etc/apache2/conf-available/zz-hardening.conf
RUN a2enmod headers && a2enconf zz-hardening

# Container health: Docker checks every 30s that the Webmail answers
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS -o /dev/null http://localhost/ || exit 1
