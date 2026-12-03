## Web v1.2.0 N

Choix Qwen/Gemma, quota en pourcentage avec emplacement adapté au mobile, indicateur de saisie, images jointes ou collées, description visuelle locale et génération expérimentale WebGPU. Installation Windows complète v1.3.3 ajoutée. Voir docs/web-v1.2.0-N.md pour les vérifications et limites.

# Changelog SharkGPT

## Windows v1.3.3

- Sélecteur manuel pour quatre moteurs spécialisés : Qwen 3.5 9B pour le code, Gemma 3 4B pour la rédaction, SD-Turbo pour les images et Wan 2.1 pour la vidéo. Auto reste un choix de routage.
- Le menu de chaque moteur décrit son usage et le moteur choisi est affiché en bas à gauche.
- Remplacement des menus natifs par des menus décrits et navigables au clavier.
- Sons distincts selon les actions, avec une courte notification sonore à la fin d’une réponse.
- Collage direct d’une image avec Ctrl+V dans la zone de message.
- Versions Windows antérieures à v1.3.0 marquées obsolètes et bloquées à la fois dans l’historique et à la demande du serveur.

## Web BETA v1.1.1 N

- Réorganisation du chat léger en espace plein écran avec état du moteur, quota et confidentialité dans un panneau latéral.
- Sons de boutons différenciés et signal discret après une réponse terminée.
- Mise à jour des numéros de version et des références de cache du site.

## Web BETA v1.1 N

- Remplacement des imports WebLLM distants par des bundles locaux pour supprimer la redirection `esm.run` vers jsDelivr qui était incompatible avec la CSP du site.
- Ajout de Transformers.js et ONNX Runtime Web locaux pour le repli WebAssembly CPU quand WebGPU est absent ou qu’un problème de démarrage GPU est reconnu.
- Épinglage de la révision du modèle SmolLM2 CPU, afin que le modèle ne change pas silencieusement entre deux chargements.
- Affichage de la consommation de tokens de sortie après chaque réponse ; une estimation est marquée avec `≈` lorsque le moteur ne fournit pas le compte exact.
- Ajout du catalogue consultable SG-001 à SG-499 et de la page des éditions, avec les fonctions indisponibles explicitement indiquées.
- Le quota visiteur de 1 000 tokens reste un compteur local modifiable dans le navigateur. Les comptes et le quota de 5 000 tokens ne sont pas actifs.

### Non inclus dans cette version

- Web Advanced avec authentification, e-mail, mot de passe, profil et quota synchronisé.
- Recherche approfondie multi-source, analyse d’image dans le navigateur, éditeur multi-fichiers, aperçu isolé et export ZIP.
- L’édition Linux, publiée séparément en TAR.GZ portable.
- Une validation sur appareil physique iPhone/iPad ou Android.

## Windows v1.3.0

- Préparation du catalogue d’erreurs SG et branchement de diagnostics dans l’interface et le serveur local.
- Compilation x64 et contrôle du lancement de l’application et de son serveur local en mode de test.
- Publication du paquet de mise à jour x64 et de son manifeste SHA-256 ; le ZIP vise une installation Windows existante et n’inclut pas le kit complet de première installation.
- L’éditeur multi-fichiers avec aperçu et export ZIP reste indisponible.

## Linux v1.0 — portable léger

- Ajout d’un lanceur Python local, limité à `127.0.0.1`, avec un raccourci installable dans le menu utilisateur Linux.
- Publication d’un TAR.GZ x86_64 de 5,4 Mo, testé sur un runner Linux pour le chargement de la page, du moteur WASM local, la protection des chemins et l’arrêt du serveur.
- Cette édition reprend le chat textuel Web léger. Elle ne contient pas les fonctions Windows spécifiques ni de paquets AppImage, DEB ou RPM.

## Vérifications

Voir [le rapport de test v1.3.0](docs/TEST-REPORT-v1.3.0.md) pour les essais réalisés et les appareils ou services non disponibles.
