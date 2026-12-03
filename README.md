# Site de SharkGPT

Site statique en français, publié avec GitHub Pages :

https://REDKILLYTY.github.io/SharkGPT/

## Modifier le site

- index.html contient les sections et les textes.
- assistant.html est la page dédiée au chat navigateur en grand format, avec la saisie en bas de fenêtre.
- styles.css contient le thème sombre et la mise en page responsive.
- app.js ouvre le menu mobile et lit la dernière release publiée sur GitHub pour afficher sa version et ses liens.
- assets/shark-mark.png est le logo SharkGPT.

Le chat du navigateur est une version distincte, **BETA v1.0.3 N**. Il s’ouvre sur `assistant.html` en plein écran, utilise WebLLM et le modèle léger Qwen2.5 0.5B quantifié en WebGPU. Le modèle compatible se sélectionne et démarre automatiquement à l’ouverture de la page, puis reste en cache du navigateur. Les questions ne sont pas envoyées à l’API de SharkGPT, mais le premier chargement télécharge le moteur et le modèle depuis leurs hébergeurs. Le site ne peut pas imposer un pourcentage précis d’utilisation du GPU ou de la RAM ; il réduit la charge avec un petit modèle, un contexte de 2 048 tokens, des réponses limitées à 128 tokens et une libération après cinq minutes d’inactivité.

Le mode visiteur du chat web limite à 1 000 tokens générés par jour et par navigateur. Le compteur est stocké localement, coordonné entre onglets compatibles et remis à zéro à minuit selon l’heure de l’appareil. Il peut être effacé ou modifié dans le navigateur : ce n’est donc pas une protection anti-contournement. Le quota sécurisé de 5 000 tokens pour les comptes demande un service d’authentification et un compteur côté serveur ; ce dépôt GitHub Pages n’en possède pas encore. L’application Windows n’applique pas ce quota web.

La version affichée pour l’application Windows reste distincte et suit la dernière release GitHub (v1.2.9 actuellement). Le numéro de version bêta du site ne change pas avec les releases Windows.

Le site ne charge aucune police ni aucun outil de mesure d’audience. Il envoie une requête publique à l’API GitHub pour afficher la version Windows actuelle. La page applique une Content Security Policy restrictive, bloque les objets et cadres intégrés, limite les connexions aux hôtes utilisés par GitHub et WebLLM, et n’envoie pas de référent. WebLLM est épinglé à une version précise. Des empreintes SHA-256 vérifient la configuration, le module WASM et les fichiers de tokenizer du modèle ; les poids du modèle ne sont pas couverts. GitHub Pages ne permet pas de régler depuis ce dépôt certains en-têtes HTTP de sécurité.

Le bouton de téléchargement vise SharkGPT-update-x64.zip, le paquet de mise à jour d’une installation existante. Le kit complet d’installation initial n’est pas joint à la release.
