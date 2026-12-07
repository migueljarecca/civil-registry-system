import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCitizenByDniThunk, clearCitizensError } from '../../../store/slices/citizensSlice';
import { Button } from '../../ui/Button/Button';
import { Modal } from '../../ui/Modal/Modal';
import { CitizenForm } from '../CitizenForm/CitizenForm';
import { UserCircle, XMark, Plus } from '../../../assets/icons/Common/Common';
import styles from './CitizenSelector.module.css';

export const CitizenSelector = ({ label, selectedCitizen, onSelect, onClear, disabled, onInteraction }) => {

    const dispatch = useDispatch();
    const { loading } = useSelector((state) => state.citizens);

    const [dni, setDni] = useState('');
    const [searchError, setSearchError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (selectedCitizen) {
            setDni('');
            setSearchError(null);
        }
    }, [selectedCitizen]);

    const handleSearch = async () => {
        if (!dni.trim() || dni.length !== 8) return;

        setSearchError(null);
        if (onInteraction) onInteraction();
        dispatch(clearCitizensError());

        const result = await dispatch(fetchCitizenByDniThunk(dni));

        if (fetchCitizenByDniThunk.fulfilled.match(result)) {
            onSelect(result.payload);
        } else {
            // We capture the actual message from the backend.
            const msg = typeof result.payload === 'string' ? result.payload : 'Error al buscar el ciudadano.';
            setSearchError(msg);
        }
    };

    const handleCitizenCreated = (citizen) => {
        setIsModalOpen(false);
        if (citizen) {
            onSelect(citizen); // We assign the newly created citizen.
            if (onInteraction) onInteraction(); // <-- We clear the error from the main form
        }
    };
    if (selectedCitizen) {
        const formatBirthDate = (dateString) => {
            if (!dateString) return '—';
            const [year, month, day] = dateString.split('-');
            return `${day}/${month}/${year}`;
        };

        const fullName = [
            selectedCitizen.firstName,
            selectedCitizen.secondName,
            selectedCitizen.thirdName,
            selectedCitizen.fatherLastname,
            selectedCitizen.motherLastname
        ].filter(Boolean).join(' ');

        return (
            <div className={styles.selectorWrapper}>
                <span className={styles.label}>{label}</span>
                <div className={styles.selectedCard}>
                    <div className={styles.citizenMainInfo}>
                        <UserCircle className={styles.icon} />
                        <div>
                            <span className={styles.citizenName}>{fullName}</span>
                            <span className={styles.citizenDni}>DNI: {selectedCitizen.dni}</span>
                        </div>
                    </div>

                    <div className={styles.citizenDetails}>
                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>F. Nacimiento</span>
                            <span className={styles.detailValue}>{formatBirthDate(selectedCitizen.birthDate)}</span>
                        </div>
                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Género</span>
                            <span className={styles.detailValue}>
                                {selectedCitizen.gender === 'MALE' ? 'Masculino' : 'Femenino'}
                            </span>
                        </div>
                    </div>

                    {!disabled && (
                        <button type="button" className={styles.clearBtn} onClick={onClear} title="Quitar selección">
                            <XMark />
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.selectorWrapper}>
            <span className={styles.label}>{label}</span>

            <div className={styles.searchBox}>
                <input
                    type="text"
                    placeholder="Ingresar DNI (8 dígitos)"
                    value={dni}
                    // We clear the error when the user starts typing
                    onChange={(e) => {
                        setDni(e.target.value.replace(/\D/g, '').slice(0, 8));
                        setSearchError(null);
                        if (onInteraction) onInteraction();
                    }}
                    // We prevent the main form from being submitted.
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSearch();
                        }
                    }}
                    disabled={disabled || loading}
                    className={styles.input}
                    maxLength={8}
                />
                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleSearch}
                    disabled={dni.length !== 8 || disabled || loading}
                    loading={loading}
                >
                    Buscar
                </Button>
            </div>

            {/* 1. We display the error, if there was one.*/}
            {searchError && (
                <div className={styles.errorMessage}>
                    {searchError}
                </div>
            )}

            {/* 2. The create button is ALWAYS visible */}
            <div className={styles.createAction}>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(true)}
                >
                    <Plus /> Registrar un nuevo ciudadano
                </Button>
            </div>

            {/* 3. Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Registrar Nuevo Ciudadano"
                size="lg"
            >
                <CitizenForm
                    isModal={true}
                    onSuccess={handleCitizenCreated}
                />
            </Modal>
        </div>
    );
};