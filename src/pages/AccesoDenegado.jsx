import { useNavigate } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import "../styles/rediseño.css";

export default function AccesoDenegado() {
    const navigate = useNavigate();

    return (
        <>
            <div className="bp-bg-fixed" aria-hidden="true" />

            <div className="bp-detalle-page">
                <div className="bp-denegado-wrapper">

                    <div className="bp-denegado-card">

                        <div className="bp-denegado-icono">
                            <FaLock />
                        </div>

                        <p className="bp-denegado-kicker">
                            Seguridad
                        </p>

                        <h1 className="bp-denegado-titulo">
                            Acceso restringido
                        </h1>

                        <p className="bp-denegado-texto">
                            No tienes permisos para acceder a esta sección.
                        </p>

                        <p className="bp-denegado-subtexto">
                            Inicia sesión con una cuenta de administrador para continuar.
                        </p>

                        <button
                            className="bp-denegado-btn"
                            onClick={() => navigate("/")}
                        >
                            Volver al inicio
                        </button>

                    </div>

                </div>
            </div>
        </>
    );
}
