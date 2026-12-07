import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllCertificates, deleteCertificateThunk } from '../../../store/slices/birthCertificatesSlice';

export const BirthCertificateListPage = () => {
    const dispatch = useDispatch();
    const { certificates, loading, error } = useSelector((state) => state.birthCertificates);

    useEffect(() => {
        dispatch(fetchAllCertificates());
    }, [dispatch]);

    const handleDelete = (id) => {
        if (window.confirm('¿Eliminar esta acta?')) {
            dispatch(deleteCertificateThunk(id));
        }
    };

    if (loading && certificates.length === 0) return <p>Cargando actas...</p>;

    return (
        <div>
            <h1>Actas de Nacimiento</h1>
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <Link to="/admin/birth-certificates/new">Crear Nueva Acta</Link>

            <table border="1" style={{ marginTop: '20px', width: '100%' }}>
                <thead>
                    <tr>
                        <th>Número de Acta</th>
                        <th>Hijo</th>
                        <th>Padre</th>
                        <th>Madre</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {certificates.map((cert) => (
                        <tr key={cert.id}>
                            <td>{cert.certificateNumber}</td>
                            <td>{cert.citizenFullName}</td>
                            <td>{cert.fatherFullName}</td>
                            <td>{cert.motherFullName}</td>
                            <td>
                                <Link to={`/admin/birth-certificates/${cert.id}`}>Ver</Link>
                                {' | '}
                                <button onClick={() => handleDelete(cert.id)}>Eliminar</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};