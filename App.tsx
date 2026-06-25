import { useState, useEffect, useRef, useCallback } from "react";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDjPsNlcnKWazSHUE1V-gq7Xu-DkbhFFtE",
  authDomain: "modula-bc73e.firebaseapp.com",
  projectId: "modula-bc73e",
  storageBucket: "modula-bc73e.firebasestorage.app",
  messagingSenderId: "873525060646",
  appId: "1:873525060646:web:548c664ec54314a57372e7",
  measurementId: "G-JWKNMYCSEV",
};

const GLB_MODELS = {
  // Google Drive NO permite CORS — el modelo no cargará desde Drive.
  // Solución: subir el .glb a GitHub (raw) u otro CDN gratuito.
  // 1. Ve a https://github.com/new (crea un repo público)
  // 2. Sube el .glb (Add file > Upload files)
  // 3. Abre el archivo y copia el botón "Raw"
  // 4. Pega esa URL aquí abajo (reemplazando la de Drive)
  // Ejemplo: "https://raw.githubusercontent.com/TU_USER/TU_REPO/main/base_basic_shaded.glb",
  1: "https://raw.githubusercontent.com/llontop07/sofa-3d/main/base_basic_shaded.glb",
};

const COLORS = {
  bg: "#F2E8D8",
  bgCard: "#FFFFFF",
  primary: "#C07A4A",
  primaryDark: "#9E6038",
  green: "#6B7A5D",
  dark: "#2B2B2B",
  gray: "#B5B5B5",
  grayLight: "#F0EAE0",
  danger: "#D94040",
};

const SOFA_IMG =
  "https://i.ibb.co/qFVkkMDF/Chat-GPT-Image-16-jun-2026-10-06-56-p-m.png";
const SILLA_IMG =
  "https://i.ibb.co/gL9hxvZj/Chat-GPT-Image-17-jun-2026-12-22-03-p-m.png";
const SOFA_GRIS = "https://i.ibb.co/kgvw9P2P/sofa-gris.png";
const SOFA_VERDE = "https://i.ibb.co/WNQkTzqK/sofa-verde.png";
const SILLA_MARRON =
  "https://i.ibb.co/qtqGfVj/Chat-GPT-Image-17-jun-2026-12-22-48-p-m.png";
const SILLA_GRIS_NEGRA =
  "https://i.ibb.co/pjXkLnYY/Chat-GPT-Image-17-jun-2026-12-23-23-p-m.png";
const SALA_ESTAR =
  "https://i.ibb.co/M4CtFs4/Chat-GPT-Image-17-jun-2026-12-24-38-p-m.png";
const LOGO_IMG =
  "https://i.ibb.co/LzL1CDK3/Chat-GPT-Image-Jun-17-2026-01-39-10-PM.png";

// Per‑color images for catalog products
const MESA_ROBLE_MARRON =
  "https://i.ibb.co/qY5mk9KG/Chat-GPT-Image-Jun-17-2026-02-41-38-PM.png";
const MESA_ROBLE_NEGRO =
  "https://i.ibb.co/9mvS6TtR/Chat-GPT-Image-Jun-17-2026-02-42-41-PM.png";
const ESTANTE_BLANCO =
  "https://i.ibb.co/844FK4dS/Chat-GPT-Image-Jun-17-2026-02-44-22-PM.png";
const ESTANTE_NEGRO =
  "https://i.ibb.co/YT3LmYFT/Chat-GPT-Image-Jun-17-2026-02-45-22-PM.png";
const ESTANTE_VERDE =
  "https://i.ibb.co/g21svSS/Chat-GPT-Image-Jun-17-2026-02-46-30-PM.png";
const SOFA_ESQ_HUESO =
  "https://i.ibb.co/Qv0MLTWM/Chat-GPT-Image-Jun-17-2026-02-48-19-PM.png";
const SOFA_ESQ_NEGRO =
  "https://i.ibb.co/tMTDD3gS/Chat-GPT-Image-Jun-17-2026-02-49-21-PM.png";
const SOFA_ESQ_VERDE =
  "https://i.ibb.co/YHwwwZk/Chat-GPT-Image-Jun-17-2026-02-50-29-PM.png";
const SILLA_EJEC_NEGRO =
  "https://i.ibb.co/jZDL62zg/Chat-GPT-Image-17-jun-2026-02-55-32-p-m.png";
const SILLA_EJEC_GRIS =
  "https://i.ibb.co/Kpdn1Wx9/Chat-GPT-Image-Jun-17-2026-02-54-53-PM.png";
const MESA_COMEDOR_MARRON =
  "https://i.ibb.co/8LLRRYwL/Chat-GPT-Image-Jun-17-2026-02-59-39-PM.png";
const MESA_COMEDOR_NEGRO =
  "https://i.ibb.co/Nn2kbsGB/Chat-GPT-Image-17-jun-2026-02-59-58-p-m.png";
const DORMITORIO_IMG =
  "https://i.ibb.co/DqjgmKj/Chat-GPT-Image-Jun-17-2026-03-20-20-PM.png";

const ModulaLogo = ({ size = 40 }) => (
  <img
    src={LOGO_IMG}
    alt="MODULA"
    style={{ width: size, height: size, borderRadius: 8, objectFit: "cover" }}
  />
);

// ─── PROMO BANNER ─────────────────────────────────────────────────────────────
const PromoBanner = ({ onClose, setPage }) => (
  <div
    style={{
      position: "fixed",
      bottom: 65,
      left: "50%",
      transform: "translateX(-50%)",
      width: 390,
      background: `linear-gradient(90deg, ${COLORS.green} 0%, #8a9a7d 100%)`,
      zIndex: 99,
      display: "flex",
      alignItems: "center",
      padding: "10px 14px",
      gap: 10,
      boxShadow: "0 -2px 12px rgba(0,0,0,0.12)",
    }}
  >
    {/* Icono */}
    <span style={{ fontSize: 22, flexShrink: 0 }}>⭐</span>

    {/* Texto */}
    <div
      style={{ flex: 1, cursor: "pointer" }}
      onClick={() => setPage("plans")}
    >
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 700,
          fontSize: 12.5,
          color: "#fff",
          margin: 0,
          lineHeight: 1.3,
        }}
      >
        ¡Vuélvete Premium con 20% OFF — solo hoy! 🎉
      </p>
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontSize: 11,
          color: "rgba(255,255,255,0.85)",
          margin: "2px 0 0",
        }}
      >
        Toca para ver los planes →
      </p>
    </div>

    {/* Botón cerrar */}
    <button
      onClick={onClose}
      style={{
        background: "rgba(255,255,255,0.2)",
        border: "none",
        borderRadius: "50%",
        width: 24,
        height: 24,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: "#fff",
        fontSize: 13,
        fontWeight: 700,
        flexShrink: 0,
        lineHeight: 1,
      }}
    >
      ✕
    </button>
  </div>
);

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
const NavBar = ({ active, setPage }) => {
  const tabs = [
    { id: "home", icon: "🏠", label: "Inicio" },
    { id: "catalog", icon: "🛋️", label: "Catálogo" },
    { id: "ar", icon: "📷", label: "AR" },
    { id: "projects", icon: "📋", label: "Proyectos" },
    { id: "profile", icon: "👤", label: "Perfil" },
  ];
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: 390,
        background: "#fff",
        borderTop: `1px solid ${COLORS.grayLight}`,
        display: "flex",
        zIndex: 100,
        paddingBottom: 8,
      }}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => setPage(t.id)}
          style={{
            flex: 1,
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 10,
            gap: 2,
          }}
        >
          <span style={{ fontSize: 20 }}>{t.icon}</span>
          <span
            style={{
              fontSize: 10,
              color: active === t.id ? COLORS.primary : COLORS.gray,
              fontWeight: active === t.id ? 600 : 400,
              fontFamily: "Montserrat, sans-serif",
            }}
          >
            {t.label}
          </span>
        </button>
      ))}
    </div>
  );
};

const Btn = ({ onClick, children, variant = "primary", style = {} }) => (
  <button
    onClick={onClick}
    style={{
      background:
        variant === "primary"
          ? COLORS.primary
          : variant === "outline"
          ? "transparent"
          : variant === "danger"
          ? COLORS.danger
          : COLORS.grayLight,
      color:
        variant === "primary"
          ? "#fff"
          : variant === "outline"
          ? COLORS.primary
          : variant === "danger"
          ? "#fff"
          : COLORS.dark,
      border: variant === "outline" ? `1.5px solid ${COLORS.primary}` : "none",
      borderRadius: 12,
      padding: "13px 20px",
      fontFamily: "Montserrat, sans-serif",
      fontWeight: 600,
      fontSize: 15,
      cursor: "pointer",
      width: "100%",
      ...style,
    }}
  >
    {children}
  </button>
);

// ─── SPLASH ───────────────────────────────────────────────────────────────────
const SplashScreen = ({ onStart }) => (
  <div
    style={{
      minHeight: "100vh",
      background: COLORS.bg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 32px",
      gap: 24,
      textAlign: "center",
    }}
  >
    <ModulaLogo size={100} />
    <div>
      <h1
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: 4,
          color: COLORS.dark,
          margin: 0,
        }}
      >
        MODULA
      </h1>
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: 2,
          color: COLORS.green,
          margin: "8px 0 0",
        }}
      >
        DISEÑA. VISUALIZA. CREA TU ESPACIO.
      </p>
    </div>
    <p
      style={{
        fontFamily: "Montserrat, sans-serif",
        fontSize: 14,
        color: COLORS.dark,
        opacity: 0.7,
        lineHeight: 1.6,
        maxWidth: 280,
        margin: 0,
      }}
    >
      Personaliza muebles en 3D y visualiza cómo lucen en tu hogar con realidad
      aumentada.
    </p>
    <div style={{ width: "100%", marginTop: 16 }}>
      <Btn onClick={onStart}>Click para empezar</Btn>
    </div>
    <p
      style={{
        fontFamily: "Montserrat, sans-serif",
        fontSize: 12,
        color: COLORS.gray,
        margin: 0,
      }}
    >
      Diseño de interiores moderno y accesible para todos
    </p>
  </div>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const LoginScreen = ({ auth, db, onLogin }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!email.includes("@")) {
      setErr("Ingresa un email válido");
      return;
    }
    if (pass.length < 4) {
      setErr("La contraseña debe tener al menos 4 caracteres");
      return;
    }
    if (isRegister && !name.trim()) {
      setErr("Ingresa tu nombre");
      return;
    }
    setErr("");
    setLoading(true);
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await setDoc(doc(db, "users", cred.user.uid), {
          profile: { name: name.trim(), email, photoURL: "", plan: "Gratis" },
          preferences: { notifEmail: true, offers: true, updates: true },
          projects: [
            {
              id: 1,
              name: "Sala de Estar Moderna",
              date: "Hace 2 días",
              items: "Sofá Moderno + Silla Escandinava",
              status: "Completado",
              emoji: "🛋️",
              img: SALA_ESTAR,
            },
            {
              id: 2,
              name: "Dormitorio Principal",
              date: "Hace 1 semana",
              items: "Cama + Mesa de noche",
              status: "En proceso",
              emoji: "🛏️",
              img: DORMITORIO_IMG,
            },
          ],
          favorites: {},
        });
        onLogin(cred.user, { name: name.trim(), email });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        onLogin(cred.user, null);
      }
    } catch (e) {
      const msgs = {
        "auth/user-not-found": "No hay cuenta con ese email",
        "auth/wrong-password": "Contraseña incorrecta",
        "auth/invalid-credential": "Email o contraseña incorrectos",
        "auth/email-already-in-use": "Este email ya está registrado",
        "auth/weak-password": "La contraseña debe tener al menos 6 caracteres",
        "auth/too-many-requests": "Demasiados intentos. Espera un momento",
      };
      setErr(msgs[e.code] || e.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 16px 14px 44px",
    borderRadius: 12,
    border: `1.5px solid ${COLORS.grayLight}`,
    background: "#fff",
    fontFamily: "Montserrat, sans-serif",
    fontSize: 14,
    color: COLORS.dark,
    boxSizing: "border-box",
    outline: "none",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          marginBottom: 32,
        }}
      >
        <ModulaLogo size={64} />
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          {isRegister ? "Crea tu cuenta" : "Bienvenido a MODULA"}
        </h2>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 13,
            color: COLORS.gray,
            margin: 0,
          }}
        >
          {isRegister ? "Únete y empieza a diseñar" : "Inicia sesión"}
        </p>
      </div>

      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {isRegister && (
          <div style={{ position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: COLORS.gray,
                fontSize: 18,
              }}
            >
              👤
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              style={inputStyle}
            />
          </div>
        )}
        <div style={{ position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: COLORS.gray,
              fontSize: 16,
            }}
          >
            ✉️
          </span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
            type="email"
            style={inputStyle}
          />
        </div>
        <div style={{ position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: COLORS.gray,
              fontSize: 16,
            }}
          >
            🔒
          </span>
          <input
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Contraseña"
            type="password"
            style={inputStyle}
          />
        </div>
        {err && (
          <p
            style={{
              color: COLORS.danger,
              fontSize: 13,
              fontFamily: "Montserrat, sans-serif",
              margin: 0,
            }}
          >
            {err}
          </p>
        )}
        <Btn onClick={handle} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading
            ? "Cargando..."
            : isRegister
            ? "Crear Cuenta"
            : "Iniciar Sesión"}
        </Btn>
      </div>

      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontSize: 13,
          color: COLORS.dark,
          marginTop: 20,
        }}
      >
        {isRegister ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
        <span
          onClick={() => {
            setIsRegister(!isRegister);
            setErr("");
          }}
          style={{ color: COLORS.primary, fontWeight: 600, cursor: "pointer" }}
        >
          {isRegister ? "Inicia sesión" : "Regístrate"}
        </span>
      </p>

      <div
        style={{
          marginTop: 16,
          background: "#fff",
          borderRadius: 12,
          padding: "12px 16px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <p
          style={{
            fontSize: 11,
            color: COLORS.gray,
            fontFamily: "Montserrat, sans-serif",
            margin: "0 0 4px",
            textAlign: "center",
          }}
        >
          Demo: Usa cualquier email y contraseña
        </p>
        <p
          style={{
            fontSize: 12,
            fontFamily: "Montserrat, sans-serif",
            margin: 0,
            textAlign: "center",
          }}
        >
          <strong>Email:</strong> demo@modula.com &nbsp;{" "}
          <strong>Password:</strong> demo123
        </p>
      </div>
    </div>
  );
};

// ─── HOME ─────────────────────────────────────────────────────────────────────
const HomeScreen = ({ user, setPage }) => {
  return (
    <div style={{ paddingBottom: 120 }}>
      <div style={{ padding: "52px 20px 20px", background: COLORS.bg }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 22,
                color: COLORS.dark,
                margin: 0,
              }}
            >
              ¡Hola, {user.name}! 👋
            </h2>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.gray,
                margin: "4px 0 0",
              }}
            >
              Bienvenido a MODULA
            </p>
          </div>
          <ModulaLogo size={40} />
        </div>
      </div>

      <div
        style={{
          margin: "0 20px 20px",
          borderRadius: 16,
          overflow: "hidden",
          position: "relative",
          height: 180,
          background: `linear-gradient(135deg, ${COLORS.green} 0%, #8a9a7d 100%)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to right, rgba(0,0,0,0.55) 0%, transparent 70%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 20,
          }}
        >
          <h3
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: "#fff",
              margin: "0 0 4px",
            }}
          >
            Diseña tu Espacio
          </h3>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              color: "rgba(255,255,255,0.85)",
              margin: "0 0 12px",
            }}
          >
            Visualiza muebles en 3D con realidad aumentada
          </p>
          <button
            onClick={() => setPage("catalog")}
            style={{
              background: COLORS.primary,
              color: "#fff",
              border: "none",
              borderRadius: 20,
              padding: "8px 16px",
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              width: "fit-content",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            Explorar Catálogo →
          </button>
        </div>
      </div>

      <div
        style={{
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {[
          {
            icon: "✨",
            title: "Visualiza en tu Espacio",
            sub: "Usa AR para ver muebles en vivo",
            page: "ar",
          },
          {
            icon: "👥",
            title: "Consulta con Diseñador",
            sub: "Asesoría profesional en vivo",
            page: "consulting",
          },
          {
            icon: "⚡",
            title: "Cotización Instantánea",
            sub: "Obtén presupuesto en segundos",
            page: "quote",
          },
        ].map((item, i) => (
          <button
            key={i}
            onClick={() => setPage(item.page)}
            style={{
              background: "#fff",
              border: "none",
              borderRadius: 14,
              padding: "16px 18px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: COLORS.grayLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                flexShrink: 0,
              }}
            >
              {item.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  color: COLORS.dark,
                  margin: 0,
                }}
              >
                {item.title}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "2px 0 0",
                }}
              >
                {item.sub}
              </p>
            </div>
            <span style={{ color: COLORS.gray, fontSize: 18 }}>→</span>
          </button>
        ))}
      </div>

      <div
        style={{
          margin: "12px 20px 0",
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, #d4a574 100%)`,
          borderRadius: 16,
          padding: 18,
          display: "flex",
          gap: 14,
          alignItems: "center",
          cursor: "pointer",
        }}
        onClick={() => setPage("designer")}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: "rgba(255,255,255,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            flexShrink: 0,
          }}
        >
          🤖
        </div>
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 16,
              color: "#fff",
              margin: "0 0 3px",
            }}
          >
            Diseña con IA
          </p>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              color: "rgba(255,255,255,0.85)",
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            Describe tu espacio y la IA creará el diseño ideal para ti →
          </p>
        </div>
        <span style={{ color: "#fff", fontSize: 20 }}>→</span>
      </div>

      <div style={{ padding: "24px 20px 0" }}>
        <h3
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 17,
            color: COLORS.dark,
            margin: "0 0 12px",
          }}
        >
          Tus Proyectos Recientes
        </h3>
        <div
          style={{
            background: "#fff",
            borderRadius: 14,
            padding: "24px 20px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 13,
              color: COLORS.gray,
              margin: "0 0 12px",
            }}
          >
            No hay proyectos aún
          </p>
          <Btn
            onClick={() => setPage("projects")}
            style={{ width: "auto", padding: "10px 24px" }}
          >
            Crear Proyecto
          </Btn>
        </div>
      </div>
    </div>
  );
};

