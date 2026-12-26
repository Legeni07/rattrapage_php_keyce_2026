<?php
// api/journal.php : journal de paie du mois
// À COMPLÉTER
//
// GET  ?mois=11&annee=2026
//   200 : donnees = {
//     "lignes": [ { "employe_id", "matricule", "nom", "prenom", "salaire_base",
//                   "total_primes", "salaire_brut", "total_retenues", "salaire_net" }, ... ],
//     "totaux": { "salaire_base", "total_primes", "salaire_brut",
//                 "total_retenues", "salaire_net" }
//   }
//   Une ligne par employé actif, triée par nom.
//   total_primes = salaire_brut - salaire_base (ancienneté comprise)
//   422 : période invalide

require __DIR__ . '/../includes/fonctions.php';
require __DIR__ . '/../includes/auth.php';
require __DIR__ . '/../includes/paie.php';
require __DIR__ . '/../config/db.php';

exigerConnexion();

// TODO : calculer la paie de chaque employé actif, puis les totaux.

aDevelopper('api/journal.php');
