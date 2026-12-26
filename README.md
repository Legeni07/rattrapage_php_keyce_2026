# rattrapage_php_keyce_2026

Application de gestion des primes et de la paie camerounaise.
Support de l'épreuve de rattrapage de Développement PHP (B2, 2026-2027), Keyce Informatique.

L'interface et la base de données sont fournies. **Les étudiants développent le backend PHP.**

L'énoncé est remis par l'examinateur le jour de l'épreuve.

## Démarrage

1. Placer le dossier dans `htdocs` (XAMPP) ou `www` (WAMP). PHP 7.4 ou plus récent.
2. Importer `database/paie_primes.sql` dans phpMyAdmin.
3. Ouvrir `http://localhost/rattrapage_php_keyce_2026/`.
4. Pour utiliser le backend, mettre `MODE_DEMO` à `false` dans `assets/js/config.js`.

Compte de test : `paie@entreprise.test` / `Keyce@2026`

## Organisation

```
rattrapage_php_keyce_2026/
├── index.html                 Connexion
├── attributions.html          Attribution des primes du mois
├── journal.html               Journal de paie imprimable
├── bulletin.html              Bulletin imprimable (A4)
├── primes.html                Catalogue des primes
├── assets/                    CSS et JavaScript
├── database/
│   └── paie_primes.sql        Structure et données de test
├── config/
│   └── db.php                 À compléter : connexion PDO
├── includes/
│   ├── fonctions.php          Fourni : réponses JSON
│   ├── auth.php               À compléter : protection des accès
│   └── paie.php               À compléter : calcul des primes et de la paie
└── api/
    ├── connexion.php          À compléter
    ├── session.php            À compléter
    ├── deconnexion.php        À compléter
    ├── employes.php           À compléter
    ├── types_primes.php       À compléter
    ├── attributions.php       À compléter
    ├── bulletin.php           À compléter
    └── journal.php            À compléter
```

Les personnes et l'entreprise sont fictives. Les documents produits n'ont pas de valeur légale.