// ─── CATALOG ──────────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    id: 1,
    name: "Sofá Moderno",
    cat: "Sofás",
    desc: "Sofá de dos cuerpos con estructura de madera y tapizado en lino beige",
    price: 4200,
    emoji: "🛋️",
    img: SOFA_IMG,
    images: [SOFA_IMG, SOFA_GRIS, SOFA_VERDE],
    colors: ["#F2E8D8", "#B5B5B5", "#6B7A5D"],
    colorNames: ["Beige claro", "Gris claro", "Verde salvia"],
    fav: false,
  },
  {
    id: 2,
    name: "Silla Escandinava",
    cat: "Sillas",
    desc: "Silla de madera con asiento tapizado en tela gris",
    price: 1590,
    emoji: "🪑",
    img: SILLA_IMG,
    images: [SILLA_IMG, SILLA_MARRON, SILLA_GRIS_NEGRA],
    colors: ["#B5B5B5", "#C07A4A", "#2B2B2B"],
    colorNames: ["Gris claro", "Marrón", "Gris/Negra"],
    fav: false,
  },
  {
    id: 3,
    name: "Mesa de Centro",
    cat: "Mesas",
    desc: "Mesa de centro en madera de roble natural con acabado mate",
    price: 2100,
    emoji: "🪵",
    img: MESA_ROBLE_MARRON,
    images: [MESA_ROBLE_MARRON, MESA_ROBLE_NEGRO],
    colors: ["#C07A4A", "#2B2B2B"],
    colorNames: ["Marrón", "Negro"],
    fav: false,
  },
  {
    id: 4,
    name: "Estante Modular",
    cat: "Estantes",
    desc: "Estante de 5 niveles en madera MDF lacado blanco",
    price: 1800,
    emoji: "📚",
    img: ESTANTE_BLANCO,
    images: [ESTANTE_BLANCO, ESTANTE_NEGRO, ESTANTE_VERDE],
    colors: ["#fff", "#2B2B2B", "#6B7A5D"],
    colorNames: ["Blanco", "Negro", "Verde"],
    fav: false,
  },
  {
    id: 5,
    name: "Sofá Esquinero",
    cat: "Sofás",
    desc: "Sofá esquinero en tela con patas de madera, ideal para espacios amplios",
    price: 6500,
    emoji: "🛋️",
    img: SOFA_ESQ_HUESO,
    images: [SOFA_ESQ_HUESO, SOFA_ESQ_NEGRO, SOFA_ESQ_VERDE],
    colors: ["#F2E8D8", "#2B2B2B", "#6B7A5D"],
    colorNames: ["Hueso", "Negro", "Verde"],
    fav: false,
  },
  {
    id: 6,
    name: "Silla Ejecutiva",
    cat: "Sillas",
    desc: "Silla ejecutiva con respaldo de malla y base de aluminio",
    price: 2300,
    emoji: "🪑",
    img: SILLA_EJEC_NEGRO,
    images: [SILLA_EJEC_NEGRO, SILLA_EJEC_GRIS],
    colors: ["#2B2B2B", "#B5B5B5"],
    colorNames: ["Negro", "Gris"],
    fav: false,
  },
  {
    id: 7,
    name: "Mesa Comedor Nogal",
    cat: "Mesas",
    desc: "Mesa de comedor extensible para 6-8 personas en madera de nogal",
    price: 5400,
    emoji: "🪵",
    img: MESA_COMEDOR_MARRON,
    images: [MESA_COMEDOR_MARRON, MESA_COMEDOR_NEGRO],
    colors: ["#C07A4A", "#2B2B2B"],
    colorNames: ["Marrón", "Negro"],
    fav: false,
  },
];

