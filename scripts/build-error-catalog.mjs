import { mkdir, writeFile } from 'node:fs/promises';

const categories = [
  { start: 1, end: 49, name: 'Erreurs générales' },
  { start: 50, end: 99, name: 'Connexion Internet et réseau' },
  { start: 100, end: 149, name: 'Moteur IA et modèles' },
  { start: 150, end: 199, name: 'Mémoire, RAM, VRAM et performances' },
  { start: 200, end: 249, name: 'Génération de code et d’applications' },
  { start: 250, end: 299, name: 'Fichiers et analyse d’images' },
  { start: 300, end: 349, name: 'Recherches Internet' },
  { start: 350, end: 399, name: 'Comptes, authentification et quotas' },
  { start: 400, end: 449, name: 'Compatibilité, navigateur et système' },
  { start: 450, end: 499, name: 'Sécurité, mises à jour et erreurs internes' },
];

const known = [
  [1, 'Erreur inattendue', 'Une opération SharkGPT a échoué sans cause reconnue.', 'Le navigateur ou le moteur a renvoyé une erreur non classée.', 'error', 'Réessaie une fois. Si elle revient, copie le code et les détails du diagnostic.', true],
  [2, 'Action non disponible dans cette édition', 'Cette fonction n’est pas incluse dans l’édition utilisée.', 'La demande dépasse les capacités de SharkGPT Web léger.', 'info', 'Utilise une édition qui prend en charge cette fonction.', true],
  [3, 'Service local indisponible', 'Le moteur local ou un outil connecté n’a pas répondu.', 'Le service local n’est pas démarré, est occupé ou a été fermé.', 'error', 'Relance SharkGPT et vérifie que le moteur ou Studio est ouvert.', true],
  [50, 'Connexion au service impossible', 'Une ressource nécessaire ne répond pas ou la connexion est coupée.', 'Réseau hors ligne, serveur indisponible ou requête interrompue.', 'error', 'Vérifie la connexion puis réessaie. Le modèle déjà en cache peut rester utilisable.', true],
  [51, 'Module refusé par CORS ou la politique du site', 'Le navigateur a refusé le chargement d’un module externe.', 'Une dépendance chargée depuis un autre domaine ne répond pas à la politique CORS ou CSP.', 'error', 'Recharge la page mise à jour. SharkGPT sert maintenant ses moteurs JavaScript depuis son propre site.', true],
  [52, 'Délai réseau dépassé', 'Le téléchargement ou la requête a dépassé le délai autorisé.', 'Connexion lente ou serveur distant surchargé.', 'warning', 'Réessaie avec un réseau stable. Un téléchargement repris depuis le cache peut être plus rapide.', true],
  [100, 'WebGPU indisponible', 'Le moteur WebGPU ne peut pas être utilisé sur cet appareil.', 'Le navigateur, le système ou le pilote ne fournit pas d’adaptateur WebGPU utilisable.', 'warning', 'SharkGPT essaie le moteur WASM local. Celui-ci est plus lent et télécharge un petit modèle au premier usage.', true],
  [101, 'Modèle local indisponible', 'Le modèle sélectionné n’a pas pu être chargé.', 'Un fichier manque, le téléchargement a été interrompu ou le cache est incomplet.', 'error', 'Vérifie la connexion et l’espace disponible, puis recharge le modèle depuis son dépôt officiel.', true],
  [102, 'Empreinte de modèle invalide', 'Un fichier vérifié ne correspond pas à son empreinte attendue.', 'Fichier incomplet, cache endommagé ou ressource altérée.', 'critical', 'Ne charge pas ce fichier. Efface le cache du modèle et réessaie depuis le site officiel.', true],
  [103, 'Configuration du modèle invalide', 'La configuration du modèle ne correspond pas au moteur installé.', 'Version de modèle ou format incompatible.', 'error', 'Recharge la page SharkGPT à jour et réessaie.', true],
  [104, 'Moteur WASM indisponible', 'Le navigateur n’a pas pu initialiser WebAssembly pour le mode de secours.', 'WebAssembly désactivé, ressource WASM bloquée ou mémoire insuffisante.', 'error', 'Mets le navigateur à jour et recharge SharkGPT depuis HTTPS. Vérifie que le mode économie de données n’interrompt pas le téléchargement.', true],
  [150, 'Mémoire insuffisante', 'L’appareil ne dispose pas d’assez de mémoire disponible pour le modèle.', 'Autres applications ouvertes ou capacité mémoire limitée.', 'warning', 'Ferme les applications inutilisées et choisis le mode WASM léger si disponible.', true],
  [151, 'Mémoire graphique insuffisante', 'Le modèle n’a pas pu réserver assez de mémoire GPU.', 'La carte est déjà occupée ou le modèle choisi dépasse sa mémoire disponible.', 'warning', 'Ferme les applications 3D, libère le moteur, puis relance avec le modèle léger.', true],
  [152, 'Libération mémoire incomplète', 'Le navigateur n’a pas confirmé la libération de toutes les ressources du moteur.', 'Une session WebGPU ou WASM reste référencée par la page.', 'warning', 'Ferme l’onglet SharkGPT pour libérer complètement la mémoire.', true],
  [153, 'Génération trop lente', 'Le moteur répond trop lentement pour terminer dans les limites prévues.', 'Calcul CPU lent, appareil occupé ou modèle trop grand.', 'warning', 'Réduis la longueur de la question et ferme les applications qui utilisent le processeur.', true],
  [200, 'Génération interrompue', 'La génération a été arrêtée avant la fin.', 'L’utilisateur a fermé la page ou le moteur a été déchargé.', 'info', 'Relance la demande. Le texte déjà affiché peut être conservé.', true],
  [201, 'Réponse vide', 'Le moteur n’a produit aucun texte exploitable.', 'Le modèle a atteint une limite ou n’a pas reconnu le format de conversation.', 'warning', 'Reformule la question en une phrase et réessaie.', true],
  [202, 'Sortie du moteur invalide', 'Le moteur a renvoyé une sortie qui ne peut pas être affichée.', 'Erreur de décodage ou incompatibilité entre le modèle et la bibliothèque.', 'error', 'Recharge le moteur et réessaie. Si cela continue, copie le code pour le diagnostic.', true],
  [203, 'Écriture de projet non activée', 'Aucun fichier n’a été modifié.', 'Le projet est ouvert en lecture seule ou l’action d’enregistrement n’a pas été autorisée.', 'info', 'Active explicitement l’écriture dans les paramètres du projet, puis réessaie.', true],
  [204, 'Chemin de projet non valide', 'Le fichier demandé est en dehors du dossier de projet sélectionné.', 'Chemin absolu, traversée de dossier ou lien symbolique refusé.', 'error', 'Choisis un fichier situé dans le dossier du projet et utilise un chemin relatif.', true],
  [250, 'Format d’image non pris en charge', 'Cette édition ne peut pas décoder le format de cette image.', 'Format non reconnu ou animation GIF incompatible.', 'warning', 'Convertis l’image en PNG, JPEG ou WebP puis réessaie.', true],
  [251, 'Image trop volumineuse', 'La taille ou la résolution de l’image dépasse la limite.', 'Fichier trop lourd pour le navigateur ou l’appareil.', 'warning', 'Réduis la résolution ou compresse l’image avant de l’envoyer.', true],
  [252, 'Image illisible', 'Le navigateur n’a pas pu décoder l’image.', 'Fichier incomplet ou extension différente du contenu réel.', 'error', 'Ouvre l’image dans un éditeur, exporte-la de nouveau en PNG ou JPEG, puis réessaie.', true],
  [253, 'Analyse d’image indisponible', 'Le modèle chargé est textuel et ne comprend pas les pixels.', 'Aucun modèle multimodal n’est actif dans cette édition.', 'info', 'Utilise l’application Windows avec un modèle multimodal compatible.', true],
  [254, 'Fichier non pris en charge', 'Le type de fichier n’est pas accepté par cette fonction.', 'Extension interdite ou fichier trop volumineux.', 'warning', 'Choisis un format explicitement annoncé par l’interface.', true],
  [255, 'Fichier inaccessible', 'Le navigateur ne peut pas lire le fichier sélectionné.', 'Accès refusé ou fichier déplacé pendant le traitement.', 'error', 'Sélectionne de nouveau le fichier depuis ton appareil.', true],
  [300, 'Recherche Internet indisponible', 'Cette édition ne possède pas de service de recherche Internet connecté.', 'Aucune API de recherche n’est configurée pour ce site statique.', 'info', 'N’utilise pas les réponses du modèle comme sources récentes. La recherche doit être activée par un service serveur.', true],
  [301, 'Aucune source vérifiable', 'Les résultats obtenus ne contiennent pas de source consultable.', 'La requête n’a rien retourné ou les pages sont inaccessibles.', 'warning', 'Reformule la recherche et vérifie directement les liens avant d’utiliser l’information.', true],
  [302, 'Sources contradictoires', 'Les sources consultées ne donnent pas la même information.', 'Les pages sont publiées à des dates différentes ou décrivent des situations distinctes.', 'warning', 'Consulte les dates et les sources d’origine. SharkGPT doit signaler ce désaccord.', true],
  [303, 'Requête Internet bloquée', 'Le navigateur n’a pas autorisé une recherche ou l’accès à une source.', 'CORS, politique de contenu ou redirection externe refusée.', 'error', 'Vérifie le diagnostic et la disponibilité du service. N’affaiblis pas les protections du navigateur.', true],
  [350, 'Quota journalier atteint', 'La limite de génération locale de cette édition a été atteinte.', 'Le compteur local de tokens générés a atteint 1 000 pour la journée.', 'info', 'Attends la remise à zéro locale. Le compteur visiteur est stocké dans ce navigateur et n’est pas anti-contournement.', true],
  [351, 'Service de compte non configuré', 'La connexion Web Advanced n’est pas active.', 'Le projet Supabase et ses fonctions serveur ne sont pas encore configurés.', 'info', 'Seul le mode Web léger est actif. Les quotas de compte ne sont pas présentés comme disponibles.', true],
  [352, 'Session expirée', 'La session du compte n’est plus valide.', 'Le jeton de session a expiré ou a été révoqué.', 'warning', 'Reconnecte-toi pour continuer.', true],
  [353, 'Adresse e-mail non vérifiée', 'Le compte ne peut pas accéder à cette fonction avant vérification.', 'La confirmation d’adresse e-mail est en attente.', 'info', 'Ouvre le lien de vérification reçu par e-mail, puis reconnecte-toi.', true],
  [354, 'Quota du compte refusé', 'Le serveur n’a pas accordé assez de tokens pour cette opération.', 'Le quota quotidien partagé du compte est épuisé ou la session est invalide.', 'info', 'Vérifie le quota et la session dans ton profil. Aucun quota de compte ne doit être affiché comme actif avant configuration serveur.', true],
  [355, 'Identifiants incorrects', 'La connexion a été refusée.', 'Le pseudo ou le mot de passe ne correspond pas à un compte local.', 'warning', 'Vérifie les informations ou crée un compte local sur cet ordinateur.', true],
  [400, 'Navigateur incompatible', 'Ce navigateur ne possède pas les fonctions requises par le moteur choisi.', 'Version ancienne ou API WebAssembly/WebGPU manquante.', 'warning', 'Mets le navigateur à jour. Le moteur WASM est disponible lorsque WebAssembly est pris en charge.', true],
  [401, 'Contexte sécurisé requis', 'L’accès au moteur local nécessite une page HTTPS ou localhost.', 'La page est ouverte depuis une origine HTTP non sécurisée.', 'error', 'Ouvre SharkGPT sur GitHub Pages en HTTPS ou sur localhost.', true],
  [402, 'WebGPU refusé, secours WASM utilisé', 'Le navigateur n’a pas fourni un adaptateur WebGPU utilisable.', 'Le GPU est indisponible, désactivé ou réservé par le système.', 'warning', 'SharkGPT bascule sur le modèle CPU/WASM, plus lent et téléchargé séparément.', true],
  [403, 'Stockage du navigateur indisponible', 'Le navigateur ne peut pas enregistrer le cache local du modèle.', 'Mode privé, espace disque épuisé ou stockage désactivé.', 'warning', 'Libère de l’espace ou autorise le stockage du site. Le navigateur peut supprimer le cache à tout moment.', true],
  [450, 'Vérification de sécurité échouée', 'Une donnée ou une ressource n’a pas passé son contrôle de sécurité.', 'Contenu altéré, incomplet ou non conforme.', 'critical', 'Arrête cette opération et utilise une version obtenue depuis le dépôt officiel SharkGPT.', false],
  [451, 'Chargement bloqué par la politique du site', 'La politique de contenu a refusé une ressource nécessaire.', 'Une origine ou un script n’est pas inclus dans la liste autorisée.', 'error', 'Utilise la version publiée et à jour. Ne désactive pas la sécurité du navigateur.', true],
  [452, 'Empreinte de dépendance invalide', 'Le script local n’a pas la taille ou le hash attendu.', 'Fichier de dépendance modifié ou déploiement incomplet.', 'critical', 'N’exécute pas la ressource. Recharge la version officielle ou signale le défaut.', false],
  [453, 'Accès au chemin refusé', 'Une tentative de lire ou écrire en dehors du projet a été bloquée.', 'Chemin relatif malveillant, lien symbolique ou autorisation absente.', 'warning', 'Reste dans le dossier de projet choisi et confirme les droits nécessaires.', true],
  [454, 'Origine de requête refusée', 'Le serveur local a rejeté une requête provenant d’une autre origine.', 'En-tête Origin, Host ou Fetch Metadata incohérent.', 'error', 'Relance SharkGPT depuis son raccourci officiel et actualise l’application.', true],
  [455, 'Manifeste de mise à jour invalide', 'La version ou les fichiers annoncés par la mise à jour ne sont pas vérifiables.', 'Version, hash, nom d’archive ou signature absents ou invalides.', 'critical', 'N’installe pas le paquet. Consulte la release officielle et son manifeste.', false],
  [456, 'Archive de mise à jour corrompue', 'L’archive est incomplète ou son empreinte ne correspond pas.', 'Téléchargement coupé ou archive remplacée après signature.', 'critical', 'Supprime seulement le téléchargement temporaire et télécharge à nouveau depuis la release officielle.', true],
];

