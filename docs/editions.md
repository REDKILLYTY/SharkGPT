# Éditions SharkGPT — état au 3 décembre 2026

| Édition | Version demandée | État vérifié | Limites actuelles |
|---|---|---|---|
| Web léger | BETA v1.1 N | Chat local textuel; WebGPU avec repli Transformers.js/ONNX WebAssembly; quota visiteur local de 1 000 tokens/jour | Pas d’image, de recherche Web, d’éditeur de projet, de compte ni de quota anti-contournement |
| Windows | v1.3 | v1.3.0 est un candidat de mise à jour non publié; la dernière version publiée est celle de GitHub Releases | Explorateur de projet en lecture seule; pas d’espace de création multi-fichiers avec aperçu et export ZIP |
| Linux | v1.0 | Aucun paquet généré ou validé | Pas d’AppImage, DEB, RPM ou TAR.GZ; pas de test sur une distribution |
| Web Advanced | BETA v1.1 N | Non activé; aucun projet Supabase configuré | Pas d’inscription, de vérification e-mail, de récupération de mot de passe, de profil ni de quota partagé |

Le brouillon Supabase ne contient aucune clé secrète et ne rend pas les comptes actifs. Les modèles locaux s’exécutent dans le navigateur ou sur le PC : un quota calculé par le client peut être modifié, même si les réservations sont stockées côté serveur. Un service de compte ne peut donc pas promettre un quota inviolable pour une inférence entièrement locale.

La génération de code n’équivaut pas à une création d’application testée. Une sortie n’est pas déclarée fonctionnelle avant compilation ou exécution sur la plateforme visée.
