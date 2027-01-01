import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const RUTAS_QUE_RESTAURAN = new Set([
    "/",
    "/catalogo-juegos",
    "/catalogo-series",
    "/catalogo-animados",
    "/catalogo-animes",
]);

function claveScroll(historyKey) {
    return `pph-scroll:${historyKey}`;
}

function guardarScroll(historyKey, event) {
    if (event && event.isTrusted === false) return;

    const y = window.scrollY;
    const clave = claveScroll(historyKey);
    const previo = Number(sessionStorage.getItem(clave) || "0");
    const maximo = document.documentElement.scrollHeight - window.innerHeight;

    // Si el contenido se acorta al salir, el navegador sube solo hasta arriba.
    // Esa posición no debe pisar el scroll que el usuario tenía en el listado.
    if (y < 1 && previo > 80 && maximo + 16 < previo) return;

    sessionStorage.setItem(clave, String(y));
}

export function useRestaurarScroll(listo) {
    const location = useLocation();
    const tipoNav = useNavigationType();
    const aplicado = useRef(null);

    useLayoutEffect(() => {
        if (!listo) return;

        const clave = location.key;
        let cancelado = false;
        let marco = 0;

        if (aplicado.current !== clave) {
            if (tipoNav === "POP") {
                const y = Number(sessionStorage.getItem(claveScroll(clave)) || "0");
                if (y > 0) {
                    let frames = 0;
                    const intentar = () => {
                        if (cancelado) return;
                        window.scrollTo(0, y);
                        frames += 1;
                        const maximo =
                            document.documentElement.scrollHeight - window.innerHeight;
                        if (maximo + 2 < y && frames < 30) {
                            marco = requestAnimationFrame(intentar);
                            return;
                        }
                        aplicado.current = clave;
                    };
                    intentar();
                } else {
                    aplicado.current = clave;
                }
            } else {
                window.scrollTo(0, 0);
                aplicado.current = clave;
            }
        }

        const alScroll = (event) => guardarScroll(clave, event);
        const alPulsar = () => {
            sessionStorage.setItem(claveScroll(clave), String(window.scrollY));
        };
        window.addEventListener("scroll", alScroll, { passive: true });
        window.addEventListener("pointerdown", alPulsar, { passive: true });

        return () => {
            cancelado = true;
            cancelAnimationFrame(marco);
            window.removeEventListener("scroll", alScroll);
            window.removeEventListener("pointerdown", alPulsar);
        };
    }, [listo, location.key, tipoNav]);
}

export function ScrollAlCambiarRuta() {
    const location = useLocation();
    const tipoNav = useNavigationType();

    useLayoutEffect(() => {
        if ("scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual";
        }
        if (RUTAS_QUE_RESTAURAN.has(location.pathname) && tipoNav === "POP") return;
        window.scrollTo(0, 0);
    }, [location.pathname, location.key, tipoNav]);

    return null;
}