// Only codes emitted by an integrated application path are marked active.
// Keep future definitions in `known` only when their detailed text is useful,
// but leave them reserved until a real handler returns that identifier.
const integratedCodes = new Set([
  1, 2, 3, 50, 51, 100, 101, 104, 150, 151, 252, 350, 401, 402, 451, 452, 453, 455,
]);
const knownByNumber = new Map(known.map(([number, title, description, cause, severity, solution, recoverable]) => [number, {
  title, description, cause, severity, solution, recoverable,
}]));

const entries = [];
for (let number = 1; number <= 499; number += 1) {
  const category = categories.find(({ start, end }) => number >= start && number <= end);
  const id = `SG-${String(number).padStart(3, '0')}`;
  const active = integratedCodes.has(number) ? knownByNumber.get(number) : null;
  entries.push({
    id,
    category: category.name,
    ...(active ?? {
      title: `Code réservé · ${category.name} · ${id}`,
      description: 'Code réservé pour une fonctionnalité qui ne l’émet pas encore.',
      cause: 'Aucune fonctionnalité active ne renvoie actuellement ce code.',
      severity: 'info',
      solution: 'Aucune action. Ce code deviendra actif uniquement avec une intégration réelle.',
      recoverable: true,
      reserved: true,
    }),
    ...(active ? { reserved: false } : {}),
  });
}

