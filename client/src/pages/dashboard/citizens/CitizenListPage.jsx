import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import {
    fetchAllCitizens,
    deleteCitizenThunk,
    clearCitizensError
} from '../../../store/slices/citizensSlice';
import { Button } from '../../../components/ui/Button/Button';
import { Alert } from '../../../components/ui/Alert/Alert';
import { Spinner } from '../../../components/ui/Spinner/Spinner';
import { Modal } from '../../../components/ui/Modal/Modal';
import { Eye, Pencil, Plus, Trash } from '../../../assets/icons/Common/Common';
import styles from './CitizenListPage.module.css';

// ==========================================
// HELPERS
// ==========================================

const getFullName = (c) => {
    const names = [c.firstName, c.secondName, c.thirdName].filter(Boolean).join(' ');
    const lastnames = [c.fatherLastname, c.motherLastname].filter(Boolean).join(' ');
    return { names, lastnames };
};

const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

// ==========================================
// COMPONENT
// ==========================================

export const CitizenListPage = () => {

    // 1. Redux State & Dispatch
    const dispatch = useDispatch();
    const { citizens, totalPages, currentPage, totalElements, loading, error } = useSelector(
        (state) => state.citizens
    );

    // 2. Local State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [citizenToDelete, setCitizenToDelete] = useState(null);
    const [queryParams, setQueryParams] = useState({
        searchTerm: '',
        birthYear: '',
        gender: '',
        sortBy: 'id',
        sortDirection: 'desc',
        page: 0,
        size: 10
    });

    // 3. Effects
    useEffect(() => {
        // Initial fetch on mount
        dispatch(fetchAllCitizens(queryParams));
    }, [dispatch]); // queryParams is excluded to prevent infinite loops on every state change

    // 4. Handlers

    // Helper to trigger fetch with updated params
    const fetchData = (newParams) => {
        dispatch(fetchAllCitizens(newParams));
    };

    // Search
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const newParams = { ...queryParams, page: 0 }; // Reset to first page on search
        setQueryParams(newParams);
        fetchData(newParams);
    };

    // Filters (Gender, Year)
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const newParams = { ...queryParams, [name]: value, page: 0 };
        setQueryParams(newParams);
        fetchData(newParams);
    };

    // Sorting
    const handleSortChange = (e) => {
        const value = e.target.value;
        let newParams = { ...queryParams, page: 0 };

        if (value === 'id_desc') {
            newParams = { ...newParams, sortBy: 'id', sortDirection: 'desc' };
        } else if (value === 'id_asc') {
            newParams = { ...newParams, sortBy: 'id', sortDirection: 'asc' };
        } else if (value === 'name_asc') {
            newParams = { ...newParams, sortBy: 'firstName', sortDirection: 'asc' };
        } else if (value === 'name_desc') {
            newParams = { ...newParams, sortBy: 'firstName', sortDirection: 'desc' };
        }

        setQueryParams(newParams);
        fetchData(newParams);
    };

    // Pagination
    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            const newParams = { ...queryParams, page: newPage };
            setQueryParams(newParams);
            fetchData(newParams);
        }
    };

    // Page Size Change
    const handlePageSizeChange = (e) => {
        const newSize = Number(e.target.value);
        const newParams = { ...queryParams, size: newSize, page: 0 };
        setQueryParams(newParams);
        fetchData(newParams);
    };

    // Clear all filters
    const handleClear = () => {
        const defaultParams = {
            searchTerm: '',
            birthYear: '',
            gender: '',
            sortBy: 'id',
            sortDirection: 'desc',
            page: 0,
            size: 10
        };
        setQueryParams(defaultParams);
        fetchData(defaultParams);
    };

    // Deletion Modal Handlers
    const handleDeleteClick = (citizen) => {
        setCitizenToDelete(citizen);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (citizenToDelete) {
            dispatch(deleteCitizenThunk(citizenToDelete.id));
            setIsDeleteModalOpen(false);
            setCitizenToDelete(null);
        }
    };

    // 5. Derived Values
    const currentSortValue = `${queryParams.sortBy}_${queryParams.sortDirection}`;
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 101 }, (_, i) => currentYear - i);

    // 6. Render
    if (loading && citizens.length === 0) return <Spinner centered label="Cargando ciudadanos..." />;

    return (
        <div className={styles.page}>

            {/* Header */}
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Registro de Ciudadanos</h2>
                    <p className={styles.subtitle}>
                        Gestiona las personas registradas en el sistema.
                    </p>
                </div>
                <Link to="/admin/citizens/new">
                    <Button variant="primary" size="md">
                        <Plus />
                        Nuevo Ciudadano
                    </Button>
                </Link>
            </div>

            {/* =========================================
                TOOLBAR (SEARCH, FILTER, ORDER)
                ========================================= */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px',
                    marginBottom: '20px',
                    padding: '15px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '8px'
                }}
            >

                {/* Search */}
                <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px' }}>
                    <input
                        name="searchTerm"
                        placeholder="Buscar por DNI, nombres o apellidos..."
                        value={queryParams.searchTerm}
                        onChange={(e) =>
                            setQueryParams({ ...queryParams, searchTerm: e.target.value })
                        }
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: '4px',
                            border: '1px solid #ccc'
                        }}
                    />
                    <Button variant="primary" type="submit">
                        Buscar
                    </Button>
                </form>

                {/* Filters & Order */}
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>

                    {/* Filters */}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9em', fontWeight: 'bold' }}>
                            Filtros:
                        </span>
                        <select
                            name="gender"
                            value={queryParams.gender}
                            onChange={handleFilterChange}
                            style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: '1px solid #ccc'
                            }}
                        >
                            <option value="">Todos los sexos</option>
                            <option value="MALE">Masculino</option>
                            <option value="FEMALE">Femenino</option>
                        </select>
                        <select
                            name="birthYear"
                            value={queryParams.birthYear}
                            onChange={handleFilterChange}
                            style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: '1px solid #ccc'
                            }}
                        >
                            <option value="">Cualquier Año</option>
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>

                    {/* Order */}
                    <div
                        style={{
                            display: 'flex',
                            gap: '10px',
                            alignItems: 'center',
                            marginLeft: 'auto'
                        }}
                    >
                        <span style={{ fontSize: '0.9em', fontWeight: 'bold' }}>
                            Ordenar por:
                        </span>
                        <select
                            value={currentSortValue}
                            onChange={handleSortChange}
                            style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: '1px solid #ccc'
                            }}
                        >
                            <option value="id_desc">Más recientes</option>
                            <option value="id_asc">Más antiguos</option>
                            <option value="name_asc">Nombre (A-Z)</option>
                            <option value="name_desc">Nombre (Z-A)</option>
                        </select>
                        <Button variant="ghost" type="button" onClick={handleClear}>
                            Limpiar
                        </Button>
                    </div>
                </div>
            </div>

            {/* Error Banner */}
            {error && (
                <Alert
                    variant="error"
                    title="Error"
                    onClose={() => dispatch(clearCitizensError())}
                >
                    {error}
                </Alert>
            )}

            {/* Data Table */}
            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Ciudadano</th>
                            <th>DNI</th>
                            <th>Género</th>
                            <th>F. Nacimiento</th>
                            <th className={styles.textRight}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {citizens.map((c) => {
                            const { names, lastnames } = getFullName(c);
                            return (
                                <tr key={c.id}>
                                    <td>
                                        <div className={styles.citizenCell}>
                                            <span className={styles.citizenName}>{names}</span>
                                            <span className={styles.citizenLastnames}>{lastnames}</span>
                                        </div>
                                    </td>
                                    <td className={styles.cellText}>{c.dni}</td>
                                    <td className={styles.cellText}>
                                        {c.gender === 'MALE' ? 'Masculino' : 'Femenino'}
                                    </td>
                                    <td className={styles.cellText}>{formatDate(c.birthDate)}</td>
                                    <td>
                                        <div className={styles.actions}>
                                            <Link to={`/admin/citizens/${c.id}`}>
                                                <button className={styles.actionBtn}>
                                                    <Eye />
                                                </button>
                                            </Link>
                                            <Link to={`/admin/citizens/${c.id}/edit`}>
                                                <button className={styles.actionBtn}>
                                                    <Pencil />
                                                </button>
                                            </Link>
                                            <button
                                                className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                                onClick={() => handleDeleteClick(c)}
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

            {/* =========================================
                PAGINATION
                ========================================= */}
            <div
                style={{
                    marginTop: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                <span style={{ fontSize: '0.9em', color: '#666' }}>
                    Mostrando página <strong>{currentPage + 1}</strong> de{' '}
                    <strong>{totalPages}</strong> ({totalElements} registros)
                </span>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.9em', marginRight: '10px' }}>
                        Filas por página:
                    </span>
                    <select
                        value={queryParams.size}
                        onChange={handlePageSizeChange}
                        style={{
                            padding: '5px',
                            borderRadius: '4px',
                            border: '1px solid #ccc'
                        }}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                    <Button
                        variant="ghost"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0}
                    >
                        Anterior
                    </Button>
                    <Button
                        variant="ghost"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages - 1}
                    >
                        Siguiente
                    </Button>
                </div>
            </div>

            {/* Deletion Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Eliminar ciudadano"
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
                    ¿Estás seguro de que deseas eliminar a{' '}
                    <strong>
                        {citizenToDelete?.firstName} {citizenToDelete?.fatherLastname}
                    </strong>
                    ?
                </p>
                <p
                    style={{
                        marginTop: 'var(--space-md)',
                        color: 'var(--color-danger)',
                        fontWeight: 'bold'
                    }}
                >
                    Esta acción no se puede deshacer.
                </p>
            </Modal>
        </div>
    );
};