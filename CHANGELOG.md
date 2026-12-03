# Changelog SharkGPT

## Web BETA v1.1 N — candidat

- Remplacement des imports WebLLM distants par des bundles locaux pour supprimer la redirection `esm.run` vers jsDelivr qui était incompatible avec la CSP du site.
- Ajout de Transformers.js et ONNX Runtime Web locaux pour le repli WebAssembly CPU quand WebGPU est absent ou qu’un problème de démarrage GPU est reconnu.
- Épinglage de la révision du modèle SmolLM2 CPU, afin que le modèle ne change pas silencieusement entre deux chargements.
- Affichage de la consommation de tokens de sortie après chaque réponse ; une estimation est marquée avec `≈` lorsque le moteur ne fournit pas le compte exact.
- Ajout du catalogue consultable SG-001 à SG-499 et de la page des éditions, avec les fonctions indisponibles explicitement indiquées.
- Le quota visiteur de 1 000 tokens reste un compteur local modifiable dans le navigateur. Les comptes et le quota de 5 000 tokens ne sont pas actifs.

### Non inclus dans cette version

- Web Advanced avec authentification, e-mail, mot de passe, profil et quota synchronisé.
- Recherche approfondie multi-source, analyse d’image dans le navigateur, éditeur multi-fichiers, aperçu isolé et export ZIP.
- SharkGPT Linux et ses paquets d’installation.
- Une validation sur appareil physique iPhone/iPad ou Android.

## Windows v1.3.0 — candidat non publié

- Préparation du catalogue d’erreurs SG et branchement de diagnostics dans l’interface et le serveur local.
- Compilation x64 locale et vérification de l’archive de mise à jour terminées ; l’exécutable n’a pas encore été lancé pour un test d’interface.
- Aucun paquet Windows v1.3.0 n’est déclaré publié avant la validation d’exécution et la création d’une Release GitHub.

## Vérifications

Voir [le rapport de test v1.3.0](docs/TEST-REPORT-v1.3.0.md) pour les essais réalisés et les appareils ou services non disponibles.
