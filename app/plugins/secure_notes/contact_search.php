<?php
// Recherche de contacts - version CORRIGEE (requete parametree)
function secure_notes_contact_search($rcmail)
{
    $q = rcube_utils::get_input_string('_q', rcube_utils::INPUT_GET);
    // SUR : le ? fait traiter $q comme une donnee, jamais comme du SQL
    return $rcmail->db->query(
        "SELECT name, email FROM contacts WHERE name LIKE ?",
        '%' . $q . '%'
    );
}
