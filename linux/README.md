# SharkGPT Linux v1.0 — édition portable

Cette édition ouvre l’assistant local SharkGPT Web BETA v1.1.1 N dans une fenêtre d’application Chromium lorsqu’il est installé, ou dans le navigateur par défaut. Elle sert les fichiers uniquement sur `127.0.0.1` et n’expose pas de serveur sur le réseau.

## Installation

1. Extrais `SharkGPT-Linux-v1.0-x86_64.tar.gz` dans ton dossier personnel.
2. Ouvre le dossier extrait et lance `Installer-Linux.sh`. L’installation reste dans ton compte Linux et crée un raccourci dans le menu des applications.
3. Lance **SharkGPT Linux** depuis le menu.

Pour lancer la version portable sans l’installer, exécute `./Lancer-SharkGPT.sh` depuis le dossier extrait. Si ton gestionnaire de fichiers bloque les scripts, lance `chmod +x Lancer-SharkGPT.sh Installer-Linux.sh`, puis réessaie.

## Prérequis et fonctionnement

- Linux x86_64, Python 3.8 ou plus récent, et un navigateur Chromium compatible ou un navigateur par défaut.
- Une connexion Internet est nécessaire au premier démarrage pour télécharger les poids du modèle CPU, environ 181 Mo. Les poids sont ensuite conservés par le cache du navigateur.
- L’inférence s’exécute dans le navigateur sur l’appareil : WebGPU si disponible, sinon WebAssembly sur le processeur. Le repli WASM est plus lent et nécessite plus de mémoire.
- Les conversations et le quota de 1 000 tokens restent dans le stockage local du navigateur. Le compteur peut être effacé ou modifié. Les comptes et le quota connecté de 5 000 tokens ne sont pas disponibles.
- Fermer l’onglet ou la fenêtre SharkGPT arrête le serveur local. Si le navigateur est fermé de force, le serveur s’arrête automatiquement après 15 minutes sans activité.

## Limites de cette édition

Linux v1.0 fournit le chat textuel léger. Elle ne contient pas l’interface Windows native, le moteur Ollama 9B, l’accès aux dossiers de jeu, Roblox Studio MCP, la génération d’images/vidéos/voix, les comptes synchronisés, la recherche Web approfondie ou un éditeur multi-fichiers. Elle n’est pas présentée comme équivalente à SharkGPT Windows.

Seul le format portable TAR.GZ est fourni dans cette première édition. AppImage, DEB et RPM demandent un environnement Linux de construction et des tests sur les distributions concernées.
