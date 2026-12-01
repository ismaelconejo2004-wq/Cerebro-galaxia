/* Viñetas en SVG con estilo de grabado. Cada una tiene dos capas:
   .realidad (tinta) y .fantasia (oro), cuya opacidad depende del Velo (CSS var --encanto).
   Son decorativas: la interfaz las marca con aria-hidden. */
(function (Q) {
  "use strict";

  var DEFS =
    '<defs>' +
      '<pattern id="rayado" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">' +
        '<line x1="0" y1="0" x2="0" y2="5" stroke="var(--tinta)" stroke-width="1"/></pattern>' +
      '<pattern id="rayado-fino" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">' +
        '<line x1="0" y1="0" x2="0" y2="7" stroke="var(--tinta)" stroke-width="0.6"/></pattern>' +
    '</defs>';

  /* Los atributos fill/stroke no admiten var(--…); se pasan a style="…". */
  function colores(html) {
    return html.replace(/<(\w+)([^>]*?)(\/?)>/g, function (m, tag, attrs, cierre) {
      var estilos = [];
      attrs = attrs.replace(/\s(fill|stroke)="(var\([^)]*\))"/g, function (_, prop, val) {
        estilos.push(prop + ":" + val);
        return "";
      });
      return "<" + tag + attrs + (estilos.length ? ' style="' + estilos.join(";") + '"' : "") + cierre + ">";
    });
  }

  function svg(titulo, cuerpo) {
    return colores('<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + titulo + '">' +
      DEFS + '<rect width="320" height="200" fill="var(--papel)"/>' + cuerpo +
      '<rect x="3" y="3" width="314" height="194" fill="none" stroke="var(--tinta)" stroke-width="3"/></svg>');
  }

  Q.Vinetas = {
    alcoba: svg("Alcoba en penumbra",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<rect x="0" y="0" width="320" height="200" fill="url(#rayado-fino)" stroke="none" opacity=".5"/>' +
        '<rect x="200" y="30" width="60" height="70" fill="var(--papel)"/>' +
        '<line x1="230" y1="30" x2="230" y2="100"/><line x1="200" y1="65" x2="260" y2="65"/>' +
        '<path d="M30 150 L30 110 L60 100 L60 150 Z" fill="var(--papel)"/>' +
        '<path d="M50 125 L210 125 L210 160 L50 160 Z" fill="var(--papel)"/>' +
        '<path d="M60 125 Q120 100 200 125" fill="url(#rayado)"/>' +
        '<ellipse cx="80" cy="118" rx="16" ry="9" fill="var(--papel)"/>' +
        '<line x1="50" y1="160" x2="50" y2="180"/><line x1="210" y1="160" x2="210" y2="180"/>' +
        '<rect x="262" y="140" width="8" height="22" fill="var(--papel)"/>' +
        '<path d="M266 140 Q262 130 266 124 Q270 130 266 140" fill="var(--tinta)"/>' +
        '<line x1="0" y1="180" x2="320" y2="180"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="2.5" fill="none">' +
        '<path d="M110 30 L150 30 L150 60 Q130 80 110 60 Z"/>' +
        '<path d="M130 36 L130 62 M118 46 L142 46"/>' +
        '<path d="M100 28 L160 28" stroke-dasharray="3 4"/>' +
        '<circle cx="266" cy="120" r="14" stroke-dasharray="2 5"/>' +
      '</g>'),

    pasillo: svg("Corredor que termina en una pared encalada",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<path d="M0 0 L110 60 L110 150 L0 200 Z" fill="url(#rayado)"/>' +
        '<path d="M320 0 L210 60 L210 150 L320 200 Z" fill="url(#rayado)"/>' +
        '<path d="M0 0 L110 60 L210 60 L320 0" fill="url(#rayado-fino)"/>' +
        '<rect x="110" y="60" width="100" height="90" fill="var(--papel)"/>' +
        '<path d="M112 148 L208 148" stroke-dasharray="2 3"/>' +
        '<path d="M0 200 L110 150 L210 150 L320 200"/>' +
        '<path d="M150 172 Q170 186 190 172 Z" fill="var(--papel)"/>' +
        '<line x1="196" y1="176" x2="226" y2="166"/><path d="M226 166 L236 160 L238 168 Z" fill="var(--tinta)"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="3" fill="none">' +
        '<path d="M150 80 L150 128 M150 80 L176 80 M150 102 L170 102"/>' +
        '<circle cx="160" cy="104" r="34" stroke-dasharray="4 6"/>' +
        '<path d="M150 172 Q170 150 190 172" stroke-width="2"/>' +
        '<path d="M170 150 L170 142 M164 146 L176 146" stroke-width="2"/>' +
      '</g>'),

    cocina: svg("Cocina con el hogar encendido y dos mujeres",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<path d="M20 40 L120 40 L110 70 L30 70 Z" fill="url(#rayado-fino)"/>' +
        '<rect x="30" y="70" width="80" height="80" fill="url(#rayado)"/>' +
        '<path d="M55 150 Q70 120 85 150" fill="var(--papel)"/>' +
        '<path d="M60 112 L80 112 L78 130 L62 130 Z" fill="var(--papel)"/>' +
        '<circle cx="190" cy="78" r="12" fill="var(--papel)"/>' +
        '<path d="M175 180 L180 95 Q190 88 200 95 L205 180 Z" fill="var(--papel)"/>' +
        '<path d="M182 120 L200 120 L198 170 L184 170 Z" fill="url(#rayado-fino)"/>' +
        '<circle cx="245" cy="92" r="10" fill="var(--papel)"/>' +
        '<path d="M232 180 L236 108 Q245 101 254 108 L258 180 Z" fill="var(--papel)"/>' +
        '<line x1="0" y1="180" x2="320" y2="180"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="2.5" fill="none">' +
        '<path d="M70 40 Q60 20 80 10 Q110 0 120 20 Q150 10 160 30 Q140 40 150 55"/>' +
        '<circle cx="128" cy="18" r="3" fill="var(--oro)"/>' +
        '<path d="M150 55 L158 52 L154 60"/>' +
      '</g>'),

    calle: svg("Ventanuco que da a la calle; al fondo, un molino",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<rect x="0" y="0" width="320" height="200" fill="url(#rayado-fino)" stroke="none" opacity=".35"/>' +
        '<path d="M0 140 Q80 125 160 135 T320 130 L320 200 L0 200 Z" fill="var(--papel)"/>' +
        '<path d="M250 132 L256 92 L266 92 L272 132 Z" fill="var(--papel)"/>' +
        '<path d="M261 92 L236 70 M261 92 L286 72 M261 92 L282 112 M261 92 L240 114"/>' +
        '<rect x="70" y="150" width="34" height="16" rx="6" fill="var(--papel)"/>' +
        '<path d="M100 150 L110 136 L114 142 L106 154"/>' +
        '<line x1="76" y1="166" x2="74" y2="182"/><line x1="98" y1="166" x2="100" y2="182"/>' +
        '<circle cx="132" cy="132" r="7" fill="var(--papel)"/>' +
        '<path d="M124 182 L126 142 Q132 138 138 142 L142 182 Z" fill="url(#rayado)"/>' +
        '<rect x="10" y="10" width="300" height="180" fill="none" stroke-width="10"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="3" fill="none">' +
        '<circle cx="261" cy="62" r="9"/>' +
        '<path d="M236 70 Q220 60 214 44 M286 72 Q302 62 306 46"/>' +
        '<circle cx="257" cy="60" r="1.5" fill="var(--oro)"/><circle cx="265" cy="60" r="1.5" fill="var(--oro)"/>' +
        '<path d="M120 120 L132 108 L144 120" stroke-width="2"/>' +
      '</g>')
  };
})(window.QQQ);
