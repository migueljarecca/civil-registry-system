import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
    fetchAllCertificates,
    deleteCertificateThunk,
    clearCertificatesError
} from '../../../store/slices/birthCertificatesSlice';
import { Button } from '../../../components/ui/Button/Button';
import { Alert } from '../../../components/ui/Alert/Alert';
import { Badge } from '../../../components/ui/Badge/Badge';
import { Spinner } from '../../../components/ui/Spinner/Spinner';
import { Modal } from '../../../components/ui/Modal/Modal';
import { Eye, Plus, Trash } from '../../../assets/icons/Common/Common';
import styles from './BirthCertificateListPage.module.css';

export const BirthCertificateListPage = () => {
    const dispatch = useDispatch();
    const { certificates, loading, error } = useSelector((state) => state.birthCertificates);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [certificateToDelete, setCertificateToDelete] = useState(null);

    useEffect(() => {
        dispatch(fetchAllCertificates());
    }, [dispatch]);

    const handleDeleteClick = (cert) => {
        setCertificateToDelete(cert);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (certificateToDelete) {
            dispatch(deleteCertificateThunk(certificateToDelete.id));
            setIsDeleteModalOpen(false);
            setCertificateToDelete(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('es-PE', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    if (loading && certificates.length === 0) {
        return <Spinner centered label="Cargando partidas..." />;
    }

    return (
        <div className={styles.page}>

            {/* Header */}
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Partidas de Nacimiento</h2>
                    <p className={styles.subtitle}>Gestiona las actas registradas en el sistema.</p>
                </div>
                <Link to="/admin/birth-certificates/new">
                    <Button variant="primary" size="md">
                        <Plus /> Nueva Partida
                    </Button>
                </Link>
            </div>

            {error && (
                <Alert variant="error" title="Error" onClose={() => dispatch(clearCertificatesError())}>
                    {error}
                </Alert>
            )}

            {/* Table */}
            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>N° Acta</th>
                            <th>Dueño de la Partida</th>
                            <th>Padres</th>
                            <th>Documento</th>
                            <th>Registro</th>
                            <th className={styles.textRight}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {certificates.map((cert) => {
                            const hasPdf = cert.scannedDocumentPath != null;
                            return (
                                <tr key={cert.id}>

                                    {/* Minutes Number */}
                                    <td>
                                        <span className={styles.certNumber}>{cert.certificateNumber}</span>
                                    </td>

                                    {/* Owner */}
                                    <td>
                                        <span className={styles.citizenName}>{cert.citizenFullName}</span>
                                    </td>

                                    {/* parents */}
                                    <td>
                                        <div className={styles.parentsCell}>
                                            <span><strong>P:</strong> {cert.fatherFullName || 'No declarado'}</span>
                                            <span><strong>M:</strong> {cert.motherFullName || 'No declarada'}</span>
                                        </div>
                                    </td>

                                    {/* Document Status */}
                                    <td>
                                        {hasPdf ? (
                                            <Badge variant="success" dot>PDF Adjunto</Badge>
                                        ) : (
                                            <Badge variant="warning" dot>Sin PDF</Badge>
                                        )}
                                    </td>

                                    {/* Registration Date */}
                                    <td className={styles.cellText}>
                                        {formatDate(cert.createdAt)}
                                    </td>

                                    {/* Actions */}
                                    <td>
                                        <div className={styles.actions}>
                                            <Link to={`/admin/birth-certificates/${cert.id}`} title="Ver detalle">
                                                <button className={styles.actionBtn}><Eye /></button>
                                            </Link>
                                            <button
                                                className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                                onClick={() => handleDeleteClick(cert)}
                                                title="Eliminar"
                                            >
                                                <Trash />
                                            </button>
                                        </div>
                                    </td>

                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Deletion Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Eliminar partida"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={confirmDelete} loading={loading}>
                            Sí, eliminar
                        </Button>
                    </>
                }
            >
                <p>
                    ¿Estás seguro de que deseas eliminar la partida <strong>{certificateToDelete?.certificateNumber}</strong>?
                </p>
                <p style={{ marginTop: 'var(--space-md)', color: 'var(--color-danger)', fontWeight: 'bold' }}>
                    Esta acción no se puede deshacer.
                </p>
            </Modal>

        </div>
    );
};