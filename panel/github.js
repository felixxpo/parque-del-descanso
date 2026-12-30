'use strict';
// Lectura y escritura del repositorio en GitHub con el token del usuario que ingresó.
// Cada guardado del panel es un solo commit (contenido + fotos nuevas) en la rama principal;
// el push dispara la publicación (GitHub Actions).

const RUTA_CONTENIDO = 'src/contenido.json';

function repo() {
  const owner = process.env.GITHUB_REPO_OWNER || 'felixxpo';
  const name = process.env.GITHUB_REPO_NAME || 'parque-del-descanso';
  const branch = process.env.GITHUB_REPO_BRANCH || 'main';
  if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(name)) throw new Error('Repositorio de GitHub inválido.');
  if (!/^[A-Za-z0-9_.\-/]+$/.test(branch)) throw new Error('Rama de GitHub inválida.');
  return { owner, name, branch };
}

async function api(ruta, token, opciones = {}) {
  const r = await fetch(`https://api.github.com${ruta}`, {
    ...opciones,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'panel-parque-del-descanso',
      ...(opciones.headers || {}),
    },
  });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(datos.message ? `GitHub: ${datos.message}` : `GitHub respondió ${r.status}.`);
    e.status = r.status;
    throw e;
  }
  return datos;
}

const base = () => { const r = repo(); return `/repos/${r.owner}/${r.name}`; };
const rutaApi = (p) => p.split('/').map(encodeURIComponent).join('/');

// Contenido actual: { contenido, version } (version = sha del archivo, para detectar cambios ajenos)
async function leerContenido(token, ref) {
  const d = await api(`${base()}/contents/${rutaApi(RUTA_CONTENIDO)}?ref=${encodeURIComponent(ref || repo().branch)}`, token);
  const texto = Buffer.from(d.content || '', 'base64').toString('utf8');
  return { contenido: JSON.parse(texto), version: d.sha };
}

async function versionActual(token) {
  const d = await api(`${base()}/contents/${rutaApi(RUTA_CONTENIDO)}?ref=${encodeURIComponent(repo().branch)}`, token);
  return d.sha;
}

// archivos: [{ ruta, texto } | { ruta, base64 }]
async function commit(token, mensaje, archivos) {
  const { branch } = repo();
  const ref = await api(`${base()}/git/ref/heads/${rutaApi(branch)}`, token);
  const ultimo = await api(`${base()}/git/commits/${ref.object.sha}`, token);
  const arbol = [];
  for (const a of archivos) {
    const blob = await api(`${base()}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify(a.base64 ? { content: a.base64, encoding: 'base64' } : { content: a.texto, encoding: 'utf-8' }),
    });
    arbol.push({ path: a.ruta, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const tree = await api(`${base()}/git/trees`, token, { method: 'POST', body: JSON.stringify({ base_tree: ultimo.tree.sha, tree: arbol }) });
  const nuevo = await api(`${base()}/git/commits`, token, { method: 'POST', body: JSON.stringify({ message: mensaje, tree: tree.sha, parents: [ultimo.sha] }) });
  // Sin "force": si la rama avanzó mientras tanto, GitHub lo rechaza y no se pisa nada.
  await api(`${base()}/git/refs/heads/${rutaApi(branch)}`, token, { method: 'PATCH', body: JSON.stringify({ sha: nuevo.sha, force: false }) });
  return { sha: nuevo.sha, url: nuevo.html_url };
}

// Últimas versiones del contenido
async function historial(token) {
  const { branch } = repo();
  const lista = await api(`${base()}/commits?sha=${encodeURIComponent(branch)}&path=${encodeURIComponent(RUTA_CONTENIDO)}&per_page=30`, token);
  return lista.map((c) => ({
    id: c.sha,
    corto: c.sha.slice(0, 7),
    mensaje: String(c.commit?.message || '').split('\n')[0],
    autor: c.author?.login || c.commit?.author?.name || 'GitHub',
    fecha: c.commit?.author?.date || '',
  }));
}

module.exports = { RUTA_CONTENIDO, repo, leerContenido, versionActual, commit, historial };
