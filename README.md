# Site de SharkGPT

Site statique en français, publié avec GitHub Pages :

https://REDKILLYTY.github.io/SharkGPT/

## Modifier le site

- index.html contient les sections et les textes.
- assistant.html est la page dédiée au chat navigateur en grand format, avec la saisie en bas de fenêtre.
- styles.css contient le thème sombre et la mise en page responsive.
- app.js ouvre le menu mobile et lit la dernière release publiée sur GitHub pour afficher sa version et ses liens.
- assets/shark-mark.png est le logo SharkGPT.

Le chat du navigateur est une version distincte, **BETA v1.0.2 N**. Il s’ouvre sur `assistant.html` en plein écran, utilise WebLLM et le modèle léger Qwen2.5 0.5B quantifié en WebGPU. Le modèle est chargé seulement lorsque le visiteur clique sur « Charger le modèle », puis mis en cache par le navigateur. Les questions ne sont pas envoyées à l’API de SharkGPT, mais le premier chargement télécharge les fichiers du moteur et du modèle depuis leurs hébergeurs. Le site ne peut pas imposer un pourcentage précis d’utilisation du GPU ou de la RAM ; il réduit la charge avec un petit modèle, un contexte de 2 048 tokens, des réponses limitées à 128 tokens et une libération après cinq minutes d’inactivité.

Le chat web limite à 10 000 les tokens générés par jour et par navigateur. Le compteur est stocké localement, remis à zéro à minuit selon l’heure de l’appareil, et peut être effacé avec les données du site. L’application Windows n’applique pas ce quota web ; sa vitesse reste liée au PC.

La version affichée pour l’application Windows reste distincte et suit la dernière release GitHub (v1.2.9 actuellement). Le numéro de version bêta du site ne change pas avec les releases Windows.

Le site ne charge aucune police ni aucun outil de mesure d’audience. Au chargement, il interroge l’API publique des releases GitHub pour afficher la version actuelle. WebLLM et les fichiers du modèle ne sont demandés qu’après le clic sur « Charger le modèle ».

Le bouton de téléchargement vise SharkGPT-update-x64.zip, le paquet de mise à jour d’une installation existante. Le kit complet d’installation initial n’est pas joint à la release.
