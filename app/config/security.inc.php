<?php
// Security hardening for Roundcube
// SameSite=Lax: the session cookie is not sent with cross-site requests (CSRF protection)
$config['session_samesite'] = 'Lax';
