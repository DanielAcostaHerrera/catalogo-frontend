import { useParams, useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GET_ANIMADO } from "../graphql";
import { useCart } from "../context/CartContext";
import {
    FaCalendarAlt,
    FaLayerGroup,
    FaListAlt,
    FaShoppingCart,
} from "react-icons/fa";
import "../styles/rediseño.css";

function StoreStatus({ error, children }) {
    return (
        <div className="bp-detalle-page">
            <p className={error ? "bp-status bp-status--error" : "bp-status"}>
                {children}
            </p>
        </div>
    );
}

export default function AnimadoDetalles({ showToast }) {
    const { id } = useParams();
    const location = useLocation();
    const { cartItems, addToCart, updateCartItem } = useCart();

    const precioPorCapitulo = location.state?.precioPorCapitulo;

    const normalizarTexto = (txt) =>
        txt ? txt.replace(/\\n/g, "\n") : "";

    const { loading, error, data } = useQuery(GET_ANIMADO, {
        variables: { id: Number(id) },
        fetchPolicy: "network-only",
    });

    if (loading) return <StoreStatus>Cargando…</StoreStatus>;
    if (error) return <StoreStatus error>Error: {error.message}</StoreStatus>;

    const a = data?.animado;

    if (!a) return <StoreStatus>No se encontró el animado.</StoreStatus>;

    const portadaUrl =
        `https://catalogo-backend-f4sk.onrender.com/portadas/Portadas Animados/${a.Portada}`;

    const lineas = normalizarTexto(a.Episodios)
        .split("\n")
        .filter((l) => l.trim() !== "");


    const agregarBloque = (nombre, cantidad) => {
        const existente = cartItems.find(
            (item) => item.tipo === "animado" && item.id === a.Id
        );

        const precio = cantidad * Number(precioPorCapitulo);

        if (existente) {
            const repetido = existente.bloques.some(
                (b) => b.descripcion === nombre
            );

            if (repetido) {
                showToast("Este contenido ya está en el carrito");
                return;
            }

            updateCartItem(a.Id, {
                ...existente,
                precio: existente.precio + precio,
                bloques: [
                    ...existente.bloques,
                    {
                        descripcion: nombre,
                    },
                ],
            });
        } else {
            addToCart({
                id: a.Id,
                tipo: "animado",
                nombre: a.Titulo,
                portada: a.Portada,
                precio,
                bloques: [
                    {
                        descripcion: nombre,
                    },
                ],
                Episodios: a.Episodios,
            });
        }

        showToast("Añadido correctamente");
    };


    const agregarAnimadoCompleto = () => {
        const total =
            lineas
                .join(" ")
                .match(/\d+/g)
                ?.reduce((a, b) => a + Number(b), 0) || 0;

        agregarBloque(
            "Animado completo",
            total
        );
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
                                alt={a.Titulo}
                                className="bp-detalle-portada-img"
                            />
                        </div>

                        <div className="bp-detalle-info">
                            <h1 className="bp-detalle-titulo">
                                {a.Titulo}
                            </h1>

                            <p className="bp-detalle-descripcion">
                                Información del animado y detalles principales.
                            </p>

                            <div className="bp-detalle-meta">
                                <div className="bp-detalle-meta-item">
                                    <span className="bp-detalle-meta-icono">
                                        <FaCalendarAlt />
                                    </span>

                                    <div className="bp-detalle-meta-texto">
                                        <span className="bp-detalle-meta-label">
                                            Año de estreno
                                        </span>

                                        <span className="bp-detalle-meta-valor">
                                            {a.Anno || "No disponible"}
                                        </span>
                                    </div>
                                </div>

                                <div className="bp-detalle-meta-item">
                                    <span className="bp-detalle-meta-icono">
                                        <FaLayerGroup />
                                    </span>

                                    <div className="bp-detalle-meta-texto">
                                        <span className="bp-detalle-meta-label">
                                            Temporadas
                                        </span>

                                        <span className="bp-detalle-meta-valor">
                                            {a.Temporadas || "No disponible"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="bp-detalle-acciones">
                                <button
                                    className="bp-detalle-add"
                                    onClick={agregarAnimadoCompleto}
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
                                {normalizarTexto(a.Sinopsis) ||
                                    "Sin sinopsis disponible."}
                            </p>
                        </div>

                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                <FaListAlt className="bp-detalle-card-icono" />
                                Episodios
                            </h2>

                            <div className="bp-detalle-episodios">
                                {lineas.map((linea, idx) => {
                                    const match = linea.match(
                                        /(\d+)\s*Episodios?/i
                                    );

                                    if (!match) {
                                        return (
                                            <div key={idx}>
                                                {linea}
                                            </div>
                                        );
                                    }

                                    const cantidad = Number(match[1]);

                                    const nombre =
                                        linea
                                            .replace(
                                                /-\s*\d+\s*Episodios?/i,
                                                ""
                                            )
                                            .trim();

                                    return (
                                        <div
                                            key={idx}
                                            className="bp-episodio-item"
                                        >
                                            <span>
                                                {linea}
                                            </span>

                                            <button
                                                className="bp-detalle-add bp-episodio-btn"
                                                onClick={() =>
                                                    agregarBloque(
                                                        nombre,
                                                        cantidad
                                                    )
                                                }
                                            >
                                                <FaShoppingCart />
                                                Añadir
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}