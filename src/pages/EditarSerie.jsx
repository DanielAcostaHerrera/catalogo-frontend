import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { useReducer, useEffect } from "react";
import { ACTUALIZAR_SERIE } from "../mutations";
import { GET_SERIE } from "../graphql";
import { useAuth, authContext } from "../context/AuthContext";
import "../styles/rediseño.css";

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

export default function EditarSerie() {
    const auth = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [actualizarSerie] = useMutation(ACTUALIZAR_SERIE);

    const [form, dispatch] = useReducer(formReducer, {
        Titulo: "",
        Anno: "",
        Temporadas: "",
        Sinopsis: "",
        Episodios: "",
    });

    const normalizarTexto = (txt) =>
        txt ? txt.replace(/\\n/g, "\n") : "";

    const prepararTexto = (txt) =>
        txt.replace(/\r/g, "").replace(/\n/g, "\\n");

    const validarAnno = (valor) => {
        if (!/^\d{4}$/.test(valor)) return null;

        const year = Number(valor);
        const currentYear = new Date().getFullYear();

        if (year >= 1970 && year <= currentYear)
            return year;

        return null;
    };

    const { loading, error, data } = useQuery(GET_SERIE, {
        variables: { id: Number(id) },
        fetchPolicy: "network-only",
    });

    useEffect(() => {
        if (!data?.serie) return;

        const s = data.serie;

        dispatch({
            type: "SET_FORM",
            payload: {
                Titulo: s.Titulo,
                Anno: String(s.Anno),
                Temporadas: String(s.Temporadas),
                Sinopsis: normalizarTexto(s.Sinopsis),
                Episodios: normalizarTexto(s.Episodios),
            },
        });
    }, [data]);

    if (!auth.isLogged || auth.user?.rol !== "admin") {
        navigate("/acceso-denegado");
        return null;
    }

    if (loading)
        return (
            <div className="bp-detalle-page">
                <p className="bp-status">Cargando…</p>
            </div>
        );

    if (error)
        return (
            <div className="bp-detalle-page">
                <p className="bp-status bp-status--error">
                    Error: {error.message}
                </p>
            </div>
        );

    const s = data.serie;

    const portadaUrl =
        `https://catalogo-backend-f4sk.onrender.com/portadas/Portadas Series/${s.Portada}`;

    const handleChange = (e) => {
        dispatch({
            type: "CHANGE",
            field: e.target.name,
            value: e.target.value,
        });
    };

    const construirPayload = () => {
        const payload = { Id: s.Id };

        if (form.Titulo.trim() === "") {
            alert("El título es obligatorio");
            return null;
        }

        payload.Titulo = form.Titulo.trim();

        const anno = validarAnno(form.Anno);

        if (anno === null) {
            alert("El año debe ser válido");
            return null;
        }

        payload.Anno = anno;

        if (
            form.Temporadas.trim() === "" ||
            isNaN(Number(form.Temporadas))
        ) {
            alert("Las temporadas deben ser un número válido");
            return null;
        }

        payload.Temporadas = Number(form.Temporadas);

        if (form.Sinopsis.trim() !== "")
            payload.Sinopsis = prepararTexto(form.Sinopsis);

        if (form.Episodios.trim() !== "")
            payload.Episodios = prepararTexto(form.Episodios);

        return payload;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = construirPayload();

        if (!payload) return;

        try {
            const res = await actualizarSerie({
                variables: { data: payload },
                context: authContext(),
                refetchQueries: [
                    {
                        query: GET_SERIE,
                        variables: { id: Number(id) },
                    },
                ],
            });

            if (res.data.actualizarSerie) {
                alert("Serie actualizada correctamente");

                navigate(`/serie/${id}`, {
                    state: {
                        from:
                            location.state?.from ||
                            "/catalogo-series",
                    },
                });
            } else {
                alert("No se pudo actualizar la serie");
            }
        } catch (err) {
            console.error(err);

            const msg =
                err?.message ||
                err?.graphQLErrors?.[0]?.message ||
                err?.networkError?.result?.errors?.[0]?.message ||
                "";

            if (
                msg.includes("No autorizado") ||
                msg.includes("Unauthorized") ||
                msg.includes("Forbidden")
            ) {
                alert("No tienes permisos para realizar esta acción");
                return;
            }

            alert("Error actualizando la serie");
        }
    };

    return (
        <>
            <div className="bp-bg-fixed" />

            <div className="bp-detalle-page">
                <div className="bp-detalle-header">
                    <p className="store-kicker">Editar serie</p>
                    <h1 className="bp-input-titulo-texto">{s.Titulo}</h1>
                    <p className="bp-detalle-descripcion">
                        Actualiza los datos de esta serie
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bp-detalle-layout">
                    <div className="bp-detalle-main">
                        <div className="bp-detalle-portada">
                            <img
                                src={portadaUrl}
                                alt={s.Titulo}
                                className="bp-detalle-portada-img"
                            />
                        </div>

                        <div className="bp-detalle-info">
                            <label className="bp-detalle-meta-label">
                                Título
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="Titulo"
                                value={form.Titulo}
                                onChange={handleChange}
                            />

                            <label className="bp-detalle-meta-label">
                                Año de estreno
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="Anno"
                                value={form.Anno}
                                onChange={handleChange}
                            />

                            <label className="bp-detalle-meta-label">
                                Temporadas
                            </label>

                            <input
                                className="bp-input-meta-full"
                                name="Temporadas"
                                value={form.Temporadas}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="bp-detalle-extra">
                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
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
                                Episodios
                            </h2>

                            <textarea
                                className="bp-detalle-textarea"
                                name="Episodios"
                                value={form.Episodios}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="bp-detalle-acciones">
                        <button
                            type="submit"
                            className="bp-detalle-add"
                        >
                            Guardar cambios
                        </button>

                        <button
                            type="button"
                            className="bp-detalle-add"
                            onClick={() => navigate(`/serie/${id}`)}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}