const CatalogScreen = ({ setPage, setSelectedProduct, favs, setFavs }) => {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("Todos");
  const cats = ["Todos", "Sofás", "Sillas", "Mesas", "Estantes"];

  const filtered = PRODUCTS.filter(
    (p) =>
      (cat === "Todos" || p.cat === cat) &&
      (p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.desc.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ paddingBottom: 120 }}>
      <div style={{ padding: "52px 20px 16px", background: COLORS.bg }}>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 26,
            color: COLORS.dark,
            margin: "0 0 16px",
          }}
        >
          Catálogo
        </h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar muebles..."
          style={{
            width: "100%",
            padding: "12px 16px 12px 40px",
            borderRadius: 12,
            border: `1.5px solid ${COLORS.grayLight}`,
            background: "#fff",
            fontFamily: "Montserrat, sans-serif",
            fontSize: 14,
            boxSizing: "border-box",
            outline: "none",
          }}
        />
      </div>

      <div
        style={{
          padding: "8px 20px 16px",
          display: "flex",
          gap: 8,
          overflowX: "auto",
        }}
      >
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            style={{
              background: cat === c ? COLORS.primary : "#fff",
              color: cat === c ? "#fff" : COLORS.dark,
              border: `1.5px solid ${
                cat === c ? COLORS.primary : COLORS.grayLight
              }`,
              borderRadius: 20,
              padding: "8px 16px",
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div
        style={{
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {filtered.map((p) => (
          <div
            key={p.id}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 16,
              display: "flex",
              gap: 14,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 12,
                background: COLORS.grayLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                flexShrink: 0,
                overflow: "hidden",
              }}
            >
              {p.img ? (
                <img
                  src={p.img}
                  alt={p.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                p.emoji
              )}
            </div>
            <div
              style={{ flex: 1, cursor: "pointer" }}
              onClick={() => {
                setSelectedProduct(p);
                setPage("productDetail");
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  color: COLORS.dark,
                  margin: "0 0 3px",
                }}
              >
                {p.name}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 6px",
                  lineHeight: 1.4,
                }}
              >
                {p.desc}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 16,
                  color: COLORS.primary,
                  margin: 0,
                }}
              >
                S/ {p.price.toLocaleString()}
              </p>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <button
                onClick={() => setFavs((f) => ({ ...f, [p.id]: !f[p.id] }))}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 20,
                }}
              >
                {favs[p.id] ? "❤️" : "🤍"}
              </button>
              <button
                onClick={() => {
                  setSelectedProduct(p);
                  setPage("productDetail");
                }}
                style={{
                  background: COLORS.grayLight,
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 10px",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                →
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                color: COLORS.gray,
                fontSize: 14,
              }}
            >
              No se encontraron muebles
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── PRODUCT DETAIL ───────────────────────────────────────────────────────────
const ProductDetailScreen = ({ product, setPage, setARProduct }) => {
  const [activeImg, setActiveImg] = useState(0);
  const [activeColor, setActiveColor] = useState(0);
  const [showBuy, setShowBuy] = useState(false);
  const handleColorChange = (i) => {
    setActiveColor(i);
    setActiveImg(i);
  };
  if (!product) return null;

  const imgs =
    product.images && product.images.length > 0 ? product.images : null;
  const colors = product.colors || [];

  return (
    <div style={{ paddingBottom: 100 }}>
      {/* Header */}
      <div
        style={{
          padding: "52px 20px 0",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingBottom: 16,
        }}
      >
        <button
          onClick={() => setPage("catalog")}
          style={{
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Detalle del Producto
        </h2>
      </div>

      {/* Main image */}
      <div
        style={{
          margin: "0 20px",
          borderRadius: 16,
          height: 240,
          background: COLORS.grayLight,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 80,
          position: "relative",
        }}
      >
        {imgs ? (
          <img
            src={imgs[activeImg]}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          product.emoji
        )}
        {imgs && imgs.length > 1 && (
          <>
            <button
              onClick={() =>
                setActiveImg((i) => (i - 1 + imgs.length) % imgs.length)
              }
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255,255,255,0.85)",
                border: "none",
                borderRadius: "50%",
                width: 32,
                height: 32,
                fontSize: 16,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ‹
            </button>
            <button
              onClick={() => setActiveImg((i) => (i + 1) % imgs.length)}
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255,255,255,0.85)",
                border: "none",
                borderRadius: "50%",
                width: 32,
                height: 32,
                fontSize: 16,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {imgs && imgs.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "10px 20px 0",
            overflowX: "auto",
          }}
        >
          {imgs.map((src, i) => (
            <div
              key={i}
              onClick={() => setActiveImg(i)}
              style={{
                width: 60,
                height: 60,
                borderRadius: 10,
                overflow: "hidden",
                border: `2px solid ${
                  activeImg === i ? COLORS.primary : "transparent"
                }`,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <img
                src={src}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          ))}
          {/* Dot indicator */}
        </div>
      )}

      {/* Dot indicators */}
      {imgs && imgs.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: 6,
            justifyContent: "center",
            padding: "8px 0 0",
          }}
        >
          {imgs.map((_, i) => (
            <div
              key={i}
              onClick={() => setActiveImg(i)}
              style={{
                width: activeImg === i ? 18 : 6,
                height: 6,
                borderRadius: 3,
                background: activeImg === i ? COLORS.primary : COLORS.gray,
                cursor: "pointer",
                transition: "width 0.2s",
              }}
            />
          ))}
        </div>
      )}

      <div style={{ padding: "16px 20px 0" }}>
        {/* Title + category */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <h2
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: COLORS.dark,
              margin: 0,
              flex: 1,
            }}
          >
            {product.name}
          </h2>
          <span
            style={{
              background: COLORS.grayLight,
              color: COLORS.green,
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: 20,
            }}
          >
            {product.cat}
          </span>
        </div>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 26,
            color: COLORS.primary,
            margin: "8px 0 4px",
          }}
        >
          S/ {product.price.toLocaleString()}
        </p>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 14,
            color: COLORS.gray,
            lineHeight: 1.6,
            margin: "0 0 16px",
          }}
        >
          {product.desc}
        </p>

        {/* Color selector */}
        {colors.length > 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 16,
              marginBottom: 14,
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 13,
                color: COLORS.dark,
                margin: "0 0 10px",
              }}
            >
              Color / {product.colorNames?.[activeColor] || "Acabado"}
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              {colors.map((c, i) => (
                <div
                  key={i}
                  onClick={() => handleColorChange(i)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: c,
                    border: `3px solid ${
                      activeColor === i ? COLORS.primary : "transparent"
                    }`,
                    cursor: "pointer",
                    boxShadow: "0 0 0 1px rgba(0,0,0,0.1)",
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div
          style={{
            background: "#fff",
            borderRadius: 14,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 8px",
            }}
          >
            Características
          </p>
          {[
            "Material: Madera maciza + tapizado",
            "Garantía: 2 años",
            "Entrega: 15-20 días hábiles",
            "Personalizable: colores y dimensiones",
          ].map((f, i) => (
            <p
              key={i}
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.gray,
                margin: "4px 0",
                display: "flex",
                gap: 8,
              }}
            >
              <span style={{ color: COLORS.green }}>✓</span> {f}
            </p>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <Btn
            onClick={() => {
              setARProduct({ product, colorKey: colors[activeColor] });
              setPage("ar");
            }}
            variant="outline"
            style={{ flex: 1 }}
          >
            Ver en AR 📷
          </Btn>
          <Btn onClick={() => setShowBuy(true)} style={{ flex: 1 }}>
            Comprar S/ {product.price.toLocaleString()}
          </Btn>
        </div>
      </div>
      {showBuy && (
        <PaymentModal
          product={product}
          onClose={() => setShowBuy(false)}
          onSuccess={() => setShowBuy(false)}
        />
      )}
    </div>
  );
};

// ─── AR ───────────────────────────────────────────────────────────────────────
const ARScreen = ({ initialARProduct, addArPhoto, onAddProject }) => {
  const initialProduct = initialARProduct?.product || null;
  const initialColorKey = initialARProduct?.colorKey || null;
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [furniture, setFurniture] = useState(null);
  const [stream, setStream] = useState(null);
  const [scale, setScale] = useState(100);
  const [rotation, setRotation] = useState(0);
  const pinchRef = useRef(null);
  const dragRef = useRef(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [snapshot, setSnapshot] = useState(null);
  const [furnitureCat, setFurnitureCat] = useState("todos");
  const [arColorIdx, setArColorIdx] = useState(0);
  const [show3d, setShow3d] = useState(false);

  const furnitureItems = PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name,
    img: p.images?.[0] || p.img,
    images: p.images || [],
    price: p.price,
    cat: p.cat,
    colors: p.colors || [],
    colorNames: p.colorNames || [],
    size:
      p.cat === "Sofás"
        ? "200×90 cm"
        : p.cat === "Sillas"
        ? "60×60 cm"
        : p.cat === "Mesas"
        ? "120×80 cm"
        : "80×30 cm",
    thumb: "bg",
  }));

  // Pre-select from product detail
  useEffect(() => {
    if (initialProduct) {
      const match = furnitureItems.find((f) =>
        f.name
          .toLowerCase()
          .includes(
            initialProduct.name.split(" ").slice(0, 2).join(" ").toLowerCase()
          )
      );
      if (match) setFurniture(match);
    }
  }, []);

  const currentColorIndex = furniture
    ? initialProduct && initialColorKey && furniture.id === initialProduct.id
      ? furniture.colors.indexOf(initialColorKey)
      : -1
    : -1;

  const filteredItems =
    furnitureCat === "todos"
      ? furnitureItems
      : furnitureItems.filter((f) => f.cat === furnitureCat);

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchRef.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    } else if (e.touches.length === 1 && furniture) {
      dragRef.current = {
        x: e.touches[0].clientX - dragPos.x,
        y: e.touches[0].clientY - dragPos.y,
      };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current !== null) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = d / pinchRef.current;
      setScale((prev) => Math.max(30, Math.min(200, Math.round(prev * ratio))));
      pinchRef.current = d;
    } else if (e.touches.length === 1 && dragRef.current && furniture) {
      setDragPos({
        x: e.touches[0].clientX - dragRef.current.x,
        y: e.touches[0].clientY - dragRef.current.y,
      });
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
    dragRef.current = null;
  };

  const startCamera = async () => {
    setStatus("loading");
    setError("");
    try {
      // Try rear camera first, fallback to any camera
      let s;
      try {
        s = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        s = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      setStream(s);
      setStatus("active");
    } catch (e) {
      if (e.name === "NotAllowedError") {
        setError(
          "Permiso de cámara denegado. Ve a Configuración > Privacidad > Cámara y habilita el acceso para este sitio."
        );
      } else if (e.name === "NotFoundError") {
        setError("No se encontró cámara en este dispositivo.");
      } else {
        setError("No se pudo acceder a la cámara: " + e.message);
      }
      setStatus("error");
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    setStream(null);
    setStatus("idle");
    setFurniture(null);
  };

  useEffect(
    () => () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    },
    [stream]
  );

  useEffect(() => {
    const v = videoRef.current;
    if (stream && v && status === "active") {
      v.srcObject = stream;
      v.play().catch(() => {});
    }
    return () => {
      if (v && v.srcObject) v.srcObject = null;
    };
  }, [stream, status]);

  const takePhoto = () => {
    const v = videoRef.current;
    if (!v || !furniture) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(v, 0, 0);
    const vw = c.width,
      vh = c.height;
    // Draw the selected furniture appearance (as shown on screen)
    const rect = v.getBoundingClientRect();
    const fx = rect.width,
      fy = rect.height;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const ox = vw / 2 + (dragPos.x / fx) * vw;
      const oy = vh / 2 + (dragPos.y / fy) * vh;
      const s = (scale / 100) * 0.4;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(s, s);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, -vw * 0.3, -vh * 0.3, vw * 0.6, vh * 0.6);
      ctx.restore();
      // Name label
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.roundRect?.(vw * 0.35, vh * 0.78, vw * 0.3, vh * 0.06, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `${vh * 0.025}px Montserrat, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(furniture.name, vw / 2, vh * 0.82);
      const dataUrl = c.toDataURL("image/png");
      setSnapshot(dataUrl);
      if (addArPhoto) addArPhoto(dataUrl);
    };
    const currentArImg = furniture.images?.[arColorIdx] || furniture.img;
    img.src = currentArImg;
  };

  return (
    <div style={{ paddingBottom: 120 }}>
      <div style={{ padding: "52px 20px 16px", background: COLORS.bg }}>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Realidad Aumentada
        </h2>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 13,
            color: COLORS.gray,
            margin: "4px 0 0",
          }}
        >
          Visualiza muebles en tu espacio real
        </p>
      </div>

      <div
        style={{
          margin: "0 20px 20px",
          position: "relative",
          borderRadius: 16,
          overflow: "hidden",
          background: "#1a1a1a",
          minHeight: 260,
          touchAction: "none",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {status === "active" ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                height: 280,
                objectFit: "cover",
                display: "block",
              }}
            />
            {furniture && show3d && GLB_MODELS[furniture.id] && (
              <model-viewer
                src={GLB_MODELS[furniture.id]}
                alt={furniture.name}
                auto-rotate
                camera-controls
                ar
                ar-modes="webxr scene-viewer quick-look"
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  background: "transparent",
                  "--background-color": "transparent",
                }}
                environment-image="neutral"
                shadow-intensity="0"
                exposure="0.6"
                interaction-prompt="none"
                onError={() => {
                  alert("El modelo 3D no pudo cargarse. Revisa la URL.");
                  setShow3d(false);
                }}
              />
            )}
            {furniture && !show3d && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: `translate(calc(-50% + ${dragPos.x}px), calc(-50% + ${dragPos.y}px))`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  pointerEvents: "none",
                }}
              >
                <img
                  src={furniture.images?.[arColorIdx] || furniture.img}
                  alt={furniture.name}
                  style={{
                    maxWidth: "80%",
                    maxHeight: 180,
                    borderRadius: 8,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
                    transform: `scale(${scale / 100}) rotate(${rotation}deg)`,
                    transition: "transform 0.05s",
                    objectFit: "contain",
                  }}
                />
                <div
                  style={{
                    background: "rgba(0,0,0,0.6)",
                    borderRadius: 8,
                    padding: "6px 14px",
                    marginTop: 4,
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: 13,
                      margin: 0,
                    }}
                  >
                    {furniture.name}
                  </p>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "rgba(255,255,255,0.6)",
                      fontSize: 10,
                      margin: "2px 0 0",
                    }}
                  >
                    {furniture.size} · Escala {scale}%
                  </p>
                </div>
              </div>
            )}
            {/* Corner guides - hide in 3D mode */}
            {!show3d &&
              [
                ["0 auto auto 0", "border-top border-left"],
                ["0 0 auto auto", "border-top border-right"],
                ["auto auto 0 0", "border-bottom border-left"],
                ["auto 0 0 auto", "border-bottom border-right"],
              ].map((_, i) => {
                const pos = [
                  { top: 12, left: 12 },
                  { top: 12, right: 12 },
                  { bottom: 12, left: 12 },
                  { bottom: 12, right: 12 },
                ][i];
                const borders = [
                  {
                    borderTop: "2px solid rgba(255,255,255,0.7)",
                    borderLeft: "2px solid rgba(255,255,255,0.7)",
                  },
                  {
                    borderTop: "2px solid rgba(255,255,255,0.7)",
                    borderRight: "2px solid rgba(255,255,255,0.7)",
                  },
                  {
                    borderBottom: "2px solid rgba(255,255,255,0.7)",
                    borderLeft: "2px solid rgba(255,255,255,0.7)",
                  },
                  {
                    borderBottom: "2px solid rgba(255,255,255,0.7)",
                    borderRight: "2px solid rgba(255,255,255,0.7)",
                  },
                ][i];
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      width: 24,
                      height: 24,
                      pointerEvents: "none",
                      ...pos,
                      ...borders,
                    }}
                  />
                );
              })}
            {/* Info label */}
            {furniture && (
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 10,
                  background: "rgba(0,0,0,0.5)",
                  borderRadius: 8,
                  padding: "4px 10px",
                }}
              >
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#fff",
                    fontSize: 10,
                    margin: 0,
                  }}
                >
                  {show3d ? "🎮 " : "📏 "}
                  {furniture.name} · {furniture.size}
                </p>
              </div>
            )}
            {!furniture && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%,-50%)",
                  textAlign: "center",
                  background: "rgba(0,0,0,0.45)",
                  borderRadius: 12,
                  padding: "8px 16px",
                }}
              >
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#fff",
                    fontSize: 13,
                    margin: 0,
                  }}
                >
                  👇 Selecciona un mueble abajo
                </p>
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              height: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: 20,
            }}
          >
            <span style={{ fontSize: 48 }}>📷</span>
            {status === "error" ? (
              <>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#ff6b6b",
                    fontSize: 13,
                    textAlign: "center",
                    margin: "0 0 12px",
                  }}
                >
                  {error}
                </p>
                <button
                  onClick={startCamera}
                  style={{
                    background: COLORS.primary,
                    color: "#fff",
                    border: "none",
                    borderRadius: 20,
                    padding: "8px 20px",
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Reintentar 🔄
                </button>
              </>
            ) : (
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  color: COLORS.gray,
                  fontSize: 13,
                  textAlign: "center",
                  margin: 0,
                }}
              >
                Activa la cámara para visualizar muebles en tu espacio
              </p>
            )}
          </div>
        )}
      </div>

      {status !== "active" ? (
        <div style={{ padding: "0 20px 16px" }}>
          <Btn
            onClick={startCamera}
            style={{ opacity: status === "loading" ? 0.7 : 1 }}
          >
            {status === "loading"
              ? "Accediendo a cámara..."
              : "📷 Activar Cámara"}
          </Btn>
        </div>
      ) : (
        <div
          style={{
            padding: "0 20px 16px",
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <Btn onClick={stopCamera} variant="outline" style={{ flex: 1 }}>
            Detener
          </Btn>
          {furniture && (
            <Btn onClick={takePhoto} style={{ flex: 1 }}>
              📸 Tomar Foto
            </Btn>
          )}
          {furniture && (
            <Btn
              onClick={() => {
                takePhoto();
                const imgSrc = furniture.images?.[arColorIdx] || furniture.img;
                onAddProject(
                  `Diseño AR: ${furniture.name}`,
                  furniture.name +
                    (furniture.size ? ` · ${furniture.size}` : ""),
                  imgSrc
                );
              }}
              style={{ flex: 1, background: COLORS.green }}
            >
              ➕ Agregar Diseño
            </Btn>
          )}
          {furniture && GLB_MODELS[furniture.id] && (
            <Btn
              onClick={() => setShow3d((v) => !v)}
              variant={show3d ? "primary" : "outline"}
              style={{ flex: "0 0 100%", marginTop: 4 }}
            >
              {show3d ? "📷 Volver a AR con Cámara" : "🎮 Ver en 3D"}
            </Btn>
          )}
        </div>
      )}

      {snapshot && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            flexDirection: "column",
            gap: 16,
            padding: 20,
          }}
        >
          <img
            src={snapshot}
            alt="Snapshot"
            style={{
              maxWidth: "100%",
              maxHeight: "70%",
              borderRadius: 12,
              boxShadow: "0 4px 30px rgba(0,0,0,0.5)",
            }}
          />
          <div style={{ display: "flex", gap: 12 }}>
            <Btn onClick={() => setSnapshot(null)} variant="outline">
              ↩ Cerrar
            </Btn>
            <Btn
              onClick={() => {
                const a = document.createElement("a");
                a.href = snapshot;
                a.download = `modula-${furniture?.name || "ar"}.png`;
                a.click();
              }}
            >
              💾 Guardar
            </Btn>
          </div>
        </div>
      )}

      {status === "active" && (
        <div style={{ padding: "0 20px" }}>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 10px",
            }}
          >
            Elige un mueble ({furnitureItems.length}):
          </p>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 10,
              overflowX: "auto",
            }}
          >
            {[
              { id: "todos", label: "Todos" },
              ...new Map(
                furnitureItems.map((f) => [f.cat, { id: f.cat, label: f.cat }])
              ).values(),
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setFurnitureCat(c.id)}
                style={{
                  background: furnitureCat === c.id ? COLORS.green : "#fff",
                  color: furnitureCat === c.id ? "#fff" : COLORS.dark,
                  border: `1.5px solid ${
                    furnitureCat === c.id ? COLORS.green : COLORS.grayLight
                  }`,
                  borderRadius: 20,
                  padding: "5px 12px",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            {filteredItems.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFurniture(f);
                  setDragPos({ x: 0, y: 0 });
                  setRotation(0);
                  setArColorIdx(0);
                  setShow3d(false);
                }}
                style={{
                  background: furniture?.id === f.id ? COLORS.primary : "#fff",
                  border: `2px solid ${
                    furniture?.id === f.id ? COLORS.primary : COLORS.grayLight
                  }`,
                  borderRadius: 12,
                  padding: 14,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  position: "relative",
                }}
              >
                {GLB_MODELS[f.id] && (
                  <span
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      fontSize: 11,
                      background: COLORS.green,
                      color: "#fff",
                      borderRadius: 8,
                      padding: "1px 6px",
                      fontWeight: 700,
                    }}
                  >
                    3D
                  </span>
                )}
                {f.thumb === "bg" ? (
                  <img
                    src={f.img}
                    alt={f.name}
                    style={{
                      width: 56,
                      height: 40,
                      borderRadius: 6,
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <span style={{ fontSize: 28 }}>{f.emoji}</span>
                )}
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: furniture?.id === f.id ? "#fff" : COLORS.dark,
                    fontWeight: 600,
                    margin: 0,
                  }}
                >
                  {f.name}
                </p>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    color:
                      furniture?.id === f.id
                        ? "rgba(255,255,255,0.8)"
                        : COLORS.gray,
                    margin: 0,
                  }}
                >
                  {f.size}
                </p>
              </button>
            ))}
          </div>

          {/* Color selector - shows only when a furniture item is selected */}
          {furniture && furniture.colors?.length > 0 && !show3d && (
            <div
              style={{
                marginTop: 14,
                background: "#fff",
                borderRadius: 12,
                padding: "12px 16px",
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.dark,
                  margin: "0 0 8px",
                }}
              >
                Color /{" "}
                {furniture.colorNames?.[arColorIdx] ||
                  furniture.colors[arColorIdx] ||
                  "Acabado"}
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {furniture.colors.map((c, i) => (
                  <div
                    key={i}
                    onClick={() => setArColorIdx(i)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: c,
                      border: `3px solid ${
                        arColorIdx === i ? COLORS.primary : "transparent"
                      }`,
                      cursor: "pointer",
                      boxShadow: "0 0 0 1px rgba(0,0,0,0.1)",
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Scale control */}
          {!show3d && (
            <div
              style={{
                marginTop: furniture && furniture.colors?.length > 0 ? 8 : 14,
                background: "#fff",
                borderRadius: 12,
                padding: "12px 16px",
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.dark,
                  margin: "0 0 6px",
                }}
              >
                Escala: {scale}%
              </p>
              <input
                type="range"
                min={30}
                max={200}
                step={5}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                style={{ width: "100%", accentColor: COLORS.primary }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 10,
                    color: COLORS.gray,
                  }}
                >
                  30%
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 10,
                    color: COLORS.gray,
                  }}
                >
                  200%
                </span>
              </div>
            </div>
          )}
          {/* Rotation control */}
          {!show3d && (
            <div
              style={{
                marginTop: 8,
                background: "#fff",
                borderRadius: 12,
                padding: "12px 16px",
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.dark,
                  margin: "0 0 6px",
                }}
              >
                Rotación: {rotation}°
              </p>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                style={{ width: "100%", accentColor: COLORS.primary }}
              />
            </div>
          )}
        </div>
      )}

      {status === "idle" && (
        <div
          style={{
            margin: "16px 20px 0",
            background: "#fff",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 13,
              color: COLORS.dark,
              margin: "0 0 4px",
            }}
          >
            💡 ¿Cómo funciona?
          </p>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 14,
              color: COLORS.gray,
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Elige un mueble y actívalo para verlo en tu espacio real. Los que
            tienen insignia <strong>3D</strong> se pueden ver como modelo
            tridimensional interactivo.
          </p>
        </div>
      )}
    </div>
  );
};

// ─── CHAT EN VIVO ─────────────────────────────────────────────────────────────
const ChatScreen = ({ setPage }) => {
  const [messages, setMessages] = useState([
    {
      from: "designer",
      text: "¡Hola! Soy Laura, tu diseñadora de interiores 👋 ¿En qué te puedo ayudar hoy?",
      time: "ahora",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = [
    "Quiero ver el catálogo 📋",
    "¿Cuánto cuestan? 💰",
    "Probar realidad aumentada 📷",
    "Hablar con un asesor 👩‍🎨",
  ];

  const getReply = (msg) => {
    const m = msg.toLowerCase();
    if (/^(hola|buenos|buen[asod]|hey|oye|saludos|qué tal|que tal)/.test(m)) {
      return "¡Hola! 😊 ¿En qué puedo ayudarte hoy? ¿Buscas muebles para algún espacio en especial?";
    }
    if (/^(gracias|muchas gracias|te lo agradezco|thanks)/.test(m)) {
      return "¡De nada! 🫶 Si necesitas algo más, aquí estoy. ¿Quieres ver nuestro catálogo o agendar una asesoría?";
    }
    if (/^(adiós|adios|chao|bye|nos vemos|hasta luego)/.test(m)) {
      return "¡Hasta luego! 🖐️ Vuelve cuando quieras, estaré encantada de ayudarte con tu diseño.";
    }
    if (
      /(catalogo|catalogo|catálogo|muebles|productos|qué tienen|qué venden)/.test(
        m
      )
    ) {
      return "¡Claro! Tenemos sofás, sillas, mesas, estantes y más. 📋 Puedes explorar nuestro catálogo completo desde la sección Catálogo. ¿Buscas algo en particular?";
    }
    if (/(precio|cuanto|cuesta|costos|presupuesto|caro|barato)/.test(m)) {
      return "Los precios van desde S/ 1,590 hasta S/ 6,500 dependiendo del mueble. 💰 ¿Quieres que te ayude a encontrar algo dentro de tu presupuesto?";
    }
    if (
      /(realidad aumentada|ar|3d|ver en|visualizar|escanea|escáner)/.test(m)
    ) {
      return "¡La realidad aumentada es genial! 📷 Activa la cámara desde la sección AR, elige un mueble y podrás verlo superpuesto en tu espacio real. ¿Te gustaría probarlo?";
    }
    if (/(diseñador|consultor|asesor|ayuda profesional|decorador)/.test(m)) {
      return "Puedo ayudarte con asesoría personalizada. 💬 ¿Prefieres chat en vivo, videollamada o una consulta telefónica? Todas son gratis.";
    }
    if (/(proyecto|diseñar|como queda|combinar|estilo|decorar)/.test(m)) {
      return "¡Me encanta diseñar espacios! 🎨 ¿Qué estilo te gusta? Tenemos opciones moderno, escandinavo, industrial, clásico, bohemio y rústico. Cuéntame más de tu espacio.";
    }
    if (/(entrega|envío|demora|tiempo|llegar)/.test(m)) {
      return "La entrega es de 15 a 20 días hábiles 🚚 y hacemos envío a todo Perú. ¿Tienes alguna dirección en mente?";
    }
    if (/(medida|tamaño|dimensiones|ancho|largo|alto|metro)/.test(m)) {
      return "Las dimensiones varían según el mueble. 📐 Por ejemplo, nuestros sofás miden aproximadamente 200×90 cm. ¿Qué espacio tienes? Puedo recomendarte lo ideal.";
    }
    return "¡Qué interesante! 😊 Cuéntame más sobre lo que necesitas y te ayudaré a encontrar el mueble perfecto para tu espacio. ¿Tienes alguna preferencia de estilo o color?";
  };

  const sendMsg = (text) => {
    const txt = (text || input).trim();
    if (!txt) return;
    const now = new Date().toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((m) => [...m, { from: "user", text: txt, time: now }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = getReply(txt);
      setMessages((m) => [
        ...m,
        {
          from: "designer",
          text: reply,
          time: new Date().toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }, 1200 + Math.random() * 800);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        background: COLORS.bg,
        height: 844,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "52px 16px 12px",
          background: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setPage("consulting")}
          style={{
            background: "none",
            border: "none",
            fontSize: 20,
            cursor: "pointer",
            padding: 0,
          }}
        >
          ←
        </button>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: COLORS.green,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          👩‍🎨
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: 0,
            }}
          >
            Laura — Diseñadora
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#4CAF50",
              }}
            />
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 11,
                color: COLORS.green,
                margin: 0,
              }}
            >
              En línea ahora
            </p>
          </div>
        </div>
        <span
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 10,
            color: COLORS.gray,
          }}
        >
          💬 Gratis
        </span>
      </div>

      {/* Messages area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "12px 14px 8px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.from === "user" ? "flex-end" : "flex-start",
              marginBottom: 8,
              alignItems: "flex-end",
            }}
          >
            {msg.from === "designer" && (
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: COLORS.green,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  flexShrink: 0,
                  marginRight: 6,
                }}
              >
                👩‍🎨
              </div>
            )}
            <div style={{ maxWidth: "76%" }}>
              <div
                style={{
                  background: msg.from === "user" ? COLORS.primary : "#fff",
                  color: msg.from === "user" ? "#fff" : COLORS.dark,
                  padding: "8px 12px",
                  borderRadius:
                    msg.from === "user"
                      ? "16px 16px 4px 16px"
                      : "16px 16px 16px 4px",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 13,
                  lineHeight: 1.5,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                }}
              >
                {msg.text}
              </div>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 9,
                  color: COLORS.gray,
                  margin: "2px 0 0",
                  textAlign: msg.from === "user" ? "right" : "left",
                  paddingRight: msg.from === "user" ? 4 : 0,
                }}
              >
                {msg.time}
              </p>
            </div>
          </div>
        ))}
        {typing && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: COLORS.green,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
              }}
            >
              👩‍🎨
            </div>
            <div
              style={{
                background: "#fff",
                borderRadius: "16px 16px 16px 4px",
                padding: "8px 14px",
                display: "flex",
                gap: 3,
                alignItems: "center",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
              }}
            >
              {[0, 1, 2].map((j) => (
                <div
                  key={j}
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: COLORS.gray,
                    animation: `bounce 1s infinite ${j * 0.2}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      {messages.length < 4 && (
        <div
          style={{
            padding: "0 14px 8px",
            display: "flex",
            gap: 6,
            overflowX: "auto",
            flexShrink: 0,
          }}
        >
          {quickReplies.map((q, i) => (
            <button
              key={i}
              onClick={() => sendMsg(q)}
              style={{
                whiteSpace: "nowrap",
                background: "#fff",
                border: `1.5px solid ${COLORS.grayLight}`,
                borderRadius: 20,
                padding: "6px 14px",
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                cursor: "pointer",
                color: COLORS.dark,
                flexShrink: 0,
              }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <div
        style={{
          padding: "8px 12px 12px",
          background: "#fff",
          display: "flex",
          gap: 8,
          alignItems: "center",
          boxShadow: "0 -1px 6px rgba(0,0,0,0.06)",
          flexShrink: 0,
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMsg()}
          placeholder="Escribe tu consulta..."
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 24,
            border: `1.5px solid ${COLORS.grayLight}`,
            fontFamily: "Montserrat, sans-serif",
            fontSize: 13,
            outline: "none",
            background: COLORS.bg,
          }}
        />
        <button
          onClick={() => sendMsg()}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: COLORS.primary,
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0,
          }}
        >
          ➤
        </button>
      </div>

      <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-4px)} }`}</style>
    </div>
  );
};

// ─── CONSULTING ───────────────────────────────────────────────────────────────
const ConsultingScreen = ({ setPage }) => {
  const items = [
    {
      icon: "📹",
      title: "Videollamada",
      sub: "Consulta en vivo con nuestro diseñador",
      time: "30 min",
      price: "Gratis",
      page: null,
    },
    {
      icon: "📞",
      title: "Llamada Telefónica",
      sub: "Asesoría por teléfono",
      time: "20 min",
      price: "Gratis",
      page: null,
    },
    {
      icon: "💬",
      title: "Chat en Vivo",
      sub: "Respuestas inmediatas por chat",
      time: "Ilimitado",
      price: "Gratis",
      page: "chat",
    },
    {
      icon: "👤",
      title: "Asesoría Premium",
      sub: "Sesión especializada con diseñador de interiores",
      time: "60 min",
      price: "S/ 120",
      page: null,
    },
  ];
  return (
    <div style={{ paddingBottom: 80 }}>
      <div
        style={{
          padding: "52px 20px 16px",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          onClick={() => setPage("home")}
          style={{
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Consultas con el Diseñador
        </h2>
      </div>
      <div style={{ padding: "0 20px" }}>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 14,
            color: COLORS.gray,
            marginBottom: 20,
          }}
        >
          Elige tu tipo de consulta
        </p>
        {items.map((item, i) => (
          <div
            key={i}
            onClick={() => item.page && setPage(item.page)}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: "16px 18px",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              gap: 14,
              cursor: item.page ? "pointer" : "default",
              border: item.page
                ? `1.5px solid ${COLORS.primary}`
                : "1.5px solid transparent",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: item.page ? COLORS.primary : COLORS.grayLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                flexShrink: 0,
              }}
            >
              {item.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  color: COLORS.dark,
                  margin: "0 0 3px",
                }}
              >
                {item.title}{" "}
                {item.page && (
                  <span
                    style={{
                      fontSize: 11,
                      color: COLORS.primary,
                      fontWeight: 600,
                    }}
                  >
                    · DISPONIBLE
                  </span>
                )}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 4px",
                }}
              >
                {item.sub}
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.gray,
                  }}
                >
                  ⏱ {item.time}
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color:
                      item.price === "Gratis" ? COLORS.green : COLORS.primary,
                    fontWeight: 600,
                  }}
                >
                  {item.price}
                </span>
              </div>
            </div>
            <span
              style={{
                color: item.page ? COLORS.primary : COLORS.gray,
                fontSize: 18,
              }}
            >
              →
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── DESIGNER ─────────────────────────────────────────────────────────────────
const DesignerScreen = ({ setPage, setSelectedProduct }) => {
  const [step, setStep] = useState("form");
  const [style, setStyle] = useState("");
  const [roomWidth, setRoomWidth] = useState("");
  const [roomLength, setRoomLength] = useState("");
  const [roomHeight, setRoomHeight] = useState("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);

  const styles = [
    {
      id: "moderno",
      icon: "🏙️",
      label: "Moderno",
      desc: "Líneas limpias y minimalistas",
    },
    {
      id: "escandinavo",
      icon: "🌿",
      label: "Escandinavo",
      desc: "Natural y acogedor",
    },
    {
      id: "industrial",
      icon: "🏭",
      label: "Industrial",
      desc: "Urbano con carácter",
    },
    {
      id: "clasico",
      icon: "🏛️",
      label: "Clásico",
      desc: "Elegante y atemporal",
    },
    { id: "bohemio", icon: "🌸", label: "Bohemio", desc: "Colorido y libre" },
    {
      id: "rustico",
      icon: "🪵",
      label: "Rústico",
      desc: "Cálido y tradicional",
    },
  ];

  const generateProposal = () => {
    if (!style || !roomWidth || !roomLength) return;
    setGenerating(true);
    setTimeout(() => {
      const proposals = {
        moderno: [
          { name: "Sofá Moderno", price: 4200, img: SOFA_IMG },
          { name: "Mesa de Centro", price: 2100, img: MESA_ROBLE_MARRON },
          { name: "Silla Escandinava", price: 1590, img: SILLA_IMG },
        ],
        escandinavo: [
          { name: "Silla Escandinava", price: 1590, img: SILLA_IMG },
          { name: "Mesa de Centro", price: 2100, img: MESA_ROBLE_MARRON },
          { name: "Sofá Moderno", price: 4200, img: SOFA_IMG },
        ],
        industrial: [
          { name: "Sofá Esquinero", price: 6500, img: SALA_ESTAR },
          { name: "Estante Modular", price: 1800, img: ESTANTE_NEGRO },
          { name: "Mesa Comedor Nogal", price: 5400, img: MESA_COMEDOR_MARRON },
        ],
        clasico: [
          { name: "Mesa Comedor Nogal", price: 5400, img: MESA_COMEDOR_MARRON },
          { name: "Silla Ejecutiva", price: 2300, img: SILLA_EJEC_NEGRO },
          { name: "Sofá Moderno", price: 4200, img: SOFA_IMG },
        ],
        bohemio: [
          { name: "Sofá Moderno", price: 4200, img: SOFA_IMG },
          { name: "Silla Escandinava", price: 1590, img: SILLA_IMG },
          { name: "Estante Modular", price: 1800, img: ESTANTE_NEGRO },
        ],
        rustico: [
          { name: "Mesa de Centro", price: 2100, img: MESA_ROBLE_MARRON },
          { name: "Sofá Esquinero", price: 6500, img: SALA_ESTAR },
          { name: "Silla Escandinava", price: 1590, img: SILLA_IMG },
        ],
      };
      const area = (parseFloat(roomWidth) * parseFloat(roomLength)).toFixed(1);
      const height = parseFloat(roomHeight) || 2.5;
      const items = proposals[style] || proposals.moderno;
      const subtotal = items.reduce((sum, i) => sum + i.price, 0);
      const instalacion = Math.round(subtotal * 0.12);
      const envio = area > 30 ? 350 : 180;
      const total = subtotal + instalacion + envio;
      const messages = {
        moderno:
          "Tu espacio moderno quedará espectacular con líneas limpias y muebles funcionales. Los tonos neutros y la madera natural crearán un ambiente sofisticado y acogedor.",
        escandinavo:
          "El estilo escandinavo resaltará la luz natural de tu espacio. La combinación de blancos, maderas claras y textiles suaves te dará una sensación de calma y bienestar.",
        industrial:
          "El look industrial con acabados en metal y maderas oscuras le dará carácter urbano a tu ambiente. Los espacios abiertos y la iluminación cálida serán la clave.",
        clasico:
          "Una propuesta clásica y elegante que nunca pasa de moda. Los muebles de líneas tradicionales en tonos nobles aportarán distinción a tu hogar.",
        bohemio:
          "Un espacio bohemio lleno de personalidad y color. Mezcla texturas, plantas y detalles artesanales para crear un ambiente único y acogedor.",
        rustico:
          "La calidez de lo rústico con maderas nobles y acabados naturales. Un espacio que invita al descanso y la conexión con lo esencial.",
      };
      const desc = messages[style] || messages.moderno;
      setResult({
        items,
        area,
        height,
        subtotal,
        instalacion,
        envio,
        total,
        desc,
      });
      setGenerating(false);
      setStep("result");
    }, 2000);
  };

  return (
    <div style={{ paddingBottom: 100 }}>
      <div
        style={{
          padding: "52px 20px 16px",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          onClick={() => setPage("home")}
          style={{
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Diseñador Virtual IA
        </h2>
      </div>

      {/* Hero */}
      <div
        style={{
          margin: "0 20px 16px",
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.green} 100%)`,
          borderRadius: 16,
          padding: 20,
          textAlign: "center",
        }}
      >
        <span style={{ fontSize: 36, display: "block", marginBottom: 8 }}>
          🤖
        </span>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 13,
            color: "#fff",
            lineHeight: 1.6,
            margin: 0,
          }}
        >
          Elige tu estilo, las dimensiones de tu espacio, y nuestra IA creará la
          propuesta perfecta con muebles Modula.
        </p>
      </div>

      {step === "form" && (
        <>
          <div style={{ padding: "0 20px", marginBottom: 16 }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 14,
                color: COLORS.dark,
                margin: "0 0 10px",
              }}
            >
              Elige tu estilo
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              {styles.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  style={{
                    background: style === s.id ? COLORS.primary : "#fff",
                    borderRadius: 14,
                    padding: 14,
                    cursor: "pointer",
                    textAlign: "center",
                    border: `2px solid ${
                      style === s.id ? COLORS.primary : COLORS.grayLight
                    }`,
                    transition: "all 0.2s",
                  }}
                >
                  <span
                    style={{ fontSize: 28, display: "block", marginBottom: 6 }}
                  >
                    {s.icon}
                  </span>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontWeight: 700,
                      fontSize: 13,
                      color: style === s.id ? "#fff" : COLORS.dark,
                      margin: "0 0 2px",
                    }}
                  >
                    {s.label}
                  </p>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: 10,
                      color:
                        style === s.id ? "rgba(255,255,255,0.8)" : COLORS.gray,
                      margin: 0,
                    }}
                  >
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: "0 20px", marginBottom: 20 }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 14,
                color: COLORS.dark,
                margin: "0 0 10px",
              }}
            >
              Dimensiones del espacio (metros)
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 10,
              }}
            >
              <div>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    color: COLORS.gray,
                    margin: "0 0 4px",
                  }}
                >
                  Ancho
                </p>
                <input
                  value={roomWidth}
                  onChange={(e) =>
                    setRoomWidth(e.target.value.replace(/[^0-9.]/g, ""))
                  }
                  placeholder="4.0"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "10px",
                    borderRadius: 10,
                    border: `1.5px solid ${COLORS.grayLight}`,
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 14,
                    textAlign: "center",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    color: COLORS.gray,
                    margin: "0 0 4px",
                  }}
                >
                  Largo
                </p>
                <input
                  value={roomLength}
                  onChange={(e) =>
                    setRoomLength(e.target.value.replace(/[^0-9.]/g, ""))
                  }
                  placeholder="5.0"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "10px",
                    borderRadius: 10,
                    border: `1.5px solid ${COLORS.grayLight}`,
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 14,
                    textAlign: "center",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    color: COLORS.gray,
                    margin: "0 0 4px",
                  }}
                >
                  Alto
                </p>
                <input
                  value={roomHeight}
                  onChange={(e) =>
                    setRoomHeight(e.target.value.replace(/[^0-9.]/g, ""))
                  }
                  placeholder="2.5"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "10px",
                    borderRadius: 10,
                    border: `1.5px solid ${COLORS.grayLight}`,
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 14,
                    textAlign: "center",
                    outline: "none",
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ padding: "0 20px", marginBottom: 24 }}>
            <Btn
              onClick={generateProposal}
              disabled={!style || !roomWidth || !roomLength}
            >
              {style
                ? `✨ Generar propuesta ${style}`
                : "✨ Generar propuesta con IA"}
            </Btn>
          </div>
        </>
      )}

      {step === "result" && result && (
        <div style={{ padding: "0 20px", marginBottom: 24 }}>
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 16,
              marginBottom: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 16,
                  color: COLORS.dark,
                  margin: 0,
                }}
              >
                {styles.find((s) => s.id === style)?.icon} Propuesta{" "}
                {styles.find((s) => s.id === style)?.label}
              </p>
              <span
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                }}
              >
                {result.area} m²
              </span>
            </div>
            <div
              style={{
                background: COLORS.grayLight,
                borderRadius: 10,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 2px",
                }}
              >
                Espacio
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  color: COLORS.dark,
                  margin: 0,
                }}
              >
                {roomWidth} × {roomLength} × {roomHeight || "2.5"} m
              </p>
            </div>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 14,
                color: COLORS.dark,
                margin: "0 0 10px",
              }}
            >
              Muebles recomendados
            </p>
            {result.items.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 0",
                  borderTop: i > 0 ? `1px solid ${COLORS.grayLight}` : "none",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 10,
                    background: COLORS.grayLight,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  {item.img ? (
                    <img
                      src={item.img}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    item.emoji
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontWeight: 600,
                      fontSize: 14,
                      color: COLORS.dark,
                      margin: "0 0 2px",
                    }}
                  >
                    {item.name}
                  </p>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: 13,
                      color: COLORS.primary,
                      fontWeight: 700,
                      margin: 0,
                    }}
                  >
                    S/ {item.price.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => {
                    const match = PRODUCTS.find((p) => p.name === item.name);
                    if (match) {
                      setSelectedProduct?.(match);
                      setPage("productDetail");
                    } else {
                      setPage("catalog");
                    }
                  }}
                  style={{
                    background: COLORS.grayLight,
                    border: "none",
                    borderRadius: 8,
                    padding: "6px 10px",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  →
                </button>
              </div>
            ))}

            {/* AI message */}
            <div
              style={{
                background: COLORS.bg,
                borderRadius: 10,
                padding: 12,
                marginTop: 12,
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.dark,
                  lineHeight: 1.6,
                  margin: 0,
                  fontStyle: "italic",
                }}
              >
                " {result.desc} "
              </p>
            </div>

            {/* Budget breakdown */}
            <div
              style={{
                background: COLORS.grayLight,
                borderRadius: 10,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  color: COLORS.dark,
                  margin: "0 0 8px",
                }}
              >
                Presupuesto estimado
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.gray,
                  }}
                >
                  Subtotal muebles
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.dark,
                    fontWeight: 600,
                  }}
                >
                  S/ {result.subtotal.toLocaleString()}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.gray,
                  }}
                >
                  Instalación (12%)
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.dark,
                    fontWeight: 600,
                  }}
                >
                  S/ {result.instalacion.toLocaleString()}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.gray,
                  }}
                >
                  Envío
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color: COLORS.dark,
                    fontWeight: 600,
                  }}
                >
                  S/ {result.envio.toLocaleString()}
                </span>
              </div>
              <div
                style={{
                  borderTop: `2px solid ${COLORS.primary}`,
                  marginTop: 6,
                  paddingTop: 6,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    color: COLORS.dark,
                  }}
                >
                  Total
                </span>
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    color: COLORS.primary,
                  }}
                >
                  S/ {result.total.toLocaleString()}
                </span>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <Btn
                onClick={() => setStep("form")}
                variant="outline"
                style={{ flex: 1 }}
              >
                ↩ Nueva propuesta
              </Btn>
              <Btn onClick={() => setPage("chat")} style={{ flex: 1 }}>
                💬 Hablar con diseñador
              </Btn>
            </div>
          </div>
        </div>
      )}

      {generating && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              padding: "32px 40px",
              textAlign: "center",
            }}
          >
            <span style={{ fontSize: 48, display: "block", marginBottom: 12 }}>
              🤖
            </span>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 16,
                color: COLORS.dark,
                margin: "0 0 4px",
              }}
            >
              La IA está diseñando...
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.gray,
                margin: 0,
              }}
            >
              Generando propuesta personalizada para tu espacio
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── QUOTE ────────────────────────────────────────────────────────────────────
const QuoteScreen = ({ setPage }) => {
  const [room, setRoom] = useState("");
  const [budget, setBudget] = useState(5000);
  const [style, setStyle] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (submitted)
    return (
      <div
        style={{
          padding: "52px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          textAlign: "center",
        }}
      >
        <span style={{ fontSize: 60 }}>✅</span>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 20,
            color: COLORS.dark,
          }}
        >
          ¡Cotización enviada!
        </h2>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 14,
            color: COLORS.gray,
          }}
        >
          Te contactaremos en menos de 24 horas con tu presupuesto
          personalizado.
        </p>
        <Btn
          onClick={() => {
            setSubmitted(false);
            setPage("home");
          }}
        >
          Volver al Inicio
        </Btn>
      </div>
    );

  return (
    <div style={{ paddingBottom: 80 }}>
      <div
        style={{
          padding: "52px 20px 16px",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          onClick={() => setPage("home")}
          style={{
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Cotización Instantánea
        </h2>
      </div>
      <div
        style={{
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 8px",
            }}
          >
            Tipo de espacio
          </p>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
          >
            {["Sala", "Comedor", "Dormitorio", "Oficina"].map((r) => (
              <button
                key={r}
                onClick={() => setRoom(r)}
                style={{
                  background: room === r ? COLORS.primary : "#fff",
                  color: room === r ? "#fff" : COLORS.dark,
                  border: `1.5px solid ${
                    room === r ? COLORS.primary : COLORS.grayLight
                  }`,
                  borderRadius: 10,
                  padding: "10px",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  cursor: "pointer",
                  fontWeight: room === r ? 600 : 400,
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 8px",
            }}
          >
            Presupuesto: S/ {budget.toLocaleString()}
          </p>
          <input
            type="range"
            min={1000}
            max={20000}
            step={500}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            style={{ width: "100%", accentColor: COLORS.primary }}
          />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                color: COLORS.gray,
              }}
            >
              S/ 1,000
            </span>
            <span
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                color: COLORS.gray,
              }}
            >
              S/ 20,000
            </span>
          </div>
        </div>
        <div>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 8px",
            }}
          >
            Estilo preferido
          </p>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
          >
            {["Moderno", "Minimalista", "Escandinavo", "Clásico"].map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                style={{
                  background: style === s ? COLORS.green : "#fff",
                  color: style === s ? "#fff" : COLORS.dark,
                  border: `1.5px solid ${
                    style === s ? COLORS.green : COLORS.grayLight
                  }`,
                  borderRadius: 10,
                  padding: "10px",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  cursor: "pointer",
                  fontWeight: style === s ? 600 : 400,
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Btn
          onClick={() => setSubmitted(true)}
          style={{ marginTop: 8, opacity: !room || !style ? 0.6 : 1 }}
        >
          ⚡ Obtener Cotización
        </Btn>
      </div>
    </div>
  );
};

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
const ProjectsScreen = ({
  projects,
  onAddProject,
  onDeleteProject,
  setPage,
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");

  const addProject = () => {
    if (!newName.trim()) return;
    onAddProject(newName, "Sin muebles aún");
    setNewName("");
    setShowCreate(false);
  };

  const deleteProject = (id) => onDeleteProject(id);

  return (
    <div style={{ paddingBottom: 120 }}>
      <div
        style={{
          padding: "52px 20px 16px",
          background: COLORS.bg,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Mis Proyectos
        </h2>
        <button
          onClick={() => setShowCreate(true)}
          style={{
            background: COLORS.primary,
            color: "#fff",
            border: "none",
            borderRadius: 20,
            padding: "8px 16px",
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          + Nuevo
        </button>
      </div>

      {showCreate && (
        <div
          style={{
            margin: "0 20px 16px",
            background: "#fff",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 10px",
            }}
          >
            Nuevo Proyecto
          </p>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre del proyecto..."
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: 10,
              border: `1.5px solid ${COLORS.grayLight}`,
              fontFamily: "Montserrat, sans-serif",
              fontSize: 14,
              boxSizing: "border-box",
              marginBottom: 10,
            }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <Btn
              onClick={() => setShowCreate(false)}
              variant="outline"
              style={{ flex: 1, padding: "10px" }}
            >
              Cancelar
            </Btn>
            <Btn onClick={addProject} style={{ flex: 1, padding: "10px" }}>
              Crear
            </Btn>
          </div>
        </div>
      )}

      <div
        style={{
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {projects.map((p) => (
          <div
            key={p.id}
            style={{ background: "#fff", borderRadius: 14, overflow: "hidden" }}
          >
            <div
              style={{
                background: COLORS.grayLight,
                height: 140,
                backgroundImage: p.img ? `url(${p.img})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 60,
                position: "relative",
              }}
            >
              {!p.img && p.emoji}
              <span
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  background:
                    p.status === "Completado"
                      ? COLORS.green
                      : p.status === "Nuevo"
                      ? COLORS.primary
                      : "#C07A4A",
                  color: "#fff",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "4px 10px",
                  borderRadius: 20,
                }}
              >
                {p.status}
              </span>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 16,
                  color: COLORS.dark,
                  margin: "0 0 2px",
                }}
              >
                {p.name}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 4px",
                }}
              >
                {p.date}
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 13,
                  color: COLORS.dark,
                  margin: "0 0 12px",
                }}
              >
                {p.items}
              </p>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button
                  onClick={() => alert("🔜 Descúbrelo muy pronto")}
                  style={{
                    flex: 1,
                    background: COLORS.grayLight,
                    border: "none",
                    borderRadius: 10,
                    padding: "10px",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    color: COLORS.dark,
                  }}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => alert("🔜 Descúbrelo muy pronto")}
                  style={{
                    flex: 1,
                    background: COLORS.grayLight,
                    border: "none",
                    borderRadius: 10,
                    padding: "10px",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    color: COLORS.dark,
                  }}
                >
                  📤 Compartir
                </button>
                <button
                  onClick={() => deleteProject(p.id)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: 18,
                    padding: "0 4px",
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PROFILE ──────────────────────────────────────────────────────────────────
const ProfileScreen = ({
  user,
  onLogout,
  setPage,
  userPlan,
  favs,
  setFavs,
  arPhotos,
  projects,
  onUpdateUser,
}) => {
  const [showFavs, setShowFavs] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [profilePic, setProfilePic] = useState(user.profilePic || null);

  const persist = (prefKey, val) => {
    onUpdateUser({ [prefKey]: val });
  };

  const CheckBox = ({ val, prefKey }) => (
    <div
      onClick={() => persist(prefKey, !val)}
      style={{
        width: 22,
        height: 22,
        borderRadius: 4,
        background: val ? COLORS.primary : "#fff",
        border: `2px solid ${val ? COLORS.primary : COLORS.gray}`,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {val && (
        <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>✓</span>
      )}
    </div>
  );

  const favCount = Object.keys(favs).filter((k) => favs[k]).length;
  const favoritedProducts = PRODUCTS.filter((p) => favs[p.id]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setProfilePic(dataUrl);
      onUpdateUser({ profilePic: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const saveEdit = () => {
    if (!editName.trim() || !editEmail.includes("@")) return;
    onUpdateUser({ name: editName.trim(), email: editEmail.trim() });
    setShowEdit(false);
  };

  return (
    <div style={{ paddingBottom: 120 }}>
      <div style={{ padding: "52px 20px 20px", background: COLORS.bg }}>
        <h2
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: COLORS.dark,
            margin: 0,
          }}
        >
          Perfil
        </h2>
      </div>

      <div
        style={{
          margin: "0 20px 16px",
          background: "#fff",
          borderRadius: 14,
          padding: 20,
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 70,
            height: 70,
            margin: "0 auto 10px",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderRadius: "50%",
              background: COLORS.grayLight,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              overflow: "hidden",
            }}
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              "👤"
            )}
          </div>
          <label
            style={{
              position: "absolute",
              bottom: -2,
              right: -2,
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: COLORS.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: 14,
              color: "#fff",
              border: "2px solid #fff",
            }}
          >
            📷
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: "none" }}
            />
          </label>
        </div>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: COLORS.dark,
            margin: "0 0 4px",
          }}
        >
          {user.name}
        </p>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 13,
            color: COLORS.gray,
            margin: "0 0 8px",
          }}
        >
          {user.email}
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              background:
                userPlan === "pro" ? COLORS.primary : COLORS.grayLight,
              color: userPlan === "pro" ? "#fff" : COLORS.gray,
              fontFamily: "Montserrat, sans-serif",
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 12px",
              borderRadius: 20,
            }}
          >
            {userPlan === "pro"
              ? "⭐ Pro"
              : userPlan === "basic"
              ? "📦 Básico"
              : "🆓 Gratis"}
          </span>
          <button
            onClick={() => {
              setEditName(user.name);
              setEditEmail(user.email);
              setShowEdit(true);
            }}
            style={{
              background: COLORS.grayLight,
              border: "none",
              borderRadius: 20,
              padding: "8px 20px",
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              color: COLORS.dark,
            }}
          >
            ⚙️ Editar Perfil
          </button>
        </div>
      </div>

      {/* Edit profile modal */}
      {showEdit && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 200,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 24,
              width: "100%",
              maxWidth: 320,
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 17,
                color: COLORS.dark,
                margin: "0 0 16px",
              }}
            >
              Editar Perfil
            </p>
            <div style={{ marginBottom: 12 }}>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 4px",
                }}
              >
                Nombre
              </p>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: `1.5px solid ${COLORS.grayLight}`,
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 4px",
                }}
              >
                Email
              </p>
              <input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: `1.5px solid ${COLORS.grayLight}`,
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn
                onClick={() => setShowEdit(false)}
                variant="outline"
                style={{ flex: 1, padding: "10px" }}
              >
                Cancelar
              </Btn>
              <Btn onClick={saveEdit} style={{ flex: 1, padding: "10px" }}>
                Guardar
              </Btn>
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          margin: "0 20px 16px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
        }}
      >
        {[
          [String(projects.length), "Proyectos"],
          ["2", "Órdenes"],
          [String(favCount), "Favoritos"],
        ].map(([n, l]) => (
          <div
            key={l}
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "14px 10px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 22,
                color: COLORS.dark,
                margin: 0,
              }}
            >
              {n}
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                color: COLORS.gray,
                margin: 0,
              }}
            >
              {l}
            </p>
          </div>
        ))}
      </div>

      <div
        style={{
          margin: "0 20px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {[
          {
            icon: "❤️",
            label: "Mis Favoritos",
            onClick: () => setShowFavs(!showFavs),
          },
          {
            icon: "⬇️",
            label: "Descargas",
            onClick: () => setShowDownloads(!showDownloads),
          },
          {
            icon: "🔔",
            label: "Notificaciones",
            onClick: () => setPage("comingSoon"),
          },
          {
            icon: "🔒",
            label: "Seguridad",
            onClick: () => setPage("comingSoon"),
          },
        ].map((item) => (
          <div
            key={item.label}
            onClick={item.onClick}
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 15,
                color: COLORS.dark,
                flex: 1,
              }}
            >
              {item.label}
            </span>
            <span style={{ color: COLORS.gray }}>→</span>
          </div>
        ))}
      </div>

      {/* Favorites expanded list */}
      {showFavs && (
        <div
          style={{
            margin: "-6px 20px 16px",
            background: "#fff",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 10px",
            }}
          >
            ❤️ Tus favoritos
          </p>
          {favoritedProducts.length === 0 ? (
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.gray,
                margin: 0,
              }}
            >
              Aún no tienes favoritos
            </p>
          ) : (
            favoritedProducts.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 0",
                  borderBottom: "1px solid #f0f0f0",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    background: COLORS.grayLight,
                    overflow: "hidden",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {p.img ? (
                    <img
                      src={p.img}
                      alt={p.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 22 }}>{p.emoji}</span>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontWeight: 600,
                      fontSize: 13,
                      color: COLORS.dark,
                      margin: 0,
                    }}
                  >
                    {p.name}
                  </p>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: 12,
                      color: COLORS.primary,
                      margin: 0,
                    }}
                  >
                    S/ {p.price.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setFavs((f) => ({ ...f, [p.id]: false }))}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: 18,
                    cursor: "pointer",
                  }}
                >
                  💔
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Downloads gallery */}
      {showDownloads && (
        <div
          style={{
            margin: "-6px 20px 16px",
            background: "#fff",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.dark,
              margin: "0 0 10px",
            }}
          >
            ⬇️ Tus descargas (AR)
          </p>
          {arPhotos.length === 0 ? (
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.gray,
                margin: 0,
              }}
            >
              Aún no has guardado fotos desde AR
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 8,
              }}
            >
              {arPhotos.map((url, i) => (
                <div
                  key={i}
                  style={{
                    borderRadius: 8,
                    overflow: "hidden",
                    position: "relative",
                    aspectRatio: "1",
                  }}
                >
                  <img
                    src={url}
                    alt={`AR ${i}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <button
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `modula-ar-${i + 1}.png`;
                      a.click();
                    }}
                    style={{
                      position: "absolute",
                      bottom: 4,
                      right: 4,
                      background: "rgba(0,0,0,0.6)",
                      border: "none",
                      borderRadius: 6,
                      padding: "4px 8px",
                      color: "#fff",
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    💾
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          margin: "0 20px 16px",
          background: "#fff",
          borderRadius: 14,
          padding: 16,
        }}
      >
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: COLORS.dark,
            margin: "0 0 12px",
          }}
        >
          Información de Cuenta
        </p>
        {[
          ["Email", user.email],
          ["Miembro desde", "Junio 2026"],
          ["Estado", "Activo"],
        ].map(([k, v]) => (
          <div key={k} style={{ marginBottom: 10 }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                color: COLORS.gray,
                margin: "0 0 2px",
              }}
            >
              {k}
            </p>
            {k === "Estado" ? (
              <span
                style={{
                  background: "#e6f4ea",
                  color: "#2d7a3a",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: 20,
                }}
              >
                {v}
              </span>
            ) : (
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  color: COLORS.dark,
                  margin: 0,
                }}
              >
                {v}
              </p>
            )}
          </div>
        ))}
      </div>

      <div
        style={{
          margin: "0 20px 16px",
          background: "#fff",
          borderRadius: 14,
          padding: 16,
        }}
      >
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: COLORS.dark,
            margin: "0 0 12px",
          }}
        >
          Preferencias
        </p>
        {[
          ["Notificaciones por email", "notifEmail"],
          ["Ofertas especiales", "offers"],
          ["Actualizaciones de proyectos", "updates"],
        ].map(([label, prefKey]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 14,
                color: COLORS.dark,
              }}
            >
              {label}
            </span>
            <CheckBox val={user[prefKey] !== false} prefKey={prefKey} />
          </div>
        ))}
      </div>

      <div
        style={{
          margin: "0 20px 16px",
          background: "#fff",
          borderRadius: 14,
          padding: 16,
        }}
      >
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: COLORS.dark,
            margin: "0 0 12px",
          }}
        >
          Planes Premium
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <div
            onClick={() => setPage("plans")}
            style={{
              flex: 1,
              border: `2px solid ${COLORS.primary}`,
              borderRadius: 12,
              padding: 12,
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 13,
                color: COLORS.primary,
                margin: "0 0 4px",
              }}
            >
              Básico
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 20,
                color: COLORS.dark,
                margin: "0 0 2px",
              }}
            >
              S/ 29.90
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 11,
                color: COLORS.gray,
                margin: 0,
              }}
            >
              /mes · Ver →
            </p>
          </div>
          <div
            onClick={() => setPage("plans")}
            style={{
              flex: 1,
              background: COLORS.primary,
              borderRadius: 12,
              padding: 12,
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 13,
                color: "#fff",
                margin: "0 0 4px",
              }}
            >
              Pro ⭐
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 20,
                color: "#fff",
                margin: "0 0 2px",
              }}
            >
              S/ 79.90
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 11,
                color: "rgba(255,255,255,0.8)",
                margin: 0,
              }}
            >
              /mes · Ver →
            </p>
          </div>
        </div>
      </div>

      <div style={{ margin: "0 20px" }}>
        <Btn onClick={onLogout} variant="danger">
          ↪ Cerrar Sesión
        </Btn>
      </div>
    </div>
  );
};

