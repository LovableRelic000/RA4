import React from "react";
import { Button, Form } from "semantic-ui-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { loginApi } from "../../api/user";
import { useAuth } from "../../hooks/useAuth";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: initialValues(),
    validationSchema: validationSchema(),
    onSubmit: async (formValues) => {
      try {
        const response = await loginApi(formValues);
        const { access } = response;
        // Imprime en consola para evidenciar la obtención del token
        console.log("Token obtenido (access):", access);
        console.log("Datos de autenticación recibidos:", response);
        toast.success("¡Inicio de sesión exitoso!");
        await login(access);
        navigate("/dashboard");
      } catch (error) {
        console.error("Error en login:", error);
        toast.error(error.message || "Error al iniciar sesión");
      }
    },
  });

  return (
    <div className="login-admin">
      <div className="login-admin__content">
        <h1>TechStore Login</h1>
        <Form className="login-form-admin" onSubmit={formik.handleSubmit}>
          <Form.Field>
            <label>Correo Electrónico</label>
            <Form.Input
              name="email"
              placeholder="ejemplo@techstore.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.email && formik.errors.email
                  ? { content: formik.errors.email, pointing: "below" }
                  : null
              }
            />
          </Form.Field>

          <Form.Field>
            <label>Contraseña</label>
            <Form.Input
              name="password"
              type="password"
              placeholder="••••••••"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password && formik.errors.password
                  ? { content: formik.errors.password, pointing: "below" }
                  : null
              }
              autoComplete="current-password"
            />
          </Form.Field>

          <Button
            type="submit"
            content="Iniciar Sesión"
            primary
            fluid
            loading={formik.isSubmitting}
          />
        </Form>

        <div className="form-links">
          ¿No tienes una cuenta? <Link to="/register">Regístrate aquí</Link>
        </div>
      </div>
    </div>
  );
}

function initialValues() {
  return {
    email: "",
    password: "",
  };
}

function validationSchema() {
  return Yup.object({
    email: Yup.string()
      .email("Correo electrónico no válido")
      .required("El correo electrónico es obligatorio"),
    password: Yup.string().required("La contraseña es obligatoria"),
  });
}

