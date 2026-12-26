// Fonctions communes à toutes les pages (FOURNI, NE PAS MODIFIER)

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet',
    'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

const $ = (selecteur, parent = document) => parent.querySelector(selecteur);

/* ---------- Appels à l'API ---------- */

// Appelle api/<chemin> et retourne la réponse JSON { succes, donnees, message }.
// En cas d'échec, lève une erreur avec .message, .code et .erreurs.
async function api(chemin, methode = 'GET', corps = null) {
    if (MODE_DEMO) return reponseDemo(chemin, methode);

    let reponse;
    try {
        reponse = await fetch('api/' + chemin, {
            method: methode,
            headers: corps ? { 'Content-Type': 'application/json' } : {},
            body: corps ? JSON.stringify(corps) : null,
        });
    } catch {
        throw erreurApi('Serveur injoignable. Ouvrez le projet avec http://localhost/... et vérifiez qu\'Apache est démarré.', 0);
    }

    const texte = await reponse.text();
    let resultat;
    try {
        resultat = JSON.parse(texte);
    } catch {
        const extrait = texte.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 250);
        throw erreurApi(`api/${chemin} n'a pas renvoyé de JSON : ${extrait || 'réponse vide'}`, reponse.status);
    }
    if (!reponse.ok || !resultat || !resultat.succes) {
        const r = resultat || {};
        throw erreurApi(r.message || `Erreur ${reponse.status}`, reponse.status, r.erreurs);
    }
    return resultat;
}

function erreurApi(message, code, erreurs = {}) {
    return Object.assign(new Error(message), { code, erreurs: erreurs || {} });
}

// Réponses du mode démonstration (données dans demo.js).
function reponseDemo(chemin, methode) {
    const url = new URL(chemin, 'http://demo.test/');
    const ressource = url.pathname.slice(1).replace('.php', '');
    const p = url.searchParams;

    if (ressource === 'connexion' || ressource === 'deconnexion') {
        return { succes: true, donnees: DONNEES_DEMO.session };
    }
    if (methode !== 'GET') {
        throw erreurApi('Mode démonstration : cette action fonctionnera avec votre backend PHP.', 0);
    }
    // Les données d'exemple ne couvrent que le mois de novembre 2026.
    if (['attributions', 'journal', 'bulletin'].includes(ressource)
        && (p.get('mois') !== '11' || p.get('annee') !== '2026')) {
        throw erreurApi('Mode démonstration : seul novembre 2026 est disponible.', 0);
    }
    let donnees = DONNEES_DEMO[ressource];
    if (ressource === 'bulletin') donnees = donnees.find(x => String(x.id) === p.get('employe_id'));
    else if (p.get('id')) donnees = donnees.find(x => String(x.id) === p.get('id'));
    if (!donnees) throw erreurApi('Élément introuvable.', 404);
    return { succes: true, donnees };
}

/* ---------- Affichage ---------- */

