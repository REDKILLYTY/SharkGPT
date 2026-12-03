# Préparer l’authentification SharkGPT Web Advanced

Cette intégration n’est pas encore active sur le site. GitHub Pages ne peut pas exécuter les contrôles côté serveur requis pour les comptes et les quotas. Le dossier `supabase/` contient la migration SQL et une Edge Function qui vérifie la session, exige une adresse e-mail confirmée et réserve/règle le quota quotidien de 5 000 tokens.

## Avant de l’activer

1. Crée un projet Supabase et garde son identifiant de projet.
2. Déploie `supabase/migrations/20261203000100_secure_daily_quota.sql` avec la CLI Supabase.
3. Configure `SITE_ORIGIN=https://redkillyty.github.io`, l’URL du projet et le publishable/anon key dans l’environnement de la fonction `quota`.
4. Active la confirmation d’adresse e-mail et configure l’URL de retour GitHub Pages.
5. Configure un fournisseur SMTP si le quota du service d’e-mail intégré ne suffit pas.
6. Vérifie les quotas avec deux comptes de test et confirme que les conversations, images et projets restent dans le navigateur.

N’ajoute jamais une `service_role` ou une clé secrète Supabase dans GitHub Pages. Seul le publishable/anon key peut être public ; la fonction exige un jeton d’utilisateur et utilise les politiques Row Level Security.

Tant que le projet Supabase n’est pas créé et déployé, l’inscription, les e-mails de vérification, le quota synchronisé et le Web Advanced restent indisponibles. Le code du mode léger n’utilise pas ce service et son compteur local de 1 000 tokens peut être modifié dans le navigateur.
