import React from "react";
import { Link } from "react-router-dom";
import { Button } from "semantic-ui-react";

export function Error404() {
  return (
    <div style={{ textAlign: "center", padding: "100px 20px" }}>
      <h1 style={{ fontSize: "72px", color: "#e11d48", margin: 0 }}>404</h1>
      <h2 style={{ color: "#334155", marginTop: "10px" }}>Página no encontrada</h2>
      <p style={{ color: "#64748b", marginBottom: "30px" }}>
        La ruta a la que intentas acceder no existe.
      </p>
      <Link to="/">
        <Button primary>Volver al Inicio</Button>
      </Link>
    </div>
  );
}

