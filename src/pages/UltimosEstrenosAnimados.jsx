import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ULTIMOS_ESTRENOS_ANIMADOS } from "../graphql";
import AnimadoCard from "../components/AnimadoCard";
import Paginacion from "../components/Paginacion";
import { useLocation, useSearchParams } from "react-router-dom";
import UpdateIcon from "@mui/icons-material/Update";
import PetsIcon from "@mui/icons-material/Pets";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo.png`;

export default function UltimosEstrenosAnimados({ showToast }) {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();

    const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
    const [limitInput, setLimitInput] = useState(searchParams.get("limit") || "10");
    const [limit, setLimit] = useState(Number(searchParams.get("limit")) || 10);
    const [tempLimit, setTempLimit] = useState(limitInput);

    const variables = { page: 1, limit };

    const soloNumeros = (e) => {
        const allowed = ["Backspace", "Tab", "ArrowLeft", "ArrowRight", "Delete", "Enter"];
        if (!/[0-9]/.test(e.key) && !allowed.includes(e.key)) {
            e.preventDefault();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const num = parseInt(tempLimit);
        if (!isNaN(num) && num > 0) {
            setLimit(num);
            setLimitInput(tempLimit);
            setPage(1);
            setSearchParams({ page: 1, limit: num });
        } else {
            setTempLimit(limitInput);
        }
    };

    const PAGE_SIZE = 100;

    const { loading, error, data } = useQuery(GET_ULTIMOS_ESTRENOS_ANIMADOS, {
        variables,
        fetchPolicy: "network-only",
    });

    if (loading) {
        return (
            <div className="bp-catalogo">
                <p className="bp-status">Cargando…</p>
            </div>
        );
    }
    if (error) {
        return (
            <div className="bp-catalogo">
                <p className="bp-status bp-status--error">Error: {error.message}</p>
            </div>
        );
    }

    const animados = data?.ultimosEstrenosAnimados?.series || [];

    const totalPages = Math.max(1, Math.ceil(limit / PAGE_SIZE));

    const startIndex = (page - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;
    const animadosPagina = animados.slice(startIndex, endIndex);

    return (
        <>
            <div
                className="bp-bg-fixed"
                aria-hidden="true"
                style={{
                    backgroundImage: `linear-gradient(rgba(7,10,15,0.55), rgba(7,10,15,0.78)), url(${FONDO_URL})`,
                }}
            />

            <div className="bp-catalogo">
                {/* CABECERA */}
                <section className="bp-catalogo-head">
                    <div className="bp-catalogo-head-left">
                        <div className="bp-catalogo-icon">
                            <PetsIcon />
                        </div>
                        <div>
                            <h1 className="bp-catalogo-titulo">Últimos estrenos</h1>
                            <p className="bp-catalogo-sub">
                                Los animados más recientes añadidos al catálogo de animados
                            </p>
                        </div>
                    </div>

                    <div className="bp-catalogo-head-right">
                        <form onSubmit={handleSubmit} className="bp-limit-select">
                            <span>Mostrar:</span>
                            <input
                                type="text"
                                value={tempLimit}
                                onChange={(e) => setTempLimit(e.target.value)}
                                onKeyDown={soloNumeros}
                                className="bp-filtro-input"
                                style={{ width: "80px", textAlign: "center" }}
                            />
                            <button type="submit" className="bp-btn">
                                Actualizar
                            </button>
                        </form>
                    </div>
                </section>

                <div className="bp-catalogo-divider" />

                {/* GRID */}
                <div className="bp-catalogo-grid">
                    {animadosPagina.map((a) => (
                        <AnimadoCard
                            key={a.Id}
                            animado={a}
                            showToast={showToast}
                            from={location.pathname + location.search}
                        />
                    ))}
                </div>

                {/* PAGINACIÓN */}
                <div className="bp-catalogo-paginacion">
                    <span className="bp-catalogo-count">
                        Mostrando {startIndex + 1} - {Math.min(endIndex, limit)} de {limit.toLocaleString()} animados
                    </span>

                    <Paginacion
                        page={page}
                        totalPages={totalPages}
                        onPageChange={(p) => {
                            setPage(p);
                            const params = { page: p, limit };
                            setSearchParams(params);
                        }}
                    />
                </div>
            </div>
        </>
    );
}