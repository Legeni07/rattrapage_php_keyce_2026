<?php
// api/types_primes.php : catalogue des primes (CRUD)
// À COMPLÉTER
//
// GET                      liste triée par libellé
// GET     ?id=3            un type de prime (404 s'il n'existe pas)
// POST    { code, libelle, mode, valeur, imposable }    création (201)
// PUT     ?id=3 { code, libelle, mode, valeur, imposable }    modification (200)
// DELETE  ?id=3            suppression (200 ; 409 si la prime est attribuée)
//
// Chaque élément contient toutes les colonnes de la table types_primes.

require __DIR__ . '/../includes/fonctions.php';
require __DIR__ . '/../includes/auth.php';
require __DIR__ . '/../config/db.php';

exigerConnexion();

/**
 * Contrôle les données du formulaire.
 * Retourne un tableau [ 'nom_du_champ' => 'message' ], vide si tout est correct.
 */
function validerTypePrime(PDO $pdo, array $donnees, ?int $id = null): array
{
    $erreurs = [];
    // TODO : code et libellé obligatoires, code unique (10 caractères au plus),
    //        mode autorisé, valeur numérique positive, imposable égal à 0 ou 1.
    return $erreurs;
}

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // TODO : un type de prime si lireId() est renseigné, sinon la liste.
        aDevelopper('api/types_primes.php (GET)');
        break;

    case 'POST':
        // TODO : valider (422 avec les erreurs) puis insérer.
        aDevelopper('api/types_primes.php (POST)');
        break;

    case 'PUT':
        // TODO : valider puis modifier. La prime peut conserver son propre code.
        aDevelopper('api/types_primes.php (PUT)');
        break;

    case 'DELETE':
        // TODO : refuser (409) si la prime est attribuée, sinon supprimer.
        aDevelopper('api/types_primes.php (DELETE)');
        break;

    default:
        repondreErreur('Méthode non autorisée.', 405);
}
