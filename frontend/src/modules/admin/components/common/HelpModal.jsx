// frontend/src/modules/admin/components/common/HelpModal.jsx

import { useEffect, useState } from "react";

const HELP_TABS = [
  {
    id: "estadias",
    label: "Reservas y estadías",
    items: [
      {
        title: "Check-in y Check-out",
        text: "Al registrar el ingreso del huésped, la estadía pasa a Alojada y suma a los huéspedes actuales. Al finalizar la estadía o liberar la unidad, pasa a Finalizada y libera la plaza.",
      },
      {
        title: "Estados sin ocupación fantasma",
        text: "Las reservas canceladas o finalizadas no bloquean disponibilidad futura ni suman ocupación activa.",
      },
    ],
  },
  {
    id: "unidades",
    label: "Unidades y KPIs",
    items: [
      {
        title: "Ocupación actual",
        text: "Distingue unidades Ocupadas (estadía alojada activa), en Mantenimiento (bloqueo operativo) y Disponibles.",
      },
      {
        title: "Movimientos del día",
        text: "Filtra llegadas programadas, salidas del día y huéspedes alojados para seguir la operación diaria en Resumen.",
      },
    ],
  },
  {
    id: "cobros",
    label: "Cobros",
    items: [
      {
        title: "Ingresos vs. Cobros pendientes",
        text: "El gráfico y KPI de ingresos reflejan pagos aprobados; los saldos restantes de reservas activas figuran en Cobros hasta completarse.",
      },
    ],
  },
];

export function HelpModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("estadias");

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentSection =
    HELP_TABS.find((tab) => tab.id === activeTab) || HELP_TABS[0];

  return (
    <div
      className="modal-backdrop"
      id="helpModalBackdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="helpModalTitle"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>

        <p className="overline">TIERRA ADENTRO · GUÍA RÁPIDA</p>
        <h2 id="helpModalTitle">Ayuda operativa</h2>
        <p className="modal-description">
          Consulta rápida sobre estados de estadía, disponibilidad y registro de cobros.
        </p>

        <div
          role="tablist"
          aria-label="Temas de ayuda"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          {HELP_TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: selected
                    ? "1px solid #2e6f56"
                    : "1px solid rgba(46, 111, 86, 0.22)",
                  backgroundColor: selected
                    ? "rgba(46, 111, 86, 0.14)"
                    : "transparent",
                  color: "#1d3e33",
                  fontWeight: selected ? 600 : 500,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginBottom: "18px",
          }}
        >
          {currentSection.items.map((item) => (
            <div
              key={item.title}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                backgroundColor: "rgba(46, 111, 86, 0.06)",
                border: "1px solid rgba(46, 111, 86, 0.14)",
              }}
            >
              <strong
                style={{
                  display: "block",
                  fontSize: "0.88rem",
                  marginBottom: "4px",
                  color: "#1d3e33",
                }}
              >
                {item.title}
              </strong>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.83rem",
                  lineHeight: 1.45,
                }}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="primary-button form-submit"
          onClick={onClose}
        >
          Entendido
        </button>
      </section>
    </div>
  );
}