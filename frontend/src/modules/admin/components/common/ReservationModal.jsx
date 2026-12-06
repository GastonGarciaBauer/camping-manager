// frontend/src/modules/admin/components/common/ReservationModal.jsx

import { useEffect, useState } from "react";
import api from "../../../../services/api";

const INITIAL_GUEST = {
  nombre: "",
  apellido: "",
  dni: "",
  telefono: "",
  email: "",
  pais_localidad: "",
  observaciones: "",
};

const INITIAL_FORM = {
  fecha_ingreso: "",
  fecha_salida: "",
  cantidad_personas: 2,
  tipo_alojamiento: "",
  guest: INITIAL_GUEST,
  adicionales: [],
};

const ADDON_OPTIONS = [
  {
    tipo: "estacionamiento",
    label: "Estacionamiento de Auto ($1,500/día)",
    precio_diario: 1500,
  },
  {
    tipo: "alquiler_carpa",
    label: "Alquiler de Carpa ($3,000/día)",
    precio_diario: 3000,
  },
];

const ACCOMMODATION_LABELS = {
  parcela_comun: "Parcela Común (Para carpa familiar)",
  cabana_1_ambiente: "Cabaña de 1 Ambiente",
  cabana_2_ambientes: "Cabaña de 2 Ambientes",
};

const ACCOMMODATION_TYPES = [
  "parcela_comun",
  "cabana_1_ambiente",
  "cabana_2_ambientes",
];