// ─── PLANS SCREEN ─────────────────────────────────────────────────────────────
const inputStyle = {
  fontFamily: "Montserrat, sans-serif",
  fontSize: 13,
  padding: "10px 12px",
  borderRadius: 10,
  border: `1.5px solid ${COLORS.grayLight}`,
  outline: "none",
  background: COLORS.bg,
  color: COLORS.dark,
};

const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Tarjeta de crédito/débito",
    icon: "💳",
    desc: "Visa, Mastercard, American Express",
  },
  { id: "yape", label: "Yape", icon: "📱", desc: "Paga desde tu app Yape" },
  { id: "plin", label: "Plin", icon: "📲", desc: "Paga desde tu app Plin" },
];

const PaymentModal = ({ plan, product, onClose, onSuccess }) => {
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvc: "",
    name: "",
    lastName: "",
    email: "",
  });
  const [success, setSuccess] = useState(false);

  const title = plan
    ? `${plan.name} — ${plan.price}/mes`
    : product
    ? `${product.name} — S/ ${product.price?.toLocaleString()}`
    : "";
  const amount = plan
    ? plan.price
    : product
    ? `S/ ${product.price?.toLocaleString()}`
    : "";

  const handleSubmit = () => {
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onSuccess();
    }, 3000);
  };

  const formatCardNumber = (val) =>
    val
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();
  const formatExpiry = (val) => {
    const d = val.replace(/\D/g, "").slice(0, 4);
    return d.length >= 3 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  };

  if (success)
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 400,
          padding: 20,
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 24,
            padding: "40px 32px",
            textAlign: "center",
            width: "100%",
            maxWidth: 320,
            boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "#e8f5e9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: 40,
            }}
          >
            🎉
          </div>
          <h2
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: COLORS.dark,
              margin: "0 0 8px",
            }}
          >
            ¡Felicidades!
          </h2>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 14,
              color: COLORS.green,
              fontWeight: 600,
              margin: "0 0 8px",
            }}
          >
            Tu compra fue exitosa
          </p>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 13,
              color: COLORS.gray,
              margin: "0 0 20px",
              lineHeight: 1.5,
            }}
          >
            {plan
              ? `Tu plan ${plan.name} está activo. Disfruta todos los beneficios premium.`
              : `Tu pedido de ${product?.name} ha sido confirmado. Te contactaremos pronto.`}
          </p>
          <div
            style={{
              background: COLORS.grayLight,
              borderRadius: 12,
              padding: "12px 16px",
            }}
          >
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 12,
                color: COLORS.gray,
                margin: "0 0 2px",
              }}
            >
              Total pagado
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 24,
                color: COLORS.primary,
                margin: 0,
              }}
            >
              {amount}
            </p>
          </div>
        </div>
      </div>
    );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 300,
      }}
    >
      <div
        style={{
          background: "#f0f0f0",
          borderRadius: "20px 20px 0 0",
          width: "100%",
          maxWidth: 390,
          maxHeight: "92%",
          overflowY: "auto",
          paddingBottom: 24,
        }}
      >
        {/* Header tipo Papa John's */}
        <div
          style={{
            background: COLORS.primary,
            borderRadius: "20px 20px 0 0",
            padding: "20px 20px 16px",
            textAlign: "center",
            position: "relative",
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              background: "rgba(255,255,255,0.2)",
              border: "none",
              borderRadius: "50%",
              width: 30,
              height: 30,
              color: "#fff",
              fontSize: 16,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
            }}
          >
            ✕
          </button>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
                color: "#fff",
                letterSpacing: 1,
              }}
            >
              M
            </div>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#fff",
                letterSpacing: 2,
              }}
            >
              MODULA
            </span>
          </div>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 15,
              color: "#fff",
              margin: "8px 0 0",
            }}
          >
            MI PEDIDO
          </p>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              color: "rgba(255,255,255,0.8)",
              margin: "2px 0 0",
            }}
          >
            {title}
          </p>
        </div>

        {/* Método de pago */}
        <div style={{ padding: "16px 16px 0" }}>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              color: "#666",
              margin: "0 0 10px",
              textAlign: "center",
            }}
          >
            Recuerda activar <strong>compras en línea</strong> con tu banco
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[
              { id: "card", icon: "💳", label: "Tarjeta" },
              { id: "yape", icon: "📱", label: "Yape" },
              { id: "plin", icon: "📲", label: "Plin" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                style={{
                  flex: 1,
                  padding: "10px 6px",
                  borderRadius: 12,
                  cursor: "pointer",
                  border: "none",
                  background:
                    method === m.id ? "#fff" : "rgba(255,255,255,0.5)",
                  boxShadow:
                    method === m.id ? "0 2px 8px rgba(0,0,0,0.12)" : "none",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 11,
                  color: COLORS.dark,
                  fontWeight: method === m.id ? 700 : 400,
                }}
              >
                <div style={{ fontSize: 20 }}>{m.icon}</div>
                <div style={{ marginTop: 3 }}>{m.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Formulario tarjeta */}
        {method === "card" && (
          <div
            style={{
              padding: "0 16px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "4px 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <span style={{ fontSize: 18, color: COLORS.gray }}>💳</span>
              <input
                placeholder="Número de tarjeta"
                value={card.number}
                onChange={(e) =>
                  setCard((c) => ({
                    ...c,
                    number: formatCardNumber(e.target.value),
                  }))
                }
                maxLength={19}
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  padding: "12px 0",
                  background: "transparent",
                  color: COLORS.dark,
                  letterSpacing: card.number ? 2 : 0,
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div
                style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 12,
                  padding: "4px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }}
              >
                <span style={{ fontSize: 16, color: COLORS.gray }}>📅</span>
                <input
                  placeholder="MM/AA"
                  value={card.expiry}
                  onChange={(e) =>
                    setCard((c) => ({
                      ...c,
                      expiry: formatExpiry(e.target.value),
                    }))
                  }
                  maxLength={5}
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 14,
                    padding: "12px 0",
                    background: "transparent",
                    color: COLORS.dark,
                  }}
                />
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 12,
                  padding: "4px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }}
              >
                <span style={{ fontSize: 16, color: COLORS.gray }}>🔐</span>
                <input
                  placeholder="CVV"
                  value={card.cvc}
                  onChange={(e) =>
                    setCard((c) => ({
                      ...c,
                      cvc: e.target.value.replace(/\D/g, "").slice(0, 4),
                    }))
                  }
                  maxLength={4}
                  type="password"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 14,
                    padding: "12px 0",
                    background: "transparent",
                    color: COLORS.dark,
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div
                style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 12,
                  padding: "4px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }}
              >
                <span style={{ fontSize: 16, color: COLORS.gray }}>👤</span>
                <input
                  placeholder="Nombre"
                  value={card.name}
                  onChange={(e) =>
                    setCard((c) => ({ ...c, name: e.target.value }))
                  }
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 13,
                    padding: "12px 0",
                    background: "transparent",
                    color: COLORS.dark,
                  }}
                />
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 12,
                  padding: "4px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }}
              >
                <span style={{ fontSize: 16, color: COLORS.gray }}>👤</span>
                <input
                  placeholder="Apellido"
                  value={card.lastName}
                  onChange={(e) =>
                    setCard((c) => ({ ...c, lastName: e.target.value }))
                  }
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 13,
                    padding: "12px 0",
                    background: "transparent",
                    color: COLORS.dark,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "4px 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <span style={{ fontSize: 16, color: COLORS.gray }}>✉️</span>
              <input
                placeholder="Email"
                value={card.email}
                onChange={(e) =>
                  setCard((c) => ({ ...c, email: e.target.value }))
                }
                type="email"
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 14,
                  padding: "12px 0",
                  background: "transparent",
                  color: COLORS.dark,
                }}
              />
            </div>
          </div>
        )}

        {/* Yape */}
        {method === "yape" && (
          <div style={{ padding: "0 16px", textAlign: "center" }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: "#555",
                margin: "0 0 12px",
              }}
            >
              Escanea el QR desde tu app Yape:
            </p>
            <div
              style={{
                width: 160,
                height: 160,
                background: "#fff",
                borderRadius: 16,
                margin: "0 auto 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              }}
            >
              <div style={{ textAlign: "center", color: COLORS.gray }}>
                <div style={{ fontSize: 40 }}>📱</div>
                <div
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    marginTop: 6,
                  }}
                >
                  QR Yape
                </div>
              </div>
            </div>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.dark,
              }}
            >
              O envía al número: <strong>999 888 777</strong>
            </p>
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "14px 16px",
                margin: "12px 0 0",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 2px",
                }}
              >
                Monto a pagar
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 22,
                  color: COLORS.primary,
                  margin: 0,
                }}
              >
                {amount}
              </p>
            </div>
          </div>
        )}

        {/* Plin */}
        {method === "plin" && (
          <div style={{ padding: "0 16px", textAlign: "center" }}>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: "#555",
                margin: "0 0 12px",
              }}
            >
              Escanea el QR desde tu app Plin:
            </p>
            <div
              style={{
                width: 160,
                height: 160,
                background: "#fff",
                borderRadius: 16,
                margin: "0 auto 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              }}
            >
              <div style={{ textAlign: "center", color: COLORS.gray }}>
                <div style={{ fontSize: 40 }}>📲</div>
                <div
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 11,
                    marginTop: 6,
                  }}
                >
                  QR Plin
                </div>
              </div>
            </div>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 13,
                color: COLORS.dark,
              }}
            >
              O envía al número: <strong>999 888 776</strong>
            </p>
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "14px 16px",
                margin: "12px 0 0",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: 12,
                  color: COLORS.gray,
                  margin: "0 0 2px",
                }}
              >
                Monto a pagar
              </p>
              <p
                style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 22,
                  color: COLORS.primary,
                  margin: 0,
                }}
              >
                {amount}
              </p>
            </div>
          </div>
        )}

        {/* Botón pagar */}
        <div style={{ padding: "16px 16px 0" }}>
          <button
            onClick={handleSubmit}
            style={{
              width: "100%",
              padding: "15px",
              borderRadius: 12,
              border: "none",
              background: COLORS.dark,
              color: "#fff",
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Pagar {amount}
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 12,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 10,
                color: "#888",
              }}
            >
              🔒 Pago seguro con
            </span>
            {["VISA", "MC", "AMEX"].map((b) => (
              <div
                key={b}
                style={{
                  background: "#fff",
                  borderRadius: 4,
                  padding: "3px 7px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <span
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 10,
                    fontWeight: 700,
                    color:
                      b === "VISA"
                        ? "#1a1f71"
                        : b === "MC"
                        ? "#eb001b"
                        : "#007bc1",
                  }}
                >
                  {b}
                </span>
              </div>
            ))}
          </div>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 10,
              color: "#aaa",
              textAlign: "center",
              margin: "8px 0 0",
            }}
          >
            No guardamos datos de tu tarjeta
          </p>
        </div>
      </div>
    </div>
  );
};

