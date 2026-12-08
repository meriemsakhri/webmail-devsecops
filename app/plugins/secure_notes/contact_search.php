<?php
// Recherche de contacts - version VULNERABLE (demonstration)
function secure_notes_contact_search($rcmail)
{
    $q = rcube_utils::get_input_string('_q', rcube_utils::INPUT_GET);
    // FAILLE : la saisie utilisateur est collee directement dans la requete SQL
    return $rcmail->db->query(
        "SELECT name, email FROM contacts WHERE name LIKE '%" . $q . "%'"
    );
}
