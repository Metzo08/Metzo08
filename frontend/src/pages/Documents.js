import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Chip,
    CircularProgress
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    Download as DownloadIcon,
    Visibility as ViewIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { documentsAPI, casesAPI } from '../services/api';

function Documents() {
    const [documents, setDocuments] = useState([]);
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        case: '',
        document_type: 'AUTRE',
        is_confidential: true,
        tags: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [docsRes, casesRes] = await Promise.all([
                documentsAPI.getAll(),
                casesAPI.getAll()
            ]);
            setDocuments(docsRes.data.results || docsRes.data);
            setCases(casesRes.data.results || casesRes.data);
        } catch (error) {
            console.error('Erreur chargement:', error);
        } finally {
            setLoading(false);
        }
    };

    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            setUploadFile(acceptedFiles[0]);
            setFormData({ ...formData, title: acceptedFiles[0].name });
        }
    }, [formData]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false
    });

    const handleOpenDialog = () => {
        setUploadFile(null);
        setFormData({
            title: '',
            description: '',
            case: '',
            document_type: 'AUTRE',
            is_confidential: true,
            tags: ''
        });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
    };

    const handleSubmit = async () => {
        if (!uploadFile || !formData.case) {
            alert('Veuillez sélectionner un fichier et un dossier');
            return;
        }

        const data = new FormData();
        data.append('file', uploadFile);
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('case', formData.case);
        data.append('document_type', formData.document_type);
        data.append('is_confidential', formData.is_confidential);
        data.append('tags', formData.tags);

        try {
            await documentsAPI.upload(data);
            loadData();
            handleCloseDialog();
        } catch (error) {
            console.error('Erreur upload document:', error);
        }
    };

    const handleDownload = async (doc) => {
        try {
            const response = await documentsAPI.download(doc.id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', doc.file_name);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Erreur téléchargement:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
            try {
                await documentsAPI.delete(id);
                loadData();
            } catch (error) {
                console.error('Erreur suppression:', error);
            }
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 octets';
        const k = 1024;
        const sizes = ['octets', 'Ko', 'Mo', 'Go'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Documents
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<UploadIcon />}
                    onClick={handleOpenDialog}
                >
                    Uploader un document
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Titre</TableCell>
                            <TableCell>Dossier</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Taille</TableCell>
                            <TableCell>OCR</TableCell>
                            <TableCell>Date d'ajout</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {documents.map((doc) => (
                            <TableRow key={doc.id}>
                                <TableCell sx={{ fontWeight: 500 }}>{doc.title}</TableCell>
                                <TableCell>
                                    <Typography variant="body2">{doc.case_title}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {doc.client_name}
                                    </Typography>
                                </TableCell>
                                <TableCell>{doc.document_type}</TableCell>
                                <TableCell>{formatFileSize(doc.file_size)}</TableCell>
                                <TableCell>
                                    {doc.ocr_processed ? (
                                        <Chip label="Traité" color="success" size="small" />
                                    ) : (
                                        <Chip label="En attente" color="warning" size="small" />
                                    )}
                                </TableCell>
                                <TableCell>
                                    {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton size="small" onClick={() => handleDownload(doc)}>
                                        <DownloadIcon />
                                    </IconButton>
                                    <IconButton size="small" onClick={() => handleDelete(doc.id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialog d'upload */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Uploader un document</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Zone de dropzone */}
                        <Paper
                            {...getRootProps()}
                            sx={{
                                p: 4,
                                textAlign: 'center',
                                border: '2px dashed',
                                borderColor: isDragActive ? 'primary.main' : 'divider',
                                bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                                cursor: 'pointer',
                                '&:hover': { bgcolor: 'action.hover' }
                            }}
                        >
                            <input {...getInputProps()} />
                            <UploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                            {uploadFile ? (
                                <Typography>{uploadFile.name}</Typography>
                            ) : (
                                <Typography>
                                    {isDragActive
                                        ? 'Déposez le fichier ici...'
                                        : 'Glissez-déposez un fichier ou cliquez pour sélectionner'}
                                </Typography>
                            )}
                        </Paper>

                        <TextField
                            label="Titre"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Dossier"
                            select
                            value={formData.case}
                            onChange={(e) => setFormData({ ...formData, case: e.target.value })}
                            required
                            fullWidth
                        >
                            {cases.map((c) => (
                                <MenuItem key={c.id} value={c.id}>
                                    {c.reference} - {c.title}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Type de document"
                            select
                            value={formData.document_type}
                            onChange={(e) => setFormData({ ...formData, document_type: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="CONTRAT">Contrat</MenuItem>
                            <MenuItem value="COURRIER">Courrier</MenuItem>
                            <MenuItem value="JUGEMENT">Jugement</MenuItem>
                            <MenuItem value="PIECE">Pièce</MenuItem>
                            <MenuItem value="NOTE">Note</MenuItem>
                            <MenuItem value="MEMOIRE">Mémoire</MenuItem>
                            <MenuItem value="AUTRE">Autre</MenuItem>
                        </TextField>
                        <TextField
                            label="Description"
                            multiline
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            fullWidth
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Annuler</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        Uploader
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default Documents;
