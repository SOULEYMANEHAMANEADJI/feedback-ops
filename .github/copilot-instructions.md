# Règles de développement pour Feedback Ops

## Backend (Django / DRF)
- Toujours utiliser les type hints Python (ex: def get_queryset(self) -> QuerySet[Feedback]:).
- Utiliser drf-spectacular pour la documentation Swagger. Chaque vue doit avoir un décorateur @extend_schema.
- Les serializers doivent hériter de ModelSerializer et définir explicitement les champs avec des labels.
- Ne jamais faire de logique métier dans les vues : utiliser les méthodes de modèle ou des services (services.py).
- Gérer les permissions via des classes custom (ex: IsOrganizationMember) et non des if request.user... dans le code.
- Pour l'import CSV : utiliser csv.DictReader dans une tâche Celery, avec un système de log pour les erreurs lignes par ligne.

## Frontend (Next.js / TypeScript / Tailwind)
- Utiliser l'App Router de Next.js.
- Ne jamais faire de fetch brut : centraliser les appels API dans un dossier lib/api.ts avec Axios (ou ky).
- Les composants doivent être de petits éléments composables dans le dossier components/ui.
- Gérer les états de chargement (Loading spinner) et d'erreur (Error boundary) pour CHAQUE appel API.

## Business / SaaS
- Chaque action créatrice (POST) doit vérifier le quota de l'organisation de l'utilisateur.
- Retourner les headers HTTP X-Plan-Limit et X-Plan-Usage dans les réponses API de liste.

## Structure du Projet
- Le projet doit utiliser une architecture modulaire. Les apps Django doivent être dans un dossier apps/ (ex: apps/feedbacks/, apps/accounts/).
- Créer un dossier apps/core/ pour les modèles partagés (ex: le Custom User Model) et les utilitaires.
- La logique métier complexe ne va JAMAIS dans views.py ou models.py, mais dans un fichier services.py au sein de l'app concernée.
## DevOps & Environnement
- Le projet doit être 100% Dockerisé (Dockerfile pour l'app, docker-compose.yml pour Postgres + Redis + App).
- Les variables d'environnement (clés secrètes, DB) doivent être gérées avec python-decouple et un fichier .env.
- Ne JAMAIS commit de fichier .env (il doit être dans .gitignore).
## Tests & Qualité
- Utiliser pytest et factory_boy pour les tests.
- Les tests doivent être dans un dossier tests/ à la racine de chaque app.
- Écrire des tests pour les serializers et les vues critiques (création de feedback, changement de statut).