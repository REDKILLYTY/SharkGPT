# Changelog SharkGPT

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
