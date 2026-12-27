import { NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";
import RegistroModal from "../components/RegistroModal";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import Divider from "@mui/material/Divider";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const SERVICIOS = [
    { to: "/catalogo-juegos", label: "Juegos PC", icon: "🎮" },
    { to: "/catalogo-series", label: "Series", icon: "🎬" },
    { to: "/catalogo-animados", label: "Animados", icon: "🐭" },
    { to: "/catalogo-animes", label: "Animes", icon: "🍥" },
];

export default function Header() {
    const { cartItems } = useCart();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [showRegistro, setShowRegistro] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [catalogoAnchor, setCatalogoAnchor] = useState(null);

    const auth = useAuth();

    const catalogoActivo = SERVICIOS.some(
        item => location.pathname === item.to
    );

    const handleAvatarClick = (event) => setAnchorEl(event.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);

    const handleCatalogoOpen = (event) => setCatalogoAnchor(event.currentTarget);
    const handleCatalogoClose = () => setCatalogoAnchor(null);

    return (
        <header className="bp-header">
            <div className="bp-header-container">

                <NavLink to="/" className="bp-logo-link">
                    <img
                        src="/logo.png"
                        alt="PixelPlay Habana"
                        className="bp-logo-img"
                    />

                    <div className="bp-logo-info">
                        <span className="bp-logo-title">
                            PixelPlay Habana
                        </span>

                        <span className="bp-logo-subtitle">
                            El punto de encuentro para gamers y amantes del entretenimiento
                        </span>
                    </div>
                </NavLink>

                <nav className="bp-nav">

                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `bp-nav-item${isActive ? " active" : ""}`
                        }
                    >
                        <HomeRoundedIcon fontSize="small" />
                        Inicio
                    </NavLink>

                    <button
                        type="button"
                        className={`bp-nav-item bp-nav-button${catalogoActivo ? " active" : ""}`}
                        onClick={handleCatalogoOpen}
                    >
                        <AppsRoundedIcon fontSize="small" />
                        Catálogos
                        <span className="bp-arrow">▾</span>
                    </button>

                    <Menu
                        anchorEl={catalogoAnchor}
                        open={Boolean(catalogoAnchor)}
                        onClose={handleCatalogoClose}
                        anchorOrigin={{
                            vertical:"bottom",
                            horizontal:"center",
                        }}
                        transformOrigin={{
                            vertical:"top",
                            horizontal:"center",
                        }}
                        slotProps={{
                            paper:{
                                className:"bp-dropdown-paper",
                            },
                        }}
                    >
                        {SERVICIOS.map((item)=>(
                            <MenuItem
                                key={item.to}
                                component={NavLink}
                                to={item.to}
                                onClick={handleCatalogoClose}
                                className="bp-dropdown-item"
                            >
                                <span className="bp-dropdown-icon">
                                    {item.icon}
                                </span>
                                {item.label}
                            </MenuItem>
                        ))}
                    </Menu>

                    <NavLink
                        to="/info"
                        className={({ isActive }) =>
                            `bp-nav-item${isActive ? " active" : ""}`
                        }
                    >
                        <InfoOutlinedIcon fontSize="small" />
                        Información
                    </NavLink>

                </nav>

                <div className="bp-header-actions">

                    <NavLink
                        to="/carrito"
                        className={({ isActive }) =>
                            `bp-cart-button${isActive ? " active" : ""}`
                        }
                        aria-label="Carrito"
                    >
                        <Badge
                            badgeContent={cartItems.length}
                            sx={{
                                "& .MuiBadge-badge":{
                                    backgroundColor:"#a855f7",
                                    color:"#ffffff",
                                    fontWeight:700,
                                },
                            }}
                        >
                            <ShoppingCartIcon />
                        </Badge>
                    </NavLink>

                    <IconButton
                        onClick={handleAvatarClick}
                        className="bp-avatar-button"
                        aria-label="Cuenta de usuario"
                    >
                        <Avatar
                            alt="Usuario"
                            src={
                                auth.isLogged
                                ? auth.user?.rol==="admin"
                                    ? "/user-foto.png"
                                    : "/user-cliente.png"
                                : ""
                            }
                        >
                            {!auth.isLogged && <AccountCircleIcon />}
                        </Avatar>
                    </IconButton>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                        anchorOrigin={{
                            vertical:"bottom",
                            horizontal:"right",
                        }}
                        transformOrigin={{
                            vertical:"top",
                            horizontal:"right",
                        }}
                        slotProps={{
                            paper:{
                                className:"bp-user-menu",
                            },
                        }}
                    >
                        {auth.isLogged ? (
                            <MenuItem
                                onClick={()=>{
                                    auth.logout();
                                    handleMenuClose();
                                }}
                            >
                                Cerrar sesión
                            </MenuItem>
                        ):(
                            <>
                                <MenuItem
                                    onClick={()=>{
                                        setShowLogin(true);
                                        handleMenuClose();
                                    }}
                                >
                                    Iniciar sesión
                                </MenuItem>

                                <Divider />

                                <MenuItem
                                    onClick={()=>{
                                        setShowRegistro(true);
                                        handleMenuClose();
                                    }}
                                >
                                    Registrarse
                                </MenuItem>
                            </>
                        )}
                    </Menu>

                    <button
                        className="bp-menu-button"
                        onClick={()=>setMenuOpen(true)}
                        aria-label="Abrir menú"
                    >
                        ☰
                    </button>

                </div>

            </div>

            <SwipeableDrawer
                anchor="right"
                open={menuOpen}
                onClose={()=>setMenuOpen(false)}
                onOpen={()=>setMenuOpen(true)}
                disableDiscovery
                disableSwipeToOpen
                slotProps={{
                    paper:{
                        className:"bp-mobile-drawer",
                    },
                }}
            >
                <div className="bp-drawer">
                    <NavLink
                        to="/"
                        className="bp-drawer-logo-link"
                        onClick={()=>setMenuOpen(false)}
                    >
                        <img
                            src="/logo.png"
                            alt="PixelPlay Habana"
                            className="bp-drawer-logo"
                        />

                        <span className="bp-drawer-title">
                            PixelPlay Habana
                        </span>
                    </NavLink>

                    <nav className="bp-drawer-nav">

                        <NavLink
                            to="/"
                            className="bp-drawer-item"
                            onClick={()=>setMenuOpen(false)}
                        >
                            <HomeRoundedIcon fontSize="small" />
                            Inicio
                        </NavLink>

                        <p className="bp-drawer-section">
                            Catálogo
                        </p>

                        {SERVICIOS.map((item)=>(
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className="bp-drawer-item"
                                onClick={()=>setMenuOpen(false)}
                            >
                                <span>{item.icon}</span>
                                {item.label}
                            </NavLink>
                        ))}

                        <div className="bp-drawer-divider" />

                        <NavLink
                            to="/info"
                            className="bp-drawer-item"
                            onClick={()=>setMenuOpen(false)}
                        >
                            <InfoOutlinedIcon fontSize="small" />
                            Información
                        </NavLink>

                    </nav>
                </div>
            </SwipeableDrawer>

            {showLogin && (
                <LoginModal
                    onClose={()=>setShowLogin(false)}
                    onRegister={()=>{
                        setShowLogin(false);
                        setShowRegistro(true);
                    }}
                />
            )}

            {showRegistro && (
                <RegistroModal
                    onClose={()=>setShowRegistro(false)}
                    onLogin={()=>{
                        setShowRegistro(false);
                        setShowLogin(true);
                    }}
                />
            )}

        </header>
    );
}