import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import Paginacion from "../components/Paginacion";
import {
    FaShoppingCart,
    FaTrash,
    FaWhatsapp,
    FaFileDownload,
    FaArrowLeft,
} from "react-icons/fa";
import "../styles/rediseño.css";

const BASE = import.meta.env.BASE_URL;
const FONDO_URL = `${BASE}fondo.png`;

function CarritoView({ showToast }) {
    const { cartItems, removeFromCart, clearCart, totals } = useCart();
    const auth = useAuth();

    const [page, setPage] = useState(1);
    const limit = 20;
    const totalPages = Math.ceil(cartItems.length / limit);

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const ordenTipo = { juego: 1, serie: 2, anime: 3, animado: 4 };
    const tipoNombres = {
        juego: "🎮 Juegos",
        serie: "🎬 Series",
        anime: "🍥 Animes",
        animado: "🐭 Animados",
    };

    const subtotal = totals.price ?? 0;
    const descuento = auth.isLogged ? subtotal * 0.10 : 0;
    const totalConDescuento = subtotal - descuento;

    const hayContenidoSinTamano = cartItems.some(
        (item) =>
            item.tipo === "serie" ||
            item.tipo === "anime" ||
            item.tipo === "animado"
    );

    const itemsAgrupados = {
        juego: [],
        serie: [],
        anime: [],
        animado: [],
    };

    cartItems.forEach((item) => {
        if (itemsAgrupados[item.tipo]) {
            itemsAgrupados[item.tipo].push(item);
        }
    });

    const generarContenidoAgrupado = () => {
        const grupos = { juego: [], serie: [], anime: [], animado: [] };

        [...cartItems]
            .sort((a, b) => (ordenTipo[a.tipo] ?? 99) - (ordenTipo[b.tipo] ?? 99))
            .forEach((g) => {
                if (g.tipo === "juego") {
                    grupos.juego.push(
                        `${g.nombre} (${(g.Precio ?? g.precio ?? 0).toFixed(2)} CUP) (${
                            g.tamanoFormateado ?? "?"
                        })`
                    );
                } else if (
                    g.tipo === "serie" ||
                    g.tipo === "anime" ||
                    g.tipo === "animado"
                ) {
                    const bloquesTxt = g.bloques
                        ?.map((b) => b.descripcion)
                        .join("\n   ");
                    grupos[g.tipo].push(
                        `${g.nombre} (${(g.Precio ?? g.precio ?? 0).toFixed(2)} CUP)\n   ${
                            bloquesTxt ?? ""
                        }`
                    );
                } else {
                    grupos[g.tipo]?.push(
                        `${g.nombre} (${(g.Precio ?? g.precio ?? 0).toFixed(2)} CUP)`
                    );
                }
            });

        let content = "";
        if (grupos.juego.length) content += "Juegos:\n" + grupos.juego.join("\n") + "\n\n";
        if (grupos.serie.length) content += "Series:\n" + grupos.serie.join("\n") + "\n\n";
        if (grupos.anime.length) content += "Animes:\n" + grupos.anime.join("\n") + "\n\n";
        if (grupos.animado.length) content += "Animados:\n" + grupos.animado.join("\n") + "\n\n";

        if (auth.isLogged) {
            content += `Subtotal: ${subtotal.toFixed(2)} CUP\n`;
            content += `Rebaja (10%): -${descuento.toFixed(2)} CUP\n`;
            content += `Precio total: ${totalConDescuento.toFixed(2)} CUP\n`;
        } else {
            content += `Precio total: ${subtotal.toFixed(2)} CUP\n`;
        }

        content += `Tamaño total: ${(totals.size ?? 0).toFixed(1)} GB`;

        return content;
    };

    const exportTxt = () => {
        const content = generarContenidoAgrupado();
        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "pedido.txt";
        a.click();
        URL.revokeObjectURL(url);

        if (showToast) showToast("Pedido exportado a TXT");
    };

    const enviarWhatsApp = () => {
        const content = generarContenidoAgrupado();
        const mensaje = `Hola, le escribo para realizar el siguiente pedido:\n\n${content}`;
        const numero = "5352524842";
        const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
        window.open(url, "_blank");
    };

    const cartVacio = cartItems.length === 0;

    const secciones = Object.keys(itemsAgrupados)
        .map((tipo) => {
            const items = itemsAgrupados[tipo];
            if (items.length === 0) return null;

            const itemsSeccion = items.filter((item) => {
                const index = cartItems.indexOf(item);
                return index >= startIndex && index < endIndex;
            });

            if (itemsSeccion.length === 0) return null;

            return {
                tipo,
                titulo: tipoNombres[tipo] || tipo,
                items: itemsSeccion,
            };
        })
        .filter(Boolean);

    return (
        <>
            <div className="bp-bg-fixed" aria-hidden="true" />

            <div className="bp-carrito-page">
                {/* CABECERA */}
                <div className="bp-carrito-head">
                    <div className="bp-carrito-head-icon">
                        <FaShoppingCart />
                    </div>
                    <div>
                        <h1 className="bp-carrito-titulo">Carrito de Compras</h1>
                        <p className="bp-carrito-sub">
                            Revisa tu pedido y completa tu compra
                        </p>
                    </div>
                </div>

                <div className="bp-carrito-divider" />

                <div className="bp-carrito-layout">
                    {/* COLUMNA IZQUIERDA: LISTA + BOTONES */}
                    <div className="bp-carrito-main">
                        {cartVacio ? (
                            <div className="bp-carrito-vacio">
                                <div className="bp-carrito-vacio-icon">🛒</div>
                                <h2 className="bp-carrito-vacio-titulo">
                                    Tu carrito está vacío
                                </h2>
                                <p className="bp-carrito-vacio-sub">
                                    Todavía no has añadido ningún producto.
                                </p>
                            </div>
                        ) : (
                            <>
                                {secciones.map(({ tipo, titulo, items }) => (
                                    <div key={tipo} className="bp-carrito-seccion">
                                        <h2 className="bp-carrito-seccion-titulo">
                                            {titulo}
                                        </h2>
                                        <ul className="bp-carrito-lista">
                                            {items.map((g) => {
                                                let carpeta = "";
                                                switch (g.tipo) {
                                                    case "juego":
                                                        carpeta = "Portadas Juegos";
                                                        break;
                                                    case "serie":
                                                        carpeta = "Portadas Series";
                                                        break;
                                                    case "animado":
                                                        carpeta = "Portadas Animados";
                                                        break;
                                                    case "anime":
                                                        carpeta = "Portadas Anime";
                                                        break;
                                                    default:
                                                        carpeta = "";
                                                        break;
                                                }

                                                const portadaUrl = g.portada.includes("Portadas")
                                                    ? `https://catalogo-backend-f4sk.onrender.com/portadas/${g.portada}`
                                                    : `https://catalogo-backend-f4sk.onrender.com/portadas/${carpeta}/${g.portada}`;

                                                return (
                                                    <li key={g.id} className="bp-carrito-item">
                                                        <img
                                                            src={portadaUrl}
                                                            alt={g.nombre}
                                                            className="bp-carrito-item-img"
                                                        />
                                                        <div className="bp-carrito-item-info">
                                                            <strong className="bp-carrito-item-nombre">
                                                                {g.nombre}
                                                            </strong>
                                                            <div className="bp-carrito-item-meta">
                                                                {g.tipo === "juego" && (
                                                                    <span>
                                                                        {g.tamanoFormateado ||
                                                                            "Tamaño desconocido"}
                                                                    </span>
                                                                )}
                                                                {g.bloques && (
                                                                    <span>
                                                                        {g.bloques.map((b, i) => (
                                                                            <span key={i}>
                                                                                {b.descripcion}
                                                                            </span>
                                                                        ))}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="bp-carrito-item-precio">
                                                            {(
                                                                g.Precio ??
                                                                g.precio ??
                                                                0
                                                            ).toFixed(2)}{" "}
                                                            CUP
                                                        </div>
                                                        <button
                                                            className="bp-carrito-item-remove"
                                                            onClick={() =>
                                                                removeFromCart(g.id)
                                                            }
                                                            aria-label="Quitar"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ))}

                                {totalPages > 1 && (
                                    <Paginacion
                                        page={page}
                                        totalPages={totalPages}
                                        onPageChange={setPage}
                                    />
                                )}

                                <div className="bp-carrito-btns">
                                    <button
                                        className="bp-carrito-btn bp-carrito-btn--wa"
                                        onClick={enviarWhatsApp}
                                        disabled={cartVacio}
                                    >
                                        <FaWhatsapp />
                                        <span>WhatsApp</span>
                                    </button>

                                    <button
                                        className="bp-carrito-btn bp-carrito-btn--export"
                                        onClick={exportTxt}
                                        disabled={cartVacio}
                                    >
                                        <FaFileDownload />
                                        <span>Exportar</span>
                                    </button>

                                    <button
                                        className="bp-carrito-btn bp-carrito-btn--danger"
                                        onClick={() => {
                                            clearCart();
                                            if (showToast)
                                                showToast("Carrito vaciado");
                                        }}
                                        disabled={cartVacio}
                                    >
                                        <FaTrash />
                                        <span>Vaciar</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* COLUMNA DERECHA: RESUMEN DE COMPRA */}
                    <aside className="bp-carrito-resumen-box">
                        <div className="bp-carrito-resumen-head">
                            <FaShoppingCart />
                            <h2>Resumen de Compra</h2>
                        </div>

                        <div className="bp-carrito-resumen-line">
                            <span>
                                Subtotal ({cartItems.length}{" "}
                                {cartItems.length === 1 ? "producto" : "productos"})
                            </span>
                            <span>{subtotal.toFixed(2)} CUP</span>
                        </div>

                        {auth.isLogged && (
                            <div className="bp-carrito-resumen-line">
                                <span>Rebaja (10%)</span>
                                <span className="bp-carrito-descuento">
                                    -{descuento.toFixed(2)} CUP
                                </span>
                            </div>
                        )}

                        <div className="bp-carrito-resumen-line">
                            <span>Tamaño total</span>
                            <span>{(totals.size ?? 0).toFixed(1)} GB</span>
                        </div>

                        {hayContenidoSinTamano && (
                            <p className="bp-carrito-advertencia">
                                ⚠ El tamaño calculado no incluye series/animados/anime
                            </p>
                        )}

                        <div className="bp-carrito-resumen-total">
                            <span>Total</span>
                            <span>{totalConDescuento.toFixed(2)} CUP</span>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}

export default CarritoView;