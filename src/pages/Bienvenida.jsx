import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { useNavigate, useLocation, useNavigationType } from "react-router-dom";
import { useRestaurarScroll } from "../hooks/useRestaurarScroll";
import { useAuth } from "../context/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import {
    GET_ULTIMOS_ESTRENOS,
    GET_ULTIMOS_ESTRENOS_SERIES,
    GET_ULTIMOS_ESTRENOS_ANIMADOS,
    GET_ULTIMOS_ESTRENOS_ANIMES,
} from "../graphql";
import "../styles/rediseño.css";

const PORTADAS_BASE = "https://catalogo-backend-f4sk.onrender.com/portadas";

const BASE = import.meta.env.BASE_URL;

const FONDO_URL = `${BASE}fondo.png`;
const HERO_URL = `${BASE}hero.png`;

const CATEGORIAS = [
    {
        ruta: "/catalogo-juegos",
        imagen: `${BASE}categorias/juegos-pc.png`,
    },
    {
        ruta: "/catalogo-series",
        imagen: `${BASE}categorias/series.png`,
    },
    {
        ruta: "/catalogo-animados",
        imagen: `${BASE}categorias/animados.png`,
    },
    {
        ruta: "/catalogo-animes",
        imagen: `${BASE}categorias/animes.png`,
    },
];

const TABS_ACTUALIZACIONES = [
    { id: "juegos", label: "Juegos PC" },
    { id: "series", label: "Series" },
    { id: "animados", label: "Animados" },
    { id: "animes", label: "Animes" },
];

function coverUrl(folder, fileName) {
    return `${PORTADAS_BASE}/${folder}/${fileName}`;
}

function mapJuegos(juegos) {
    return juegos.map((j) => ({
        portada: coverUrl("Portadas Juegos", j.Portada),
        id: j.Id,
        tipo: "juego",
        titulo: j.Nombre,
        meta: [j.AnnoAct, j.TamanoFormateado].filter(Boolean).join(" · "),
    }));
}

function mapSeriesLike(items, folder, tipo) {
    return items.map((s) => ({
        portada: coverUrl(folder, s.Portada),
        id: s.Id,
        tipo,
        titulo: s.Titulo,
        meta: [s.Anno, s.Temporadas != null ? `${s.Temporadas} temp.` : null]
            .filter(Boolean)
            .join(" · "),
    }));
}

function SkeletonFila() {
    return (
        <div className="bp-skeleton-row">
            {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="bp-skeleton-card" />
            ))}
        </div>
    );
}

function tabInicial(historyKey, tipoNav) {
    if (tipoNav !== "POP") return "juegos";
    const saved = sessionStorage.getItem(`pph-bienvenida-tab:${historyKey}`);
    return TABS_ACTUALIZACIONES.some((tab) => tab.id === saved) ? saved : "juegos";
}

