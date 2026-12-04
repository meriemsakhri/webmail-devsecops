# Commandes de la demo (copier-coller)

## 1-2. Introduire la faille et pousser
cp demo/contact_search_vulnerable.php app/plugins/secure_notes/contact_search.php
git add . && git commit -m "Ajout de la recherche de contacts" && git push

## Correction
cp demo/contact_search_fixed.php app/plugins/secure_notes/contact_search.php
git commit -am "Correction : requete parametree" && git push

## 9-10. Charge
./loadtest/run-load-test.sh demo

## Apres la demo : nettoyage
git rm app/plugins/secure_notes/contact_search.php
git commit -m "Nettoyage apres demonstration" && git push
