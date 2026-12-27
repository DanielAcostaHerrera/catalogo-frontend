// PARTE 1/2

import { useReducer, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { ACTUALIZAR_JUEGO } from "../mutations";
import { GET_JUEGO } from "../graphql";
import { useAuth, authContext } from "../context/AuthContext";
import {
    FaHdd,
    FaCalendarAlt,
    FaListAlt,
    FaCogs,
    FaSave,
    FaTimes,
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

const formReducer = (state, action) => {
    switch (action.type) {
        case "SET_FORM":
            return { ...state, ...action.payload };
        case "CHANGE":
            return { ...state, [action.field]: action.value };
        default:
            return state;
    }
};

export default function EditarJuego() {
    const auth = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [actualizarJuego] = useMutation(ACTUALIZAR_JUEGO);

    const [form, dispatch] = useReducer(formReducer, {
        Nombre: "",
        Tamano: "",
        AnnoAct: "",
        Sinopsis: "",
        Requisitos: "",
    });

    const { loading, error, data } = useQuery(GET_JUEGO, {
        variables: { id: Number(id) },
        fetchPolicy: "network-only",
    });

    useEffect(() => {
        if (!data?.juego) return;

        const j = data.juego;

        dispatch({
            type: "SET_FORM",
            payload: {
                Nombre: j.Nombre,
                Tamano: j.TamanoFormateado || "",
                AnnoAct: String(j.AnnoAct || ""),
                Sinopsis: j.Sinopsis?.replace(/\\n/g, "\n") || "",
                Requisitos: j.Requisitos?.replace(/\\n/g, "\n") || "",
            },
        });
    }, [data]);

    if (!auth.isLogged || auth.user?.rol !== "admin") {
        navigate("/acceso-denegado");
        return null;
    }

    if (loading) return <StoreStatus>Cargando…</StoreStatus>;
    if (error) return <StoreStatus error>Error: {error.message}</StoreStatus>;

    const j = data.juego;

    const portadaUrl =
        `https://catalogo-backend-f4sk.onrender.com/portadas/Portadas Juegos/${j.Portada}`;

    const handleChange = (e) => {
        dispatch({
            type: "CHANGE",
            field: e.target.name,
            value: e.target.value,
        });
    };

    const soloCuatroDigitos = (e, valorActual) => {
        const allowed = [
            "Backspace",
            "Delete",
            "ArrowLeft",
            "ArrowRight",
            "Tab",
        ];

        if (!/[0-9]/.test(e.key) && !allowed.includes(e.key)) {
            e.preventDefault();
            return;
        }

        if (!/[0-9]/.test(e.key)) return;

        const input = e.target;
        const seleccion =
            (input.selectionEnd ?? 0) - (input.selectionStart ?? 0);

        if (valorActual.length - seleccion + 1 > 4) {
            e.preventDefault();
        }
    };

    const parseTamano = (valor) => {
        const match = valor
            .trim()
            .match(/^(\d+(?:[.,]\d+)?)\s*(MB|Mb|mb|GB|Gb|gb)?$/);

        if (!match) return null;

        const num = Number(match[1].replace(",", "."));
        const unidad = match[2]?.toLowerCase();

        if (!unidad || unidad === "mb") return num;
        if (unidad === "gb") return num * 1024;

        return null;
    };

    const validarAnno = (valor) => {
        if (valor.trim() === "" || valor.trim() === "0") return 0;

        if (!/^\d{4}$/.test(valor)) return null;

        const year = Number(valor);
        const actual = new Date().getFullYear();

        return year >= 1970 && year <= actual ? year : null;
    };

    const prepararRequisitos = (txt) =>
        txt.replace(/\r/g, "")
            .replace(/\n\n+/g, "\\n\\n")
            .replace(/\n/g, "\\n");

    const construirPayload = () => {
        const payload = { Id: j.Id };

        if (!form.Nombre.trim()) {
            alert("El nombre es obligatorio");
            return null;
        }

        payload.Nombre = form.Nombre.trim();

        if (form.Tamano.trim().toLowerCase() === "variable") {
            if (!form.Nombre.toLowerCase().includes("[online]")) {
                alert("Solo juegos online pueden usar tamaño variable");
                return null;
            }

            payload.Tamano = j.Tamano;
        } else {
            const tamano = parseTamano(form.Tamano);

            if (tamano === null) {
                alert("Tamaño inválido");
                return null;
            }

            payload.Tamano = tamano;
        }

        const anno = validarAnno(form.AnnoAct);

        if (anno === null) {
            alert("Año inválido");
            return null;
        }

        payload.AnnoAct = anno;

        if (form.Sinopsis.trim())
            payload.Sinopsis = form.Sinopsis.replace(/\n/g, "\\n");

        if (form.Requisitos.trim())
            payload.Requisitos = prepararRequisitos(form.Requisitos);

        return payload;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = construirPayload();

        if (!payload) return;

        try {
            const res = await actualizarJuego({
                variables: { data: payload },
                context: authContext(),
                refetchQueries: [
                    {
                        query: GET_JUEGO,
                        variables: { id: Number(id) },
                    },
                ],
            });

            if (res.data.actualizarJuego) {
                alert("Juego actualizado correctamente");

                navigate(`/juego/${id}`, {
                    state: {
                        from:
                            location.state?.from ||
                            "/catalogo-juegos",
                    },
                });
            }
        } catch (err) {
            console.error(err);
            alert("Error actualizando el juego");
        }
    };
       return (
        <>
            <div className="bp-bg-fixed" />

            <div className="bp-detalle-page">
                <div className="bp-detalle-header">
                    <p className="store-kicker">Editar Juego</p>
                    <h1 className="bp-input-titulo-texto">{j.Nombre}</h1>
                    <p className="bp-detalle-descripcion">
                        Actualiza los datos de este juego
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bp-detalle-layout">
                    <div className="bp-detalle-main">
                        <div className="bp-detalle-portada">
                            <img
                                src={portadaUrl}
                                alt={j.Nombre}
                                className="bp-detalle-portada-img"
                            />
                        </div>

                        <div className="bp-detalle-info">
                            <label className="bp-detalle-meta-label">
                                Nombre
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="Nombre"
                                value={form.Nombre}
                                onChange={handleChange}
                            />

                            <label className="bp-detalle-meta-label">
                                Tamaño
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="Tamano"
                                value={form.Tamano}
                                onChange={handleChange}
                            />

                            <label className="bp-detalle-meta-label">
                                Año de actualización
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="AnnoAct"
                                value={form.AnnoAct}
                                onChange={handleChange}
                                onKeyDown={(e) =>
                                    soloCuatroDigitos(e, form.AnnoAct)
                                }
                            />
                        </div>
                    </div>

                    <div className="bp-detalle-extra">
                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                <FaListAlt className="bp-detalle-card-icono" />
                                Sinopsis
                            </h2>

                            <textarea
                                className="bp-detalle-textarea"
                                name="Sinopsis"
                                value={form.Sinopsis}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                <FaCogs className="bp-detalle-card-icono" />
                                Requisitos
                            </h2>

                            <textarea
                                className="bp-detalle-textarea"
                                name="Requisitos"
                                value={form.Requisitos}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="bp-detalle-acciones">
                        <button
                            type="submit"
                            className="bp-detalle-add"
                        >
                            <FaSave />
                            Guardar cambios
                        </button>

                        <button
                            type="button"
                            className="bp-detalle-add"
                            onClick={() => navigate(`/juego/${id}`)}
                        >
                            <FaTimes />
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}