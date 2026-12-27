import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { useReducer, useEffect } from "react";
import { ACTUALIZAR_ANIMADO } from "../mutations";
import { GET_ANIMADO } from "../graphql";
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

export default function EditarAnimado() {
    const auth = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [actualizarAnimado] = useMutation(ACTUALIZAR_ANIMADO);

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

    const { loading, error, data } = useQuery(GET_ANIMADO, {
        variables: { id: Number(id) },
        fetchPolicy: "network-only",
    });

    useEffect(() => {
        if (!data?.animado) return;

        const a = data.animado;

        dispatch({
            type: "SET_FORM",
            payload: {
                Titulo: a.Titulo,
                Anno: String(a.Anno),
                Temporadas: String(a.Temporadas),
                Sinopsis: normalizarTexto(a.Sinopsis),
                Episodios: normalizarTexto(a.Episodios),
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

    const a = data.animado;

    const portadaUrl =
        `https://catalogo-backend-f4sk.onrender.com/portadas/Portadas Animados/${a.Portada}`;

    const handleChange = (e) => {
        dispatch({
            type: "CHANGE",
            field: e.target.name,
            value: e.target.value,
        });
    };

    const construirPayload = () => {
        const payload = { Id: a.Id };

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
            const res = await actualizarAnimado({
                variables: { data: payload },
                context: authContext(),
                refetchQueries: [
                    {
                        query: GET_ANIMADO,
                        variables: { id: Number(id) },
                    },
                ],
            });

            if (res.data.actualizarAnimado) {
                alert("Animado actualizado correctamente");

                navigate(`/animado/${id}`, {
                    state: {
                        from:
                            location.state?.from ||
                            "/catalogo-animados",
                    },
                });
            } else {
                alert("No se pudo actualizar el animado");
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

            alert("Error actualizando el animado");
        }
    };

    return (
        <>
            <div className="bp-bg-fixed" />

            <div className="bp-detalle-page">
                <div className="bp-detalle-header">
                    <p className="store-kicker">Editar animado</p>
                    <h1 className="bp-input-titulo-texto">{a.Titulo}</h1>
                    <p className="bp-detalle-descripcion">
                        Actualiza los datos de este animado
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bp-detalle-layout">
                    <div className="bp-detalle-main">
                        <div className="bp-detalle-portada">
                            <img
                                src={portadaUrl}
                                alt={a.Titulo}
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
                            onClick={() => navigate(`/animado/${id}`)}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}