const formatShortDate = (isoDate) => {
  if (!isoDate || !isoDate.includes("-")) return isoDate;
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year.slice(2)}`;
};

export function ReservationModal({
  isOpen,
  onClose,
  onShowToast,
  onReservationCreated,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [tiposDisponibles, setTiposDisponibles] = useState([]);
  const [buscandoDisponibilidad, setBuscandoDisponibilidad] = useState(false);
  const [cargandoEnvio, setCargandoEnvio] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState("");
  const [resultadoReserva, setResultadoReserva] = useState(null);

  const resetModalState = () => {
    setFormData({
      ...INITIAL_FORM,
      guest: { ...INITIAL_GUEST },
      adicionales: [],
    });
    setTiposDisponibles([]);
    setBuscandoDisponibilidad(false);
    setCargandoEnvio(false);
    setErrorMensaje("");
    setResultadoReserva(null);
  };

  const handleRequestClose = () => {
    resetModalState();
    onClose();
  };

  const handleBackToDates = () => {
    setTiposDisponibles([]);
    setErrorMensaje("");
    setFormData((prev) => ({ ...prev, tipo_alojamiento: "" }));
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        resetModalState();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGuestChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      guest: {
        ...prev.guest,
        [name]: value,
      },
    }));
  };

  const handleAdicionalChange = (tipo, precioDiario) => {
    setFormData((prev) => {
      const exists = prev.adicionales.some((item) => item.tipo === tipo);
      const nextAdicionales = exists
        ? prev.adicionales.filter((item) => item.tipo !== tipo)
        : [...prev.adicionales, { tipo, precio_diario: precioDiario }];

      return {
        ...prev,
        adicionales: nextAdicionales,
      };
    });
  };

  const verificarDisponibilidad = async (event) => {
    event.preventDefault();
    setErrorMensaje("");
    setTiposDisponibles([]);
    setFormData((prev) => ({ ...prev, tipo_alojamiento: "" }));

    if (!formData.fecha_ingreso || !formData.fecha_salida) {
      setErrorMensaje("Por favor seleccioná la fecha de ingreso y salida.");
      return;
    }

    if (formData.fecha_salida <= formData.fecha_ingreso) {
      setErrorMensaje("La fecha de salida debe ser posterior a la fecha de ingreso.");
      return;
    }

    setBuscandoDisponibilidad(true);
    try {
      const disponibles = [];

      for (const tipo of ACCOMMODATION_TYPES) {
        const res = await api.get(
          `/index.php?endpoint=accommodations&tipo=${tipo}&ingreso=${formData.fecha_ingreso}&salida=${formData.fecha_salida}`
        );
        if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
          disponibles.push(tipo);
        }
      }

      if (disponibles.length === 0) {
        setErrorMensaje(
          "No hay alojamientos disponibles para el rango de fechas seleccionado."
        );
        return;
      }

      setTiposDisponibles(disponibles);
    } catch (err) {
      console.error(err);
      setErrorMensaje("Error al consultar la disponibilidad con el servidor.");
    } finally {
      setBuscandoDisponibilidad(false);
    }
  };

  const handleSubmitReserva = async (event) => {
    event.preventDefault();
    setErrorMensaje("");

    if (!formData.tipo_alojamiento) {
      setErrorMensaje("Seleccioná un tipo de alojamiento disponible.");
      return;
    }

    setCargandoEnvio(true);
    try {
      const payload = {
        ...formData,
        cantidad_personas: Number(formData.cantidad_personas),
      };

      const response = await api.post("/index.php?endpoint=reservations", payload);
      setResultadoReserva(response.data);

      if (typeof onReservationCreated === "function") {
        await onReservationCreated(response.data);
      }

      if (typeof onShowToast === "function") {
        onShowToast(
          `Reserva creada (${response.data?.codigo_privado || "registrada"}) en la base de datos.`
        );
      }
    } catch (err) {
      console.error(err);
      setErrorMensaje(
        err.response?.data?.error || "Error al procesar la solicitud de reserva."
      );
    } finally {
      setCargandoEnvio(false);
    }
  };

  const isStepTwo = tiposDisponibles.length > 0;

  return (
    <div
      className="modal-backdrop"
      id="modalBackdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleRequestClose();
        }
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
      >
        <button
          className="modal-close"
          type="button"
          onClick={handleRequestClose}
          aria-label="Cerrar"
        >
          ×
        </button>

        <p className="overline">TIERRA ADENTRO · ADMINISTRACIÓN</p>
        <h2 id="modalTitle">Nueva reserva</h2>

        {resultadoReserva ? (
          <div className="success-box">
            <h3>¡Solicitud Creada con Éxito!</h3>
            <p>
              Hemos registrado la solicitud. El código privado asignado es:
            </p>
            <div className="reservation-code-badge">
              {resultadoReserva.codigo_privado}
            </div>
            <p className="form-note">
              Se envió el correo de confirmación y la reserva ya figura en el panel de administración.
            </p>
            <div className="form-row center-button">
              <button
                type="button"
                className="primary-button"
                onClick={resetModalState}
              >
                Nueva Solicitud
              </button>
             
            </div>
          </div>
        ) : !isStepTwo ? (
          /* PASO 1: Fechas y Cantidad de Personas */
          <>
            <p className="modal-description">
              Paso 1 de 2 · Seleccioná las fechas de estadía y la cantidad de huéspedes.
            </p>

            {errorMensaje && (
              <div className="login-alert is-error" role="alert">
                {errorMensaje}
              </div>
            )}

            <form onSubmit={verificarDisponibilidad}>
              <div className="form-row">
                <label>
                  Fecha de Ingreso *
                  <input
                    type="date"
                    required
                    value={formData.fecha_ingreso}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        fecha_ingreso: event.target.value,
                      }))
                    }
                  />
                </label>

                <label>
                  Fecha de Salida *
                  <input
                    type="date"
                    required
                    value={formData.fecha_salida}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        fecha_salida: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <label>
                Cantidad de Personas *
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={formData.cantidad_personas}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      cantidad_personas: event.target.value,
                    }))
                  }
                />
              </label>

              <button
                type="submit"
                disabled={buscandoDisponibilidad}
                className="primary-button form-submit"
              >
                {buscandoDisponibilidad ? "Buscando disponibilidad..." : "Continuar ↗"}
              </button>
            </form>
          </>
        ) : (
          /* PASO 2: Alojamiento disponible, Datos del Titular y Adicionales */
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                marginBottom: "14px",
                padding: "8px 12px",
                borderRadius: "8px",
                background: "rgba(46, 111, 86, 0.08)",
                fontSize: "0.84rem",
              }}
            >
              <div>
                <strong>Estadía:</strong> {formatShortDate(formData.fecha_ingreso)} →{" "}
                {formatShortDate(formData.fecha_salida)}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span>
                  {formData.cantidad_personas}{" "}
                  {Number(formData.cantidad_personas) === 1 ? "persona" : "personas"}
                </span>
                <button
                  type="button"
                  onClick={handleBackToDates}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2e6f56",
                    fontWeight: 600,
                    textDecoration: "underline",
                    cursor: "pointer",
                    padding: 0,
                    flexShrink: 0,
                  }}
                >
                  Cambiar fechas
                </button>
              </div>
            </div>

            {errorMensaje && (
              <div className="login-alert is-error" role="alert">
                {errorMensaje}
              </div>
            )}

            <form onSubmit={handleSubmitReserva}>
              <label>
                Tipo de Alojamiento Disponible *
                <select
                  required
                  value={formData.tipo_alojamiento}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      tipo_alojamiento: event.target.value,
                    }))
                  }
                >
                  <option value="">-- Elegí una opción disponible --</option>
                  {tiposDisponibles.map((typeKey) => (
                    <option key={typeKey} value={typeKey}>
                      {ACCOMMODATION_LABELS[typeKey] || typeKey}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-row">
                <label>
                  Nombre *
                  <input
                    type="text"
                    name="nombre"
                    required
                    value={formData.guest.nombre}
                    onChange={handleGuestChange}
                    placeholder="Nombre"
                  />
                </label>
                <label>
                  Apellido *
                  <input
                    type="text"
                    name="apellido"
                    required
                    value={formData.guest.apellido}
                    onChange={handleGuestChange}
                    placeholder="Apellido"
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  DNI o Pasaporte *
                  <input
                    type="text"
                    name="dni"
                    required
                    value={formData.guest.dni}
                    onChange={handleGuestChange}
                    placeholder="DNI o Pasaporte"
                  />
                </label>
                <label>
                  Teléfono *
                  <input
                    type="text"
                    name="telefono"
                    required
                    value={formData.guest.telefono}
                    onChange={handleGuestChange}
                    placeholder="Teléfono"
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Correo Electrónico *
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.guest.email}
                    onChange={handleGuestChange}
                    placeholder="tu@email.com"
                  />
                </label>
                <label>
                  País o Localidad *
                  <input
                    type="text"
                    name="pais_localidad"
                    required
                    value={formData.guest.pais_localidad}
                    onChange={handleGuestChange}
                    placeholder="Localidad"
                  />
                </label>
              </div>

              <div style={{ marginTop: "8px", marginBottom: "14px" }}>
                <span
                  style={{
                    display: "block",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  Adicionales Diarios (Opcionales)
                </span>
                <div className="form-row">
                  {ADDON_OPTIONS.map((addon) => {
                    const checked = formData.adicionales.some(
                      (item) => item.tipo === addon.tipo
                    );
                    return (
                      <label
                        key={addon.tipo}
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: "8px",
                          padding: "8px 10px",
                          border: checked
                            ? "1px solid #2e6f56"
                            : "1px solid rgba(46, 111, 86, 0.22)",
                          backgroundColor: checked
                            ? "rgba(46, 111, 86, 0.12)"
                            : "transparent",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontSize: "0.82rem",
                          margin: 0,
                          transition: "background-color 0.15s ease, border-color 0.15s ease",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            handleAdicionalChange(addon.tipo, addon.precio_diario)
                          }
                          style={{
                            width: "16px",
                            height: "16px",
                            margin: 0,
                            accentColor: "#2e6f56",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        />
                        <span>{addon.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={cargandoEnvio}
                className="primary-button form-submit"
              >
                {cargandoEnvio ? "Generando..." : "Confirmar Reserva ↗"}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}