if (entries.length !== 499 || new Set(entries.map(({ id }) => id)).size !== 499) {
  throw new Error('Le catalogue doit contenir exactement 499 identifiants uniques.');
}

await mkdir('docs', { recursive: true });
await writeFile('error-codes.json', `${JSON.stringify({ version: 1, count: entries.length, ranges: categories, errors: entries }, null, 2)}\n`, 'utf8');
const markdown = [
  '# Répertoire des codes d’erreur SharkGPT',
  '',
  `Catalogue version 1 — ${entries.length} identifiants uniques, de SG-001 à SG-499.`,
  'Les entrées marquées « réservé » ne sont émises par aucune fonctionnalité active.',
  'Les quotas du Web léger sont locaux au navigateur et modifiables par l’utilisateur ; ils ne constituent pas une limite anti-contournement.',
  '',
  ...entries.flatMap((entry) => [
    `## ${entry.id} — ${entry.title}`,
    '',
    `- Catégorie : ${entry.category}`,
    `- Gravité : ${entry.severity}`,
    `- Récupérable : ${entry.recoverable ? 'oui' : 'non'}`,
    `- Description : ${entry.description}`,
    `- Cause probable : ${entry.cause}`,
    `- Solution : ${entry.solution}`,
    `- État : ${entry.reserved ? 'réservé' : 'actif'}`,
    '',
  ]),
].join('\n');
await writeFile('docs/codes-erreur.md', markdown, 'utf8');
console.log(`Catalogue généré : ${entries.length} codes.`);