export default function Bienvenida() {
    const navigate = useNavigate();
    const location = useLocation();
    const tipoNav = useNavigationType();
    const auth = useAuth();

    const esAdmin = auth.isLogged && auth.user?.rol === "admin";

    const go = (path) =>
        navigate(path, {
            state: { from: location.pathname },
        });

    const rutaEditar = (item) => {
        switch (item.tipo) {
            case "juego":
                return `/editar-juego/${item.id}`;
            case "serie":
                return `/editar-serie/${item.id}`;
            case "animado":
                return `/editar-animado/${item.id}`;
            case "anime":
                return `/editar-anime/${item.id}`;
            default:
                return "/";
        }
    };

    const [tabActiva, setTabActiva] = useState(() =>
        tabInicial(location.key, tipoNav)
    );

    useEffect(() => {
        sessionStorage.setItem(`pph-bienvenida-tab:${location.key}`, tabActiva);
    }, [tabActiva, location.key]);

    const {
        data: juegosData,
        loading: juegosLoading,
        error: juegosError,
    } = useQuery(GET_ULTIMOS_ESTRENOS, { variables: { limit: 25 } });

    const {
        data: seriesData,
        loading: seriesLoading,
        error: seriesError,
    } = useQuery(GET_ULTIMOS_ESTRENOS_SERIES, { variables: { limit: 25 } });

    const {
        data: animadosData,
        loading: animadosLoading,
        error: animadosError,
    } = useQuery(GET_ULTIMOS_ESTRENOS_ANIMADOS, { variables: { limit: 25 } });

    const {
        data: animesData,
        loading: animesLoading,
        error: animesError,
    } = useQuery(GET_ULTIMOS_ESTRENOS_ANIMES, { variables: { limit: 25 } });

    const juegos = juegosData?.ultimosEstrenos?.juegos || [];
    const series = seriesData?.ultimosEstrenosSeries?.series || [];
    const animados = animadosData?.ultimosEstrenosAnimados?.series || [];
    const animes = animesData?.ultimosEstrenosAnimes?.animes || [];

    const porCategoria = {
        juegos: mapJuegos(juegos),
        series: mapSeriesLike(series, "Portadas Series", "serie"),
        animados: mapSeriesLike(animados, "Portadas Animados", "animado"),
        animes: mapSeriesLike(animes, "Portadas Anime", "anime"),
    };

    const actualizaciones = porCategoria[tabActiva] || [];

    const cargandoTab =
        tabActiva === "juegos"
            ? juegosLoading
            : tabActiva === "series"
            ? seriesLoading
            : tabActiva === "animados"
            ? animadosLoading
            : animesLoading;

    const errorTab =
        tabActiva === "juegos"
            ? juegosError
            : tabActiva === "series"
            ? seriesError
            : tabActiva === "animados"
            ? animadosError
            : animesError;

    useRestaurarScroll(!cargandoTab);

    return (
        <>
            <div
                className="bp-bg-fixed"
                aria-hidden="true"
                style={{
                    backgroundImage: `
                        linear-gradient(
                            rgba(7,10,15,.55),
                            rgba(7,10,15,.85)
                        ),
                        url(${FONDO_URL})
                    `,
                }}
            />

            <div className="bp-root">
                <section className="bp-hero">
                    <img
                        src={HERO_URL}
                        alt=""
                        className="bp-hero-bg"
                        aria-hidden="true"
                    />

                    <div className="bp-hero-content">
                        <p className="bp-kicker">¡Bienvenido a</p>

                        <h1 className="bp-title">
                            PixelPlay
                            <span>Habana!</span>
                        </h1>

                        <p className="bp-descripcion">
                            Tu catálogo digital de videojuegos, series, anime y
                            animados en un solo lugar.
                        </p>

                        <p className="bp-hero-extra">
                            Explora, descubre y disfruta tus favoritos. El
                            entretenimiento que buscas está aquí.
                        </p>
                    </div>
                </section>

                <section className="bp-categorias-section">
                    <div className="bp-section-header">
                        <h2>🎮 Nuestro Catálogo</h2>
                    </div>

                    <div className="bp-categorias-grid">
                        {CATEGORIAS.map((cat) => (
                            <button
                                key={cat.ruta}
                                type="button"
                                className="bp-categoria-card"
                                style={{
                                    backgroundImage: `url(${cat.imagen})`,
                                }}
                                onClick={() => go(cat.ruta)}
                            >
                                <span className="bp-categoria-icon">
                                    {cat.icon}
                                </span>

                                <span className="bp-categoria-name">
                                    {cat.nombre}
                                </span>

                                <span className="bp-categoria-arrow">→</span>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="bp-beneficios">
                    <div className="bp-beneficio">
                        <span>🔒</span>
                        <div>
                            <strong>Compra segura</strong>
                            <p>Tus datos protegidos</p>
                        </div>
                    </div>

                    <div className="bp-beneficio">
                        <span>⚡</span>
                        <div>
                            <strong>Proceso rápido</strong>
                            <p>Fácil y sin complicaciones</p>
                        </div>
                    </div>

                    <div className="bp-beneficio">
                        <span>🎧</span>
                        <div>
                            <strong>Soporte confiable</strong>
                            <p>Estamos para ayudarte</p>
                        </div>
                    </div>

                    <div className="bp-beneficio">
                        <span>⭐</span>
                        <div>
                            <strong>Mejor selección</strong>
                            <p>Contenido actualizado</p>
                        </div>
                    </div>
                </section>

                <section
                    className="bp-actualizaciones"
                    aria-label="Últimas actualizaciones"
                >
                    <div className="bp-act-head">
                        <h2 className="bp-act-titulo">
                            <span className="bp-bolt">⚡</span>
                            Últimas actualizaciones
                        </h2>
                    </div>

                    <div className="bp-act-tabs">
                        {TABS_ACTUALIZACIONES.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                className={`bp-act-tab${
                                    tabActiva === tab.id ? " is-active" : ""
                                }`}
                                onClick={() => setTabActiva(tab.id)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {cargandoTab && <SkeletonFila />}

                    {errorTab && (
                        <p className="bp-error">
                            No se pudo cargar esta sección.
                        </p>
                    )}

                    {!cargandoTab && !errorTab && (
                        <div className="bp-act-track">
                            {actualizaciones.map((item) => (
                                <div
                                    key={`${item.tipo}-${item.id}`}
                                    className="bp-act-card bp-act-card-admin"
                                >
                                    <button
                                        type="button"
                                        className="bp-act-card-link"
                                        onClick={() =>
                                            go(
                                                item.tipo === "juego"
                                                    ? `/juego/${item.id}`
                                                    : `/${item.tipo}/${item.id}`
                                            )
                                        }
                                    >
                                        <div className="bp-act-cover">
                                            <img
                                                src={item.portada}
                                                alt={item.titulo}
                                                loading="lazy"
                                            />

                                            <span className="bp-act-badge">
                                                {item.tipo === "juego"
                                                    ? "JUEGO PC"
                                                    : item.tipo.toUpperCase()}
                                            </span>
                                        </div>

                                        <div className="bp-act-body">
                                            <h4>{item.titulo}</h4>
                                            <p>{item.meta}</p>
                                        </div>
                                    </button>

                                    {esAdmin && (
                                        <button
                                            type="button"
                                            className="bp-act-editar"
                                            title={`Editar ${item.titulo}`}
                                            aria-label={`Editar ${item.titulo}`}
                                            onClick={() => go(rutaEditar(item))}
                                        >
                                            <EditIcon fontSize="small" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}