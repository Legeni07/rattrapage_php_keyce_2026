// Attribution des primes pour un mois
const formulaire = $('#form-attribution');
const filtres = $('#filtres');
const QUANTITES = { unitaire: 'Quantité (jours, nuits, mois)', heure: 'Nombre d\'heures', pourcentage: 'Quantité' };
let primes = [];

async function chargerAttributions() {
    const p = lirePeriode(filtres);
    $('#periode').textContent = periode(p).toLowerCase();
    const { donnees } = await api('attributions.php?' + new URLSearchParams(p));
    $('#compteur').textContent = donnees.length + (donnees.length > 1 ? ' primes attribuées' : ' prime attribuée');
    remplirTableau($('#liste-attributions'), donnees.map(a => `
        <tr><td><strong>${echapper(a.nom)}</strong> ${echapper(a.prenom)}</td>
            <td>${echapper(a.libelle)}</td>
            <td class="nombre">${valeurPrime(a)}</td>
            <td class="nombre">${a.mode === 'pourcentage' ? '' : nombre(a.quantite) + (a.mode === 'heure' ? ' h' : '')}</td>
            <td class="nombre"><strong>${montant(a.montant)}</strong></td>
            <td class="actions"><a href="bulletin.html?employe_id=${Number(a.employe_id)}&amp;mois=${Number(p.mois)}&amp;annee=${Number(p.annee)}">Bulletin</a>
                <button type="button" class="lien danger" data-supprimer="${Number(a.id)}"
                    data-nom="${echapper(a.libelle + ' de ' + a.nom)}">Supprimer</button></td></tr>`),
        'Aucune prime attribuée ce mois.');
}

preparerPeriode(filtres, chargerAttributions);

demarrerPage('attributions.html', async () => {
    const employes = (await api('employes.php')).donnees;
    primes = (await api('types_primes.php')).donnees;
    formulaire.elements.employe_id.insertAdjacentHTML('beforeend', employes
        .map(e => `<option value="${Number(e.id)}">${echapper(e.nom)} ${echapper(e.prenom)}</option>`).join(''));
    formulaire.elements.type_prime_id.insertAdjacentHTML('beforeend', primes
        .map(p => `<option value="${Number(p.id)}">${echapper(p.libelle)}, ${valeurPrime(p)}</option>`).join(''));
    await chargerAttributions();
});

// Adapte le champ quantité au mode de calcul de la prime choisie.
formulaire.elements.type_prime_id.addEventListener('change', evenement => {
    const prime = primes.find(p => String(p.id) === evenement.target.value);
    const mode = prime ? prime.mode : 'pourcentage';
    $('#libelle-quantite').textContent = QUANTITES[mode];
    formulaire.elements.quantite.readOnly = mode === 'pourcentage';
    if (mode === 'pourcentage') formulaire.elements.quantite.value = 1;
});

formulaire.addEventListener('submit', evenement => {
    evenement.preventDefault();
    essayer(async () => {
        afficherErreurs(formulaire);
        const donnees = { ...Object.fromEntries(new FormData(formulaire)), ...lirePeriode(filtres) };
        try {
            await api('attributions.php', 'POST', donnees);
        } catch (e) {
            afficherErreurs(formulaire, e.erreurs);
            throw e;
        }
        notifier('Prime attribuée.');
        await chargerAttributions();
    });
});

$('#liste-attributions').addEventListener('click', evenement => essayer(async () => {
    const { supprimer, nom } = evenement.target.dataset;
    if (supprimer && confirm(`Supprimer « ${nom} » ?`)) {
        await api('attributions.php?id=' + supprimer, 'DELETE');
        notifier('Attribution supprimée.');
        await chargerAttributions();
    }
}));
