import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import {
    fetchCertificateById,
    clearCurrentCertificate,
    clearCertificatesError,
    fetchDocumentUrlThunk,
    uploadDocumentThunk
} from '../../../store/slices/birthCertificatesSlice';
import { Card } from '../../../components/ui/Card/Card';
import { Button } from '../../../components/ui/Button/Button';
import { Spinner } from '../../../components/ui/Spinner/Spinner';
import { Alert } from '../../../components/ui/Alert/Alert';
import { UserCircle, DocumentArrowUp, DocumentText, ArrowLeft } from '../../../assets/icons/Common/Common';
import styles from './BirthCertificateDetailPage.module.css';
import { CheckCircle, ExclamationTriangle } from '../../../assets/icons/Alert/Alert';

export const BirthCertificateDetailPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();

    const { currentCertificate, loading, error } = useSelector((state) => state.birthCertificates);

    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (id) {
            dispatch(fetchCertificateById(id));
        }
        return () => {
            dispatch(clearCurrentCertificate());
            dispatch(clearCertificatesError());
        };
    }, [id, dispatch]);

    const handleViewDocument = async () => {
        const result = await dispatch(fetchDocumentUrlThunk(id));
        if (fetchDocumentUrlThunk.fulfilled.match(result)) {
            window.open(result.payload.documentUrl, '_blank');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            alert('Solo se permiten archivos PDF.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert('El archivo no puede superar los 10MB.');
            return;
        }

        setIsUploading(true);
        const result = await dispatch(uploadDocumentThunk({ id, file }));
        setIsUploading(false);

        if (uploadDocumentThunk.fulfilled.match(result)) {
            // We’ve refreshed the record so that the "view PDF" button appears.
            dispatch(fetchCertificateById(id));
        } else {
            alert('Error al subir el PDF. Reintente.');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('es-PE', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading && !currentCertificate) {
        return <Spinner centered label="Cargando detalles del acta..." />;
    }

    if (error) {
        return <Alert variant="error" title="Error al cargar el acta">{error}</Alert>;
    }

    if (!currentCertificate) {
        return null;
    }

    const hasDocument = currentCertificate.scannedDocumentPath != null;

    return (
        <div className={styles.page}>

            {/* Header */}
            <div className={styles.header}>
                <div>
                    <Link to="/admin/birth-certificates" className={styles.backLink}>
                        <ArrowLeft /> Volver al listado
                    </Link>
                    <h2 className={styles.title}>Detalle de la Partida</h2>
                    <p className={styles.subtitle}>Acta N° {currentCertificate.certificateNumber}</p>
                </div>
                <div className={styles.headerActions}>
                    {hasDocument ? (
                        <Button variant="primary" size="md" onClick={handleViewDocument} loading={loading}>
                            <DocumentText /> Ver PDF
                        </Button>
                    ) : (
                        <div className={styles.uploadWrapper}>
                            <input
                                type="file"
                                accept="application/pdf"
                                id="pdf-upload"
                                onChange={handleFileUpload}
                                disabled={isUploading}
                                className={styles.fileInput}
                            />
                            <label htmlFor="pdf-upload" className={styles.uploadBtn}>
                                {isUploading ? 'Subiendo...' : <><DocumentArrowUp /> Subir PDF</>}
                            </label>
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.gridContainer}>

                {/* Left Column: Record Details */}
                <div className={styles.mainColumn}>
                    <Card title="Datos del Acta">
                        <div className={styles.dataGrid}>
                            <div className={styles.dataGroup}>
                                <span className={styles.label}>Número de Acta</span>
                                <span className={styles.value}>{currentCertificate.certificateNumber}</span>
                            </div>
                            <div className={styles.dataGroup}>
                                <span className={styles.label}>Estado del Documento</span>
                                {hasDocument ? (
                                    <span className={`${styles.value} ${styles.statusSuccess}`}>
                                        <CheckCircle /> PDF Adjunto
                                    </span>
                                ) : (
                                    <span className={`${styles.value} ${styles.statusWarning}`}>
                                        <ExclamationTriangle /> Sin PDF
                                    </span>
                                )}
                            </div>
                        </div>
                    </Card>

                    <Card title="Información del Sistema" padding="md" className={styles.auditCard}>
                        <div className={styles.auditList}>
                            <div className={styles.auditItem}>
                                <span className={styles.auditLabel}>ID del Acta</span>
                                <span className={styles.auditValue}>#{currentCertificate.id}</span>
                            </div>
                            <div className={styles.auditItem}>
                                <span className={styles.auditLabel}>Cargada al sistema el</span>
                                <span className={styles.auditValue}>{formatDate(currentCertificate.createdAt)}</span>
                            </div>
                            <div className={styles.auditItem}>
                                <span className={styles.auditLabel}>Cargada al sistema por</span>
                                <span className={styles.auditValue}>{currentCertificate.createdBy || 'Sistema'}</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Involved Parties */}
                <div className={styles.sideColumn}>
                    <Card title="Personas Involucradas">
                        <div className={styles.peopleList}>

                            {/* Owner */}
                            <div className={styles.personItem}>
                                <div className={styles.personHeader}>
                                    <UserCircle className={styles.personIcon} />
                                    <span className={styles.personRole}>Dueño de la Partida</span>
                                </div>
                                <span className={styles.personName}>{currentCertificate.citizenFullName}</span>
                            </div>

                            {/* Father */}
                            <div className={styles.personItem}>
                                <div className={styles.personHeader}>
                                    <UserCircle className={styles.personIcon} />
                                    <span className={styles.personRole}>Padre</span>
                                </div>
                                {currentCertificate.fatherFullName ? (
                                    <span className={styles.personName}>{currentCertificate.fatherFullName}</span>
                                ) : (
                                    <span className={styles.notDeclared}>No declarado</span>
                                )}
                            </div>

                            {/* Mother */}
                            <div className={styles.personItem}>
                                <div className={styles.personHeader}>
                                    <UserCircle className={styles.personIcon} />
                                    <span className={styles.personRole}>Madre</span>
                                </div>
                                {currentCertificate.motherFullName ? (
                                    <span className={styles.personName}>{currentCertificate.motherFullName}</span>
                                ) : (
                                    <span className={styles.notDeclared}>No declarada</span>
                                )}
                            </div>

                        </div>
                    </Card>
                </div>

            </div>
        </div>
    );
};