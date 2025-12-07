"""
Script pour créer des données de démonstration pour LegalDoc Suite
"""
from django.utils import timezone
from datetime import timedelta, date
from users.models import User
from documents.models import Client, Case, Document, DocumentPermission, AuditLog

# Récupérer l'utilisateur admin
admin = User.objects.get(username='admin')

# 1. Créer des clients
print("Création des clients...")

client1 = Client.objects.create(
    name="Jean Dupont",
    email="jean.dupont@email.com",
    phone="01 23 45 67 89",
    address="15 rue de la République, 75001 Paris",
    client_type="PARTICULIER",
    notes="Client régulier depuis 2020",
    created_by=admin
)

client2 = Client.objects.create(
    name="TechCorp SARL",
    email="contact@techcorp.fr",
    phone="01 98 76 54 32",
    address="42 avenue des Champs-Élysées, 75008 Paris",
    client_type="ENTREPRISE",
    company_registration="123 456 789 00012",
    notes="Société spécialisée dans le développement logiciel",
    created_by=admin
)

client3 = Client.objects.create(
    name="Association Les Amis du Droit",
    email="contact@amisdudroit.org",
    phone="01 11 22 33 44",
    address="8 boulevard Saint-Germain, 75005 Paris",
    client_type="ASSOCIATION",
    notes="Association à but non lucratif",
    created_by=admin
)

client4 = Client.objects.create(
    name="Marie Martin",
    email="marie.martin@email.com",
    phone="06 12 34 56 78",
    address="23 rue Victor Hugo, 69002 Lyon",
    client_type="PARTICULIER",
    notes="Nouveau client - divorce",
    created_by=admin
)

print(f"✓ {Client.objects.count()} clients créés")

# 2. Créer des dossiers
print("Création des dossiers...")

case1 = Case.objects.create(
    title="Litige commercial - Contrat de prestation",
    reference="DOS-2024-001",
    client=client2,
    description="Litige concernant un contrat de prestation de services non respecté",
    status="EN_COURS",
    opened_date=date.today() - timedelta(days=45),
    created_by=admin
)
case1.assigned_to.add(admin)

case2 = Case.objects.create(
    title="Divorce - Séparation de biens",
    reference="DOS-2024-002",
    client=client4,
    description="Procédure de divorce avec séparation de biens",
    status="OUVERT",
    opened_date=date.today() - timedelta(days=15),
    created_by=admin
)
case2.assigned_to.add(admin)

case3 = Case.objects.create(
    title="Succession - Testament contesté",
    reference="DOS-2024-003",
    client=client1,
    description="Contestation d'un testament par les héritiers",
    status="EN_COURS",
    opened_date=date.today() - timedelta(days=90),
    created_by=admin
)
case3.assigned_to.add(admin)

case4 = Case.objects.create(
    title="Statuts association - Modification",
    reference="DOS-2024-004",
    client=client3,
    description="Modification des statuts de l'association",
    status="CLOS",
    opened_date=date.today() - timedelta(days=120),
    closed_date=date.today() - timedelta(days=30),
    created_by=admin
)
case4.assigned_to.add(admin)

case5 = Case.objects.create(
    title="Contentieux locatif",
    reference="DOS-2024-005",
    client=client1,
    description="Litige avec le propriétaire concernant des travaux non effectués",
    status="SUSPENDU",
    opened_date=date.today() - timedelta(days=60),
    created_by=admin
)
case5.assigned_to.add(admin)

print(f"✓ {Case.objects.count()} dossiers créés")

# 3. Créer des utilisateurs supplémentaires
print("Création des utilisateurs...")

avocat1 = User.objects.create_user(
    username="sophie.bernard",
    email="sophie.bernard@legaldoc.com",
    password="Avocat123!",
    first_name="Sophie",
    last_name="Bernard",
    role="AVOCAT",
    phone="01 23 45 67 90",
    department="Droit des affaires"
)

avocat2 = User.objects.create_user(
    username="pierre.dubois",
    email="pierre.dubois@legaldoc.com",
    password="Avocat123!",
    first_name="Pierre",
    last_name="Dubois",
    role="AVOCAT",
    phone="01 23 45 67 91",
    department="Droit de la famille"
)

collaborateur = User.objects.create_user(
    username="julie.petit",
    email="julie.petit@legaldoc.com",
    password="Collab123!",
    first_name="Julie",
    last_name="Petit",
    role="COLLABORATEUR",
    phone="01 23 45 67 92",
    department="Support juridique"
)

secretaire = User.objects.create_user(
    username="marc.roux",
    email="marc.roux@legaldoc.com",
    password="Secret123!",
    first_name="Marc",
    last_name="Roux",
    role="SECRETAIRE",
    phone="01 23 45 67 93",
    department="Secrétariat"
)

stagiaire = User.objects.create_user(
    username="lea.moreau",
    email="lea.moreau@legaldoc.com",
    password="Stage123!",
    first_name="Léa",
    last_name="Moreau",
    role="STAGIAIRE",
    phone="01 23 45 67 94",
    department="Stage - Droit pénal"
)

print(f"✓ {User.objects.count()} utilisateurs au total")

# 4. Créer des entrées d'audit
print("Création des entrées d'audit...")

AuditLog.objects.create(
    user=admin,
    action="CREATE",
    client=client1,
    details="Création du client Jean Dupont",
    ip_address="192.168.1.100"
)

AuditLog.objects.create(
    user=admin,
    action="CREATE",
    case=case1,
    details="Création du dossier DOS-2024-001",
    ip_address="192.168.1.100"
)

AuditLog.objects.create(
    user=avocat1,
    action="VIEW",
    case=case1,
    details="Consultation du dossier DOS-2024-001",
    ip_address="192.168.1.101"
)

AuditLog.objects.create(
    user=admin,
    action="UPDATE",
    case=case4,
    details="Clôture du dossier DOS-2024-004",
    ip_address="192.168.1.100"
)

print(f"✓ {AuditLog.objects.count()} entrées d'audit créées")

print("\n" + "="*50)
print("DONNÉES DE DÉMONSTRATION CRÉÉES AVEC SUCCÈS!")
print("="*50)
print(f"\nRésumé:")
print(f"  - Clients: {Client.objects.count()}")
print(f"  - Dossiers: {Case.objects.count()}")
print(f"  - Utilisateurs: {User.objects.count()}")
print(f"  - Entrées d'audit: {AuditLog.objects.count()}")
print("\nUtilisateurs créés:")
print("  1. admin / Admin123! (Administrateur)")
print("  2. sophie.bernard / Avocat123! (Avocat - Droit des affaires)")
print("  3. pierre.dubois / Avocat123! (Avocat - Droit de la famille)")
print("  4. julie.petit / Collab123! (Collaborateur)")
print("  5. marc.roux / Secret123! (Secrétaire)")
print("  6. lea.moreau / Stage123! (Stagiaire)")
