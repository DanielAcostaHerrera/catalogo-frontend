import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo 404.png`;

export default function NotFound() {
    const navigate = useNavigate();

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--bp-fondo-url",
            `url("${FONDO_URL}")`
        );
    }, []);

    return (
        <>
            <div className="bp-bg-fixed nf-bg-clear" aria-hidden="true" />

            <div className="nf-container">

                <h1>
                    PÁGINA NO ENCONTRADA
                </h1>

                <p>
                    Nuestro héroe exploró cada rincón de{" "}
                    <span>PixelPlay Habana</span>,
                    <br />
                    pero esta página parece haberse perdido entre mundos.
                </p>

                <div className="nf-buttons">

                    <Link
                        to="/"
                        className="nf-btn nf-btn-primary"
                    >
                        <HomeIcon />
                        <span>Ir al inicio</span>
                    </Link>

                    <button
                        className="nf-btn nf-btn-secondary"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowBackIcon />
                        <span>Volver</span>
                    </button>

                </div>

            </div>
        </>
    );
}