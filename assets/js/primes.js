// Catalogue des primes
const MODES = { unitaire: 'Montant par unité', pourcentage: 'Pourcentage du salaire', heure: 'Heures majorées' };
const fenetre = $('#fenetre-prime');
const formulaire = $('#form-prime');
let idEnCours = null;

async function chargerPrimes() {
    const { donnees } = await api('types_primes.php');
    remplirTableau($('#liste-primes'), donnees.map(p => `
        <tr><td>${echapper(p.code)}</td>
            <td><strong>${echapper(p.libelle)}</strong></td>
            <td>${echapper(MODES[p.mode] || p.mode)}</td>
            <td class="nombre">${valeurPrime(p)}</td>
            <td>${Number(p.imposable) ? 'Oui' : 'Non'}</td>
            <td class="actions">
                <button type="button" class="lien" data-modifier="${Number(p.id)}">Modifier</button>
                <button type="button" class="lien danger" data-supprimer="${Number(p.id)}"
                    data-nom="${echapper(p.libelle)}">Supprimer</button></td></tr>`),
        'Le catalogue est vide.');
}

async function ouvrirFenetre(id = null) {
    formulaire.reset();
    afficherErreurs(formulaire);
    idEnCours = id;
    $('#titre-fenetre').textContent = id ? 'Modifier une prime' : 'Nouvelle prime';
    if (id) {
        const { donnees } = await api('types_primes.php?id=' + id);
        for (const champ of formulaire.elements) {
            if (champ.name) champ.value = donnees[champ.name] ?? '';
        }
    }
    fenetre.showModal();
}

demarrerPage('primes.html', chargerPrimes);

$('#nouvelle-prime').addEventListener('click', () => essayer(() => ouvrirFenetre()));
$('#annuler').addEventListener('click', () => fenetre.close());

$('#liste-primes').addEventListener('click', evenement => essayer(async () => {
    const { modifier, supprimer, nom } = evenement.target.dataset;
    if (modifier) await ouvrirFenetre(modifier);
    if (supprimer && confirm(`Supprimer définitivement « ${nom} » ?`)) {
        await api('types_primes.php?id=' + supprimer, 'DELETE');
        notifier('Prime supprimée.');
        await chargerPrimes();
    }
}));

formulaire.addEventListener('submit', evenement => {
    evenement.preventDefault();
    essayer(async () => {
        const donnees = Object.fromEntries(new FormData(formulaire));
        try {
            if (idEnCours) await api('types_primes.php?id=' + idEnCours, 'PUT', donnees);
            else await api('types_primes.php', 'POST', donnees);
        } catch (e) {
            afficherErreurs(formulaire, e.erreurs);
            throw e;
        }
        fenetre.close();
        notifier(idEnCours ? 'Prime modifiée.' : 'Prime ajoutée.');
        await chargerPrimes();
    });
});
