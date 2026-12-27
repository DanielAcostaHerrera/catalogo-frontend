import { useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client";
import "../styles/rediseño.css";
import { useState } from "react";
import { CREAR_ANIMADO } from "../mutations";
import { useAuth, authContext } from "../context/AuthContext";

export default function InsertarAnimado() {
    const navigate=useNavigate();
    const auth=useAuth();

    const [Titulo,setTitulo]=useState("");
    const [Anno,setAnno]=useState("");
    const [Temporadas,setTemporadas]=useState("");
    const [Portada,setPortada]=useState("");
    const [Sinopsis,setSinopsis]=useState("");
    const [Episodios,setEpisodios]=useState("");

    const soloCuatroDigitos=(e,valorActual)=>{
        const allowed=["Backspace","Delete","ArrowLeft","ArrowRight","Tab"];

        if(!/[0-9]/.test(e.key)&&!allowed.includes(e.key)){
            e.preventDefault();
            return;
        }

        if(!/[0-9]/.test(e.key))return;

        const input=e.target;
        const start=input.selectionStart??0;
        const end=input.selectionEnd??0;
        const seleccion=end-start;
        const longitudResultante=valorActual.length-seleccion+1;

        if(longitudResultante>4)e.preventDefault();
    };

    const prepararTexto=(txt)=>
        txt.replace(/\r/g,"").replace(/\n/g,"\\n");

    const validarAnno=(valor)=>{
        if(!/^\d{4}$/.test(valor))return null;

        const year=Number(valor);
        const currentYear=new Date().getFullYear();

        if(year>=1970&&year<=currentYear)return year;

        return null;
    };

    const construirPayload=()=>{
        const payload={};

        if(Titulo.trim()===""){
            alert("El título es obligatorio");
            return null;
        }

        payload.Titulo=Titulo.trim();

        const annoValido=validarAnno(Anno);

        if(annoValido===null){
            alert("El año debe ser un número válido entre 1970 y el actual");
            return null;
        }

        payload.Anno=annoValido;

        if(Temporadas.trim()===""||isNaN(Number(Temporadas))){
            alert("Las temporadas deben ser un número válido");
            return null;
        }

        payload.Temporadas=Number(Temporadas);

        if(Portada.trim()!==""){
            let portada=Portada.trim();

            if(portada.includes(".")){
                if(!portada.toLowerCase().endsWith(".png")){
                    alert("La portada debe terminar en .png");
                    return null;
                }
            }else{
                portada+=".png";
            }

            payload.Portada=portada;
        }

        if(Sinopsis.trim()!=="")
            payload.Sinopsis=prepararTexto(Sinopsis);

        if(Episodios.trim()!=="")
            payload.Episodios=prepararTexto(Episodios);

        return payload;
    };

    const [crearAnimado]=useMutation(CREAR_ANIMADO);

    const handleSubmit=async(e)=>{
        e.preventDefault();

        const payload=construirPayload();

        if(!payload)return;

        try{
            const res=await crearAnimado({
                variables:{data:payload},
                context:authContext(),
            });

            if(res.data.crearAnimado){
                alert("Animado añadido correctamente");
                navigate("/catalogo-animados");
            }else{
                alert("No se pudo añadir el animado");
            }
        }catch(err){
            console.error(err);

            const msg=
                err?.message||
                err?.graphQLErrors?.[0]?.message||
                err?.networkError?.result?.errors?.[0]?.message||
                "";

            if(
                msg.includes("No autorizado")||
                msg.includes("Unauthorized")||
                msg.includes("Forbidden")
            ){
                alert("No tienes permisos para realizar esta acción.");
                return;
            }

            alert("Error añadiendo el animado");
        }
    };

    if(!auth.isLogged){
        navigate("/acceso-denegado");
        return null;
    }

    return(
        <>
            <div className="bp-bg-fixed"/>

            <div className="bp-detalle-page">
                <div className="bp-detalle-header">
                    <p className="store-kicker">Administración</p>
                    <h1 className="bp-input-titulo-texto">Añadir animado</h1>
                    <p className="bp-detalle-descripcion">
                        Completa los datos para publicar un nuevo animado en la tienda
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bp-detalle-layout">
                    <div className="bp-detalle-main">
                        <div className="bp-detalle-portada">
                            <label className="bp-detalle-meta-label">
                                Nombre de la portada
                            </label>

                            <input
                                className="bp-input-meta-full"
                                value={Portada}
                                onChange={e=>setPortada(e.target.value)}
                            />
                        </div>

                        <div className="bp-detalle-info">
                            <label className="bp-detalle-meta-label">
                                Título *
                            </label>

                            <input
                                className="bp-input-meta-full"
                                value={Titulo}
                                onChange={e=>setTitulo(e.target.value)}
                            />

                            <label className="bp-detalle-meta-label">
                                Año de estreno *
                            </label>

                            <input
                                className="bp-input-meta-full"
                                value={Anno}
                                onChange={e=>setAnno(e.target.value)}
                                onKeyDown={e=>soloCuatroDigitos(e,Anno)}
                            />

                            <label className="bp-detalle-meta-label">
                                Temporadas *
                            </label>

                            <input
                                className="bp-input-meta-full"
                                value={Temporadas}
                                onChange={e=>setTemporadas(e.target.value)}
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
                                value={Sinopsis}
                                onChange={e=>setSinopsis(e.target.value)}
                            />
                        </div>

                        <div className="bp-detalle-card">
                            <h2 className="bp-detalle-card-title">
                                Episodios
                            </h2>

                            <textarea
                                className="bp-detalle-textarea"
                                value={Episodios}
                                onChange={e=>setEpisodios(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="bp-detalle-acciones">
                        <button type="submit" className="bp-detalle-add">
                            Añadir animado
                        </button>

                        <button
                            type="button"
                            className="bp-detalle-add"
                            onClick={()=>navigate("/catalogo-animados")}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}