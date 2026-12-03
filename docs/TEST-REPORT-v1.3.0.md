# Rapport de vérification SharkGPT — 3 décembre 2026

Ce rapport sépare les vérifications faites des plateformes et fonctions qui n’ont pas pu être validées. Il ne constitue pas une certification de publication des quatre éditions.

## Essais réalisés

| Partie | Résultat observé | Portée |
|---|---|---|
| Scripts JavaScript du site et de l’application Windows | `node --check` réussi sur les fichiers modifiés | Contrôle de syntaxe uniquement |
| Pages HTML et chargement des scripts | Les pages d’accueil, assistant, éditions, codes d’erreur et test WASM contiennent une CSP et aucun `<script src="https://…">` | Audit statique ; ne valide pas tous les navigateurs |
| Chat WebGPU local | Sur le PC Windows de développement, le modèle Qwen quantifié a chargé dans le navigateur local et a produit une réponse ; le compteur a affiché 24 tokens | Un appareil et un navigateur ; la qualité de réponse reste limitée par le petit modèle |
| Repli ONNX/WebAssembly | La page de test dédiée a chargé la révision épinglée de SmolLM2 135M et a généré du texte sur CPU | Prouve l’exécution du chemin WASM, pas sa vitesse ou sa qualité sur iPhone |
| Catalogue SG | Génération et contrôle de 499 entrées uniques, SG-001 à SG-499 ; 18 actives, 481 réservées ; champs requis présents | Les codes réservés ne sont pas émis par l’application |
| Classification Windows des erreurs | Sept cas vérifiés : CORS, CSP, manifeste, chemin, quota, MCP Roblox et erreur inconnue | Vérification du classificateur, pas de tests exhaustifs du serveur |
| Paquet Windows x64 | ZIP relu : 54 fichiers, version 1.3.0, exécutable présent, catalogue de 499 entrées ; SHA-256 `3ac66d6aa53c57b24c547240a7dc3aa130539955a808cdee4b59a46b099cbf4c` | Le nouvel exécutable n’a pas été lancé ; ce n’est pas une release publiée |
| Sauvegarde préalable | Archive locale créée avant les changements dans le dossier `outputs` à côté du dépôt | Sauvegarde du dépôt Web ; elle n’est pas incluse dans le dépôt GitHub |

## Non vérifié ou non disponible

- Aucun iPhone/iPad physique n’était disponible ; Safari iOS et son comportement réel de téléchargement, cache et mémoire ne sont pas certifiés.
- Android n’a pas été testé sur appareil réel.
- L’exécutable Windows 1.3.0 candidat n’a pas été lancé pour valider l’interface et le démarrage de bout en bout.
- Aucun paquet Linux AppImage, DEB, RPM ou TAR.GZ n’a été construit ou testé.
- Aucun projet Supabase n’est configuré : inscription, vérification e-mail, récupération de mot de passe, profil et quotas serveur ne sont pas actifs. Le code SQL et la fonction Edge restent un squelette non déployé.
- Le quota Web visiteur est gardé par le navigateur et peut être modifié ou effacé. Il n’est pas une limite anti-contournement. Le quota connecté de 5 000 tokens n’est pas actif.
- L’analyse d’images, la recherche Internet approfondie, l’espace éditeur multi-fichiers, l’aperçu isolé et l’export ZIP ne sont pas disponibles dans ces éditions.
- Aucun test de performance ou de consommation maximale CPU/GPU/RAM n’a été fait ; le navigateur ne permet pas de garantir un plafond fixe.
- Les poids des modèles téléchargés depuis Hugging Face ne sont pas vérifiés par un hash propre à SharkGPT. La révision du modèle CPU est épinglée, mais la première installation nécessite Internet et environ 181 Mo de poids, en plus des ressources du moteur.

## Décision de publication

Seul le mode Web léger BETA v1.1 N a passé un essai d’inférence local sur le PC de développement. Windows v1.3.0 reste un candidat non publié. Web Advanced et Linux ne sont pas publiables comme éditions fonctionnelles dans leur état présent. La sauvegarde du dépôt permet de restaurer les fichiers Web antérieurs.