const PlansScreen = ({ setPage, userPlan, setUserPlan }) => {
  const [selected, setSelected] = useState(
    userPlan !== "Gratis" ? userPlan : null
  );
  const [showPayment, setShowPayment] = useState(null);

  const handleSelect = (id) => {
    const next = id === selected ? null : id;
    setSelected(next);
    if (next) setUserPlan(next);
  };

  const plans = [
    {
      id: "basic",
      name: "Básico",
      price: "S/ 29.90",
      period: "/mes",
      color: COLORS.primary,
      bg: "#fff",
      textColor: COLORS.primary,
      tag: "POPULAR",
      tagBg: COLORS.grayLight,
      tagColor: COLORS.primary,
      features: [
        { ok: true, text: "Diseño 3D de muebles (hasta 3 proyectos activos)" },
        { ok: true, text: "Realidad aumentada — 10 vistas/mes" },
        { ok: true, text: "Catálogo de materiales y acabados estándar" },
        { ok: true, text: "Cotización instantánea de muebles personalizados" },
        { ok: true, text: "Historial de proyectos (últimos 30 días)" },
        {
          ok: true,
          text: "Acceso a red de proveedores con descuentos básicos",
        },
        { ok: true, text: "Soporte por chat estándar" },
        { ok: false, text: "Sin asesoría con diseñador profesional incluida" },
        { ok: false, text: "Sin materiales premium ni sostenibles exclusivos" },
      ],
    },
    {
      id: "pro",
      name: "Pro ⭐",
      price: "S/ 79.90",
      period: "/mes",
      color: "#fff",
      bg: COLORS.primary,
      textColor: "#fff",
      tag: "RECOMENDADO",
      tagBg: COLORS.green,
      tagColor: "#fff",
      features: [
        { ok: true, text: "Todo lo del Plan Básico" },
        { ok: true, text: "Diseño 3D ilimitado — proyectos sin restricción" },
        { ok: true, text: "Realidad aumentada ilimitada en tiempo real" },
        { ok: true, text: "Historial completo sin vencimiento" },
        {
          ok: true,
          text: "1 sesión mensual con diseñador/arquitecto (val. S/ 120)",
        },
        { ok: true, text: "Materiales sostenibles y acabados exclusivos" },
        { ok: true, text: "Descuentos preferenciales en fabricación" },
        { ok: true, text: "Acceso anticipado a nuevas funcionalidades" },
        { ok: true, text: "Soporte prioritario 24/7" },
        {
          ok: true,
          text: 'Insignia "Usuario Pro" en perfil y proyectos compartidos',
        },
      ],
    },
  ];

  return (
    <div style={{ paddingBottom: 120 }}>
      {/* Header */}
      <div
        style={{
          padding: "52px 20px 16px",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          onClick={() => setPage("profile")}
          style={{
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <div>
          <h2
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              fontSize: 22,
              color: COLORS.dark,
              margin: 0,
            }}
          >
            Planes Premium
          </h2>
          <p
            style={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: 12,
              color: COLORS.gray,
              margin: "2px 0 0",
            }}
          >
            Elige el plan que mejor se adapta a ti
          </p>
        </div>
      </div>

      {/* Value prop tip */}
      <div
        style={{
          margin: "0 20px 16px",
          background: COLORS.green,
          borderRadius: 12,
          padding: "12px 16px",
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
        }}
      >
        <span style={{ fontSize: 18 }}>💡</span>
        <p
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 12,
            color: "#fff",
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          Con Pro recuperas más de lo que pagas: la asesoría mensual incluida
          (S/ 120) ya supera la diferencia entre planes (S/ 50).
        </p>
      </div>

      {/* Plan cards */}
      <div
        style={{
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {plans.map((plan) => (
          <div
            key={plan.id}
            onClick={() => handleSelect(plan.id)}
            style={{
              background: plan.bg,
              border: `2px solid ${
                plan.id === "pro" ? COLORS.primary : COLORS.grayLight
              }`,
              borderRadius: 16,
              overflow: "hidden",
              cursor: "pointer",
              boxShadow:
                selected === plan.id ? "0 4px 20px rgba(0,0,0,0.12)" : "none",
              transition: "box-shadow 0.2s",
            }}
          >
            {/* Card header */}
            <div
              style={{
                padding: "20px 20px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <span
                  style={{
                    background: plan.tagBg,
                    color: plan.tagColor,
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: 20,
                    letterSpacing: 0.5,
                  }}
                >
                  {plan.tag}
                </span>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 700,
                    fontSize: 20,
                    color: plan.id === "pro" ? "#fff" : COLORS.dark,
                    margin: "8px 0 0",
                  }}
                >
                  {plan.name}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 700,
                    fontSize: 26,
                    color: plan.id === "pro" ? "#fff" : COLORS.primary,
                    margin: 0,
                  }}
                >
                  {plan.price}
                </p>
                <p
                  style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontSize: 12,
                    color:
                      plan.id === "pro" ? "rgba(255,255,255,0.7)" : COLORS.gray,
                    margin: 0,
                  }}
                >
                  {plan.period}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div
              style={{
                height: 1,
                background:
                  plan.id === "pro"
                    ? "rgba(255,255,255,0.2)"
                    : COLORS.grayLight,
                margin: "0 20px",
              }}
            />

            {/* Features */}
            <div style={{ padding: "14px 20px 20px" }}>
              {plan.features.map((f, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: 10,
                    marginBottom: 8,
                    alignItems: "flex-start",
                  }}
                >
                  <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>
                    {f.ok ? "✅" : "❌"}
                  </span>
                  <p
                    style={{
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: 13,
                      color:
                        plan.id === "pro"
                          ? f.ok
                            ? "#fff"
                            : "rgba(255,255,255,0.6)"
                          : f.ok
                          ? COLORS.dark
                          : COLORS.gray,
                      margin: 0,
                      lineHeight: 1.4,
                      textDecoration: !f.ok ? "line-through" : "none",
                      opacity: f.ok ? 1 : 0.7,
                    }}
                  >
                    {f.text}
                  </p>
                </div>
              ))}

              {/* CTA button */}
              <button
                onClick={() => setShowPayment(plan)}
                style={{
                  marginTop: 12,
                  width: "100%",
                  background: plan.id === "pro" ? "#fff" : COLORS.primary,
                  color: plan.id === "pro" ? COLORS.primary : "#fff",
                  border: "none",
                  borderRadius: 12,
                  padding: "13px 20px",
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                {plan.id === "pro"
                  ? "⭐ Suscribirme al Plan Pro"
                  : "Empezar con Básico"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontSize: 11,
          color: COLORS.gray,
          textAlign: "center",
          margin: "16px 20px 0",
          lineHeight: 1.5,
        }}
      >
        Cancela cuando quieras · Sin compromisos · Pago seguro
      </p>

      {showPayment && (
        <PaymentModal
          plan={showPayment}
          onClose={() => setShowPayment(null)}
          onSuccess={() => {
            setUserPlan(showPayment.id);
            setSelected(showPayment.id);
            setShowPayment(null);
            setPage("profile");
          }}
        />
      )}
    </div>
  );
};

// ─── COMING SOON ──────────────────────────────────────────────────────────────
const ComingSoonScreen = ({ title, icon, setPage }) => (
  <div
    style={{
      padding: "52px 20px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 16,
      textAlign: "center",
    }}
  >
    <button
      onClick={() => setPage("home")}
      style={{
        alignSelf: "flex-start",
        background: "none",
        border: "none",
        fontSize: 22,
        cursor: "pointer",
      }}
    >
      ←
    </button>
    <span style={{ fontSize: 64 }}>{icon}</span>
    <h2
      style={{
        fontFamily: "Montserrat, sans-serif",
        fontWeight: 700,
        fontSize: 22,
        color: COLORS.dark,
      }}
    >
      {title}
    </h2>
    <div
      style={{
        background: COLORS.primary,
        borderRadius: 20,
        padding: "8px 20px",
      }}
    >
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 700,
          fontSize: 14,
          color: "#fff",
          margin: 0,
        }}
      >
        🚀 Descúbrelo pronto
      </p>
    </div>
    <p
      style={{
        fontFamily: "Montserrat, sans-serif",
        fontSize: 14,
        color: COLORS.gray,
        lineHeight: 1.6,
        maxWidth: 280,
      }}
    >
      Estamos trabajando en esta funcionalidad. ¡Pronto podrás disfrutarla!
    </p>
    <Btn
      onClick={() => setPage("home")}
      variant="outline"
      style={{ width: "auto", padding: "12px 32px" }}
    >
      Volver al Inicio
    </Btn>
  </div>
);

