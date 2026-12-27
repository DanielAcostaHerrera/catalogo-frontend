import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GET_JUEGO } from "../graphql";
import { useCart } from "../context/CartContext";
import {
    FaHdd,
    FaCalendarAlt,
    FaTag,
    FaListAlt,
    FaCogs,
    FaShoppingCart,
    FaArrowLeft,
    FaGoogle,
} from "react-icons/fa";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo.png`;

const normalizarTexto = (txt) => (txt ? txt.replace(/\\n/g, "\n") : "");

const limpiarNombreParaBusqueda = (nombre) =>
    (nombre || "").replace(/\[.*?\]/g, "").trim();

function StoreStatus({ error, children }) {
    return (
        <div className="bp-detalle-page">
            <p className={error ? "bp-status bp-status--error" : "bp-status"}>
                {children}
            </p>
        </div>
    );
}

function separarRequisitos(texto) {
    if (!texto) return { minimos: "", recomendados: "" };

    const normalizado = texto
        .replace(/\\\\n/g, "\n")
        .replace(/\\n/g, "\n")
        .trim();

    const normalizar = (valor) =>
        valor
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const textoBusqueda = normalizar(normalizado);

    const regex = /\b(?:requisitos\s+)?(minimos|recomendados)\b/g;

    const coincidencias = [...textoBusqueda.matchAll(regex)];

    if (coincidencias.length === 0) {
        return {
            minimos: normalizado,
            recomendados: "",
        };
    }

    let minimos = "";
    let recomendados = "";

    coincidencias.forEach((coincidencia, index) => {
        const inicio = coincidencia.index;

        const fin = index + 1 < coincidencias.length
            ? coincidencias[index + 1].index
            : normalizado.length;

        const bloque = normalizado.slice(inicio, fin).trim();

        if (coincidencia[1] === "minimos") {
            minimos += (minimos ? "\n\n" : "") + bloque;
        } else {
            recomendados += (recomendados ? "\n\n" : "") + bloque;
        }
    });

    return {
        minimos: minimos.trim(),
        recomendados: recomendados.trim(),
    };
}

export default function JuegoDetalles({ showToast }) {
    const { id } = useParams();
    const { addToCart } = useCart();

    const [tabReq, setTabReq] = useState("minimos");

    const { loading, error, data } = useQuery(GET_JUEGO, {
        variables: { id: Number(id) },
        fetchPolicy: "network-only",
    });

    if (loading) return <StoreStatus>Cargando…</StoreStatus>;
    if (error) return <StoreStatus error>Error: {error.message}</StoreStatus>;

    const j = data?.juego;
    if (!j) return <StoreStatus>No se encontró el juego.</StoreStatus>;

    const portadaUrl = `https://catalogo-backend-f4sk.onrender.com/portadas/Portadas Juegos/${j.Portada}`;
    const anno = j.Nombre?.toLowerCase().includes("[online]")
        ? new Date().getFullYear()
        : j.AnnoAct || "No disponible";

    const { minimos, recomendados } = separarRequisitos(j.Requisitos);
    const requiereMin = minimos.trim() !== "";
    const requiereRec = recomendados.trim() !== "";
    const textoRequisitos = tabReq === "minimos" ? minimos : recomendados;

    const handleAddToCart = () => {
        const item = {
            id: j.Id,
            tipo: "juego",
            nombre: j.Nombre,
            portada: `Portadas Juegos/${j.Portada}`,
            precio: j.Precio ?? 0,
            tamanoFormateado: j.TamanoFormateado ?? "Tamaño desconocido",
        };

        const result = addToCart(item);

        if (showToast) {
            if (result.status === "added") {
                showToast("Juego añadido correctamente");
            } else {
                showToast("Este juego ya está en el carrito");
            }
        }
    };

    const buscarEnGoogle = () => {
        const nombreLimpio = limpiarNombreParaBusqueda(j.Nombre);
        const query = encodeURIComponent(`Requisitos ${nombreLimpio}`);
        window.open(`https://www.google.com/search?q=${query}`, "_blank");
    };


    return (
        <>
            <div className="bp-bg-fixed" aria-hidden="true" />

            <div className="bp-detalle-page">               

                <div className="bp-detalle-layout">
                    <div className="bp-detalle-main">
                        <div className="bp-detalle-portada">
                            <img
                                src={portadaUrl}
                                alt={j.Nombre}
                                className="bp-detalle-portada-img"
                            />
                        </div>

                        <div className="bp-detalle-info">
                            <h1 className="bp-detalle-titulo">{j.Nombre}</h1>

                            <p className="bp-detalle-descripcion">
                                Información del juego y detalles principales.
                            </p>

                            <div className="bp-detalle-meta">
                                <div className="bp-detalle-meta-item">
                                    <span className="bp-detalle-meta-icono">
                                        <FaHdd />
                                    </span>
                                    <div className="bp-detalle-meta-texto">
                                        <span className="bp-detalle-meta-label">
                                            Tamaño
                                        </span>
                                        <span className="bp-detalle-meta-valor">
                                            {j.TamanoFormateado || "No disponible"}
                                        </span>
                                    </div>
                                </div>

                                <div className="bp-detalle-meta-item">
                                    <span className="bp-detalle-meta-icono">
                                        <FaCalendarAlt />
                                    </span>
                                    <div className="bp-detalle-meta-texto">
                                        <span className="bp-detalle-meta-label">
                                            Actualizado
                                        </span>
                                        <span className="bp-detalle-meta-valor">
                                            {anno}
                                        </span>
                                    </div>
                                </div>

                                <div className="bp-detalle-meta-item">
                                    <span className="bp-detalle-meta-icono">
                                        <FaTag />
                                    </span>
                                    <div className="bp-detalle-meta-texto">
                                        <span className="bp-detalle-meta-label">
                                            Precio
                                        </span>
                                        <span className="bp-detalle-meta-valor bp-detalle-precio">
                                            {j.Precio
                                                ? `${j.Precio} CUP`
                                                : "No disponible"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="bp-detalle-acciones">
                                <button
                                    className="bp-detalle-add"
                                    onClick={handleAddToCart}
                                >
                                    <FaShoppingCart />
                                    <span>Añadir al carrito</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bp-detalle-extra">
                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                <FaListAlt className="bp-detalle-card-icono" />
                                Sinopsis
                            </h2>
                            <p className="bp-detalle-card-text">
                                {normalizarTexto(j.Sinopsis) ||
                                    "Sin sinopsis disponible."}
                            </p>
                        </div>

                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                <FaCogs className="bp-detalle-card-icono" />
                                Requisitos
                            </h2>

                            {(requiereMin || requiereRec) && (
                                <>
                                    <div className="bp-detalle-tabs">
                                        {requiereMin && (
                                            <button
                                                className={`bp-detalle-tab${
                                                    tabReq === "minimos"
                                                        ? " is-active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setTabReq("minimos")
                                                }
                                            >
                                                Mínimos
                                            </button>
                                        )}
                                        {requiereRec && (
                                            <button
                                                className={`bp-detalle-tab${
                                                    tabReq === "recomendados"
                                                        ? " is-active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setTabReq("recomendados")
                                                }
                                            >
                                                Recomendados
                                            </button>
                                        )}
                                    </div>

                                    <div className="bp-detalle-requisitos">
                                        {textoRequisitos}
                                    </div>
                                </>
                            )}

                            {!requiereMin && !requiereRec && (
                                <>
                                    <p className="bp-detalle-card-text">
                                        No disponibles.
                                    </p>

                                    {j.Requisitos === "No disponible" && (
                                        <button
                                            className="bp-detalle-add"
                                            onClick={buscarEnGoogle}
                                        >
                                            <FaGoogle />
                                            <span>Buscar en Google</span>
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}