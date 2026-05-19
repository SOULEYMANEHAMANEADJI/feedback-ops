from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from apps.feedbacks.models import Account, Feedback

User = get_user_model()


class Command(BaseCommand):
    help = "Seed the database with test data"

    def handle(self, *args, **options):
        self.stdout.write("Creating users and accounts...")

        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@feedbackops.com",
                "is_superuser": True,
                "is_staff": True,
            },
        )
        if created:
            admin_user.set_password("admin123")
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("  Created admin user (admin / admin123)"))

        user1, created = User.objects.get_or_create(
            username="john_doe",
            defaults={
                "email": "john@example.com",
                "is_superuser": False,
            },
        )
        if created:
            user1.set_password("password123")
            user1.save()

        user2, created = User.objects.get_or_create(
            username="jane_smith",
            defaults={
                "email": "jane@example.com",
                "is_superuser": False,
            },
        )
        if created:
            user2.set_password("password123")
            user2.save()

        account1, created = Account.objects.get_or_create(
            name="John's Company",
            slug="john-company",
            defaults={"owner": user1, "plan": Account.PlanChoices.FREE},
        )

        account2, created = Account.objects.get_or_create(
            name="Jane's Startup",
            slug="jane-startup",
            defaults={"owner": user2, "plan": Account.PlanChoices.PRO},
        )

        self.stdout.write(self.style.SUCCESS("  Created accounts"))

        feedbacks_data = [
            {
                "account": account1,
                "title": "Ajouter un thème sombre",
                "description": "Les utilisateurs demanderaient probablement un mode sombre pour l'interface.",
                "status": Feedback.StatusChoices.NEW,
                "priority_score": 5,
            },
            {
                "account": account1,
                "title": "Améliorer la vitesse de chargement",
                "description": "La page des feedbacks met trop de temps à charger avec beaucoup de données.",
                "status": Feedback.StatusChoices.IN_REVIEW,
                "priority_score": 8,
            },
            {
                "account": account1,
                "title": "Ajouter l'export PDF",
                "description": "Permettre aux utilisateurs d'exporter leurs feedbacks en PDF.",
                "status": Feedback.StatusChoices.ACCEPTED,
                "priority_score": 3,
            },
            {
                "account": account1,
                "title": "Correction du bug de connexion",
                "description": "Parfois la connexion échoue sans message d'erreur clair.",
                "status": Feedback.StatusChoices.REJECTED,
                "priority_score": 7,
            },
            {
                "account": account1,
                "title": "Intégration avec Slack",
                "description": "Notifier automatiquement une équipe Slack quand un nouveau feedback arrive.",
                "status": Feedback.StatusChoices.NEW,
                "priority_score": 4,
            },
            {
                "account": account1,
                "title": "Statistiques avancées",
                "description": "Ajouter des graphiques et des métriques pour suivre les tendances.",
                "status": Feedback.StatusChoices.IN_REVIEW,
                "priority_score": 6,
            },
            {
                "account": account2,
                "title": "Support mobile",
                "description": "L'interface devrait être responsive sur mobile.",
                "status": Feedback.StatusChoices.NEW,
                "priority_score": 9,
            },
            {
                "account": account2,
                "title": "Authentification SSO",
                "description": "Support pour Google Workspace et Microsoft SSO.",
                "status": Feedback.StatusChoices.ACCEPTED,
                "priority_score": 8,
            },
            {
                "account": account2,
                "title": "Améliorer l'UX du formulaire",
                "description": "Rendre le formulaire de création de feedback plus intuitif.",
                "status": Feedback.StatusChoices.IN_REVIEW,
                "priority_score": 5,
            },
        ]

        for fb_data in feedbacks_data:
            Feedback.objects.get_or_create(
                title=fb_data["title"],
                defaults=fb_data,
            )

        self.stdout.write(self.style.SUCCESS(f"  Created {len(feedbacks_data)} feedbacks"))
        self.stdout.write(self.style.SUCCESS("\n✅ Database seeded successfully!"))
        self.stdout.write("\nTest accounts:")
        self.stdout.write("  - Admin: admin / admin123")
        self.stdout.write("  - User:  john_doe / password123")
        self.stdout.write("  - User:  jane_smith / password123")