// ─── FIREBASE ─────────────────────────────────────────────────────────────────
function useFirebase() {
  const [auth, setAuth] = useState(null);
  const [db, setDb] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
      getAnalytics(app);
      setAuth(getAuth(app));
      setDb(getFirestore(app));
      setReady(true);
    } catch (e) {
      setError(e.message);
      setReady(true);
    }
  }, []);

  return { auth, db, ready, error };
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const { auth, db, ready: fbReady, error: fbError } = useFirebase();
  const [screen, setScreen] = useState("splash");
  const [page, setPageRaw] = useState("home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showPromo, setShowPromo] = useState(true);
  const [userPlan, setUserPlan] = useState("Gratis");
  const [arProduct, setARProduct] = useState(null);
  const [favs, setFavs] = useState({});
  const [arPhotos, setArPhotos] = useState([]);
  const [notification, setNotification] = useState(null);
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [authReady, setAuthReady] = useState(false);

  // Load model-viewer script
  useEffect(() => {
    if (!document.querySelector('script[src*="model-viewer"]')) {
      const s = document.createElement("script");
      s.type = "module";
      s.src =
        "https://ajax.googleapis.com/ajax/libs/model-viewer/4.1.0/model-viewer.min.js";
      document.head.appendChild(s);
    }
  }, []);

  // Firebase auth listener + data loader
  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          name: fbUser.displayName || fbUser.email?.split("@")[0],
        });
        try {
          const docRef = doc(db, "users", fbUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const d = docSnap.data();
            setUser(
              d.profile || {
                uid: fbUser.uid,
                email: fbUser.email,
                name: fbUser.displayName || fbUser.email?.split("@")[0],
              }
            );
            setProjects(d.projects || []);
            setFavs(d.favorites || {});
            setUserPlan(d.profile?.plan || "Gratis");
          }
        } catch (e) {
          console.error("Firestore load error", e);
        }
        setAuthReady(true);
      } else {
        setUser(null);
        setProjects([]);
        setFavs({});
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [auth, db]);

  // Save data to Firestore on changes
  const saveToFirestore = useCallback(
    (updates) => {
      if (!auth?.currentUser || !db) return;
      setDoc(doc(db, "users", auth.currentUser.uid), updates, {
        merge: true,
      }).catch(console.error);
    },
    [auth, db]
  );

  // Notification after 1 minute
  useEffect(() => {
    const t = setTimeout(() => {
      if (user)
        setNotification({
          title: "✨ ¿Tienes una idea en mente?",
          body: "Empieza a diseñar el mueble perfecto para tu espacio.",
        });
    }, 60000);
    return () => clearTimeout(t);
  }, [user]);

  const addProject = (name, items, img) => {
    const next = [
      ...projects,
      {
        id: Date.now(),
        name: name || "Nuevo Proyecto",
        date: "Ahora",
        items: items || "Sin muebles aún",
        status: "Nuevo",
        emoji: "📐",
        img: img || null,
      },
    ];
    setProjects(next);
    saveToFirestore({ projects: next });
  };

  const deleteProject = (id) => {
    const next = projects.filter((x) => x.id !== id);
    setProjects(next);
    saveToFirestore({ projects: next });
  };

  const setPage = (p) => {
    setPageRaw(p);
    window.scrollTo(0, 0);
  };

  const handleLogin = async (fbUser, profileData) => {
    setUser(
      profileData || {
        uid: fbUser.uid,
        email: fbUser.email,
        name: fbUser.displayName || fbUser.email?.split("@")[0],
      }
    );
    try {
      const docRef = doc(db, "users", fbUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const d = docSnap.data();
        setUser(
          d.profile || {
            uid: fbUser.uid,
            email: fbUser.email,
            name: fbUser.displayName || fbUser.email?.split("@")[0],
          }
        );
        setProjects(d.projects || []);
        setFavs(d.favorites || {});
        setUserPlan(d.profile?.plan || "Gratis");
      }
    } catch (e) {
      console.error("Firestore load error", e);
    }
    setScreen("app");
  };

  const handleUpdateUser = (updates) => {
    const next = { ...user, ...updates };
    setUser(next);
    saveToFirestore({ profile: next });
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setProjects([]);
    setFavs({});
    setArPhotos([]);
    setPage("home");
    setShowPromo(true);
    setUserPlan("Gratis");
    setARProduct(null);
    setScreen("login");
  };

  if (fbError)
    return (
      <div
        style={{
          padding: 40,
          fontFamily: "Montserrat, sans-serif",
          textAlign: "center",
        }}
      >
        <p>Error cargando Firebase: {fbError}</p>
      </div>
    );

  if (screen === "splash")
    return <SplashScreen onStart={() => setScreen("login")} />;
  if (screen === "login") {
    if (!fbReady || !auth || !db)
      return (
        <div
          style={{
            minHeight: "100vh",
            background: COLORS.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Montserrat, sans-serif",
            color: COLORS.gray,
          }}
        >
          Cargando...
        </div>
      );
    return <LoginScreen auth={auth} db={db} onLogin={handleLogin} />;
  }

  if (!fbReady || !authReady)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: COLORS.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Montserrat, sans-serif",
          color: COLORS.gray,
        }}
      >
        Cargando...
      </div>
    );

  const noNav = [
    "designer",
    "consulting",
    "quote",
    "productDetail",
    "comingSoon",
    "plans",
    "chat",
  ].includes(page);

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomeScreen user={user} setPage={setPage} />;
      case "catalog":
        return (
          <CatalogScreen
            setPage={setPage}
            setSelectedProduct={setSelectedProduct}
            favs={favs}
            setFavs={(fn) => {
              const next = typeof fn === "function" ? fn(favs) : fn;
              setFavs(next);
              saveToFirestore({ favorites: next });
            }}
          />
        );
      case "ar":
        return (
          <ARScreen
            initialARProduct={arProduct}
            addArPhoto={(url) => setArPhotos((prev) => [url, ...prev])}
            onAddProject={(name, items, img) => {
              addProject(name, items, img);
              setPage("projects");
            }}
          />
        );
      case "projects":
        return (
          <ProjectsScreen
            projects={projects}
            onAddProject={addProject}
            onDeleteProject={deleteProject}
            setPage={setPage}
          />
        );
      case "profile":
        return (
          <ProfileScreen
            user={user}
            onLogout={handleLogout}
            setPage={setPage}
            userPlan={userPlan}
            favs={favs}
            setFavs={(fn) => {
              const next = typeof fn === "function" ? fn(favs) : fn;
              setFavs(next);
              saveToFirestore({ favorites: next });
            }}
            arPhotos={arPhotos}
            projects={projects}
            onUpdateUser={handleUpdateUser}
          />
        );
      case "productDetail":
        return (
          <ProductDetailScreen
            product={selectedProduct}
            setPage={setPage}
            setARProduct={(p) => {
              setARProduct(p);
            }}
          />
        );
      case "designer":
        return (
          <DesignerScreen
            setPage={setPage}
            setSelectedProduct={setSelectedProduct}
          />
        );
      case "consulting":
        return <ConsultingScreen setPage={setPage} />;
      case "quote":
        return <QuoteScreen setPage={setPage} />;
      case "plans":
        return (
          <PlansScreen
            setPage={setPage}
            userPlan={userPlan}
            setUserPlan={setUserPlan}
          />
        );
      case "chat":
        return <ChatScreen setPage={setPage} />;
      default:
        return <ComingSoonScreen title={page} icon="🔧" setPage={setPage} />;
    }
  };

  return (
    <div
      style={{
        width: 390,
        height: 844,
        margin: "0 auto",
        background: COLORS.bg,
        position: "relative",
        fontFamily: "Montserrat, sans-serif",
        boxShadow: "0 0 24px rgba(0,0,0,0.15)",
        overflow: "hidden",
        overflowY: "auto",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      {renderPage()}
      {!noNav && showPromo && (
        <PromoBanner onClose={() => setShowPromo(false)} setPage={setPage} />
      )}
      {!noNav && <NavBar active={page} setPage={setPage} />}
      {notification && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 200,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 28,
              maxWidth: 300,
              textAlign: "center",
              boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
            }}
          >
            <span style={{ fontSize: 40 }}>💡</span>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                fontSize: 17,
                color: COLORS.dark,
                margin: "12px 0 8px",
                lineHeight: 1.4,
              }}
            >
              {notification.title}
            </p>
            <p
              style={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: 14,
                color: COLORS.gray,
                margin: "0 0 20px",
                lineHeight: 1.5,
              }}
            >
              {notification.body}
            </p>
            <Btn
              onClick={() => setNotification(null)}
              style={{ width: "100%" }}
            >
              Comenzar
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}
