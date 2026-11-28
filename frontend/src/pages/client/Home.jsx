import React from "react";
import { Link } from "react-router-dom";
import { Button } from "semantic-ui-react";

export function Home() {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <h1 style={{ fontSize: "36px", color: "#1e293b", marginBottom: "15px" }}>
        TechStore - Plataforma Full Stack
      </h1>
      <p style={{ fontSize: "18px", color: "#64748b", maxWidth: "600px", margin: "0 auto 30px" }}>
        Sistema integrado con Django REST Framework, autenticación con JWT y frontend en React con Vite.
      </p>
      <div>
        <Link to="/login">
          <Button primary size="large">Iniciar Sesión</Button>
        </Link>
        <Link to="/register" style={{ marginLeft: "15px" }}>
          <Button secondary size="large">Registrarse</Button>
        </Link>
      </div>
    </div>
  );
}

