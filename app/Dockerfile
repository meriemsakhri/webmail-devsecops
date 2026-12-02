FROM roundcube/roundcubemail:latest-apache

# Add our custom plugin to the Roundcube sources
COPY plugins/secure_notes /usr/src/roundcubemail/plugins/secure_notes

# Container health: Docker checks every 30s that the Webmail answers
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS -o /dev/null http://localhost/ || exit 1
