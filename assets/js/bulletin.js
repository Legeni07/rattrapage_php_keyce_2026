// Affichage et impression d'un bulletin de paie
demarrerPage('journal.html', async () => {
    const p = new URLSearchParams(location.search);
    if (!p.get('employe_id')) throw erreurApi('Aucun employé sélectionné.', 0);
    const { donnees: b } = await api('bulletin.php?' + p);

    // Le titre de la page devient le nom du fichier lors d'un « Enregistrer en PDF ».
    document.title = `Bulletin ${b.nom} ${b.prenom} ${periode(b)}`;
    document.querySelectorAll('[data-champ]').forEach(element => {
        element.textContent = b[element.dataset.champ] || '-';
    });
    $('#periode').textContent = periode(b);
    $('#date-embauche').textContent = dateFr(b.date_embauche);

    const ligne = (titre, base, taux, gain, retenue, classe = '') => `<tr class="${classe}"><td>${echapper(titre)}</td>
        ${[base, taux, gain, retenue].map(v => `<td class="nombre">${v}</td>`).join('')}</tr>`;
    const base = q => q.mode === 'pourcentage'
        ? montant(Number(b.salaire_base) + Number(b.prime_anciennete))
        : nombre(q.quantite) + (q.mode === 'heure' ? ' h' : '');
    const primes = imposable => b.primes.filter(q => Boolean(Number(q.imposable)) === imposable)
        .map(q => ligne(q.libelle, base(q), valeurPrime(q), montant(q.montant), '')).join('');

    $('#lignes').innerHTML =
        ligne('Salaire de base', '', '', montant(b.salaire_base), '')
        + (Number(b.prime_anciennete) ? ligne("Prime d'ancienneté", montant(b.salaire_base), '', montant(b.prime_anciennete), '') : '')
        + primes(true)
        + ligne('Salaire taxable', '', '', montant(b.salaire_taxable), '', 'sous-total')
        + primes(false)
        + ligne('Salaire brut', '', '', montant(b.salaire_brut), '', 'sous-total')
        + ligne('CNPS (pension vieillesse)', montant(Math.min(b.salaire_taxable, 750000)), '4,2 %', '', montant(b.cnps))
        + ligne('IRPP', '', 'barème', '', montant(b.irpp))
        + ligne('Centimes additionnels communaux', montant(b.irpp), '10 %', '', montant(b.cac))
        + ligne('Crédit foncier', montant(b.salaire_taxable), '1 %', '', montant(b.credit_foncier))
        + ligne('Redevance audiovisuelle', montant(b.salaire_taxable), 'barème', '', montant(b.rav))
        + ligne('Taxe de développement local', montant(b.salaire_base), 'barème', '', montant(b.tdl))
        + ligne('Total des retenues', '', '', '', montant(b.total_retenues), 'sous-total');
    $('#net').textContent = montant(b.salaire_net) + ' FCFA';

    $('#feuille').hidden = false;
    $('#imprimer').disabled = false;
});

$('#imprimer').addEventListener('click', () => window.print());
