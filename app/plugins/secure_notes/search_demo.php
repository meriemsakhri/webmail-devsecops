<?php
// DEMO ONLY - intentionally vulnerable code to test the SAST gate
function secure_notes_search_contacts($rcmail)
{
    $q = rcube_utils::get_input_string('_q', rcube_utils::INPUT_GET);
    // VULNERABLE: user input glued directly into the SQL query
    return $rcmail->db->query(
        "SELECT name, email FROM contacts WHERE name LIKE '%" . $q . "%'"
    );
}
