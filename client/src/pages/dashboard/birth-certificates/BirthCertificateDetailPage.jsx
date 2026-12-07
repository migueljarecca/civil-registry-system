import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import {
    fetchCertificateById,
    clearCurrentCertificate,
    fetchDocumentUrlThunk,
    uploadDocumentThunk
} from '../../../store/slices/birthCertificatesSlice';

export const BirthCertificateDetailPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();

    const { currentCertificate, documentUrl, loading, error } = useSelector((state) => state.birthCertificates);

    // Estados locales para manejar la subida del PDF
    const [file, setFile] = useState(null);
    const [uploadError, setUploadError] = useState(null);

    useEffect(() => {
        dispatch(fetchCertificateById(id));
        return () => dispatch(clearCurrentCertificate());
    }, [dispatch, id]);

    // Cuando obtenemos la URL firmada, abrimos el PDF en una nueva pestaña
    useEffect(() => {
        if (documentUrl) {
            window.open(documentUrl, '_blank');
        }
    }, [documentUrl]);

    const handleViewPdf = () => {
        dispatch(fetchDocumentUrlThunk(id));
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setUploadError(null); // Limpiamos el error al seleccionar un nuevo archivo
    };

    const handleUpload = async () => {
        if (!file) {
            setUploadError('Por favor, selecciona un archivo PDF primero.');
            return;
        }

        setUploadError(null); // Limpiamos el error antes de intentar

        const result = await dispatch(uploadDocumentThunk({ id, file }));

        if (uploadDocumentThunk.fulfilled.match(result)) {
            alert('PDF subido correctamente.');
            setFile(null);
            dispatch(fetchCertificateById(id));
        } else {
            // El payload del rejectWithValue contiene el mensaje del backend (PdfValidator)
            setUploadError(result.payload);
        }
    };

    if (loading && !currentCertificate) return <p>Cargando acta...</p>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>; // Error general de la carga del acta
    if (!currentCertificate) return null;

    return (
        <div>
            <h1>Acta: {currentCertificate.certificateNumber}</h1>

            <p><strong>Hijo:</strong> {currentCertificate.citizenFullName}</p>
            <p><strong>Padre:</strong> {currentCertificate.fatherFullName}</p>
            <p><strong>Madre:</strong> {currentCertificate.motherFullName}</p>

            <div style={{ marginTop: '20px', padding: '10px', border: '1px solid #ccc' }}>
                <h3>Documento Escaneado</h3>

                {currentCertificate.scannedDocumentPath ? (
                    <div>
                        <p style={{ color: 'green' }}>El acta tiene un PDF asociado.</p>
                        <button onClick={handleViewPdf} disabled={loading}>
                            {loading ? 'Generando enlace...' : 'Ver PDF Escaneado'}
                        </button>
                    </div>
                ) : (
                    <p style={{ color: 'orange' }}>No hay PDF asociado a esta acta.</p>
                )}

                <div style={{ marginTop: '20px' }}>
                    <p>Subir / Reemplazar PDF:</p>
                    <input type="file" accept="application/pdf" onChange={handleFileChange} />
                    <button onClick={handleUpload} disabled={loading} style={{ marginLeft: '10px' }}>
                        {loading ? 'Subiendo...' : 'Subir PDF'}
                    </button>

                    {/* Mostramos el error justo debajo del botón de subida */}
                    {uploadError && (
                        <p style={{ color: 'red', marginTop: '5px', fontWeight: 'bold' }}>
                            {uploadError}
                        </p>
                    )}
                </div>
            </div>

            <br />
            <Link to="/admin/birth-certificates">Volver a la lista</Link>
        </div>
    );
};