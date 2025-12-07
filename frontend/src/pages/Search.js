import React, { useState } from 'react';
import {
    Box,
    Paper,
    TextField,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    InputAdornment
} from '@mui/material';
import { Search as SearchIcon, Download as DownloadIcon } from '@mui/icons-material';
import { documentsAPI } from '../services/api';

function Search() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setSearched(true);

        try {
            const response = await documentsAPI.search(query);
            setResults(response.data.results || []);
        } catch (error) {
            console.error('Erreur recherche:', error);
        } finally {
            setLoading(false);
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

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 octets';
        const k = 1024;
        const sizes = ['octets', 'Ko', 'Mo', 'Go'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
                Recherche
            </Typography>

            {/* Barre de recherche */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <form onSubmit={handleSearch}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            fullWidth
                            placeholder="Rechercher dans tous les documents..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                            autoFocus
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            sx={{ minWidth: 120 }}
                            disabled={loading || !query.trim()}
                        >
                            Rechercher
                        </Button>
                    </Box>
                </form>

                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                    La recherche plein-texte inclut le titre, la description et le contenu OCR des
                    documents
                </Typography>
            </Paper>

            {/* Résultats */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : searched ? (
                results.length === 0 ? (
                    <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography color="text.secondary">
                            Aucun résultat trouvé pour "{query}"
                        </Typography>
                    </Paper>
                ) : (
                    <Paper>
                        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="h6">
                                {results.length} résultat{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
                            </Typography>
                        </Box>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Titre</TableCell>
                                        <TableCell>Dossier</TableCell>
                                        <TableCell>Client</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Taille</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {results.map((doc) => (
                                        <TableRow key={doc.id}>
                                            <TableCell sx={{ fontWeight: 500 }}>{doc.title}</TableCell>
                                            <TableCell>{doc.case_title}</TableCell>
                                            <TableCell>{doc.client_name}</TableCell>
                                            <TableCell>
                                                <Chip label={doc.document_type} size="small" />
                                            </TableCell>
                                            <TableCell>{formatFileSize(doc.file_size)}</TableCell>
                                            <TableCell>
                                                {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                                            </TableCell>
                                            <TableCell align="right">
                                                <Button
                                                    size="small"
                                                    startIcon={<DownloadIcon />}
                                                    onClick={() => handleDownload(doc)}
                                                >
                                                    Télécharger
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                )
            ) : (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <SearchIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography color="text.secondary">
                        Entrez des mots-clés pour rechercher dans vos documents
                    </Typography>
                </Paper>
            )}
        </Box>
    );
}

export default Search;
