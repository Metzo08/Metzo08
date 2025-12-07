from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status
from .models import Client, Case, Document, Tag, Deadline

User = get_user_model()

class BaseTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpassword',
            first_name='Test',
            last_name='User',
            role=User.Role.AVOCAT
        )
        self.client_user = User.objects.create_user(
            username='clientuser',
            password='clientpassword',
            first_name='Client',
            last_name='User',
            email='client@test.com',
            role=User.Role.CLIENT
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

        self.test_client = Client.objects.create(
            name="Test Client",
            email="client@test.com",
            created_by=self.user
        )

        self.test_case = Case.objects.create(
            title="Test Case",
            reference="REF-001",
            client=self.test_client,
            opened_date="2024-01-01",
            created_by=self.user
        )

class ClientTests(BaseTestCase):
    def test_create_client(self):
        data = {
            "name": "New Client",
            "email": "new@client.com",
            "client_type": "PARTICULIER"
        }
        response = self.client.post('/api/clients/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Client.objects.count(), 2)
        self.assertEqual(Client.objects.get(id=response.data['id']).created_by, self.user)

    def test_list_clients(self):
        response = self.client.get('/api/clients/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

class CaseTests(BaseTestCase):
    def test_create_case(self):
        data = {
            "title": "New Case",
            "reference": "REF-002",
            "client": self.test_client.id,
            "opened_date": "2024-02-01"
        }
        response = self.client.post('/api/cases/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Case.objects.count(), 2)

class DocumentTests(BaseTestCase):
    def test_upload_document_success(self):
        file = SimpleUploadedFile("test.txt", b"content", content_type="text/plain")
        data = {
            "title": "Test Doc",
            "case": self.test_case.id,
            "document_type": "AUTRE",
            "file": file
        }
        response = self.client.post('/api/documents/', data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Document.objects.count(), 1)

    def test_upload_document_size_limit(self):
        # Create a large file > 5MB
        large_content = b"x" * (5 * 1024 * 1024 + 1)
        file = SimpleUploadedFile("large.pdf", large_content, content_type="application/pdf")
        data = {
            "title": "Large Doc",
            "case": self.test_case.id,
            "document_type": "AUTRE",
            "file": file
        }
        response = self.client.post('/api/documents/', data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('trop volumineux', str(response.data))

    def test_upload_document_invalid_extension(self):
        file = SimpleUploadedFile("test.exe", b"content", content_type="application/x-msdownload")
        data = {
            "title": "Invalid Doc",
            "case": self.test_case.id,
            "document_type": "AUTRE",
            "file": file
        }
        response = self.client.post('/api/documents/', data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('non autorisé', str(response.data))

class ClientUserTests(BaseTestCase):
    def setUp(self):
        super().setUp()
        self.client_client = APIClient()
        self.client_client.force_authenticate(user=self.client_user)

    def test_client_can_view_own_case(self):
        # Client user email matches Test Client email
        response = self.client_client.get(f'/api/cases/{self.test_case.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_client_cannot_view_others_case(self):
        # Create another client and case
        other_client = Client.objects.create(name="Other Client", email="other@test.com")
        other_case = Case.objects.create(
            title="Other Case",
            reference="REF-OTHER",
            client=other_client,
            opened_date="2024-01-01",
            created_by=self.user
        )

        response = self.client_client.get(f'/api/cases/{other_case.id}/')
        # Should be 404 because queryset filtering hides it
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_client_upload_file(self):
        file = SimpleUploadedFile("client_doc.pdf", b"content", content_type="application/pdf")
        data = {
            "title": "Client Upload",
            "case": self.test_case.id,
            "document_type": "PIECE",
            "file": file
        }
        response = self.client_client.post('/api/documents/', data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Document.objects.filter(title="Client Upload").count(), 1)

class OCRTests(TestCase):
    def test_extract_from_text(self):
        from .ocr import OCRProcessor
        import tempfile
        import os

        processor = OCRProcessor()

        # Create a temporary text file
        with tempfile.NamedTemporaryFile(mode='w+', delete=False, suffix='.txt') as tmp:
            tmp.write("Hello World")
            tmp_path = tmp.name

        try:
            text, error = processor.extract_from_text(tmp_path)
            self.assertEqual(text, "Hello World")
            self.assertEqual(error, "")
        finally:
            os.remove(tmp_path)
