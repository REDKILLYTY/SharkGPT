# Site de SharkGPT

Site statique en français, publié avec GitHub Pages :

https://REDKILLYTY.github.io/SharkGPT/

## Modifier le site

- index.html contient les sections et les textes.
- assistant.html est la page dédiée au chat navigateur en grand format, avec la saisie en bas de fenêtre.
- styles.css contient le thème sombre et la mise en page responsive.
- app.js ouvre le menu mobile et lit la dernière release publiée sur GitHub pour afficher sa version et ses liens.
- assets/shark-mark.png est le logo SharkGPT.

Le chat du navigateur est une version distincte, **BETA v1.1.1 N**. Il s’ouvre sur `assistant.html` et démarre le modèle automatiquement. WebGPU utilise WebLLM et Qwen2.5 0.5B quantifié. Si aucun adaptateur WebGPU n’est disponible, un moteur Transformers.js + ONNX Runtime Web utilise WebAssembly sur un cœur CPU, avec SmolLM2 135M quantifié. La révision du modèle CPU est épinglée à `b8a5c0f183b78c55955a5364f610c36668b5e681` ; son fichier q4 pèse environ 181 Mo, hors tokenizer. Le modèle est téléchargé depuis Hugging Face au premier lancement et mis en cache par le navigateur. Les scripts WebLLM, Transformers.js, ONNX Runtime et le binaire WASM sont hébergés dans `assets/vendor/`, avec leurs licences. Les poids du modèle sont téléchargés séparément ; ils ne sont ni hébergés ici ni vérifiés par une empreinte SharkGPT. Les questions restent dans le moteur local de l’appareil. Le site ne peut pas imposer un pourcentage précis d’utilisation du CPU, GPU ou RAM ; il réduit la charge avec de petits modèles, un contexte de 2 048 tokens, des réponses limitées à 128 tokens et une libération après cinq minutes d’inactivité.

Le mode visiteur du chat web affiche une limite locale de 1 000 tokens générés par jour et par navigateur. Le compteur est stocké localement, coordonné entre onglets compatibles et remis à zéro à minuit selon l’heure de l’appareil. Il peut être effacé ou modifié dans le navigateur : ce n’est pas une protection anti-contournement. Le quota de 5 000 tokens pour les comptes n’est pas actif. L’intégration Supabase exige un projet, ses paramètres et des fonctions serveur déployées ; tant que ces éléments ne sont pas configurés, aucun quota de compte n’est annoncé comme fonctionnel. L’application Windows n’applique pas ce quota web.

Le répertoire des codes d’erreur est produit par `scripts/build-error-catalog.mjs`. Il contient exactement 499 identifiants uniques de SG-001 à SG-499 dans `error-codes.json`, avec une version Markdown sous `docs/codes-erreur.md`. Seuls les codes raccordés à un gestionnaire actif sont marqués actifs ; les autres sont réservés.

La version affichée pour l’application Windows reste distincte et suit dynamiquement la dernière release GitHub. Le numéro de version bêta du site ne change pas avec les releases Windows.

Le site ne charge aucune police ni aucun outil de mesure d’audience. Il envoie une requête publique à l’API GitHub pour afficher la version Windows actuelle. La page applique une Content Security Policy restrictive, bloque les objets et cadres intégrés, limite les connexions aux hôtes utilisés par GitHub et Hugging Face, et n’envoie pas de référent. Le chargement de code depuis `esm.run` a été remplacé par des bibliothèques Web locales : le navigateur ne suit donc plus la redirection vers `cdn.jsdelivr.net` qui entrait en conflit avec la politique CSP. Les fichiers de configuration et du tokenizer du moteur WebGPU sont vérifiés par SHA-256 ; les poids des deux modèles ne le sont pas. GitHub Pages ne permet pas de régler depuis ce dépôt certains en-têtes HTTP de sécurité.

## Éditions demandées

Le mode léger BETA v1.1.1 N est l’assistant navigateur. SharkGPT Linux v1.0 est fourni en TAR.GZ portable x86_64 : il sert le chat local dans Chromium ou le navigateur par défaut, via un serveur limité à `127.0.0.1`. Il requiert Python 3.8+ et télécharge séparément les poids du modèle au premier démarrage. Il ne contient pas l’interface Windows, Ollama 9B, Roblox MCP, l’accès aux projets, les médias ou les comptes. Le script de test Linux se trouve dans `linux/tests/smoke_test.py`.

SharkGPT Windows v1.3.0 est publié comme paquet de mise à jour pour une installation existante. Il ne s’agit pas du kit complet de première installation. L’édition Web Advanced n’est pas publiée : Supabase n’est qu’un squelette de configuration et la connexion, la vérification e-mail, la récupération de mot de passe, le profil et les quotas synchronisés ne sont pas activés. Consulte `docs/editions.md` pour les capacités réelles et les prérequis restants.

Le bouton de téléchargement vise SharkGPT-update-x64.zip, le paquet de mise à jour d’une installation existante. Le kit complet d’installation initial n’est pas joint à la release.

## Vérification du repli WASM

`tests/wasm-smoke.html` lance une génération de texte avec le modèle ONNX/WASM sur processeur, sans passer par WebGPU. Ouvre cette page depuis un serveur local HTTPS ou `localhost` : le premier lancement télécharge environ 181 Mo de modèle depuis Hugging Face et utilise le processeur. Le résultat confirme l’exécution, pas la qualité d’une réponse complète.

## Rapport de tests

Les contrôles réellement effectués et les limites matérielles ou de configuration sont consignés dans [docs/TEST-REPORT-v1.3.0.md](docs/TEST-REPORT-v1.3.0.md).