// Échappe une valeur avant de l'insérer dans du HTML (protection XSS).
function echapper(valeur) {
    return String(valeur ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function montant(valeur) {
    return Math.round(Number(valeur) || 0).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0');
}

function dateFr(valeur) {
    const [a, m, j] = String(valeur || '').slice(0, 10).split('-');
    return j ? `${j}/${m}/${a}` : '-';
}

function periode(bulletin) {
    return `${MOIS[bulletin.mois - 1] || '?'} ${bulletin.annee}`;
}

function notifier(message, type = 'succes') {
    let zone = $('#notifications');
    if (!zone) {
        zone = document.createElement('div');
        zone.id = 'notifications';
        zone.setAttribute('role', 'status');
        document.body.append(zone);
    }
    // Une fenêtre modale masque le reste de la page : la notification y est déplacée.
    ($('dialog[open]') || document.body).append(zone);
    const note = document.createElement('p');
    note.className = 'notification ' + type;
    note.textContent = message;
    zone.append(note);
    setTimeout(() => note.remove(), type === 'erreur' ? 8000 : 4000);
}

// Affiche sous chaque champ l'erreur renvoyée par le serveur.
function afficherErreurs(formulaire, erreurs = {}) {
    formulaire.querySelectorAll('.erreur-champ').forEach(e => e.remove());
    formulaire.querySelectorAll('[aria-invalid]').forEach(c => c.removeAttribute('aria-invalid'));
    for (const [nom, message] of Object.entries(erreurs)) {
        const champ = formulaire.elements[nom];
        if (!champ) continue;
        champ.setAttribute('aria-invalid', 'true');
        const texte = document.createElement('small');
        texte.className = 'erreur-champ';
        texte.textContent = message;
        champ.after(texte);
    }
}

// Remplit un tableau, ou affiche un message s'il n'y a aucune ligne.
function remplirTableau(corps, lignes, messageVide) {
    const colonnes = corps.closest('table').querySelectorAll('thead th').length;
    corps.innerHTML = lignes.length
        ? lignes.join('')
        : `<tr><td class="vide" colspan="${colonnes}">${echapper(messageVide)}</td></tr>`;
}

/* ---------- Navigation et session ---------- */

const PAGES = [
    ['attributions.html', 'Attribution'],
    ['journal.html', 'Journal de paie'],
    ['primes.html', 'Catalogue des primes'],
];

// Construit l'en-tête, vérifie la session, puis exécute le code de la page.
async function demarrerPage(pageActive, action) {
    const entete = document.createElement('header');
    entete.className = 'entete';
    entete.innerHTML = `
        <a class="marque" href="attributions.html">Primes et Paie</a>
        <nav aria-label="Navigation principale">
            ${PAGES.map(([lien, titre]) =>
                `<a href="${lien}"${lien === pageActive ? ' aria-current="page"' : ''}>${titre}</a>`).join('')}
        </nav>
        <div class="compte"><span id="nom-utilisateur"></span>
            <button type="button" class="lien" id="deconnexion">Se déconnecter</button></div>`;
    document.body.prepend(entete);
    if (MODE_DEMO) {
        const bandeau = document.createElement('p');
        bandeau.className = 'bandeau-demo';
        bandeau.textContent = 'Mode démonstration : données d\'exemple en lecture seule, backend PHP non connecté.';
        document.body.prepend(bandeau);
    }

    $('#deconnexion').addEventListener('click', async () => {
        try {
            await api('deconnexion.php', 'POST');
            location.href = 'index.html';
        } catch (e) { notifier(e.message, 'erreur'); }
    });

    try {
        const { donnees } = await api('session.php');
        $('#nom-utilisateur').textContent = donnees.nom;
        await action();
    } catch (e) {
        if (e.code === 401) location.href = 'index.html';
        else notifier(e.message, 'erreur');
    }
}

/* ---------- Outils partagés ---------- */

// Exécute une action et affiche l'erreur éventuelle.
async function essayer(action) {
    try { await action(); } catch (e) {
        if (e.code === 401) location.href = 'index.html';
        else notifier(e.message, 'erreur');
    }
}

// Prépare les champs mois et année, puis appelle l'action à chaque changement.
// La période affichée au départ est celle des données de test.
function preparerPeriode(formulaire, action) {
    formulaire.elements.mois.innerHTML = MOIS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
    formulaire.elements.mois.value = 11;
    formulaire.elements.annee.value = 2026;
    formulaire.addEventListener('submit', e => e.preventDefault());
    formulaire.addEventListener('change', () => essayer(action));
}

function lirePeriode(formulaire) {
    return { mois: formulaire.elements.mois.value, annee: formulaire.elements.annee.value };
}

// 20 -> « 20 % », 1300 -> « 1 300 F »
function valeurPrime(prime) {
    if (prime.mode === 'unitaire') return montant(prime.valeur) + ' F';
    return (prime.mode === 'heure' ? '+' : '') + nombre(prime.valeur) + ' %';
}

function nombre(valeur) {
    return Number(valeur).toLocaleString('fr-FR');
}
