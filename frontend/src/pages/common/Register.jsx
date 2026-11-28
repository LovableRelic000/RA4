import React from "react";
import { Button, Form } from "semantic-ui-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { registerApi } from "../../api/user";

export function Register() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: initialValues(),
    validationSchema: validationSchema(),
    onSubmit: async (formValues) => {
      try {
        const payload = {
          username: formValues.username,
          email: formValues.email,
          telefono: formValues.telefono,
          password: formValues.password,
        };
        const response = await registerApi(payload);
        console.log("Usuario registrado con éxito:", response);
        toast.success("¡Registro completado! Ya puedes iniciar sesión.");
        navigate("/login");
      } catch (error) {
        console.error("Error al registrar usuario:", error);
        toast.error(error.message || "Error al registrar el usuario");
      }
    },
  });

  return (
    <div className="register-admin">
      <div className="register-admin__content">
        <h1>Crear Cuenta</h1>
        <Form className="register-form-admin" onSubmit={formik.handleSubmit}>
          <Form.Field>
            <label>Nombre de Usuario</label>
            <Form.Input
              name="username"
              placeholder="juanperez"
              value={formik.values.username}
              onChange={(e) => {
                const value = e.target.value.replace(/\s+/g, "");
                formik.setFieldValue("username", value);
              }}
              onBlur={formik.handleBlur}
              error={
                formik.touched.username && formik.errors.username
                  ? { content: formik.errors.username, pointing: "below" }
                  : null
              }
            />
          </Form.Field>

          <Form.Field>
            <label>Correo Electrónico</label>
            <Form.Input
              name="email"
              placeholder="correo@ejemplo.com"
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
            <label>Teléfono (Campo personalizado)</label>
            <Form.Input
              name="telefono"
              placeholder="555-123-4567"
              value={formik.values.telefono}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </Form.Field>

          <Form.Field>
            <label>Contraseña</label>
            <Form.Input
              name="password"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password && formik.errors.password
                  ? { content: formik.errors.password, pointing: "below" }
                  : null
              }
              autoComplete="new-password"
            />
          </Form.Field>

          <Form.Field>
            <label>Confirmar Contraseña</label>
            <Form.Input
              name="password_confirm"
              type="password"
              placeholder="Repite la contraseña"
              value={formik.values.password_confirm}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password_confirm && formik.errors.password_confirm
                  ? { content: formik.errors.password_confirm, pointing: "below" }
                  : null
              }
              autoComplete="new-password"
            />
          </Form.Field>

          <Button
            type="submit"
            content="Registrarse"
            primary
            fluid
            loading={formik.isSubmitting}
          />
        </Form>

        <div className="form-links">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </div>
      </div>
    </div>
  );
}

function initialValues() {
  return {
    username: "",
    email: "",
    telefono: "",
    password: "",
    password_confirm: "",
  };
}

function validationSchema() {
  return Yup.object({
    username: Yup.string()
      .required("El nombre de usuario es obligatorio")
      .matches(/^\S*$/, "El nombre de usuario no debe contener espacios"),
    email: Yup.string()
      .email("Correo electrónico no válido")
      .required("El correo electrónico es obligatorio"),
    telefono: Yup.string(),
    password: Yup.string()
      .required("La contraseña es obligatoria")
      .min(8, "La contraseña debe tener al menos 8 caracteres"),
    password_confirm: Yup.string()
      .required("La confirmación de contraseña es obligatoria")
      .oneOf([Yup.ref("password"), null], "Las contraseñas no coinciden"),
  });
}

