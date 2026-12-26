<?php
// api/attributions.php : primes attribuées aux employés pour un mois
// À COMPLÉTER
//
// GET     ?mois=11&annee=2026     liste du mois, triée par nom puis libellé
//   donnees = [ { "id", "employe_id", "matricule", "nom", "prenom",
//                 "libelle", "mode", "valeur", "quantite", "montant" }, ... ]
//   montant est calculé avec calculerPrime().
// POST    { employe_id, type_prime_id, mois, annee, quantite }    attribution (201)
// DELETE  ?id=1                   suppression (200)

require __DIR__ . '/../includes/fonctions.php';
require __DIR__ . '/../includes/auth.php';
require __DIR__ . '/../includes/paie.php';
require __DIR__ . '/../config/db.php';

exigerConnexion();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // TODO : jointures avec employes et types_primes, puis calcul de chaque montant.
        aDevelopper('api/attributions.php (GET)');
        break;

    case 'POST':
        // TODO : - contrôler le mois, l'année et la quantité, supérieure à 0 (422) ;
        //        - vérifier que l'employé est actif et que la prime existe (422) ;
        //        - la quantité vaut toujours 1 pour une prime en pourcentage ;
        //        - refuser une prime déjà attribuée ce mois à cet employé (409) ;
        //        - enregistrer l'attribution.
        aDevelopper('api/attributions.php (POST)');
        break;

    case 'DELETE':
        // TODO : supprimer l'attribution (404 si elle n'existe pas).
        aDevelopper('api/attributions.php (DELETE)');
        break;

    default:
        repondreErreur('Méthode non autorisée.', 405);
}
