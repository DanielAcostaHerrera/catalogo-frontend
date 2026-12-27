import { useState,useRef,useEffect } from "react";
import { useMutation,gql } from "@apollo/client";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import IconButton from "@mui/material/IconButton";

const CREAR_USUARIO=gql`
mutation CrearUsuario($data:CreateUsuarioInput!){
    crearUsuario(data:$data)
}
`;

export default function RegistroModal({onClose,onLogin}){
    const [usuario,setUsuario]=useState("");
    const [pass,setPass]=useState("");
    const [confirmar,setConfirmar]=useState("");
    const [error,setError]=useState("");
    const [showPass,setShowPass]=useState(false);
    const [showConfirmar,setShowConfirmar]=useState(false);
    const userRef=useRef();

    useEffect(()=>{
        userRef.current?.focus();
    },[]);

    const [crearUsuario,{loading}]=useMutation(CREAR_USUARIO);

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");

        if(pass!==confirmar){
            setError("Las contraseñas no coinciden");
            return;
        }

        if(pass.length<6){
            setError("La contraseña debe tener al menos 6 caracteres");
            return;
        }

        try{
            await crearUsuario({
                variables:{
                    data:{
                        Usuario:usuario,
                        Password:pass,
                        Rol:"cliente"
                    }
                }
            });

            alert("Usuario registrado correctamente");
            onClose();
        }catch(err){
            setError(err.message||"Error al registrar usuario");
        }
    };

    return(
        <div className="auth-overlay" onClick={onClose}>
            <div className="auth-modal" onClick={e=>e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="auth-form">

                    <div className="auth-modal-header">
                        <img src="/logo.png" className="auth-logo" alt="PixelPlay Habana"/>

                        <p className="store-kicker">
                            PixelPlay Habana
                        </p>

                        <h2 className="auth-title">
                            Crear cuenta
                        </h2>

                        <p className="auth-subtitle">
                            Regístrate para comenzar
                        </p>

                        <div className="auth-modal-line"/>
                    </div>

                    <input
                        ref={userRef}
                        className="auth-input"
                        placeholder="Usuario"
                        value={usuario}
                        onChange={e=>setUsuario(e.target.value)}
                        required
                        minLength={3}
                    />

                    <div className="auth-input-container">
                        <input
                            className="auth-input auth-input-pass"
                            type={showPass?"text":"password"}
                            placeholder="Contraseña"
                            value={pass}
                            onChange={e=>setPass(e.target.value)}
                            required
                            minLength={6}
                        />

                        <IconButton
                            type="button"
                            onClick={()=>setShowPass(!showPass)}
                            size="small"
                            sx={{
                                position:"absolute",
                                right:"8px",
                                top:"50%",
                                transform:"translateY(-50%)",
                                color:showPass?"#8f98a0":"#c084fc"
                            }}
                        >
                            {showPass?<VisibilityOff fontSize="small"/>:<Visibility fontSize="small"/>}
                        </IconButton>
                    </div>

                    <div className="auth-input-container">
                        <input
                            className="auth-input auth-input-pass"
                            type={showConfirmar?"text":"password"}
                            placeholder="Confirmar contraseña"
                            value={confirmar}
                            onChange={e=>setConfirmar(e.target.value)}
                            required
                        />

                        <IconButton
                            type="button"
                            onClick={()=>setShowConfirmar(!showConfirmar)}
                            size="small"
                            sx={{
                                position:"absolute",
                                right:"8px",
                                top:"50%",
                                transform:"translateY(-50%)",
                                color:showConfirmar?"#8f98a0":"#c084fc"
                            }}
                        >
                            {showConfirmar?<VisibilityOff fontSize="small"/>:<Visibility fontSize="small"/>}
                        </IconButton>
                    </div>

                    {error&&(
                        <p className="auth-error">
                            ❌ {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-btn-login"
                        disabled={loading}
                    >
                        {loading?"Registrando...":"Registrarse"}
                    </button>

                    <button
                        type="button"
                        className="auth-btn-cancel"
                        onClick={onClose}
                    >
                        Cancelar
                    </button>

                    <p className="auth-register-text">
                        ¿Ya tienes cuenta?{" "}
                        <button
                            type="button"
                            className="auth-register-link"
                            onClick={onLogin}
                        >
                            Inicia sesión
                        </button>
                    </p>

                </form>
            </div>
        </div>
    );
}