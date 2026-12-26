-- ============================================================
--  paie_primes.sql : modèle de base de données (FOURNI)
--  Épreuve de rattrapage de Développement PHP - B2 - Keyce Informatique
--  À importer dans phpMyAdmin (onglet « Importer »).
--  Attention : le script supprime puis recrée la base paie_primes.
-- ============================================================

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS paie_primes;
CREATE DATABASE paie_primes CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE paie_primes;

-- Comptes autorisés à se connecter
CREATE TABLE utilisateurs (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    nom          VARCHAR(80)  NOT NULL,
    email        VARCHAR(100) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL COMMENT 'Haché avec password_hash()'
) ENGINE=InnoDB;

-- Employés (montants en FCFA)
CREATE TABLE employes (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    matricule     VARCHAR(10) NOT NULL UNIQUE,
    nom           VARCHAR(60) NOT NULL,
    prenom        VARCHAR(60) NOT NULL,
    poste         VARCHAR(80) NOT NULL,
    date_embauche DATE        NOT NULL,
    numero_cnps   VARCHAR(20) NULL,
    salaire_base  INT UNSIGNED NOT NULL COMMENT 'Salaire catégoriel mensuel',
    statut        ENUM('actif','suspendu') NOT NULL DEFAULT 'actif'
) ENGINE=InnoDB;

-- Catalogue des primes et indemnités
--   unitaire    : montant = valeur x quantité (jours, mois...)
--   pourcentage : montant = (salaire de base + prime d'ancienneté) x valeur %
--   heure       : montant = quantité x (salaire de base / 173,33) x (1 + valeur %)
CREATE TABLE types_primes (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    code      VARCHAR(10)   NOT NULL UNIQUE,
    libelle   VARCHAR(80)   NOT NULL,
    mode      ENUM('unitaire','pourcentage','heure') NOT NULL,
    valeur    DECIMAL(10,2) NOT NULL,
    imposable TINYINT(1)    NOT NULL DEFAULT 1 COMMENT '1 : comprise dans le salaire taxable'
) ENGINE=InnoDB;

-- Primes attribuées à un employé pour un mois
CREATE TABLE attributions (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    employe_id    INT NOT NULL,
    type_prime_id INT NOT NULL,
    mois          TINYINT UNSIGNED  NOT NULL COMMENT '1 à 12',
    annee         SMALLINT UNSIGNED NOT NULL,
    quantite      DECIMAL(6,2)      NOT NULL DEFAULT 1,
    CONSTRAINT uq_attribution UNIQUE (employe_id, type_prime_id, mois, annee),
    CONSTRAINT fk_attribution_employe FOREIGN KEY (employe_id) REFERENCES employes(id),
    CONSTRAINT fk_attribution_type FOREIGN KEY (type_prime_id) REFERENCES types_primes(id)
) ENGINE=InnoDB;

-- ============================================================
--  Données de test (personnes fictives)
-- ============================================================

-- Compte de test : paie@entreprise.test / Keyce@2026
INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES
('Gestionnaire de paie', 'paie@entreprise.test', '$2y$10$SfQN2eQbjRJ3osTmo8zw.Ob/9QqcOSWZ4u1ucsi9amGVVLIjU6qtC');

INSERT INTO employes (id, matricule, nom, prenom, poste, date_embauche, numero_cnps, salaire_base, statut) VALUES
(1, 'EMP-0001', 'ESSOMBA', 'Martine',  'Caissière principale',   '2020-06-10', 'CNPS-000101', 200000, 'actif'),
(2, 'EMP-0002', 'NJOYA',   'Moussa',   'Magasinier',             '2023-02-01', 'CNPS-000102', 120000, 'actif'),
(3, 'EMP-0003', 'TAMO',    'Rodrigue', 'Directeur de magasin',   '2015-09-14', 'CNPS-000103', 600000, 'actif'),
(4, 'EMP-0004', 'BELLA',   'Christine','Vendeuse',               '2026-01-05', 'CNPS-000104',  70000, 'actif'),
(5, 'EMP-0005', 'OUMAROU', 'Aïssatou', 'Responsable des achats', '2021-11-30', 'CNPS-000105', 380000, 'actif'),
(6, 'EMP-0006', 'NKENG',   'Peter',    'Gardien de nuit',        '2022-04-19', NULL,           65000, 'suspendu');

INSERT INTO types_primes (id, code, libelle, mode, valeur, imposable) VALUES
(1, 'TRANS',  'Indemnité de transport (par jour)',            'unitaire',     1300, 0),
(2, 'PANIER', 'Indemnité de panier (par nuit)',               'unitaire',     3000, 0),
(3, 'CAISSE', 'Prime de caisse (caissier principal)',         'unitaire',    33000, 1),
(4, 'LOG25',  'Indemnité de logement (catégories IX à XII)',  'pourcentage',    25, 1),
(5, 'LOG40',  'Indemnité de logement (travailleur déplacé)',  'pourcentage',    40, 1),
(6, 'HS20',   'Heures supplémentaires, 8 premières heures',   'heure',          20, 1),
(7, 'HS30',   'Heures supplémentaires, 8 heures suivantes',   'heure',          30, 1),
(8, 'HS40',   'Heures supplémentaires, au-delà de 16 heures', 'heure',          40, 1);

INSERT INTO attributions (employe_id, type_prime_id, mois, annee, quantite) VALUES
(1, 1, 11, 2026, 22), (1, 3, 11, 2026, 1), (1, 6, 11, 2026, 8),
(2, 1, 11, 2026, 20), (2, 6, 11, 2026, 8), (2, 7, 11, 2026, 5),
(3, 4, 11, 2026, 1),
(4, 1, 11, 2026, 22),
(5, 1, 11, 2026, 21), (5, 5, 11, 2026, 1);
