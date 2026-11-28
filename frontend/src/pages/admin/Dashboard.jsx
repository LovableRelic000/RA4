import React, { useState, useEffect } from "react";
import { Button, Loader, Icon, Input } from "semantic-ui-react";
import { useAuth } from "../../hooks/useAuth";

export function Dashboard() {
  const { logout, auth } = useAuth();
  const user = auth?.me || {};

  // Estado para la API de Terceros (Frase Motivadora con fetch)
  const [quote, setQuote] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(true);

  // Estado para el Web Service SOAP de Django (CountryInfoService con Zeep)
  const [soapCountry, setSoapCountry] = useState(null);
  const [soapLoading, setSoapLoading] = useState(true);
  const [countryCode, setCountryCode] = useState("MX");

  // Función para consumir API de Terceros (Unidad 3)
  const fetchThirdPartyQuote = async () => {
    setLoadingQuote(true);
    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      const data = await response.json();
      setQuote(data);
    } catch (error) {
      console.error("Error al obtener frase de API externa:", error);
      setQuote({
        quote: "El éxito consiste en obtener lo que se desea. La felicidad, en disfrutar lo que se obtiene.",
        author: "Ralph Waldo Emerson"
      });
    } finally {
      setLoadingQuote(false);
    }
  };

  // Función para consumir el Web Service SOAP de Django
  const fetchSoapData = async (codeToSearch = countryCode) => {
    setSoapLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_BASE_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/api/v1/soap/country/?code=${codeToSearch}`);
      const data = await response.json();
      if (data.status === "success") {
        setSoapCountry(data);
      } else {
        setSoapCountry(null);
      }
    } catch (error) {
      console.error("Error al consumir SOAP desde Django:", error);
      setSoapCountry(null);
    } finally {
      setSoapLoading(false);
    }
  };

  useEffect(() => {
    fetchThirdPartyQuote();
    fetchSoapData("MX");
  }, []);

  return (
    <div className="dashboard-container">
      {/* HEADER */}
      <header className="dashboard-header">
        <div>
          <h1>Panel de Control - TechStore</h1>
          <p style={{ margin: "5px 0 0", color: "#94a3b8", fontSize: "14px" }}>
            Resultado de Aprendizaje: Django + React + JWT + APIs
          </p>
        </div>

        <div className="user-badge">
          <span>
            Bienvenido,{" "}
            <strong style={{ color: "#38bdf8" }}>
              {user.first_name ? `${user.first_name} ${user.last_name || ""}` : user.email}
            </strong>
          </span>
          <Button color="red" size="small" onClick={logout}>
            <Icon name="sign-out" /> Cerrar Sesión
          </Button>
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <div className="dashboard-grid">
        {/* CARD 1: Web Service Propio (/api/v1/auth/me/) */}
        <div className="dash-card">
          <h3>
            <Icon name="user circle" /> Web Service Propio (/auth/me/)
          </h3>
          <p style={{ marginBottom: "15px" }}>
            Datos protegidos del usuario logueado en sesión, obtenidos mediante Bearer Token y AuthContext:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div><strong style={{ color: "#94a3b8" }}>ID:</strong> {user.id}</div>
            <div><strong style={{ color: "#94a3b8" }}>Email:</strong> {user.email}</div>
            <div><strong style={{ color: "#94a3b8" }}>Usuario:</strong> {user.username || "No asignado"}</div>
            <div>
              <strong style={{ color: "#94a3b8" }}>Nombre:</strong>{" "}
              {user.first_name ? `${user.first_name} ${user.last_name || ""}` : "No configurado"}
            </div>
            <div>
              <strong style={{ color: "#94a3b8" }}>Teléfono (Campo extra):</strong>{" "}
              <span style={{ color: "#38bdf8", fontWeight: 600 }}>
                {user.telefono || "No especificado"}
              </span>
            </div>
            <div>
              <strong style={{ color: "#94a3b8" }}>Rol:</strong>{" "}
              {user.is_staff ? (
                <span style={{ color: "#10b981", fontWeight: "bold" }}>Administrador</span>
              ) : (
                <span style={{ color: "#cbd5e1" }}>Usuario Estándar</span>
              )}
            </div>
          </div>
        </div>

        {/* CARD 2: API de Terceros con fetch (Parte 2) */}
        <div className="dash-card quote-widget">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>
              <Icon name="quote left" /> API de Terceros (Unidad 3)
            </h3>
            <Button
              icon="refresh"
              size="mini"
              circular
              inverted
              loading={loadingQuote}
              onClick={fetchThirdPartyQuote}
              title="Cargar otra frase"
            />
          </div>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "10px", marginBottom: "15px" }}>
            Consumo asíncrono con <code>fetch()</code> a la API pública de Frases Motivacionales:
          </p>

          {loadingQuote ? (
            <div style={{ padding: "30px", textAlign: "center" }}>
              <Loader active inline size="small" inverted>Cargando frase...</Loader>
            </div>
          ) : quote ? (
            <div>
              <div className="quote-text">"{quote.quote}"</div>
              <div className="quote-author">— {quote.author}</div>
              <div className="quote-tag">API Externa: DummyJSON Quotes</div>
            </div>
          ) : (
            <p style={{ color: "#ef4444" }}>No se pudo cargar el contenido de la API externa.</p>
          )}
        </div>

        {/* CARD 3: Web Service SOAP con Zeep (Parte 3) */}
        <div className="dash-card soap-widget">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <h3 style={{ margin: 0 }}>
              <Icon name="globe" /> Consumo SOAP con Zeep (Unidad 3)
            </h3>
          </div>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "12px" }}>
            Servicio público <strong>CountryInfoService</strong> consumido desde el backend Django mediante <code>zeep</code>:
          </p>

          <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
            <Input
              size="mini"
              placeholder="Código ISO (ej: MX, US, ES)"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
              style={{ maxWidth: "150px" }}
            />
            <Button
              size="mini"
              color="teal"
              loading={soapLoading}
              onClick={() => fetchSoapData(countryCode)}
            >
              Consultar SOAP
            </Button>
          </div>

          {soapLoading ? (
            <div style={{ padding: "20px", textAlign: "center" }}>
              <Loader active inline size="small" inverted>Consultando servicio SOAP...</Loader>
            </div>
          ) : soapCountry ? (
            <div>
              <div className="country-header">
                {soapCountry.flag_url && (
                  <img src={soapCountry.flag_url} alt={`Bandera de ${soapCountry.country_name}`} />
                )}
                <div>
                  <h4>{soapCountry.country_name} ({soapCountry.iso_code})</h4>
                  <span style={{ fontSize: "12px", color: "#10b981" }}>Respuesta SOAP 200 OK</span>
                </div>
              </div>

              <div className="info-row">
                <span className="label">Capital:</span>
                <span className="val">{soapCountry.capital}</span>
              </div>
              <div className="info-row">
                <span className="label">Moneda:</span>
                <span className="val">{soapCountry.currency_iso}</span>
              </div>
              <div className="info-row">
                <span className="label">Código Telefónico:</span>
                <span className="val">+{soapCountry.phone_code}</span>
              </div>
              <div className="info-row">
                <span className="label">Continente:</span>
                <span className="val">{soapCountry.continent_code}</span>
              </div>
            </div>
          ) : (
            <p style={{ color: "#ef4444" }}>No se encontraron datos para el código "{countryCode}".</p>
          )}
        </div>
      </div>
    </div>
  );
}

