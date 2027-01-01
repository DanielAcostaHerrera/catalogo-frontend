import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { GET_CATALOGO_ANIMES, GET_CATALOGO_ANIMES_FILTRADO } from "../graphql";
import AnimeCard from "../components/AnimeCard";
import Paginacion from "../components/Paginacion";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { useRestaurarScroll } from "../hooks/useRestaurarScroll";
import { useAuth } from "../context/AuthContext";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import FilterListIcon from "@mui/icons-material/FilterList";
import UpdateIcon from "@mui/icons-material/Update";
import AddIcon from "@mui/icons-material/Add";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import SearchIcon from "@mui/icons-material/Search";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo.png`;

export default function CatalogoAnimes({ showToast }) {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const auth = useAuth();

    const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
    const [limit, setLimit] = useState(Number(searchParams.get("limit")) || 100);

    const [filtros, setFiltros] = useState({
        nombre: searchParams.get("nombre") || "",
    });

    const [nombreTemp, setNombreTemp] = useState(filtros.nombre);
    const [busqueda, setBusqueda] = useState(searchParams.get("nombre") || "");

    const [openFiltros, setOpenFiltros] = useState(false);
    const [precios, setPrecios] = useState(null);

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--bp-fondo-url",
            `url("${FONDO_URL}")`
        );
    }, []);

    useEffect(() => {
        fetch("https://catalogo-backend-f4sk.onrender.com/precios")
            .then((res) => res.json())
            .then(setPrecios)
            .catch((err) => console.error("Error cargando precios:", err));
    }, []);

    const hayFiltros = filtros.nombre !== "";
    const query = hayFiltros ? GET_CATALOGO_ANIMES_FILTRADO : GET_CATALOGO_ANIMES;
    const variables = {
        page,
        limit,
        titulo: filtros.nombre || null,
    };

    const { loading, error, data } = useQuery(query, {
        variables,
        fetchPolicy: "network-only",
    });

    useRestaurarScroll(Boolean(precios) && !loading);

    if (!precios) return <p className="bp-status">Cargando precios…</p>;
    if (loading) return <p className="bp-status">Cargando…</p>;
    if (error) return <p className="bp-status bp-status--error">Error: {error.message}</p>;

    const animes =
        data?.catalogoAnimes?.animes ||
        data?.catalogoAnimesFiltrado?.animes ||
        [];

    const total =
        data?.catalogoAnimes?.total ||
        data?.catalogoAnimesFiltrado?.total ||
        0;

    const totalPages = Math.ceil(total / limit);

    const aplicarFiltros = () => {
        const p = new URLSearchParams();

        if (nombreTemp.trim() !== "") {
            p.set("nombre", nombreTemp.trim());
        }

        p.set("page", 1);
        p.set("limit", limit.toString());
        setPage(1);

        setFiltros({
            nombre: p.get("nombre") || "",
        });

        setBusqueda(p.get("nombre") || "");
        setSearchParams(p);
        setOpenFiltros(false);
    };

    const reiniciarCatalogo = () => {
        setFiltros({ nombre: "" });
        setNombreTemp("");
        setBusqueda("");
        setPage(1);
        setSearchParams({ page: 1, limit: limit.toString() });
        setOpenFiltros(false);
    };

    const cambiarLimit = (nuevoLimit) => {
        setLimit(nuevoLimit);
        setPage(1);
        const params = {
            ...Object.fromEntries(searchParams.entries()),
            page: 1,
            limit: nuevoLimit,
        };
        setSearchParams(params);
    };

    const aplicarBusqueda = (e) => {
        if (e) e.preventDefault();
        const p = new URLSearchParams(searchParams);
        const valor = busqueda.trim();

        if (valor !== "") {
            p.set("nombre", valor);
        } else {
            p.delete("nombre");
        }

        p.set("page", 1);
        p.set("limit", limit.toString());

        setPage(1);
        setFiltros((prev) => ({ ...prev, nombre: valor }));
        setNombreTemp(valor);
        setSearchParams(p);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        aplicarFiltros();
    };

    return (
        <>
            <div className="bp-bg-fixed" aria-hidden="true" />

            <div className="bp-catalogo">
                {/* CABECERA */}
                <section className="bp-catalogo-head">
                    <div className="bp-catalogo-head-left">
                        <div className="bp-catalogo-icon">
                            <LocalFireDepartmentIcon />
                        </div>
                        <div>
                            <h1 className="bp-catalogo-titulo">Catálogo de Animes</h1>
                            <p className="bp-catalogo-sub">
                                Explora nuestra colección de animes
                            </p>
                        </div>
                    </div>

                    <div className="bp-catalogo-head-right">
                        <label className="bp-limit-select">
                            <span>Mostrar:</span>
                            <select
                                value={limit}
                                onChange={(e) => cambiarLimit(Number(e.target.value))}
                            >
                                <option value={12}>12 por página</option>
                                <option value={24}>24 por página</option>
                                <option value={50}>50 por página</option>
                                <option value={100}>100 por página</option>
                            </select>
                        </label>
                    </div>
                </section>

                <div className="bp-catalogo-divider" />

                {/* BOTONES */}
                <div className="bp-catalogo-actions">
                    <button className="bp-btn" onClick={() => setOpenFiltros(true)}>
                        <FilterListIcon />
                        <span>Filtros</span>
                    </button>

                    {hayFiltros && (
                        <button className="bp-btn bp-btn--ghost" onClick={reiniciarCatalogo}>
                            <span>✕</span>
                            <span>Limpiar filtros</span>
                        </button>
                    )}

                    <button
                        className="bp-btn"
                        onClick={() => navigate("/ultimos-estrenos-animes")}
                    >
                        <UpdateIcon />
                        <span>Últimos estrenos</span>
                    </button>

                    {auth.isLogged && (
                        <button
                            className="bp-btn bp-btn--accent"
                            onClick={() =>
                                navigate("/insertar-anime", {
                                    state: { from: location.pathname + location.search },
                                })
                            }
                        >
                            <AddIcon />
                            <span>Añadir Anime</span>
                        </button>
                    )}
                </div>

                {/* BARRA DE BÚSQUEDA con botón de lupa al final */}
                <form className="bp-search-bar" onSubmit={aplicarBusqueda}>
                    <input
                        type="text"
                        className="bp-search-input"
                        placeholder="Buscar animes..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                    <button
                        type="submit"
                        className="bp-search-button"
                        aria-label="Buscar"
                    >
                        <SearchIcon />
                    </button>
                </form>

                {/* DRAWER DE FILTROS */}
                <SwipeableDrawer
                    anchor="right"
                    open={openFiltros}
                    onClose={() => setOpenFiltros(false)}
                    onOpen={() => setOpenFiltros(true)}
                    disableDiscovery={true}
                    disableSwipeToOpen={true}
                    slotProps={{
                        paper: {
                            className: "bp-drawer-fondo",
                            sx: {
                                backgroundColor: "#0a0e14 !important",
                                backgroundImage: `linear-gradient(rgba(7,10,15,0.75), rgba(7,10,15,0.90)), url(${FONDO_URL}) !important`,
                                backgroundSize: "cover !important",
                                backgroundPosition: "center !important",
                                backgroundRepeat: "no-repeat !important",
                                color: "#e5e7eb !important",
                                borderLeft: "1px solid #263041",
                            },
                        },
                    }}
                >
                    <form className="bp-filtros" onSubmit={handleSubmit}>
                        <h3 className="bp-filtros-titulo">Filtros</h3>

                        <div className="bp-filtro">
                            <label htmlFor="nombre">Nombre</label>
                            <input
                                id="nombre"
                                type="text"
                                value={nombreTemp}
                                onChange={(e) => setNombreTemp(e.target.value)}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtros-botones">
                            <button type="submit" className="bp-btn bp-btn--accent">
                                Aplicar filtros
                            </button>

                            <button
                                type="button"
                                className="bp-btn bp-btn--ghost"
                                onClick={() => {
                                    setNombreTemp("");
                                    reiniciarCatalogo();
                                }}
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </form>
                </SwipeableDrawer>

                {/* GRID */}
                <div className="bp-catalogo-grid">
                    {animes.map((a) => (
                        <AnimeCard
                            key={a.Id}
                            anime={a}
                            from={location.pathname + location.search}
                            showToast={showToast}
                            precioPorCapitulo={Number(precios.series.precioPorCapitulo)}
                        />
                    ))}
                </div>

                {/* PAGINACIÓN */}
                <div className="bp-catalogo-paginacion">
                    <span className="bp-catalogo-count">
                        Mostrando 1 - {Math.min(limit, total)} de {total.toLocaleString()} animes
                    </span>

                    <Paginacion
                        page={page}
                        totalPages={totalPages}
                        onPageChange={(p) => {
                            setPage(p);
                            const params = {
                                ...Object.fromEntries(searchParams.entries()),
                                page: p,
                            };
                            setSearchParams(params);
                        }}
                    />
                </div>
            </div>
        </>
    );
}