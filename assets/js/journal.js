// Journal de paie du mois
const filtres = $('#filtres');
const COLONNES = ['salaire_base', 'total_primes', 'salaire_brut', 'total_retenues', 'salaire_net'];

async function chargerJournal() {
    const p = lirePeriode(filtres);
    $('#periode').textContent = periode(p).toLowerCase();
    document.title = `Journal de paie ${periode(p)}`;
    const { donnees } = await api('journal.php?' + new URLSearchParams(p));
    remplirTableau($('#lignes'), donnees.lignes.map(l => `
        <tr><td>${echapper(l.matricule)}</td>
            <td><strong>${echapper(l.nom)}</strong> ${echapper(l.prenom)}</td>
            ${COLONNES.map(c => `<td class="nombre">${montant(l[c])}</td>`).join('')}
            <td class="sans-impression"><a href="bulletin.html?employe_id=${Number(l.employe_id)}&amp;mois=${Number(p.mois)}&amp;annee=${Number(p.annee)}">Voir et imprimer</a></td></tr>`),
        'Aucun employé actif.');
    $('#totaux').innerHTML = `<tr><td colspan="2">Totaux</td>
        ${COLONNES.map(c => `<td class="nombre">${montant(donnees.totaux[c])}</td>`).join('')}
        <td class="sans-impression"></td></tr>`;
}

preparerPeriode(filtres, chargerJournal);
demarrerPage('journal.html', chargerJournal);
$('#imprimer').addEventListener('click', () => window.print());
