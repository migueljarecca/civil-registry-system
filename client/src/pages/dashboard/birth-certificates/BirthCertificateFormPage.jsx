import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
    createCertificateThunk,
    uploadDocumentThunk,
    clearCertificatesError,
    clearFieldError
} from '../../../store/slices/birthCertificatesSlice';
import { Button } from '../../../components/ui/Button/Button';
import { Alert } from '../../../components/ui/Alert/Alert';
import { Input } from '../../../components/ui/Input/Input';
import { CitizenSelector } from '../../../components/admin/CitizenSelector/CitizenSelector';
import { Modal } from '../../../components/ui/Modal/Modal';
import styles from './BirthCertificateFormPage.module.css';

export const BirthCertificateFormPage = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, error, fieldErrors } = useSelector((state) => state.birthCertificates);

    const [isPartialSuccessOpen, setIsPartialSuccessOpen] = useState(false);
    const [failedCertificateId, setFailedCertificateId] = useState(null);
    const [uploadError, setUploadError] = useState(null);

    // Form State
    const [form, setForm] = useState({
        certificateNumber: '',
        registrationDate: '',
        book: '',
        folio: '',
    });

    // Citizens
    const [owner, setOwner] = useState(null);
    const [father, setFather] = useState(null);
    const [mother, setMother] = useState(null);
    const [fatherNotDeclared, setFatherNotDeclared] = useState(false);
    const [motherNotDeclared, setMotherNotDeclared] = useState(false);

    // File
    const [pdfFile, setPdfFile] = useState(null);
    const [localErrors, setLocalErrors] = useState({});

    // Centralized input change handler
    const onInputChange = ({ target }) => {
        const { name, value } = target;
        setForm({
            ...form,
            [name]: value,
        });

        // Clear local error for this field
        setLocalErrors((prev) => ({ ...prev, [name]: '' }));

        // Clear backend error for this field
        if (fieldErrors) {
            dispatch(clearFieldError(name));
        }
        // Clear general backend error
        if (error) {
            dispatch(clearCertificatesError());
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setPdfFile(null);
            setLocalErrors((prev) => ({ ...prev, pdf: 'Solo se permiten archivos PDF.' }));
            return;
        }

        const maxSizeInBytes = 10 * 1024 * 1024;
        if (file.size > maxSizeInBytes) {
            setPdfFile(null);
            setLocalErrors((prev) => ({ ...prev, pdf: 'El archivo supera el tamaño máximo permitido (10 MB).' }));
            return;
        }

        setPdfFile(file);
        setLocalErrors((prev) => ({ ...prev, pdf: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!owner) newErrors.owner = 'Debe seleccionar al ciudadano (hijo) para el acta.'

        if (!form.certificateNumber.trim()) {
            newErrors.certificateNumber = 'El número de acta es obligatorio.'
        } else if (!/^ACTA-\d{4}-\d{4}$/.test(form.certificateNumber)) {
            newErrors.certificateNumber = 'El formato debe ser ACTA-YYYY-NNNN (ej: ACTA-2026-005).'
        }

        if (!pdfFile) newErrors.pdf = 'Debe adjuntar el PDF escaneado de la partida.'

        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getFieldError = (fieldName) => {
        return (
            localErrors[fieldName] ||
            fieldErrors?.find((e) => e.field === fieldName)?.message ||
            null
        );
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        dispatch(clearCertificatesError());

        if (!validate()) return;

        // 1. Create the certificate
        const certificateData = {
            certificateNumber: form.certificateNumber || null,
            registrationDate: form.registrationDate || null,
            book: form.book || null,
            folio: form.folio || null,
            citizenId: owner.id || null,
            fatherId: fatherNotDeclared ? null : father?.id,
            motherId: motherNotDeclared ? null : mother?.id,
        };

        const createResult = await dispatch(createCertificateThunk(certificateData));

        if (createCertificateThunk.fulfilled.match(createResult)) {
            const newCertificateId = createResult.payload.id;

            // 2. Upload the PDF
            const uploadResult = await dispatch(uploadDocumentThunk({
                id: newCertificateId,
                file: pdfFile
            }));

            if (uploadDocumentThunk.fulfilled.match(uploadResult)) {
                navigate('/admin/birth-certificates');
            } else {
                setUploadError(uploadResult.payload || 'Error desconocido al subir el PDF.');
                setFailedCertificateId(newCertificateId);
                setIsPartialSuccessOpen(true);
            }
        }
    };

    return (
        <div className={styles.page}>

            <div className={styles.header}>
                <Link to="/admin/birth-certificates" className={styles.backLink}>
                    ← Volver al listado
                </Link>
                <h2 className={styles.title}>Registrar Partida de Nacimiento</h2>
                <p className={styles.subtitle}>
                    Complete los datos de los involucrados, el acta y adjunte el documento escaneado.
                </p>
            </div>

            {error && (
                <Alert variant="error" title="Error al guardar" onClose={() => dispatch(clearCertificatesError())}>
                    {error}
                </Alert>
            )}

            <form className={styles.formCard} onSubmit={onSubmit} noValidate>

                {/* SECTION 1: OWNER */}
                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>1. Dueño de la Partida</h3>
                    <CitizenSelector
                        label="Recién Nacido (Dueño)"
                        selectedCitizen={owner}
                        onSelect={(citizen) => {
                            setOwner(citizen);
                            if (fieldErrors) dispatch(clearFieldError('citizenId'));
                        }}
                        onClear={() => setOwner(null)}
                        onInteraction={() => {
                            // We clear the global error when the user interacts with the selector.
                            if (error) dispatch(clearCertificatesError());
                        }}
                        disabled={loading}
                    />
                    {(localErrors.owner || fieldErrors?.find(e => e.field === 'citizenId')?.message) && (
                        <span className={styles.errorText}>
                            {localErrors.owner || fieldErrors?.find(e => e.field === 'citizenId')?.message}
                        </span>
                    )}
                </div>

                {/* SECTION 2: PARENTS */}
                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>2. Datos de los Padres</h3>

                    <div className={styles.row}>
                        <div>
                            <div className={styles.checkboxWrapper}>
                                <input
                                    type="checkbox"
                                    id="fatherNotDeclared"
                                    checked={fatherNotDeclared}
                                    onChange={(e) => {
                                        setFatherNotDeclared(e.target.checked);
                                        if (e.target.checked) setFather(null);
                                    }}
                                    onInteraction={() => {
                                        if (error) dispatch(clearCertificatesError());
                                    }}
                                    disabled={loading}
                                />
                                <label htmlFor="fatherNotDeclared">Padre no declarado</label>
                            </div>
                            <CitizenSelector
                                label="Padre"
                                selectedCitizen={father}
                                onSelect={setFather}
                                onClear={() => setFather(null)}
                                disabled={fatherNotDeclared || loading}
                            />
                        </div>

                        <div>
                            <div className={styles.checkboxWrapper}>
                                <input
                                    type="checkbox"
                                    id="motherNotDeclared"
                                    checked={motherNotDeclared}
                                    onChange={(e) => {
                                        setMotherNotDeclared(e.target.checked);
                                        if (e.target.checked) setMother(null);
                                    }}
                                    onInteraction={() => {
                                        if (error) dispatch(clearCertificatesError());
                                    }}
                                    disabled={loading}
                                />
                                <label htmlFor="motherNotDeclared">Madre no declarada</label>
                            </div>
                            <CitizenSelector
                                label="Madre"
                                selectedCitizen={mother}
                                onSelect={setMother}
                                onClear={() => setMother(null)}
                                disabled={motherNotDeclared || loading}
                            />
                        </div>
                    </div>
                </div>

                {/* SECTION 3: CERTIFICATE DATA */}
                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>3. Datos del Acta</h3>

                    <div className={styles.row}>
                        <Input
                            label="Número de Acta"
                            name="certificateNumber"
                            value={form.certificateNumber}
                            onChange={onInputChange}
                            disabled={loading}
                            error={getFieldError('certificateNumber')}
                            placeholder="Ej. ACTA-2026-0011"
                            required
                        />
                        <Input
                            label="Fecha de Registro"
                            type="date"
                            name="registrationDate"
                            value={form.registrationDate}
                            onChange={onInputChange}
                            disabled={loading}
                            error={getFieldError('registrationDate')}
                        />
                    </div>

                    <div className={styles.row}>
                        <Input
                            label="Libro (Opcional)"
                            name="book"
                            value={form.book}
                            onChange={onInputChange}
                            disabled={loading}
                            error={getFieldError('book')}
                        />
                        <Input
                            label="Folio (Opcional)"
                            name="folio"
                            value={form.folio}
                            onChange={onInputChange}
                            disabled={loading}
                            error={getFieldError('folio')}
                        />
                    </div>
                </div>

                {/* SECTION 4: PDF UPLOAD */}
                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>4. Documento Escaneado</h3>

                    <div className={styles.fileUploadWrapper}>
                        <input
                            type="file"
                            accept="application/pdf"
                            id="pdf-upload"
                            onChange={handleFileChange}
                            disabled={loading}
                            className={styles.fileInput}
                        />
                        <label htmlFor="pdf-upload" className={styles.fileLabel}>
                            {pdfFile ? pdfFile.name : 'Seleccionar archivo PDF (obligatorio)'}
                        </label>
                    </div>
                    {localErrors.pdf && <span className={styles.errorText}>{localErrors.pdf}</span>}
                </div>

                {/* ACTIONS */}
                <div className={styles.actions}>
                    <Button
                        type="button"
                        variant="ghost"
                        size="lg"
                        onClick={() => navigate('/admin/birth-certificates')}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={loading}
                    >
                        {loading ? 'Registrando...' : 'Registrar Partida'}
                    </Button>
                </div>
            </form>

            {/* SUCCESS MODAL */}
            <Modal
                isOpen={isPartialSuccessOpen}
                onClose={() => {
                    setIsPartialSuccessOpen(false);
                    navigate(`/admin/birth-certificates/${failedCertificateId}`);
                }}
                title="Partida registrada con advertencia"
                footer={
                    <Button
                        variant="primary"
                        onClick={() => {
                            setIsPartialSuccessOpen(false);
                            navigate(`/admin/birth-certificates/${failedCertificateId}`);
                        }}
                    >
                        Ir al detalle de la partida
                    </Button>
                }
            >
                {/* Alert 1: Success confirmation */}
                <Alert variant="success" title="El acta se creó correctamente">
                    La partida de nacimiento ya fue registrada en el sistema.
                </Alert>

                {/* Alert 2: PDF Warnings*/}
                <Alert variant="warning" title="El PDF no se pudo subir" style={{ marginTop: 'var(--space-md)' }}>
                    {uploadError === 'No se pudo conectar con el servidor'
                        ? 'Hubo un problema de conexión en la base de datos. '
                        : `${uploadError} `}
                    Puedes reintentar la subida ingresando al detalle de la partida.
                </Alert>
            </Modal>s

        </div>
    );
};