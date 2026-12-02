// Utilidades de pantalla: texto seguro, diálogos propios del juego (sin prompt()) y avisos.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const ICONO_ATRAS = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"></path></svg>';
export const ICONO_ADELANTE = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"></path></svg>';

let contadorDialogos = 0;

// Abre un diálogo. Devuelve una promesa: null si se cancela; el texto escrito si hay campo; true si se acepta.
// validar(texto) puede devolver un mensaje de error (texto) o '' si todo va bien.
export function dialogo({ titulo, texto = '', campo = null, ok = 'Aceptar', cancelar = 'Cancelar', peligro = false, validar = null }) {
  return new Promise((resolve) => {
    const n = ++contadorDialogos;
    const velo = document.createElement('div');
    velo.className = 'velo';
    velo.innerHTML = `
      <form class="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlg-t${n}" aria-describedby="dlg-d${n}" novalidate>
        <h2 id="dlg-t${n}">${esc(titulo)}</h2>
        ${texto ? `<p id="dlg-d${n}">${esc(texto)}</p>` : `<p id="dlg-d${n}" hidden></p>`}
        ${campo ? `<label class="dlg-campo"><span>${esc(campo.etiqueta || '')}</span>
          <input type="${campo.tipo || 'text'}" ${campo.inputmode ? `inputmode="${campo.inputmode}"` : ''} maxlength="${campo.max || 80}" value="${esc(campo.valor || '')}" placeholder="${esc(campo.placeholder || '')}" autocomplete="off"></label>` : ''}
        <p class="dlg-error" role="alert" hidden></p>
        <div class="dlg-botones">
          <button type="button" class="btn btn-claro" data-cancelar>${esc(cancelar)}</button>
          <button type="submit" class="btn ${peligro ? 'btn-peligro' : 'btn-principal'}">${esc(ok)}</button>
        </div>
      </form>`;
    const escenario = document.getElementById('escenario');
    const previo = document.activeElement;
    escenario.appendChild(velo);
    const form = velo.querySelector('form');
    const input = velo.querySelector('input');
    const error = velo.querySelector('.dlg-error');

    const cerrar = (valor) => {
      document.removeEventListener('keydown', teclas, true);
      velo.remove();
      if (previo && previo.focus && document.contains(previo)) previo.focus();
      resolve(valor);
    };
    const teclas = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); cerrar(null); return; }
      if (e.key !== 'Tab') return;
      const f = [...form.querySelectorAll('input, button')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', teclas, true);
    velo.cancelar = () => cerrar(null);
    velo.addEventListener('click', (e) => { if (e.target === velo) cerrar(null); });
    velo.querySelector('[data-cancelar]').addEventListener('click', () => cerrar(null));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) { cerrar(true); return; }
      const msg = validar ? validar(input.value) : '';
      if (msg) { error.textContent = msg; error.hidden = false; input.focus(); return; }
      cerrar(input.value);
    });
    (input || velo.querySelector('button[type=submit]')).focus();
    if (input) input.select();
  });
}

// Pide el precio de una prenda. Devuelve undefined si se cancela, o el número (null = quitar precio).
export async function pedirPrecio(nombre, actual, leerPrecio) {
  const r = await dialogo({
    titulo: 'Precio de la prenda',
    texto: `Escribe el precio que ves en la web de la tienda para: ${nombre}`,
    campo: { etiqueta: 'Precio en euros', valor: actual === null || actual === undefined ? '' : String(actual).replace('.', ','), placeholder: 'Por ejemplo 29,95', inputmode: 'decimal', max: 10 },
    ok: 'Guardar precio',
    validar: (t) => (t.trim() !== '' && leerPrecio(t) === null ? 'Escribe solo números, por ejemplo 29,95' : '')
  });
  if (r === null) return undefined;
  return leerPrecio(r);
}

export function aviso(texto) {
  const escenario = document.getElementById('escenario');
  escenario.querySelectorAll('.aviso').forEach((a) => a.remove());
  const a = document.createElement('div');
  a.className = 'aviso';
  a.setAttribute('role', 'status');
  a.textContent = texto;
  escenario.appendChild(a);
  setTimeout(() => a.remove(), 2600);
}
