# Éditions SharkGPT — état au 3 décembre 2026

| Édition | Version demandée | État vérifié | Limites actuelles |
|---|---|---|---|
| Web léger | BETA v1.1.1 N | Chat local textuel; WebGPU avec repli Transformers.js/ONNX WebAssembly; quota visiteur local de 1 000 tokens/jour | Pas d’image, de recherche Web, d’éditeur de projet, de compte ni de quota anti-contournement |
| Windows | v1.3 | v1.3.0 est publié comme paquet de mise à jour x64 pour une installation existante | Le ZIP de mise à jour n’inclut pas les moteurs ni le kit complet de première installation; explorateur en lecture seule, sans éditeur multi-fichiers ni export ZIP |
| Linux | v1.0 | TAR.GZ portable x86_64 publié; test de démarrage et de sécurité local dans GitHub Actions | Mode léger textuel dans Chromium/navigateur; Python 3.8+; aucun test GPU physique par distribution; pas d’Ollama 9B, MCP Roblox, fichiers de projet, images, voix, vidéo, comptes ou éditeur multi-fichiers |
| Web Advanced | BETA v1.1.1 N | Non activé; aucun projet Supabase configuré | Pas d’inscription, de vérification e-mail, de récupération de mot de passe, de profil ni de quota partagé |

Le brouillon Supabase ne contient aucune clé secrète et ne rend pas les comptes actifs. Les modèles locaux s’exécutent dans le navigateur ou sur le PC : un quota calculé par le client peut être modifié, même si les réservations sont stockées côté serveur. Un service de compte ne peut donc pas promettre un quota inviolable pour une inférence entièrement locale.

Linux v1.0 est un lanceur portable qui sert les fichiers du mode Web léger sur l’interface de bouclage `127.0.0.1`. Il n’émule pas les fonctions natives de l’édition Windows. Le poids principal du modèle CPU (environ 181 Mo) est téléchargé séparément lors de la première utilisation.

La génération de code n’équivaut pas à une création d’application testée. Une sortie n’est pas déclarée fonctionnelle avant compilation ou exécution sur la plateforme visée.
