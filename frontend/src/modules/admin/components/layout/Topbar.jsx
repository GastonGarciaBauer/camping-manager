import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../../services/api";

function getStoredAdminEmail() {
  try {
    const raw = localStorage.getItem("tierra_adentro_admin");
    if (!raw) return "admin";
    const parsed = JSON.parse(raw);
    return parsed?.email || "admin";
  } catch {
    return "admin";
  }
}

export function Topbar({ activeSection }) {
  const navigate = useNavigate();
  const [popoverType, setPopoverType] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get("/index.php", {
        params: {
          endpoint: "admin",
          action: "notifications",
        },
      });

      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.data;

      setNotifications(Array.isArray(list) ? list : []);
    } catch (error) {
      if (error.response?.status === 401) {
        setNotifications([]);
      }
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [activeSection, fetchNotifications]);

  useEffect(() => {
    const handleSessionExpired = () => {
      localStorage.removeItem("tierra_adentro_admin");
      setPopoverType(null);
      navigate("/admin/login", { replace: true });
    };

    window.addEventListener("admin:session-expired", handleSessionExpired);
    return () => {
      window.removeEventListener("admin:session-expired", handleSessionExpired);
    };
  }, [navigate]);

  useEffect(() => {
    if (!popoverType) return;

    const handleClickOutside = (event) => {
      if (!event.target.closest("#topPopover, #notificationsButton, #userButton")) {
        setPopoverType(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [popoverType]);

  const togglePopover = (type) => {
    const nextType = popoverType === type ? null : type;
    setPopoverType(nextType);
    if (nextType === "notifications") {
      fetchNotifications();
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/index.php?endpoint=admin", { action: "logout" });
    } catch {
      // Si la sesión ya venció o falló la red, limpiamos igual en el cliente
    } finally {
      localStorage.removeItem("tierra_adentro_admin");
      setPopoverType(null);
      navigate("/admin/login", { replace: true });
    }
  };

  const adminEmail = getStoredAdminEmail();
  const hasNotifications = notifications.length > 0;

  return (
    <header className="topbar">
      <div className="breadcrumbs">
        <span>Administración</span>
        <b>›</b>
        <strong>{activeSection}</strong>
      </div>

      <div className="top-actions">
        <button
          className="icon-button"
          id="notificationsButton"
          type="button"
          aria-label="Notificaciones"
          title="Notificaciones"
          onClick={() => togglePopover("notifications")}
        >
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {hasNotifications && <i className="notification-dot" />}
        </button>

        <button
          className="user-chip"
          id="userButton"
          type="button"
          aria-label="Perfil de administración"
          onClick={() => togglePopover("profile")}
        >
          TA
        </button>

        {popoverType && (
          <div className="popover" id="topPopover">
            {popoverType === "notifications" ? (
              <>
                <strong>Notificaciones</strong>
                {hasNotifications ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "8px",
                    }}
                  >
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: "8px 10px",
                          borderRadius: "8px",
                          background: "#f3f0e7",
                          border: "1px solid #dfddcf",
                        }}
                      >
                        <strong
                          style={{
                            display: "block",
                            fontSize: "0.84rem",
                            color: "#1d3e33",
                          }}
                        >
                          {item.title}
                        </strong>
                        <p
                          style={{
                            margin: "2px 0 0",
                            fontSize: "0.78rem",
                            lineHeight: 1.35,
                          }}
                        >
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No tenés notificaciones nuevas.</p>
                )}
              </>
            ) : (
              <>
                <strong>Administración</strong>
                <p>Camping Tierra Adentro</p>
                <p>Usuario: {adminEmail}</p>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    marginTop: "10px",
                    width: "100%",
                    padding: "7px 10px",
                    borderRadius: "8px",
                    border: "1px solid #dfddcf",
                    background: "#f3f0e7",
                    color: "#1d3e33",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}