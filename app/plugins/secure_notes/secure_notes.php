<?php
/**
 * Secure Notes - custom Roundcube plugin (project code scanned by SAST)
 */
class secure_notes extends rcube_plugin
{
    public $task = 'mail';

    function init()
    {
        $this->register_action('plugin.secure_notes', [$this, 'show']);
    }

    function show()
    {
        $rcmail = rcmail::get_instance();
        $rcmail->output->set_pagetitle('Secure Notes');
        $rcmail->output->add_handler('notescontent', [$this, 'content']);
        // loads plugins/secure_notes/skins/elastic/templates/secure_notes.html
        $rcmail->output->send('secure_notes.secure_notes');
    }

    function content()
    {
        $user = rcube::Q(rcmail::get_instance()->get_user_name());
        return html::tag('h2', null, 'Secure Notes') .
               html::p(null, 'Plugin active for: ' . $user);
    }
}
