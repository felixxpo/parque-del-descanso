// Íconos de línea (24x24, trazo = currentColor). Uso: icono('cremacion')
const trazos = {
  // Cremación: amanecer sobre el horizonte (se evita la llama por lo sensible del tema)
  cremacion: '<path d="M12 5.5v3.5"/><path d="m4.9 10.9 1.4 1.4"/><path d="m19.1 10.9-1.4 1.4"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M17 18a5 5 0 0 0-10 0"/><path d="M2 21.5h20"/>',
  parque: '<path d="M12 21v-6.5"/><path d="M12 3a5 5 0 0 0-4.7 6.7A4 4 0 0 0 8 17.5h8a4 4 0 0 0 .7-7.8A5 5 0 0 0 12 3Z"/><path d="M9.5 13.5 12 15.5l2.5-2.5"/>',
  sala: '<path d="M5 11V8.5A3.5 3.5 0 0 1 8.5 5h7A3.5 3.5 0 0 1 19 8.5V11"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M6 19v2M18 19v2"/>',
  nido: '<path d="M9 3h6"/><path d="M10 3v2.4C7.6 6.5 6 9 6 12c0 4 2.7 7 6 7s6-3 6-7c0-3-1.6-5.5-4-6.6V3"/><path d="M4 21h16"/><path d="M9 12h6"/>',
  natural: '<path d="M12 21v-8"/><path d="M12 13c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5Z"/><path d="M12 11c0-4.2 3-7 7-7 0 4.2-3 7-7 7Z"/><path d="M7 21h10"/>',
  colibri: '<path d="M21 5.5 18.6 6.6c-.4 3-1.8 5.6-4.4 7.2L11 15.6 8.4 20.5l.3-4.9C5.5 14.6 3.6 12.2 3 9c3.1.1 5.2 1.2 6.7 3.2l4.9-5.5c1-1.1 2.4-1.7 3.9-1.7Z"/><path d="M15.8 7.6h.01"/>',
  tierra: '<path d="M2.5 20.5h19"/><path d="M4.5 20.5c1.4-4.3 4.3-6.8 7.5-6.8s6.1 2.5 7.5 6.8"/><path d="M12 13.7V8.5"/><path d="M12 10.5c-1.8 0-3.2-1.2-3.2-3.2 1.8 0 3.2 1.2 3.2 3.2Z"/><path d="M12 9.5c0-2 1.4-3.2 3.2-3.2 0 2-1.4 3.2-3.2 3.2Z"/>',
  agua: '<path d="M12 2.8s-4.5 5-4.5 8.6a4.5 4.5 0 0 0 9 0c0-3.6-4.5-8.6-4.5-8.6Z"/><path d="M2.5 20c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.1-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.1 1.2"/>',
  bosque: '<path d="M8 3.5 4 10h2.4l-3 5h9.2l-3-5H12Z"/><path d="M8 15v5"/><path d="M16.5 6.5 13.4 11.5h1.9l-2.6 4.5h7.6l-2.6-4.5h1.9Z"/><path d="M16.5 16v4"/><path d="M2.5 20.5h19"/>',
  columbario: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/>',
  libertad: '<path d="M20.5 3.5c-6.4.2-11.6 4.8-13 11L5.5 21"/><path d="M7.6 14.5c5-.4 10.4-3.4 12.9-11"/><path d="M10.5 10.5h4.6M8.8 13h3.6"/>',
  certeza: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  simplicidad: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  entorno: '<path d="M2.5 19.5 9 10l4 5.6 2.6-3.3 5.9 7.2Z"/><circle cx="17" cy="6.5" r="2.2"/>',
  // Economía: mano que sostiene un corazón (cuidado de la familia, sin símbolos de dinero)
  economia: '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/><path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.7 2.7 0 0 0 16 4a2.8 2.8 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9.5 15 1.8 1.8 3.5-3.5"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  flechaDiag: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  flechaIzq: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  telefono: '<path d="M5.2 3.5h3.3l1.6 4.1-2.1 1.5a11 11 0 0 0 6.9 6.9l1.5-2.1 4.1 1.6v3.3a1.7 1.7 0 0 1-1.8 1.7A16.6 16.6 0 0 1 3.5 5.3a1.7 1.7 0 0 1 1.7-1.8Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5.5v13l10.5-6.5Z"/>',
  pausa: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  escudo: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
  edificio: '<path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5V21"/><path d="M15 9.5h3.5A1.5 1.5 0 0 1 20 11v10"/><path d="M2.5 21h19M8 8h3M8 12h3M8 16h3"/>',
  comillas: '<path d="M10 7.5H6.5A1.5 1.5 0 0 0 5 9v3.5A1.5 1.5 0 0 0 6.5 14H9c0 2-1 3.5-3 4"/><path d="M19 7.5h-3.5A1.5 1.5 0 0 0 14 9v3.5a1.5 1.5 0 0 0 1.5 1.5H18c0 2-1 3.5-3 4"/>',
  personas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.4 2.8-5.5 6-5.5s5.6 2.1 6 5.5"/><path d="M16 5a3 3 0 0 1 0 6M17.5 14.6c2 .6 3.2 2.5 3.5 5.4"/>',
  camara: '<path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2.5L9 5h6l1.5 2H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18Z"/><circle cx="12" cy="13" r="3.5"/>',
  mensaje: '<path d="M4 5.5h16v11H9l-5 4Z"/><path d="M8 10h8M8 13h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01"/>',
  facebook: '<path d="M14 8.2h2.3V4.6h-2.6a3.7 3.7 0 0 0-3.7 3.7v2.4H7.8v3.5H10V21h3.6v-6.8h2.5l.5-3.5h-3V8.8c0-.3.2-.6.4-.6Z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7h.01"/>',
  youtube: '<path d="M21 8.2a2.7 2.7 0 0 0-1.9-1.9C17.4 5.8 12 5.8 12 5.8s-5.4 0-7.1.5A2.7 2.7 0 0 0 3 8.2 28 28 0 0 0 2.6 12 28 28 0 0 0 3 15.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.1.5 7.1.5s5.4 0 7.1-.5a2.7 2.7 0 0 0 1.9-1.9 28 28 0 0 0 .4-3.8 28 28 0 0 0-.4-3.8Z"/><path d="m10.2 14.6 4.5-2.6-4.5-2.6Z"/>',
};

// WhatsApp va relleno (logo de marca)
const whatsapp = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/></svg>';

function icono(nombre, clase = '') {
  if (nombre === 'whatsapp') return clase ? whatsapp.replace('class="ico"', `class="ico ${clase}"`) : whatsapp;
  const d = trazos[nombre];
  if (!d) throw new Error(`Ícono inexistente: ${nombre}`);
  return `<svg class="ico${clase ? ' ' + clase : ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
}

module.exports = { icono };
