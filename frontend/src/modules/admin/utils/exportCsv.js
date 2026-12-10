function escapeCsvCell(value, delimiter = ";") {
  const str = value === null || value === undefined ? "" : String(value);
  const needsQuotes =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r");

  const escaped = str.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function downloadCsv(filename, headers, rows, delimiter = ";") {
  const lines = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ...rows.map((row) =>
      row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)
    ),
  ];

  // BOM UTF-8 para abrir bien tildes y caracteres especiales en Excel
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportReservationsCsv(items = [], filenameBase = "reservas_tierra_adentro") {
  const headers = [
    "ID",
    "Huésped",
    "Código / Detalle",
    "Alojamiento",
    "Fechas",
    "Estado estadía",
    "Estado reserva",
  ];

  const rows = (Array.isArray(items) ? items : []).map((item) => [
    item.id ?? "",
    item.guest ?? "",
    item.code ?? (item.codigo_privado ? `#${item.codigo_privado}` : ""),
    item.stay ?? item.codigo_unidad ?? "",
    item.dates ?? "",
    item.status ?? item.estado_estadia ?? "",
    item.estado_reserva ?? "",
  ]);

  const today = new Date().toISOString().slice(0, 10);
  downloadCsv(`${filenameBase}_${today}.csv`, headers, rows);
}

export function exportPaymentsCsv(items = [], filenameBase = "cobros_tierra_adentro") {
  const headers = [
    "ID",
    "Huésped",
    "Código",
    "Huéspedes",
    "Alojamiento",
    "Fechas",
    "Saldo pendiente",
    "Estado cobro",
  ];

  const rows = (Array.isArray(items) ? items : []).map((item) => [
    item.id ?? "",
    item.guest ?? "",
    item.code ?? "",
    item.guestsCount ?? item.cantidad_personas ?? "",
    item.stay ?? "",
    item.dates ?? "",
    item.paid ? 0 : Number(item.balance ?? 0),
    item.paid ? "Cobrado" : "Pendiente",
  ]);

  const today = new Date().toISOString().slice(0, 10);
  downloadCsv(`${filenameBase}_${today}.csv`, headers, rows);
}