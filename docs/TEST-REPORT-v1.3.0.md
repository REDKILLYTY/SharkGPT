# Rapport de vérification SharkGPT — 3 décembre 2026

Ce rapport sépare les vérifications faites des plateformes et fonctions qui n’ont pas pu être validées. Il ne constitue pas une certification de parité entre les éditions.

## Essais réalisés

| Partie | Résultat observé | Portée |
|---|---|---|
| Scripts JavaScript du site et de l’application Windows | `node --check` réussi sur les fichiers modifiés | Contrôle de syntaxe uniquement |
| Pages HTML et chargement des scripts | Les pages d’accueil, assistant, éditions, codes d’erreur et test WASM contiennent une CSP et aucun `<script src="https://…">` | Audit statique ; ne valide pas tous les navigateurs |
| Chat WebGPU local | Sur le PC Windows de développement, le modèle Qwen quantifié a chargé dans le navigateur local et a produit une réponse ; le compteur a affiché 24 tokens | Un appareil et un navigateur ; la qualité de réponse reste limitée par le petit modèle |
| Repli ONNX/WebAssembly | La page de test dédiée a chargé la révision épinglée de SmolLM2 135M et a généré du texte sur CPU | Prouve l’exécution du chemin WASM, pas sa vitesse ou sa qualité sur iPhone |
| Catalogue SG | Génération et contrôle de 499 entrées uniques, SG-001 à SG-499 ; 18 actives, 481 réservées ; champs requis présents | Les codes réservés ne sont pas émis par l’application |
| Classification Windows des erreurs | Sept cas vérifiés : CORS, CSP, manifeste, chemin, quota, MCP Roblox et erreur inconnue | Vérification du classificateur, pas de tests exhaustifs du serveur |
| Application Windows x64 | Compilation réussie ; démarrage en mode de test avec fenêtre `SharkGPT · Test v1.3.0` et serveur local `/api/status` répondant `app=SharkGPT` | Le serveur était encore en démarrage du modèle lors de la fermeture du test ; la génération depuis l’interface Windows n’a pas été validée |
| Paquet Windows v1.3.0 | ZIP relu : 54 fichiers, version 1.3.0, catalogue de 499 entrées ; exécutable embarqué identique au binaire compilé ; manifeste `required=false`; SHA-256 `43e43d6a13365f4f03caac51f8b786e569d1c28582d56822a0632f8459cb197c` | Paquet de mise à jour pour une installation existante, pas le kit de première installation |
| Linux portable v1.0 | GitHub Actions Ubuntu a construit l’archive et passé le smoke test : page locale, fichier WASM, heartbeat, blocage de traversée de chemin, fermeture du serveur et permissions exécutables du lanceur | Test logiciel sur runner Linux ; aucune certification de distribution ou de pilote GPU |
| Sauvegarde préalable | Archive locale créée avant les changements dans le dossier `outputs` à côté du dépôt | Sauvegarde du dépôt Web ; elle n’est pas incluse dans le dépôt GitHub |

## Non vérifié ou non disponible

- Aucun iPhone/iPad physique n’était disponible ; Safari iOS et son comportement réel de téléchargement, cache et mémoire ne sont pas certifiés.
- Android n’a pas été testé sur appareil réel.
- La génération IA n’a pas été attendue jusqu’à l’état prêt dans le test de l’application Windows ; le test a confirmé le lancement et l’API locale uniquement.
- Linux est livré uniquement en TAR.GZ portable x86_64. AppImage, DEB et RPM ne sont pas fournis. Le smoke test n’a pas été exécuté sur des machines physiques Ubuntu, Debian, Mint, Fedora ou Arch.
- Aucun projet Supabase n’est configuré : inscription, vérification e-mail, récupération de mot de passe, profil et quotas serveur ne sont pas actifs. Le code SQL et la fonction Edge restent un squelette non déployé.
- Le quota Web visiteur est gardé par le navigateur et peut être modifié ou effacé. Il n’est pas une limite anti-contournement. Le quota connecté de 5 000 tokens n’est pas actif.
- L’analyse d’images, la recherche Internet approfondie, l’espace éditeur multi-fichiers, l’aperçu isolé et l’export ZIP ne sont pas disponibles dans ces éditions.
- Aucun test de performance ou de consommation maximale CPU/GPU/RAM n’a été fait ; le navigateur ne permet pas de garantir un plafond fixe.
- Les poids des modèles téléchargés depuis Hugging Face ne sont pas vérifiés par un hash propre à SharkGPT. La révision du modèle CPU est épinglée, mais la première installation nécessite Internet et environ 181 Mo de poids, en plus des ressources du moteur.

## Décision de publication

Le mode Web léger BETA v1.1 N a passé une inférence locale. Windows v1.3.0 a passé la compilation, un démarrage et le contrôle du paquet ; son moteur était encore en démarrage pendant le test de l’interface. Linux v1.0 a passé le smoke test du lanceur sur un runner Ubuntu et est distribué comme édition légère. Web Advanced reste non activé ; les fonctions absentes ne sont pas présentées comme disponibles. La sauvegarde du dépôt permet de restaurer les fichiers Web antérieurs.
