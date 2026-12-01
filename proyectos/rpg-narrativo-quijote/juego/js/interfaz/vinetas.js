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
      '</g>'),

    sacristia: svg("Sacristía con un arcón, un crucifijo y dos hombres",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<rect x="0" y="0" width="320" height="200" fill="url(#rayado-fino)" stroke="none" opacity=".4"/>' +
        '<path d="M130 20 L130 90 Q160 60 190 90 L190 20 Z" fill="var(--papel)"/>' +
        '<path d="M160 30 L160 70 M148 42 L172 42"/>' +
        '<rect x="20" y="130" width="90" height="40" fill="url(#rayado)"/>' +
        '<path d="M20 130 Q65 112 110 130" fill="var(--papel)"/>' +
        '<rect x="240" y="120" width="10" height="50" fill="var(--papel)"/>' +
        '<path d="M245 120 Q241 110 245 104 Q249 110 245 120" fill="var(--tinta)"/>' +
        '<circle cx="170" cy="104" r="10" fill="var(--papel)"/>' +
        '<path d="M156 180 L160 116 Q170 110 180 116 L186 180 Z" fill="var(--tinta)"/>' +
        '<circle cx="212" cy="110" r="9" fill="var(--papel)"/>' +
        '<path d="M200 180 L203 122 Q212 116 221 122 L226 180 Z" fill="var(--papel)"/>' +
        '<path d="M204 140 L222 140" />' +
        '<line x1="0" y1="180" x2="320" y2="180"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="2.5" fill="none">' +
        '<path d="M40 128 L40 104 L90 104 L90 128"/>' +
        '<path d="M46 104 L46 96 L84 96 L84 104" stroke-width="2"/>' +
        '<path d="M58 112 L72 112 M65 106 L65 122" stroke-width="2"/>' +
        '<circle cx="160" cy="50" r="30" stroke-dasharray="3 5"/>' +
      '</g>'),

    corral: svg("Corral al atardecer con una higuera, un asno y una albarda",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<circle cx="260" cy="60" r="22" fill="var(--papel)"/>' +
        '<path d="M0 140 L320 140" />' +
        '<path d="M0 140 L0 120 L120 120 L120 140" fill="url(#rayado-fino)"/>' +
        '<path d="M60 140 L64 70" stroke-width="4"/>' +
        '<path d="M64 70 Q30 60 34 40 Q60 20 90 36 Q110 54 64 70" fill="url(#rayado)"/>' +
        '<rect x="170" y="128" width="44" height="20" rx="8" fill="var(--papel)"/>' +
        '<path d="M210 128 L222 112 L226 118 L216 134"/>' +
        '<line x1="176" y1="148" x2="174" y2="168"/><line x1="206" y1="148" x2="208" y2="168"/>' +
        '<path d="M110 168 Q130 150 150 168 Z" fill="var(--papel)"/>' +
        '<circle cx="128" cy="138" r="7" fill="var(--papel)"/>' +
        '<path d="M120 168 L122 148 Q128 144 134 148 L136 168" fill="url(#rayado-fino)"/>' +
        '<path d="M140 100 L300 100" stroke-dasharray="1 6"/>' +
        '<rect x="236" y="100" width="14" height="18" fill="var(--papel)"/><rect x="262" y="100" width="12" height="16" fill="var(--papel)"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="2.5" fill="none">' +
        '<path d="M150 66 L150 30 L166 22 L182 30 L182 66 Z"/>' +
        '<path d="M160 66 L160 50 Q166 44 172 50 L172 66"/>' +
        '<path d="M146 30 L186 30" stroke-dasharray="3 3"/>' +
        '<path d="M166 22 L166 10 L176 14 L166 18"/>' +
        '<path d="M160 120 L170 104 L180 120" stroke-width="2"/>' +
      '</g>'),

    noche: svg("Hoguera bajo una encina, de noche, con un hombre dormido",
      '<g class="realidad" stroke="var(--tinta)" stroke-width="2" fill="none">' +
        '<rect x="0" y="0" width="320" height="200" fill="url(#rayado)" stroke="none" opacity=".55"/>' +
        '<path d="M0 150 Q160 138 320 150 L320 200 L0 200 Z" fill="var(--papel)"/>' +
        '<path d="M240 150 L244 80" stroke-width="5"/>' +
        '<path d="M244 84 Q190 80 196 54 Q230 20 280 40 Q310 66 244 84" fill="url(#rayado-fino)"/>' +
        '<path d="M140 160 Q150 130 160 160 Q166 140 172 160 Z" fill="var(--papel)"/>' +
        '<path d="M134 164 L178 164" stroke-width="3"/>' +
        '<path d="M40 166 Q70 150 110 162 L110 170 L40 170 Z" fill="url(#rayado-fino)"/>' +
        '<ellipse cx="44" cy="160" rx="10" ry="7" fill="var(--papel)"/>' +
        '<rect x="78" y="150" width="10" height="7" fill="var(--papel)"/>' +
        '<circle cx="40" cy="30" r="1.5" fill="var(--tinta)"/><circle cx="90" cy="20" r="1.5" fill="var(--tinta)"/>' +
        '<circle cx="150" cy="40" r="1.5" fill="var(--tinta)"/><circle cx="120" cy="70" r="1.5" fill="var(--tinta)"/>' +
      '</g>' +
      '<g class="fantasia" stroke="var(--oro)" stroke-width="2.5" fill="none">' +
        '<path d="M40 30 L90 20 L150 40 L120 70 L40 30"/>' +
        '<circle cx="83" cy="153" r="10" stroke-dasharray="2 3"/>' +
        '<path d="M150 128 Q156 108 150 92 M162 130 Q170 112 164 98" stroke-width="2"/>' +
      '</g>')
  };
})(window.QQQ);
