# Sécurité SharkGPT Web

## Signaler un problème

Signale les failles de façon privée avec les [Security Advisories de GitHub](https://github.com/REDKILLYTY/SharkGPT/security/advisories/new). Évite de publier des détails exploitables avant qu’un correctif soit disponible.

## Portée et limites

- La bêta Web est un site statique GitHub Pages : elle n’a pas de serveur de comptes, de connexion ni de quota vérifié côté serveur.
- Le quota visiteur est enregistré dans le stockage du navigateur. Il peut être effacé ou modifié et ne constitue pas une protection contre les abus.
- Les questions et réponses du chat local ne sont pas envoyées à un serveur SharkGPT. Le navigateur télécharge toutefois le moteur WebLLM et les fichiers du modèle depuis leurs hébergeurs tiers.
- Le site vérifie les empreintes SHA-256 du fichier de configuration, du module WASM et des fichiers de tokenizer des deux variantes Qwen. Les poids du modèle ne sont pas couverts par cette vérification dans cette bêta.

La Content Security Policy réduit les origines pouvant exécuter des scripts ou fournir des données. Elle ne remplace pas les en-têtes HTTP de sécurité, que l’hébergement GitHub Pages ne permet pas de configurer depuis ce dépôt.

Ne saisis pas de mot de passe, de clé API ni d’informations privées dans le chat de cette bêta.
