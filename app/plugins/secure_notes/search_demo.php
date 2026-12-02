<?php
// Contact search - secure version (parameterized query)
function secure_notes_search_contacts($rcmail)
{
    $q = rcube_utils::get_input_string('_q', rcube_utils::INPUT_GET);
    // SAFE: the ? placeholder makes the database treat $q as data, never as SQL
    return $rcmail->db->query(
        "SELECT name, email FROM contacts WHERE name LIKE ?",
        '%' . $q . '%'
    );
}
