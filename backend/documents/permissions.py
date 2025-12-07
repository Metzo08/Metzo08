"""
Permissions personnalisées pour l'API de gestion documentaire.
"""
from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permission personnalisée pour autoriser uniquement les admins à modifier.
    """

    def has_permission(self, request, view):
        # Lecture autorisée pour tous les utilisateurs authentifiés
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated

        # Écriture uniquement pour les admins
        return request.user and request.user.is_authenticated and request.user.is_admin


class CanDeleteDocuments(permissions.BasePermission):
    """
    Permission pour supprimer des documents (admin et avocats uniquement).
    """

    def has_permission(self, request, view):
        if request.method == 'DELETE':
            return request.user and request.user.is_authenticated and request.user.can_delete_documents
        return True


class HasDocumentPermission(permissions.BasePermission):
    """
    Vérifie si l'utilisateur a les permissions sur un document spécifique.
    """

    def has_object_permission(self, request, view, obj):
        # Les admins ont tous les droits
        if request.user.is_admin:
            return True

        # L'uploader a tous les droits
        if hasattr(obj, 'uploaded_by') and obj.uploaded_by == request.user:
            return True

        # Les clients ne peuvent voir que leurs propres dossiers/documents
        if request.user.is_client:
            # Si c'est un document
            if hasattr(obj, 'case'):
                return obj.case.client.email == request.user.email
            # Si c'est un dossier
            if hasattr(obj, 'client'):
                return obj.client.email == request.user.email

        # Vérifier les permissions spécifiques
        from .models import DocumentPermission

        if hasattr(obj, 'permissions'):
            # C'est un document
            document = obj
        elif hasattr(obj, 'document'):
            # C'est une permission ou autre objet lié
            document = obj.document
        else:
            return False

        try:
            perm = DocumentPermission.objects.get(document=document, user=request.user)

            if request.method in permissions.SAFE_METHODS:
                return perm.permission_level in ['READ', 'WRITE', 'DELETE', 'ADMIN']
            elif request.method in ['PUT', 'PATCH']:
                return perm.permission_level in ['WRITE', 'DELETE', 'ADMIN']
            elif request.method == 'DELETE':
                return perm.permission_level in ['DELETE', 'ADMIN']

        except DocumentPermission.DoesNotExist:
            return False

        return False
