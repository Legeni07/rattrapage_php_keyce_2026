<?php
// api/employes.php : liste des employés actifs
// À COMPLÉTER
//
// GET
//   200 : donnees = [ { "id", "matricule", "nom", "prenom", "poste" }, ... ] triés par nom

require __DIR__ . '/../includes/fonctions.php';
require __DIR__ . '/../includes/auth.php';
require __DIR__ . '/../config/db.php';

exigerConnexion();

// TODO : renvoyer les employés actifs.

aDevelopper('api/employes.php');
