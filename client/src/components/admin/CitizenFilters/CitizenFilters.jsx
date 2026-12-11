import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchAllCitizens } from '../../../store/slices/citizensSlice';

export const CitizenFilters = () => {
    const dispatch = useDispatch();

    const [filters, setFilters] = useState({
        searchTerm: '',
        birthYear: '',
        gender: ''
    });

    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        // Al buscar, siempre volvemos a la página 0
        dispatch(fetchAllCitizens({ ...filters, page: 0, size: 10 }));
    };

    const handleClear = () => {
        setFilters({ searchTerm: '', birthYear: '', gender: '' });
        dispatch(fetchAllCitizens({ page: 0, size: 10 }));
    };

    return (
        <form onSubmit={handleSearch} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
            <input
                name="searchTerm"
                placeholder="Nombre, apellido o DNI"
                value={filters.searchTerm}
                onChange={handleChange}
            />
            <input
                type="number"
                name="birthYear"
                placeholder="Año de nacimiento"
                value={filters.birthYear}
                onChange={handleChange}
            />
            <select name="gender" value={filters.gender} onChange={handleChange}>
                <option value="">Todos los géneros</option>
                <option value="MALE">Masculino</option>
                <option value="FEMALE">Femenino</option>
            </select>

            <button type="submit">Buscar</button>
            <button type="button" onClick={handleClear}>Limpiar</button>
        </form>
    );
};