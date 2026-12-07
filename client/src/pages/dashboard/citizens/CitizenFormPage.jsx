import { Link } from 'react-router-dom';
import { CitizenForm } from '../../../components/admin/CitizenForm/CitizenForm';
import styles from './CitizenFormPage.module.css';

export const CitizenFormPage = () => {
    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <Link to="/admin/citizens" className={styles.backLink}>
                    ← Volver al listado
                </Link>
            </div>

            {/* El CitizenForm maneja todo, y navega por defecto al guardar */}
            <CitizenForm />
        </div>
    );
};