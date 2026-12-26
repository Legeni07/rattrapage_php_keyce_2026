<?php
// api/bulletin.php : bulletin de paie d'un employé (rien n'est enregistré)
// À COMPLÉTER
//
// GET  ?employe_id=1&mois=11&annee=2026
//   200 : donnees = colonnes de l'employé (matricule, nom, prenom, poste,
//         date_embauche, numero_cnps) + "mois" + "annee" + résultat de calculerPaie()
//   404 : employé introuvable | 422 : période invalide

require __DIR__ . '/../includes/fonctions.php';
require __DIR__ . '/../includes/auth.php';
require __DIR__ . '/../includes/paie.php';
require __DIR__ . '/../config/db.php';

exigerConnexion();

// TODO : lire l'employé et ses primes du mois, puis appeler calculerPaie().

aDevelopper('api/bulletin.php');
