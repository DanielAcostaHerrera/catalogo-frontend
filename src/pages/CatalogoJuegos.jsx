import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { GET_CATALOGO, GET_CATALOGO_FILTRADO } from "../graphql";
import JuegoCard from "../components/JuegoCard";
import Paginacion from "../components/Paginacion";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { useRestaurarScroll } from "../hooks/useRestaurarScroll";
import { useAuth } from "../context/AuthContext";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import FilterListIcon from "@mui/icons-material/FilterList";
import UpdateIcon from "@mui/icons-material/Update";
import AddIcon from "@mui/icons-material/Add";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import SearchIcon from "@mui/icons-material/Search";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo.png`;

export default function CatalogoJuegos({ showToast }) {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const auth = useAuth();
    const navigate = useNavigate();

    const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
    const [limit, setLimit] = useState(Number(searchParams.get("limit")) || 100);
    const [openFiltros, setOpenFiltros] = useState(false);

    const [filtros, setFiltros] = useState({
        nombre: searchParams.get("nombre") || "",
        tamanoMin: searchParams.get("tamanoMin") || "",
        tamanoMax: searchParams.get("tamanoMax") || "",
        annoMin: searchParams.get("annoMin") || "",
        annoMax: searchParams.get("annoMax") || "",
        precioMin: searchParams.get("precioMin") || "",
        precioMax: searchParams.get("precioMax") || "",
    });

    const [nombreTemp, setNombreTemp] = useState(filtros.nombre);
    const [tamanoMinTemp, setTamanoMinTemp] = useState(filtros.tamanoMin);
    const [tamanoMaxTemp, setTamanoMaxTemp] = useState(filtros.tamanoMax);
    const [precioMinTemp, setPrecioMinTemp] = useState(filtros.precioMin);
    const [precioMaxTemp, setPrecioMaxTemp] = useState(filtros.precioMax);
    const [annoMinTemp, setAnnoMinTemp] = useState(filtros.annoMin);
    const [annoMaxTemp, setAnnoMaxTemp] = useState(filtros.annoMax);

    const [busqueda, setBusqueda] = useState(searchParams.get("nombre") || "");

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--bp-fondo-url",
            `url("${FONDO_URL}")`
        );
    }, []);

    const soloAnios = (e) => {
        const allowed = ["Backspace", "Tab", "ArrowLeft", "ArrowRight", "Delete", "Enter"];
        if (!/[0-9]/.test(e.key) && !allowed.includes(e.key)) {
            e.preventDefault();
        }
    };

    const soloNumeros = (e, permitirDecimal = false) => {
        const allowed = ["Backspace", "Tab", "ArrowLeft", "ArrowRight", "Delete", "Enter"];
        if (permitirDecimal) allowed.push(".");
        if (!/[0-9]/.test(e.key) && !allowed.includes(e.key)) {
            e.preventDefault();
        }
    };

    const aplicarFiltros = () => {
        const p = new URLSearchParams();

        if (nombreTemp.trim() !== "") p.set("nombre", nombreTemp.trim());

        const currentYear = new Date().getFullYear();

        if (annoMinTemp !== "") {
            const y = parseInt(annoMinTemp);
            if (isNaN(y) || y < 1970 || y > currentYear) {
                alert(`Año mínimo inválido. Debe estar entre 1970 y ${currentYear}`);
                return;
            }
            p.set("annoMin", y.toString());
        }

        if (annoMaxTemp !== "") {
            const y = parseInt(annoMaxTemp);
            if (isNaN(y) || y < 1970 || y > currentYear) {
                alert(`Año máximo inválido. Debe estar entre 1970 y ${currentYear}`);
                return;
            }
            p.set("annoMax", y.toString());
        }

        if (annoMinTemp !== "" && annoMaxTemp !== "") {
            if (parseInt(annoMinTemp) > parseInt(annoMaxTemp)) {
                alert("El año mínimo no puede ser mayor que el año máximo");
                return;
            }
        }

        if (tamanoMinTemp !== "") {
            const min = parseFloat(tamanoMinTemp);
            if (isNaN(min) || min < 0) {
                alert("Tamaño mínimo inválido");
                return;
            }
            p.set("tamanoMin", min.toString());
        }

        if (tamanoMaxTemp !== "") {
            const max = parseFloat(tamanoMaxTemp);
            if (isNaN(max) || max < 0) {
                alert("Tamaño máximo inválido");
                return;
            }
            p.set("tamanoMax", max.toString());
        }

        if (tamanoMinTemp !== "" && tamanoMaxTemp !== "") {
            if (parseFloat(tamanoMinTemp) > parseFloat(tamanoMaxTemp)) {
                alert("El tamaño mínimo no puede ser mayor que el tamaño máximo");
                return;
            }
        }

        if (precioMinTemp !== "") {
            const min = parseInt(precioMinTemp);
            if (isNaN(min) || min < 0) {
                alert("Precio mínimo inválido");
                return;
            }
            p.set("precioMin", min.toString());
        }

        if (precioMaxTemp !== "") {
            const max = parseInt(precioMaxTemp);
            if (isNaN(max) || max < 0) {
                alert("Precio máximo inválido");
                return;
            }
            p.set("precioMax", max.toString());
        }

        if (precioMinTemp !== "" && precioMaxTemp !== "") {
            if (parseInt(precioMinTemp) > parseInt(precioMaxTemp)) {
                alert("El precio mínimo no puede ser mayor que el precio máximo");
                return;
            }
        }

        p.set("page", 1);
        p.set("limit", limit.toString());
        setPage(1);

        setFiltros({
            nombre: p.get("nombre") || "",
            tamanoMin: p.get("tamanoMin") || "",
            tamanoMax: p.get("tamanoMax") || "",
            annoMin: p.get("annoMin") || "",
            annoMax: p.get("annoMax") || "",
            precioMin: p.get("precioMin") || "",
            precioMax: p.get("precioMax") || "",
        });

        setBusqueda(p.get("nombre") || "");
        setSearchParams(p);
        setOpenFiltros(false);
    };

    const reiniciarCatalogo = () => {
        setFiltros({
            nombre: "",
            tamanoMin: "",
            tamanoMax: "",
            annoMin: "",
            annoMax: "",
            precioMin: "",
            precioMax: "",
        });

        setNombreTemp("");
        setTamanoMinTemp("");
        setTamanoMaxTemp("");
        setPrecioMinTemp("");
        setPrecioMaxTemp("");
        setAnnoMinTemp("");
        setAnnoMaxTemp("");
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

    const hayFiltros =
        filtros.nombre ||
        filtros.tamanoMin ||
        filtros.tamanoMax ||
        filtros.annoMin ||
        filtros.annoMax ||
        filtros.precioMin ||
        filtros.precioMax;

    const query = hayFiltros ? GET_CATALOGO_FILTRADO : GET_CATALOGO;

    const variables = {
        page,
        limit,
        nombre: filtros.nombre || null,
        tamanoMin: filtros.tamanoMin !== "" ? parseFloat(filtros.tamanoMin) : undefined,
        tamanoMax: filtros.tamanoMax !== "" ? parseFloat(filtros.tamanoMax) : undefined,
        annoMin: filtros.annoMin !== "" ? parseInt(filtros.annoMin) : undefined,
        annoMax: filtros.annoMax !== "" ? parseInt(filtros.annoMax) : undefined,
        precioMin: filtros.precioMin !== "" ? parseInt(filtros.precioMin) : undefined,
        precioMax: filtros.precioMax !== "" ? parseInt(filtros.precioMax) : undefined,
    };

    const { loading, error, data } = useQuery(query, {
        variables,
        fetchPolicy: "network-only",
    });

    useRestaurarScroll(!loading);

    if (loading) return <p className="bp-status">Cargando…</p>;
    if (error) return <p className="bp-status bp-status--error">Error: {error.message}</p>;

    const juegos = data?.catalogo?.juegos || data?.catalogoFiltrado?.juegos || [];
    const total = data?.catalogo?.total || data?.catalogoFiltrado?.total || 0;
    const totalPages = Math.ceil(total / limit);

    const handleSubmit = (e) => {
        e.preventDefault();
        aplicarFiltros();
    };

    return (
        <>
            <div className="bp-bg-fixed" aria-hidden="true" />

            <div className="bp-catalogo">
                <section className="bp-catalogo-head">
                    <div className="bp-catalogo-head-left">
                        <div className="bp-catalogo-icon">
                            <SportsEsportsIcon />
                        </div>
                        <div>
                            <h1 className="bp-catalogo-titulo">Catálogo de Juegos</h1>
                            <p className="bp-catalogo-sub">
                                Explora nuestro catálogo y encuentra tu próximo juego favorito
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
                        onClick={() => navigate("/ultimos-estrenos-juegos")}
                    >
                        <UpdateIcon />
                        <span>Últimos estrenos</span>
                    </button>

                    {auth.isLogged && (
                        <button
                            className="bp-btn bp-btn--accent"
                            onClick={() =>
                                navigate("/insertar-juego", { state: { from: location.pathname } })
                            }
                        >
                            <AddIcon />
                            <span>Añadir juego</span>
                        </button>
                    )}
                </div>

                {/* BARRA DE BÚSQUEDA con botón de lupa al final */}
                <form className="bp-search-bar" onSubmit={aplicarBusqueda}>
                    <input
                        type="text"
                        className="bp-search-input"
                        placeholder="Buscar juegos..."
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

                        <div className="bp-filtro">
                            <label htmlFor="annoMin">Año mínimo</label>
                            <input
                                id="annoMin"
                                type="text"
                                value={annoMinTemp}
                                onChange={(e) => setAnnoMinTemp(e.target.value)}
                                onKeyDown={soloAnios}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtro">
                            <label htmlFor="annoMax">Año máximo</label>
                            <input
                                id="annoMax"
                                type="text"
                                value={annoMaxTemp}
                                onChange={(e) => setAnnoMaxTemp(e.target.value)}
                                onKeyDown={soloAnios}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtro">
                            <label htmlFor="tamanoMin">Tamaño mínimo (Gb)</label>
                            <input
                                id="tamanoMin"
                                type="text"
                                value={tamanoMinTemp}
                                onChange={(e) => setTamanoMinTemp(e.target.value.replace(",", "."))}
                                onKeyDown={(e) => soloNumeros(e, true)}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtro">
                            <label htmlFor="tamanoMax">Tamaño máximo (Gb)</label>
                            <input
                                id="tamanoMax"
                                type="text"
                                value={tamanoMaxTemp}
                                onChange={(e) => setTamanoMaxTemp(e.target.value.replace(",", "."))}
                                onKeyDown={(e) => soloNumeros(e, true)}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtro">
                            <label htmlFor="precioMin">Precio mínimo (CUP)</label>
                            <input
                                id="precioMin"
                                type="text"
                                value={precioMinTemp}
                                onChange={(e) => setPrecioMinTemp(e.target.value)}
                                onKeyDown={(e) => soloNumeros(e, false)}
                                className="bp-filtro-input"
                            />
                        </div>

                        <div className="bp-filtro">
                            <label htmlFor="precioMax">Precio máximo (CUP)</label>
                            <input
                                id="precioMax"
                                type="text"
                                value={precioMaxTemp}
                                onChange={(e) => setPrecioMaxTemp(e.target.value)}
                                onKeyDown={(e) => soloNumeros(e, false)}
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
                                onClick={reiniciarCatalogo}
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </form>
                </SwipeableDrawer>

                <div className="bp-catalogo-grid">
                    {juegos.map((j) => (
                        <JuegoCard
                            key={j.Id}
                            juego={j}
                            showToast={showToast}
                            from={location.pathname + location.search}
                        />
                    ))}
                </div>

                <div className="bp-catalogo-paginacion">
                    <span className="bp-catalogo-count">
                        Mostrando 1 - {Math.min(limit, total)} de {total.toLocaleString()} juegos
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