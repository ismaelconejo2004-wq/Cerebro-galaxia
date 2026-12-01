#!/usr/bin/env python3
"""Actualiza el periódico.

1. Lee los RSS de los medios de fuentes.json.
2. Agrupa las piezas que cuentan el mismo hecho (aunque cada medio lo titule distinto).
3. Marca cada noticia según cuántos medios independientes la cuentan y de qué signo son.
4. Escribe web/datos/noticias.json, que es lo que muestra la app.
5. Busca noticias de cada pueblo o ciudad de localidades.json y escribe web/datos/local.json.
6. Lee publicaciones de Bluesky y X con las etiquetas de redes.json y escribe
   web/datos/bluesky.json y web/datos/x.json.

Solo usa la biblioteca estándar de Python, sin instalar nada.
Uso:  python3 actualizar.py                 (descarga de internet)
      python3 actualizar.py --local carpeta  (lee <id_fuente>*.xml de una carpeta, para pruebas)
"""
import hashlib
import html
import json
import math
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "web", "datos", "noticias.json")

VENTANA_HORAS = 48          # solo noticias de las últimas 48 h
UMBRAL_SIMILITUD = 0.34     # parecido mínimo para considerar que dos piezas cuentan lo mismo
MAX_SEPARACION_H = 30       # dos piezas a más de 30 h de distancia no se agrupan
MAX_NOTICIAS = 650
AGENTE = "Mozilla/5.0 (compatible; PeriodicoContrastado/1.0; +https://github.com/)"

# ---------------------------------------------------------------- utilidades de texto

PALABRAS_VACIAS = set("""
a al algo algun alguna algunas alguno algunos ante antes aqui asi aun aunque bajo bien cada casi
como con contra cual cuales cuando cuanto de del desde donde dos durante e el ella ellas ello ellos
en entre era eran es esa esas ese eso esos esta estaba estan estar este esto estos fue fueron gran
ha haber habia han hasta hay hace hacer hacia la las le les lo los mas me mi mientras muy mucho
mucha muchos muchas ni no nos nosotros o otra otras otro otros para pero poco por porque pues que
quien quienes se segun ser si sido sin sino sobre son su sus tal tambien tan tanto te tiene tienen
todo todos todas toda tras tu tus un una uno unos unas usted ya yo hoy ayer manana dia dias
ano anos vez veces ser sera seran puede pueden podria cree dice dicen afirma asegura explica
directo ultima hora video videos foto fotos claves clave asi minuto noticias noticia
nuevo nueva nuevos nuevas primer primera tres cuatro cinco mil millones euros
""".split())


def sin_acentos(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def raiz(p):
    # "lematizador" muy simple: elecciones -> eleccion, partidos -> partido
    if len(p) > 5 and p.endswith("es"):
        return p[:-2]
    if len(p) > 4 and p.endswith("s"):
        return p[:-1]
    return p


def fichas(texto):
    texto = sin_acentos(texto.lower())
    out = []
    for p in re.findall(r"[a-z0-9]+", texto):
        if p in PALABRAS_VACIAS or len(p) < 3 and not p.isdigit():
            continue
        if p.isdigit() and len(p) < 2:
            continue
        out.append(raiz(p))
    return out


def numeros(texto):
    return {n.replace(",", ".") for n in re.findall(r"\d+(?:[.,]\d+)?", texto)}


def numeros_chocan(a, b):
    return bool(a) and bool(b) and not (a & b)


def limpiar(s, maximo=None):
    if not s:
        return ""
    s = html.unescape(s)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    s = re.sub(r"\s+", " ", s).strip()
    if maximo and len(s) > maximo:
        corte = s[:maximo].rsplit(" ", 1)[0]
        s = corte.rstrip(",.;:") + "…"
    return s


def leer_fecha(s):
    if not s:
        return None
    s = s.strip()
    try:
        d = parsedate_to_datetime(s)
    except Exception:
        d = None
    if d is None:
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


# ---------------------------------------------------------------- lectura de RSS / Atom

def nombre(tag):
    return tag.rsplit("}", 1)[-1].lower()


def parsear_feed(datos):
    try:
        raiz_xml = ET.fromstring(datos)
    except ET.ParseError:
        texto = datos.decode("utf-8", "replace")
        texto = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", texto)
        texto = re.sub(r"&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)", "&amp;", texto)
        texto = re.sub(r"^\s*<\?xml[^>]*\?>", "", texto)
        raiz_xml = ET.fromstring(texto)
    piezas = []
    for el in raiz_xml.iter():
        if nombre(el.tag) not in ("item", "entry"):
            continue
        p = {"titulo": "", "enlace": "", "desc": "", "fecha": None, "imagen": "", "cats": []}
        for h in el:
            n = nombre(h.tag)
            txt = (h.text or "").strip()
            if n == "title":
                # media:title suele ser el pie de foto: solo vale si no hay título normal
                es_media = "search.yahoo.com/mrss" in h.tag
                if not es_media or not p["titulo"]:
                    if es_media:
                        p["_titulo_media"] = limpiar(txt)
                    else:
                        p["titulo"] = limpiar(txt)
            elif n == "link":
                href = h.get("href")
                if href and h.get("rel", "alternate") == "alternate":
                    p["enlace"] = p["enlace"] or href
                elif txt:
                    p["enlace"] = p["enlace"] or txt
            elif n in ("description", "summary") and not p["desc"]:
                p["desc"] = txt
            elif n in ("encoded", "content") and h.get("url") is None and not p["desc"]:
                p["desc"] = txt
            elif n in ("pubdate", "published", "date", "updated") and p["fecha"] is None:
                p["fecha"] = leer_fecha(txt)
            elif n == "category":
                p["cats"].append(sin_acentos((h.get("term") or txt).lower()))
            elif n in ("thumbnail", "content", "enclosure") and not p["imagen"]:
                url = h.get("url") or ""
                tipo = (h.get("type") or h.get("medium") or "image").lower()
                if url.startswith("http") and ("image" in tipo or n == "thumbnail"):
                    p["imagen"] = url
            elif n == "group" and not p["imagen"]:  # media:group > media:content
                for m in h:
                    if nombre(m.tag) in ("content", "thumbnail") and (m.get("url") or "").startswith("http"):
                        p["imagen"] = m.get("url")
                        break
        if not p["imagen"] and p["desc"]:
            m = re.search(r'<img[^>]+src=["\'](https?://[^"\']+)', html.unescape(p["desc"]))
            if m:
                p["imagen"] = m.group(1)
        p["titulo"] = p["titulo"] or p.pop("_titulo_media", "")
        p.pop("_titulo_media", None)
        p["desc"] = limpiar(p["desc"], 320)
        if p["titulo"] and p["enlace"].startswith("http"):
            piezas.append(p)
    return piezas


def descargar(url):
    req = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Accept": "application/rss+xml, application/xml, text/xml, */*"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(6_000_000)


def leer_fuente(fuente, carpeta_local=None):
    piezas, errores = [], []
    if carpeta_local:
        datos_lista = []
        for f in sorted(os.listdir(carpeta_local)):
            if f.startswith(fuente["id"]) and f.endswith(".xml"):
                with open(os.path.join(carpeta_local, f), "rb") as fh:
                    datos_lista.append((f, fh.read()))
    else:
        datos_lista = []
        for url in fuente["feeds"]:
            try:
                datos_lista.append((url, descargar(url)))
            except Exception as e:  # una fuente caída no para el periódico
                errores.append(f"{url}: {e}")
    for origen, datos in datos_lista:
        try:
            piezas.extend(parsear_google_news(datos) if fuente.get("google_news") else parsear_feed(datos))
        except Exception as e:
            errores.append(f"{origen}: no se pudo leer ({e})")
    vistos, unicas = set(), []
    for p in piezas:
        clave = p["enlace"].split("?")[0]
        if clave in vistos:
            continue
        vistos.add(clave)
        p["fuente"] = fuente["id"]
        unicas.append(p)
    return fuente, unicas, errores


# ---------------------------------------------------------------- secciones

SECCIONES_URL = [
    ("Deportes", "deporte deportes futbol baloncesto tenis motor formula-1 motociclismo ciclismo sport"),
    ("Economía", "economia mercados empresas dinero finanzas vivienda bolsa trabajo emprendedores"),
    ("Ciencia y tecnología", "ciencia tecnologia tecnologias medio-ambiente medioambiente clima espacio internet"),
    ("Cultura", "cultura cine musica libros television series gente famosos ocio celebrities estilo"),
    ("Sociedad", "sociedad sucesos educacion salud sanidad igualdad tribunales justicia"),
    ("Internacional", "internacional mundo america-latina latinoamerica america europa eeuu estados-unidos oriente-proximo asia africa world"),
    ("España", "espana nacional politica andalucia madrid catalunya cataluna comunidad-valenciana galicia pais-vasco euskadi castilla aragon"),
]
SECCIONES_PALABRAS = {
    "Deportes": "futbol liga champions gol partido entrenador madrid barca atletico tenis nadal alcaraz baloncesto nba formula alonso sainz mundial seleccion jugador",
    "Economía": "economia ibex bolsa inflacion ipc pib paro empleo salario impuesto banco bce euribor hipoteca empresa empresas aranceles mercado petroleo",
    "Ciencia y tecnología": "ciencia cientifico investigacion inteligencia artificial tecnologia nasa espacio satelite clima climatico estudio apple google microsoft",
    "Cultura": "cine pelicula serie musica concierto libro novela premio museo exposicion actor actriz cantante festival",
    "Sociedad": "sanidad hospital salud educacion colegio universidad sucesos detenido policia guardia civil juez tribunal violencia accidente tiempo aemet lluvia",
    "Internacional": "trump putin ucrania rusia gaza israel china eeuu washington bruselas francia alemania mexico venezuela argentina iran otan onu",
    "España": "gobierno congreso senado psoe vox sumar podemos feijoo sanchez abascal moncloa ministro ministra generalitat junta",
}
SECCIONES_PALABRAS = {k: set(raiz(w) for w in v.split()) for k, v in SECCIONES_PALABRAS.items()}


def seccion_de(piezas, fichas_todas):
    votos = {}
    for p in piezas:
        ruta = sin_acentos(p["enlace"].lower().split("//", 1)[-1].split("/", 1)[-1])
        trozos = set(re.split(r"[/_.?=&]", ruta)) | set(p["cats"])
        for sec, claves in SECCIONES_URL:
            if trozos & set(claves.split()):
                votos[sec] = votos.get(sec, 0) + 3
                break
    for sec, claves in SECCIONES_PALABRAS.items():
        n = len(fichas_todas & claves)
        if n:
            votos[sec] = votos.get(sec, 0) + n
    if not votos:
        return "General"
    return max(votos.items(), key=lambda kv: kv[1])[0]


# ---------------------------------------------------------------- agrupación

def vectorizar(piezas):
    df = {}
    for p in piezas:
        ft = fichas(p["titulo"])
        fd = fichas(p["desc"])[:45]
        p["_ft"] = set(ft)
        p["_num"] = numeros(p["titulo"])
        tf = {}
        for w in ft:
            tf[w] = tf.get(w, 0) + 2.0
        for w in fd:
            tf[w] = tf.get(w, 0) + 1.0
        p["_tf"] = tf
        for w in tf:
            df[w] = df.get(w, 0) + 1
    n = len(piezas) or 1
    for p in piezas:
        v = {w: c * math.log(1 + n / df[w]) for w, c in p["_tf"].items() if df[w] <= max(6, n * 0.15)}
        norma = math.sqrt(sum(x * x for x in v.values())) or 1.0
        p["_v"] = {w: x / norma for w, x in v.items()}


def coseno(a, b, norma_b):
    if len(a) > len(b):
        a, b = b, a
    return sum(x * b.get(w, 0.0) for w, x in a.items()) / (norma_b or 1.0)


def agrupar(piezas):
    piezas.sort(key=lambda p: p["fecha"], reverse=True)
    grupos = []
    indice = {}  # palabra -> grupos que la contienen (para no comparar con todos)
    for p in piezas:
        candidatos = set()
        for w in p["_ft"]:
            candidatos.update(indice.get(w, ()))
        mejor, mejor_sim = None, 0.0
        for gi in candidatos:
            g = grupos[gi]
            if abs((g["min"] - p["fecha"]).total_seconds()) > MAX_SEPARACION_H * 3600:
                continue
            if len(p["_ft"] & g["ft"]) < 2 or numeros_chocan(p["_num"], g["num"]):
                continue
            sim = coseno(p["_v"], g["suma"], g["norma"])
            if sim > mejor_sim:
                mejor, mejor_sim = gi, sim
        if mejor is not None and mejor_sim >= UMBRAL_SIMILITUD:
            g = grupos[mejor]
        else:
            g = {"piezas": [], "suma": {}, "norma": 0.0, "ft": set(), "num": set(), "min": p["fecha"]}
            grupos.append(g)
            mejor = len(grupos) - 1
        g["piezas"].append(p)
        g["min"] = min(g["min"], p["fecha"])
        for w, x in p["_v"].items():
            g["suma"][w] = g["suma"].get(w, 0.0) + x
        g["norma"] = math.sqrt(sum(x * x for x in g["suma"].values()))
        g["ft"] |= p["_ft"]
        g["num"] |= p["_num"]
        for w in p["_ft"]:
            indice.setdefault(w, set()).add(mejor)
    return fusionar(grupos)


UMBRAL_FUSION = 0.40  # dos grupos tan parecidos son el mismo hecho contado en dos tandas


def fusionar(grupos):
    """Segunda pasada: une grupos que quedaron separados por el orden de llegada."""
    cambiado = True
    while cambiado:
        cambiado = False
        multi = [g for g in grupos if g["piezas"]]
        multi.sort(key=lambda g: len(g["piezas"]), reverse=True)
        for i, a in enumerate(multi):
            if not a["piezas"]:
                continue
            for b in multi[i + 1:]:
                if not b["piezas"] or len(a["ft"] & b["ft"]) < 3 or numeros_chocan(a["num"], b["num"]):
                    continue
                if abs((a["min"] - b["min"]).total_seconds()) > MAX_SEPARACION_H * 3600:
                    continue
                sim = coseno(b["suma"], a["suma"], a["norma"]) / (b["norma"] or 1.0)
                if sim >= UMBRAL_FUSION:
                    a["piezas"] += b["piezas"]
                    for w, x in b["suma"].items():
                        a["suma"][w] = a["suma"].get(w, 0.0) + x
                    a["norma"] = math.sqrt(sum(x * x for x in a["suma"].values()))
                    a["ft"] |= b["ft"]
                    a["num"] |= b["num"]
                    a["min"] = min(a["min"], b["min"])
                    b["piezas"] = []
                    cambiado = True
    return [g for g in grupos if g["piezas"]]


LADO = {"izquierda": "izquierda", "centro-izquierda": "izquierda", "centro": "centro",
        "centro-derecha": "derecha", "derecha": "derecha", "internacional": "internacional"}


def construir_noticia(g, fuentes, ahora):
    piezas = g["piezas"]
    ids = []
    for p in sorted(piezas, key=lambda p: p["fecha"]):
        if p["fuente"] not in ids:
            ids.append(p["fuente"])
    n = len(ids)
    lados = {LADO[fuentes[i]["orientacion"]] for i in ids}
    if any(fuentes[i].get("pais", "España") != "España" for i in ids):
        lados.add("internacional")  # la cuentan medios de fuera de España
    if n >= 3:
        nivel = "contrastada"
    elif n == 2:
        nivel = "confirmada"
    else:
        nivel = "unica"

    # Titular: preferimos agencias y medios públicos (más neutros); si no, la pieza más representativa.
    def representatividad(p):
        return coseno(p["_v"], g["suma"], g["norma"])
    # Si hay medios en español, su titular manda (el de un medio extranjero es una traducción automática).
    en_espanol = [p for p in piezas if fuentes[p["fuente"]].get("idioma", "es") == "es"] or piezas
    neutras = [p for p in en_espanol if fuentes[p["fuente"]]["tipo"] in ("agencia", "publico")]
    principal = max(neutras or en_espanol, key=representatividad)
    resumen = principal["desc"] or max((p["desc"] for p in piezas), key=len, default="")
    imagen = principal["imagen"] or next((p["imagen"] for p in piezas if p["imagen"]), "")

    todas = set()
    for p in piezas:
        todas |= set(p["_tf"])
    ultima = max(p["fecha"] for p in piezas)
    edad_h = max(0.0, (ahora - ultima).total_seconds() / 3600)
    paises_medios = []
    for i in ids:
        pais = fuentes[i].get("pais", "España")
        if pais not in paises_medios:
            paises_medios.append(pais)
    peso = n + 0.5 * max(0, len(lados) - 1) + 0.4 * max(0, len(paises_medios) - 1)
    puntuacion = peso * (0.5 ** (edad_h / 10))

    cobertura = []
    por_fuente = {}
    for p in sorted(piezas, key=lambda p: p["fecha"], reverse=True):
        por_fuente.setdefault(p["fuente"], []).append(p)
    for fid in ids:
        for p in por_fuente[fid][:2]:
            c = {"fuente": fid, "titulo": p["titulo"], "enlace": p["enlace"],
                 "fecha": p["fecha"].isoformat()}
            if p.get("original"):
                c["original"] = p["original"]  # titular en el idioma del medio
            cobertura.append(c)

    seccion = seccion_de(piezas, todas)
    # Ámbito: "mundo" si es internacional o ningún medio español la cuenta; si no, "españa"
    sin_medios_espanoles = "España" not in paises_medios
    ambito = "mundo" if (seccion == "Internacional" or sin_medios_espanoles) else "españa"
    if ambito == "mundo" and seccion in ("España", "General"):
        seccion = "Internacional"
    texto_paises = " ".join([principal["titulo"], resumen] + [p["titulo"] for p in piezas])
    return {
        "id": hashlib.sha1(sorted(p["enlace"] for p in piezas)[0].encode()).hexdigest()[:12],
        "titulo": principal["titulo"],
        "resumen": resumen,
        "imagen": imagen if imagen.startswith("https://") else "",
        "seccion": seccion,
        "ambito": ambito,
        "paises_medios": paises_medios,
        "n_paises": len(paises_medios),
        "menciona": paises_mencionados(texto_paises),
        "nivel": nivel,
        "n_fuentes": n,
        "lados": sorted(lados),
        "primera": min(p["fecha"] for p in piezas).isoformat(),
        "ultima": ultima.isoformat(),
        "puntuacion": round(puntuacion, 4),
        "cobertura": cobertura,
    }


# ---------------------------------------------------------------- países mencionados y traducción

# nombre -> alias (sin acentos, en minúsculas) con los que se reconoce en un titular
PAISES = {
    "España": "espana|espanol|espanola|espanoles|espanolas|moncloa",
    "Estados Unidos": "estados unidos|eeuu|ee uu|estadounidense|estadounidenses|washington|casa blanca|norteamerica",
    "Rusia": "rusia|ruso|rusa|rusos|rusas|moscu|kremlin",
    "Ucrania": "ucrania|ucraniano|ucraniana|ucranianos|kiev|zelenski",
    "China": "china|chino|china|chinos|pekin|beijing",
    "Reino Unido": "reino unido|britanico|britanica|britanicos|londres|inglaterra|escocia",
    "Francia": "francia|frances|francesa|franceses|paris|macron",
    "Alemania": "alemania|aleman|alemana|alemanes|berlin|bundestag",
    "Italia": "italia|italiano|italiana|italianos|meloni",
    "Portugal": "portugal|portugues|portuguesa|lisboa",
    "Países Bajos": "paises bajos|holanda|holandes|neerlandes",
    "Bélgica": "belgica|belga|belgas",
    "Unión Europea": "union europea|bruselas|comision europea|eurocamara|parlamento europeo",
    "Suiza": "suiza|suizo|suiza|ginebra",
    "Suecia": "suecia|sueco|sueca",
    "Noruega": "noruega|noruego|noruega",
    "Dinamarca": "dinamarca|danes|danesa",
    "Finlandia": "finlandia|finlandes|finlandesa",
    "Irlanda": "irlanda|irlandes|irlandesa|dublin",
    "Austria": "austria|austriaco|austriaca|viena",
    "Polonia": "polonia|polaco|polaca|varsovia",
    "Hungría": "hungria|hungaro|hungara|budapest",
    "Rumanía": "rumania|rumano|rumana",
    "Grecia": "grecia|griego|griega|atenas",
    "Serbia": "serbia|serbio|serbia",
    "Bielorrusia": "bielorrusia|bielorruso|minsk",
    "Turquía": "turquia|turco|turca|turcos|ankara|erdogan",
    "Israel": "israel|israeli|israelies|tel aviv|netanyahu",
    "Palestina": "palestina|palestino|palestina|palestinos|gaza|cisjordania|hamas",
    "Irán": "iran|irani|iranies|teheran",
    "Irak": "irak|iraqui|bagdad",
    "Siria": "siria|sirio|siria|damasco",
    "Líbano": "libano|libanes|libanesa|beirut|hezbola",
    "Arabia Saudí": "arabia saudi|saudi|riad",
    "Catar": "catar|qatar|catari|doha",
    "Egipto": "egipto|egipcio|egipcia|el cairo",
    "Sudán": "sudan|sudanes|sudanesa|jartum",
    "Etiopía": "etiopia|etiope",
    "Nigeria": "nigeria|nigeriano|nigeriana",
    "Sudáfrica": "sudafrica|sudafricano|sudafricana",
    "Marruecos": "marruecos|marroqui|marroquies|rabat",
    "Argelia": "argelia|argelino|argelina",
    "Venezuela": "venezuela|venezolano|venezolana|venezolanos|caracas|maduro",
    "Colombia": "colombia|colombiano|colombiana|bogota",
    "México": "mexico|mexicano|mexicana|mexicanos|sheinbaum",
    "Argentina": "argentina|argentino|argentinos|milei|buenos aires",
    "Brasil": "brasil|brasileno|brasilena|brasilenos|lula|brasilia",
    "Chile": "chile|chileno|chilena|santiago de chile",
    "Perú": "peru|peruano|peruana|peruanos",
    "Cuba": "cuba|cubano|cubana|cubanos|la habana",
    "Ecuador": "ecuador|ecuatoriano|ecuatoriana|quito",
    "Bolivia": "bolivia|boliviano|boliviana",
    "Uruguay": "uruguay|uruguayo|uruguaya|montevideo",
    "Panamá": "panama|panameno|panamena",
    "Canadá": "canada|canadiense|canadienses|ottawa",
    "India": "india|indio|india|indios|nueva delhi|modi",
    "Pakistán": "pakistan|pakistani|islamabad",
    "Afganistán": "afganistan|afgano|afgana|talibanes|kabul",
    "Japón": "japon|japones|japonesa|tokio",
    "Corea del Sur": "corea del sur|surcoreano|surcoreana|seul",
    "Corea del Norte": "corea del norte|norcoreano|norcoreana|pyongyang",
    "Taiwán": "taiwan|taiwanes|taiwanesa|taipei",
    "Hong Kong": "hong kong",
    "Indonesia": "indonesia|indonesio|indonesia|yakarta",
    "Filipinas": "filipinas|filipino|filipina|manila",
    "Tailandia": "tailandia|tailandes|tailandesa|bangkok",
    "Vietnam": "vietnam|vietnamita|hanoi",
    "Australia": "australia|australiano|australiana|australianos|canberra",
    "Nueva Zelanda": "nueva zelanda|neozelandes|neozelandesa",
}
_RE_PAISES = {pais: re.compile(r"(?<![a-z])(?:" + alias + r")(?![a-z])") for pais, alias in PAISES.items()}


def paises_mencionados(texto):
    t = sin_acentos(texto.lower())
    return [pais for pais, rx in _RE_PAISES.items() if rx.search(t)]


TRADUCTOR = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=es&dt=t&q="
TRADUCIR_POR_MEDIO = 12     # titulares más recientes de cada medio extranjero que se traducen


def traducir(texto):
    """Traduce al español con el traductor público de Google. Devuelve "" si no puede."""
    for intento in range(3):
        try:
            req = urllib.request.Request(TRADUCTOR + urllib.parse.quote(texto[:400]), headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as r:
                datos = json.loads(r.read().decode("utf-8"))
            return "".join(seg[0] for seg in datos[0] if seg and seg[0]).strip()
        except Exception:
            time.sleep(1.5 * (intento + 1))
    return ""


def traducir_piezas(piezas, fuentes):
    """Traduce los titulares de los medios extranjeros para poder agruparlos con los españoles.
    Las piezas que no se logran traducir se descartan (no se muestran titulares en otro idioma)."""
    ajenas = [p for p in piezas if fuentes[p["fuente"]].get("idioma", "es") != "es"]
    if not ajenas:
        return
    por_medio = {}
    for p in sorted(ajenas, key=lambda p: p["fecha"], reverse=True):
        por_medio.setdefault(p["fuente"], []).append(p)
    elegidas = [p for ps in por_medio.values() for p in ps[:TRADUCIR_POR_MEDIO]]
    with ThreadPoolExecutor(max_workers=6) as ex:
        resultados = list(ex.map(lambda p: traducir(p["titulo"]), elegidas))
    ok = 0
    for p, t in zip(elegidas, resultados):
        if t:
            p["original"] = p["titulo"]
            p["titulo"] = t
            p["desc"] = ""   # el resumen está en otro idioma: no se mezcla
            ok += 1
    fuera = {id(p) for p in ajenas if not p.get("original")}
    piezas[:] = [p for p in piezas if id(p) not in fuera]
    print(f"Traducción: {ok}/{len(elegidas)} titulares de {len(por_medio)} medios extranjeros")


# ---------------------------------------------------------------- noticias locales

SALIDA_LOCAL = os.path.join(RAIZ, "web", "datos", "local.json")
LOCAL_VENTANA_H = 72


def url_google_news(consulta):
    q = urllib.parse.quote(consulta + " when:3d")
    return f"https://news.google.com/rss/search?q={q}&hl=es&gl=ES&ceid=ES:es"


def parsear_google_news(datos):
    """Google News da el medio en <source> y lo añade al final del titular ("Titular - Medio")."""
    raiz_xml = ET.fromstring(datos)
    piezas = []
    for item in raiz_xml.iter("item"):
        titulo = limpiar(item.findtext("title") or "")
        fuente_el = item.find("source")
        medio = limpiar(fuente_el.text if fuente_el is not None else "")
        web_medio = fuente_el.get("url", "") if fuente_el is not None else ""
        if medio and titulo.endswith(" - " + medio):
            titulo = titulo[: -len(medio) - 3]
        enlace = (item.findtext("link") or "").strip()
        fecha = leer_fecha(item.findtext("pubDate"))
        if titulo and enlace.startswith("https://") and fecha:
            piezas.append({"titulo": titulo, "enlace": enlace, "desc": "", "fecha": fecha,
                           "imagen": "", "cats": [], "fuente": medio or "Medio local",
                           "web_medio": web_medio})
    return piezas


def noticias_de_localidad(loc, ahora):
    consulta = loc.get("busqueda") or f'"{loc["nombre"]}"'
    piezas, error = None, None
    for intento in range(3):  # Google limita las consultas seguidas: esperamos y reintentamos
        try:
            piezas = parsear_google_news(descargar(url_google_news(consulta)))
            break
        except Exception as e:
            error = str(e)
            time.sleep(4 * (intento + 1))
    if piezas is None:
        return loc, [], error
    for url in loc.get("feeds", []):  # RSS oficial del ayuntamiento, si lo tiene
        try:
            for p in parsear_feed(descargar(url)):
                p["fuente"] = "Ayuntamiento de " + loc["nombre"]
                p["oficial"] = True
                piezas.append(p)
        except Exception:
            pass
    limite = ahora - timedelta(hours=LOCAL_VENTANA_H)
    if loc.get("filtro"):  # comarcas: solo piezas cuyo titular nombra la comarca o uno de sus pueblos
        claves = [sin_acentos(t.lower()) for t in loc["filtro"]]
        piezas = [p for p in piezas if p.get("oficial") or any(k in sin_acentos(p["titulo"].lower()) for k in claves)]
    piezas = [p for p in piezas if p["fecha"] and p["fecha"] >= limite]
    if not piezas:
        return loc, [], None
    vectorizar(piezas)
    grupos = agrupar(piezas)
    noticias = []
    for g in grupos:
        ps = sorted(g["piezas"], key=lambda p: p["fecha"])
        medios = []
        for p in ps:
            if p["fuente"] not in medios:
                medios.append(p["fuente"])
        n = len(medios)
        oficial = any(p.get("oficial") for p in ps)
        ultima = max(p["fecha"] for p in ps)
        edad_h = max(0.0, (ahora - ultima).total_seconds() / 3600)
        principal = max(ps, key=lambda p: coseno(p["_v"], g["suma"], g["norma"]))
        noticias.append({
            "titulo": principal["titulo"],
            "nivel": "oficial" if oficial else ("contrastada" if n >= 3 else "confirmada" if n == 2 else "unica"),
            "n_fuentes": n,
            "ultima": ultima.isoformat(),
            "puntuacion": round(n * (0.5 ** (edad_h / 18)), 4),
            "cobertura": [{"fuente": p["fuente"], "titulo": p["titulo"], "enlace": p["enlace"],
                           "fecha": p["fecha"].isoformat()} for p in sorted(ps, key=lambda p: p["fecha"], reverse=True)[:5]],
        })
    noticias.sort(key=lambda n: n["puntuacion"], reverse=True)
    return loc, noticias[:40], None


def generar_local(ahora):
    ruta = os.path.join(RAIZ, "localidades.json")
    if not os.path.exists(ruta):
        return
    with open(ruta, encoding="utf-8") as fh:
        config = json.load(fh)
    locs = config["localidades"]
    salida, fallos = [], []
    for l in locs:
        loc, noticias, error = noticias_de_localidad(l, ahora)
        time.sleep(1.0)
        if True:
            if error:
                fallos.append(f"{loc['nombre']} ({error})")
            salida.append({"nombre": loc["nombre"], "region": loc.get("region", ""),
                           "oficial": loc.get("oficial", []), "destacada": bool(loc.get("destacada")),
                           "noticias": noticias})
    if fallos and len(fallos) == len(locs):
        print("Local: no se pudo leer ninguna localidad; se mantiene la edición anterior.", fallos[:3])
        return
    # Comarcas: lo que dice la prensa de la comarca + las noticias de sus pueblos y ciudades
    comarcas = []
    por_nombre = {l["nombre"]: l for l in salida}
    for c in config.get("comarcas", []):
        try:
            _, noticias, error = noticias_de_localidad({"nombre": c["nombre"], "busqueda": c["busqueda"],
                                                      "filtro": re.findall(r"\"([^\"]+)\"", c["busqueda"])}, ahora)
        except Exception as e:
            noticias, error = [], str(e)
        time.sleep(1.0)
        propias = {n["cobertura"][0]["enlace"] for n in noticias if n["cobertura"]}
        for nombre_loc in c.get("localidades", []):
            for n in por_nombre.get(nombre_loc, {}).get("noticias", []):
                if n["cobertura"] and n["cobertura"][0]["enlace"] not in propias:
                    noticias.append(n)
                    propias.add(n["cobertura"][0]["enlace"])
        noticias.sort(key=lambda n: n["puntuacion"], reverse=True)
        if error and not noticias:
            fallos.append(f"comarca {c['nombre']} ({error})")
        comarcas.append({"nombre": c["nombre"], "region": c.get("region", ""),
                         "destacada": bool(c.get("destacada")), "localidades": c.get("localidades", []),
                         "noticias": noticias[:40]})
    try:
        completar_imagenes([n for l in salida + comarcas for n in l["noticias"]], 40)
    except Exception as e:
        print("Imágenes locales: no se pudieron completar:", e)
    with open(SALIDA_LOCAL, "w", encoding="utf-8") as fh:
        json.dump({"generado": ahora.isoformat(), "localidades": salida, "comarcas": comarcas}, fh, ensure_ascii=False, separators=(",", ":"))
    total = sum(len(l["noticias"]) for l in salida)
    print(f"Local: {len(locs) - len(fallos)}/{len(locs)} localidades, {total} noticias" + (f"; fallos: {', '.join(fallos[:5])}" if fallos else ""))
    if "--informe" in sys.argv:
        for l in [l for l in salida if l["destacada"]] + salida[10:13]:
            print(f"  {l['nombre']}: " + " | ".join(f"[{n['n_fuentes']}] {n['titulo'][:70]} ({n['cobertura'][0]['fuente']})" for n in l["noticias"][:4]))




# ---------------------------------------------------------------- imágenes que faltan

RE_OG = [
    re.compile(r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["\'][^>]*?content=["\']([^"\']+)["\']', re.I),
    re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*?(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["\']', re.I),
]


def imagen_de_pagina(url):
    """Lee solo el principio de la página del medio y saca su imagen de portada (og:image)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Accept": "text/html,*/*"})
        with urllib.request.urlopen(req, timeout=8) as r:
            texto = r.read(250_000).decode("utf-8", "replace")
        for patron in RE_OG:
            m = patron.search(texto)
            if m:
                valor = html.unescape(m.group(1).strip())
                if valor.lower() in ("none", "null", "undefined", "") or valor.lower().endswith("/none"):
                    continue  # algunos medios publican "None" cuando la noticia no tiene foto
                img = urllib.parse.urljoin(url, valor)
                if img.startswith("https://"):
                    return img
    except Exception:
        pass
    return ""


def completar_imagenes(noticias, maximo=60):
    """A las noticias sin foto les busca la de la página del primer medio que la cuenta."""
    pendientes = []
    for n in noticias:
        if n.get("imagen"):
            continue
        for c in n.get("cobertura", []):
            url = c.get("enlace", "")
            if url.startswith("https://") and "news.google.com" not in url:
                pendientes.append((n, url))
                break
    pendientes = pendientes[:maximo]
    if not pendientes:
        return
    with ThreadPoolExecutor(max_workers=8) as ex:
        imgs = list(ex.map(lambda t: imagen_de_pagina(t[1]), pendientes))
    puestas = 0
    for (n, _), img in zip(pendientes, imgs):
        if img:
            n["imagen"] = img
            puestas += 1
    print(f"Imágenes: {puestas}/{len(pendientes)} recuperadas de las páginas de los medios")


# ---------------------------------------------------------------- archivo de días anteriores
#
# GitHub Pages solo guarda lo que se publica en cada actualización. Para no perder los días
# anteriores, el archivo se descarga de la propia web publicada, se añade el día de hoy y se
# vuelve a publicar. Si la descarga falla, la actualización se cancela (mejor 10 minutos sin
# actualizar que perder el archivo).

URL_PUBLICA = os.environ.get("PERIODICO_URL", "https://ismaelconejo2004-wq.github.io/Cerebro-galaxia/")
ARCHIVO_DIAS = 30
ARCHIVO_POR_DIA = 40


def _bajar_archivo(nombre):
    url = URL_PUBLICA + "datos/archivo/" + nombre + "?t=" + str(int(time.time()))
    error = None
    for intento in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None  # todavía no existe
            error = e
        except Exception as e:
            error = e
        time.sleep(3 * (intento + 1))
    raise RuntimeError(f"no se pudo descargar {nombre}: {error}")


def _fecha_madrid(ahora):
    try:
        from zoneinfo import ZoneInfo
        return ahora.astimezone(ZoneInfo("Europe/Madrid")).date()
    except Exception:
        return (ahora + timedelta(hours=1)).date()


def _resumen_para_archivo(n):
    campos = ("id", "titulo", "resumen", "imagen", "seccion", "ambito", "nivel", "n_fuentes", "n_paises",
              "lados", "menciona", "paises_medios", "primera", "ultima", "puntuacion")
    r = {k: n[k] for k in campos if k in n}
    r["cobertura"] = n["cobertura"][:8]
    return r


def actualizar_archivo(noticias, ahora):
    carpeta = os.path.join(RAIZ, "web", "datos", "archivo")
    os.makedirs(carpeta, exist_ok=True)
    hoy = _fecha_madrid(ahora)
    desde = (hoy - timedelta(days=ARCHIVO_DIAS - 1)).isoformat()
    hoy = hoy.isoformat()

    indice = _bajar_archivo("indice.json") or {"dias": []}
    dias = {}
    for d in indice.get("dias", []):
        f = d.get("fecha", "")
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", f) and desde <= f < hoy:
            dias[f] = d
    # días anteriores: se copian tal cual
    for f in sorted(dias):
        contenido = _bajar_archivo(f + ".json")
        if contenido is None:
            del dias[f]
            continue
        with open(os.path.join(carpeta, f + ".json"), "w", encoding="utf-8") as fh:
            json.dump(contenido, fh, ensure_ascii=False, separators=(",", ":"))

    # hoy: lo guardado antes + lo de esta edición; si una noticia ya estaba (comparten enlaces), se queda la más completa
    previo = (_bajar_archivo(hoy + ".json") or {}).get("noticias", [])
    lista, por_enlace = [], {}
    nuevas = [_resumen_para_archivo(n) for n in noticias if n["n_fuentes"] >= 2][:ARCHIVO_POR_DIA]
    for n in previo + nuevas:
        enlaces = {c["enlace"] for c in n.get("cobertura", [])}
        repetida = next((por_enlace[e] for e in enlaces if e in por_enlace), None)
        if repetida is None:
            lista.append(n)
            pos = len(lista) - 1
        else:
            pos = repetida
            viejo = lista[pos]
            if (n["n_fuentes"], n.get("n_paises", 1)) >= (viejo["n_fuentes"], viejo.get("n_paises", 1)):
                lista[pos] = n
        for e in enlaces:
            por_enlace[e] = pos
    vistos, unicas = set(), []
    for n in lista:
        if id(n) not in vistos:
            vistos.add(id(n))
            unicas.append(n)
    unicas.sort(key=lambda n: (n["n_fuentes"] + 0.5 * n.get("n_paises", 1)), reverse=True)
    unicas = unicas[:ARCHIVO_POR_DIA]
    with open(os.path.join(carpeta, hoy + ".json"), "w", encoding="utf-8") as fh:
        json.dump({"fecha": hoy, "noticias": unicas}, fh, ensure_ascii=False, separators=(",", ":"))
    dias[hoy] = {"fecha": hoy, "n": len(unicas), "titular": unicas[0]["titulo"] if unicas else ""}
    with open(os.path.join(carpeta, "indice.json"), "w", encoding="utf-8") as fh:
        json.dump({"dias": [dias[f] for f in sorted(dias, reverse=True)]}, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"Archivo: {len(dias)} días guardados; hoy {len(unicas)} noticias")


# ---------------------------------------------------------------- apartado "Redes" (Bluesky y X)
#
# Lee publicaciones recientes con ciertas etiquetas (redes.json):
#  - Bluesky: gratis y sin cuenta; se consulta en cada actualización.
#  - X (Twitter): de pago. Solo con el secreto X_BEARER_TOKEN, y solo cada pocas horas; entre
#    consultas se vuelve a publicar lo que ya había (se descarga de la propia web, igual que el archivo).

URL_X_BUSQUEDA = "https://api.x.com/2/tweets/search/recent"
URL_BSKY_BUSQUEDA = "https://api.bsky.app/xrpc/app.bsky.feed.searchPosts"


def _leer_redes_conf():
    with open(os.path.join(RAIZ, "redes.json"), encoding="utf-8") as fh:
        return json.load(fh)


def _bajar_previo(nombre):
    try:
        url = URL_PUBLICA + "datos/" + nombre + "?t=" + str(int(time.time()))
        req = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return None


def _limpiar_publicaciones(pubs, conf, ahora):
    """Quita las viejas, ordena de más nueva a más antigua y recorta."""
    limite = ahora - timedelta(hours=conf.get("guardar_horas", 48))
    pubs = [p for p in pubs if (leer_fecha(p.get("fecha")) or ahora) >= limite]
    pubs.sort(key=lambda p: leer_fecha(p.get("fecha")) or ahora, reverse=True)
    return pubs[:conf.get("max_mostradas", 40)]


def _dominio(url):
    try:
        return urllib.parse.urlparse(url).hostname.lower().removeprefix("www.")
    except Exception:
        return ""


def _letras_utiles(texto):
    """Cuántas letras tiene el texto sin etiquetas, enlaces ni emojis."""
    t = re.sub(r"#\w+|https?://\S+|www\.\S+|\S+\.(?:com|es|net|org)/\S*", " ", texto)
    return sum(1 for c in t if c.isalpha())


def _quitar_ruido(pubs, conf):
    """Quita publicaciones de relleno y junta las repetidas (mismo enlace o mismo texto)."""
    excl_dom = {d.lower().removeprefix("www.") for d in conf.get("dominios_excluidos", [])}
    excl_cuentas = {c.lower().lstrip("@") for c in conf.get("cuentas_excluidas", [])}
    minimo = conf.get("min_letras", 40)
    limpias, por_clave = [], {}
    # de la más antigua a la más nueva: si se repite, se queda la primera que lo publicó
    for p in sorted(pubs, key=lambda p: p.get("fecha", "")):
        if p["usuario"].lower() in excl_cuentas or _letras_utiles(p["texto"]) < minimo:
            continue
        doms = [_dominio(e) for e in p.get("enlaces", [])]
        if any(d == x or d.endswith("." + x) for d in doms for x in excl_dom):
            continue
        claves = {"t:" + sin_acentos(re.sub(r"[^\w]+", " ", p["texto"].lower())).strip()[:70]}
        claves |= {"e:" + e.split("?")[0].rstrip("/") for e in p.get("enlaces", [])}
        original = next((por_clave[c] for c in claves if c in por_clave), None)
        if original is not None:
            if p["usuario"] != original["usuario"] and p["usuario"] not in original.setdefault("tambien", []):
                original["tambien"].append(p["usuario"])
            continue
        limpias.append(p)
        for c in claves:
            por_clave[c] = p
    return limpias


# País de origen de una publicación (no de qué habla, sino desde dónde se publica), para poder
# mostrar primero lo de España. Se deduce, por orden: del dominio de la cuenta o de sus enlaces,
# de los medios conocidos, y si no, del texto (sitios y palabras muy de España o de otro país).
PAIS_DOMINIO = {
    "es": "España", "cat": "España", "eus": "España", "gal": "España",
    "mx": "México", "ar": "Argentina", "ni": "Nicaragua", "co": "Colombia", "cl": "Chile", "pe": "Perú",
    "ve": "Venezuela", "gt": "Guatemala", "uy": "Uruguay", "ec": "Ecuador", "bo": "Bolivia", "py": "Paraguay",
    "cu": "Cuba", "do": "República Dominicana", "hn": "Honduras", "sv": "El Salvador", "cr": "Costa Rica",
    "pa": "Panamá", "pr": "Puerto Rico", "us": "Estados Unidos",
}
LATAM = {"México", "Argentina", "Nicaragua", "Colombia", "Chile", "Perú", "Venezuela", "Guatemala", "Uruguay",
         "Ecuador", "Bolivia", "Paraguay", "Cuba", "República Dominicana", "Honduras", "El Salvador",
         "Costa Rica", "Panamá", "Puerto Rico", "Estados Unidos", "Brasil"}
# Palabras que en un texto en español apuntan con bastante seguridad a España
SENALES_ESPANA = (r"espana|espanol\w*|moncloa|psoe|\bpp\b|vox|sumar|podemos|feijoo|ayuso|pedro sanchez|"
                  r"congreso de los diputados|generalitat|xunta|junta de andalucia|lehendakari|aemet|"
                  r"guardia civil|mossos|ertzaintza|comunidad de madrid|ayuntamiento de|euros?\b")
# y a otros países (además de los nombres de país, que ya reconoce paises_mencionados)
SENALES_OTROS = {
    "Nicaragua": r"managua|murillo|ortega", "Argentina": r"kicillof|caba|conurbano|pesos argentinos",
    "México": r"cdmx|morena|amlo|coahuila|jalisco|monterrey", "Guatemala": r"guatemalteco|sacatepequez|solola|quetzal\w*",
    "Honduras": r"tegucigalpa|hondure\w+", "Venezuela": r"chavis\w+", "Chile": r"valparaiso|carabineros",
}
_RE_ESPANA = re.compile(SENALES_ESPANA)
# Ciudades de localidades.json que también existen en América: no sirven para saber el país
CIUDADES_AMBIGUAS = {"cordoba", "granada", "guadalajara", "leon", "merida", "valencia", "toledo", "santander",
                     "palma", "barcelona", "santiago de compostela", "cuenca", "santa cruz de tenerife"}


def _medios_conocidos():
    """Dominio -> país, con los medios de fuentes.json y los que se añadan en redes.json."""
    medios = {}
    try:
        with open(os.path.join(RAIZ, "fuentes.json"), encoding="utf-8") as fh:
            for f in json.load(fh)["fuentes"]:
                for u in f.get("feeds", []):
                    m = re.search(r"site:([^+&]+)", u)
                    dom = m.group(1) if m else _dominio(u)
                    dom = re.sub(r"^(www|feeds|rss)\.", "", dom or "")
                    if dom and "news.google" not in dom:
                        medios[dom] = f.get("pais", "España")
    except Exception:
        pass
    try:
        for dom, pais in _leer_redes_conf().get("medios", {}).items():
            if not dom.startswith("_"):
                medios[dom.lower()] = pais
    except Exception:
        pass
    return medios


def _ciudades_espana():
    try:
        with open(os.path.join(RAIZ, "localidades.json"), encoding="utf-8") as fh:
            locs = json.load(fh)["localidades"]
        nombres = {sin_acentos(l["nombre"].lower()) for l in locs} - CIUDADES_AMBIGUAS
        return re.compile(r"(?<![a-z])(?:" + "|".join(re.escape(n) for n in sorted(nombres, key=len, reverse=True)) + r")(?![a-z])")
    except Exception:
        return None


def _pais_de(p, medios, re_ciudades):
    dominios = [_dominio(e) for e in p.get("enlaces", [])]
    if "." in p["usuario"] and not p["usuario"].endswith(".bsky.social"):
        dominios.insert(0, p["usuario"].lower())  # cuentas con dominio propio, p. ej. europapress.es
    for d in dominios:
        for dom, pais in medios.items():
            if d == dom or d.endswith("." + dom):
                return pais
        pais = PAIS_DOMINIO.get(d.rsplit(".", 1)[-1])
        if pais:
            return pais
    t = sin_acentos(p["texto"].lower())
    otros = [x for x in paises_mencionados(p["texto"]) if x in LATAM]
    otros += [pais for pais, rx in SENALES_OTROS.items() if re.search(rx, t)]
    espana = bool(_RE_ESPANA.search(t)) or bool(re_ciudades and re_ciudades.search(t))
    if otros and not espana:
        return otros[0]
    if espana and not otros:
        return "España"
    return ""  # no se sabe


def _poner_pais(pubs):
    medios, re_ciudades = _medios_conocidos(), _ciudades_espana()
    for p in pubs:
        p["pais"] = _pais_de(p, medios, re_ciudades)
    return pubs


# Palabras que no dicen de qué trata algo (fechas, "en vivo"...): no cuentan al comparar con la Portada
PALABRAS_SIN_TEMA = {raiz(p) for p in """enero febrero marzo abril mayo junio julio agosto septiembre octubre
noviembre diciembre lunes martes miercoles jueves viernes sabado domingo vivo directo ultimas ultimo importante
importantes debe debes saber mas actualidad hora horas semana""".split()}


def _palabras_tema(texto):
    return {p for p in fichas(texto) if p not in PALABRAS_SIN_TEMA and not p.isdigit()}


def _enlazar_portada(pubs):
    """Si una publicación habla de algo que en la Portada cuentan 2 o más medios, se apunta cuál.

    Se compara con el titular de la noticia y con cómo la titula cada medio: tienen que coincidir
    al menos 3 palabras importantes y más de la mitad de las de ese titular (o 4 y el 40 %).
    """
    try:
        with open(SALIDA, encoding="utf-8") as fh:
            noticias = [n for n in json.load(fh)["noticias"] if n.get("n_fuentes", 1) >= 2]
    except Exception:
        return pubs
    titulares = []
    for n in noticias:
        for t in [n["titulo"]] + [c.get("titulo", "") for c in n.get("cobertura", [])]:
            f = _palabras_tema(t)
            if len(f) >= 3:
                titulares.append((n, f))
    for p in pubs:
        p.pop("en_portada", None)
        palabras = _palabras_tema(re.sub(r"#\w+", " ", p["texto"]))
        mejor, nota = None, 0.0
        for n, f in titulares:
            comunes = len(palabras & f)
            parecido = comunes / len(f)
            if ((comunes >= 3 and parecido > 0.5) or (comunes >= 4 and parecido >= 0.4)) and parecido > nota:
                mejor, nota = n, parecido
        if mejor:
            p["en_portada"] = {"id": mejor["id"], "titulo": mejor["titulo"], "n_fuentes": mejor["n_fuentes"]}
    return pubs


def _publicacion_bsky(p):
    autor = p.get("author") or {}
    rec = p.get("record") or {}
    handle = autor.get("handle", "")
    uri = p.get("uri", "")
    clave = uri.rsplit("/", 1)[-1]
    if not handle or not clave or "app.bsky.feed.post" not in uri:
        return None
    if p.get("labels") or autor.get("labels"):  # contenido marcado (adulto, engañoso...): fuera
        return None
    texto = re.sub(r"\s+", " ", rec.get("text", "")).strip()
    hashtags, enlaces = [], []
    for f in rec.get("facets") or []:
        for x in f.get("features") or []:
            if x.get("tag"):
                hashtags.append(x["tag"])
            elif str(x.get("uri", "")).startswith("https://"):
                enlaces.append(x["uri"])
    emb = rec.get("embed") or {}
    externo = (emb.get("external") or (emb.get("media") or {}).get("external") or {}).get("uri", "")
    if externo.startswith("https://"):
        enlaces.insert(0, externo)
    enlaces = [e for i, e in enumerate(enlaces) if e not in enlaces[:i] and "bsky.app/" not in e]
    # Bluesky deja en el texto las direcciones web recortadas ("www.medio.com/secc..."): se quitan,
    # porque los enlaces ya se muestran aparte con su nombre
    texto = re.sub(r"(?:https?://|www\.)\S+|\b[\w-]+(?:\.[\w-]+)+/\S*", "", texto)
    texto = re.sub(r"\s+([.,;:!?])", r"\1", re.sub(r"\s+", " ", texto)).strip(" |-–—")
    if not texto or len(hashtags) > 5:  # muchas etiquetas suele ser publicidad o spam
        return None
    return {
        "red": "bluesky",
        "id": clave,
        "texto": texto,
        "autor": autor.get("displayName") or handle,
        "usuario": handle,
        "fecha": rec.get("createdAt") or p.get("indexedAt", ""),
        "enlace": f"https://bsky.app/profile/{handle}/post/{clave}",
        "enlaces": enlaces[:3],
        "hashtags": hashtags,
        "me_gusta": p.get("likeCount", 0),
        "reposts": p.get("repostCount", 0) + p.get("quoteCount", 0),
    }


def actualizar_bluesky(ahora):
    salida = os.path.join(RAIZ, "web", "datos", "bluesky.json")
    os.makedirs(os.path.dirname(salida), exist_ok=True)
    conf = _leer_redes_conf()
    cb = conf.get("bluesky", {})
    pubs, fallos = {}, 0
    for tag in conf.get("hashtags", []):
        params = {"q": "#" + tag.lstrip("#"), "sort": "latest", "limit": str(min(100, cb.get("por_etiqueta", 50)))}
        if conf.get("idioma"):
            params["lang"] = conf["idioma"]
        try:
            req = urllib.request.Request(URL_BSKY_BUSQUEDA + "?" + urllib.parse.urlencode(params),
                                         headers={"User-Agent": AGENTE, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=20) as r:
                d = json.loads(r.read().decode("utf-8"))
        except Exception as e:
            fallos += 1
            print(f"Bluesky: fallo con #{tag}: {e}")
            continue
        for p in d.get("posts", []):
            x = _publicacion_bsky(p)
            if x:
                pubs[x["enlace"]] = x
    if fallos == len(conf.get("hashtags", [])):
        # Bluesky no responde: se vuelve a publicar lo de la edición anterior
        previo = _bajar_previo("bluesky.json") or {"activo": True, "publicaciones": []}
        with open(salida, "w", encoding="utf-8") as fh:
            json.dump(previo, fh, ensure_ascii=False, separators=(",", ":"))
        return print("Bluesky: sin respuesta; se mantiene la edición anterior")
    # fuera el relleno y las repetidas; y que ninguna cuenta acapare el apartado
    lista = sorted(_quitar_ruido(pubs.values(), conf), key=lambda p: leer_fecha(p["fecha"]) or ahora, reverse=True)
    por_cuenta, elegidas = {}, []
    for p in lista:
        n = por_cuenta.get(p["usuario"], 0)
        if n < cb.get("max_por_cuenta", 3):
            por_cuenta[p["usuario"]] = n + 1
            elegidas.append(p)
    resultado = {"activo": True, "hashtags": conf.get("hashtags", []), "consultado": ahora.isoformat(),
                 "publicaciones": _enlazar_portada(_poner_pais(_limpiar_publicaciones(elegidas, conf, ahora)))}
    with open(salida, "w", encoding="utf-8") as fh:
        json.dump(resultado, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"Bluesky: {len(resultado['publicaciones'])} publicaciones")


def _consulta_x(conf):
    tags = " OR ".join("#" + t.lstrip("#") for t in conf.get("hashtags", []))
    q = f"({tags}) -is:retweet -is:reply -is:nullcast"
    if conf.get("idioma"):
        q += " lang:" + conf["idioma"]
    return q


def _publicacion_x(p, usuarios):
    u = usuarios.get(p.get("author_id"), {})
    usuario = u.get("username", "")
    if not usuario:
        return None
    ent = p.get("entities") or {}
    texto = p.get("text", "")
    enlaces = []
    for e in ent.get("urls", []):
        corto, largo = e.get("url", ""), e.get("unwound_url") or e.get("expanded_url") or ""
        if corto:
            # los enlaces acortados t.co no dicen nada: se quitan del texto y se muestran aparte
            texto = texto.replace(corto, "")
        if largo.startswith("https://") and not re.match(r"https://(x|twitter)\.com/", largo) and largo not in enlaces:
            enlaces.append(largo)
    texto = html.unescape(re.sub(r"\s+", " ", texto)).strip()
    hashtags = [h.get("tag", "") for h in ent.get("hashtags", [])]
    if not texto or len(hashtags) > 5:  # muchas etiquetas suele ser publicidad o spam
        return None
    m = p.get("public_metrics") or {}
    return {
        "red": "x",
        "id": p["id"],
        "texto": texto,
        "autor": u.get("name", usuario),
        "usuario": usuario,
        "verificado": bool(u.get("verified")),
        "fecha": p.get("created_at", ""),
        "enlace": f"https://x.com/{usuario}/status/{p['id']}",
        "enlaces": enlaces[:3],
        "hashtags": hashtags,
        "me_gusta": m.get("like_count", 0),
        "reposts": m.get("retweet_count", 0) + m.get("quote_count", 0),
    }


def actualizar_x(ahora):
    salida = os.path.join(RAIZ, "web", "datos", "x.json")
    os.makedirs(os.path.dirname(salida), exist_ok=True)
    conf = _leer_redes_conf()
    cx = conf.get("x", {})
    previo = _bajar_previo("x.json") or {}
    resultado = {
        "activo": False,
        "hashtags": conf.get("hashtags", []),
        "consultado": previo.get("consultado", ""),
        "publicaciones": [dict(p, red="x") for p in previo.get("publicaciones", [])],
    }
    token = os.environ.get("X_BEARER_TOKEN", "").strip()

    def guardar(mensaje):
        resultado["publicaciones"] = _enlazar_portada(_poner_pais(_limpiar_publicaciones(resultado["publicaciones"], conf, ahora)))
        with open(salida, "w", encoding="utf-8") as fh:
            json.dump(resultado, fh, ensure_ascii=False, separators=(",", ":"))
        print(f"X: {mensaje} ({len(resultado['publicaciones'])} publicaciones)")

    if not token:
        resultado["publicaciones"] = []
        return guardar("sin conectar: falta el secreto X_BEARER_TOKEN")
    resultado["activo"] = True
    ultima = leer_fecha(previo.get("consultado"))
    if ultima and ahora - ultima < timedelta(hours=cx.get("cada_horas", 3)) - timedelta(minutes=5):
        return guardar("se reutiliza la consulta anterior para no gastar")

    params = {
        "query": _consulta_x(conf),
        "max_results": str(min(100, max(10, int(cx.get("max_por_consulta", 10))))),
        "sort_order": "relevancy",
        "tweet.fields": "created_at,author_id,public_metrics,entities,lang",
        "expansions": "author_id",
        "user.fields": "username,name,verified",
    }
    ids_previos = [p["id"] for p in resultado["publicaciones"]]
    if ids_previos:  # solo lo nuevo: así no se paga dos veces la misma publicación
        params["since_id"] = max(ids_previos, key=int)
    url = URL_X_BUSQUEDA + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + token, "User-Agent": AGENTE})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            d = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detalle = e.read().decode("utf-8", "replace")[:300]
        return guardar(f"error {e.code} de X: {detalle}")
    except Exception as e:
        return guardar(f"no se pudo consultar: {e}")

    usuarios = {u["id"]: u for u in (d.get("includes") or {}).get("users", [])}
    nuevas = [x for x in (_publicacion_x(p, usuarios) for p in d.get("data", [])) if x]
    vistos = set(ids_previos)
    nuevas = _quitar_ruido([p for p in nuevas if p["id"] not in vistos], conf)
    resultado["publicaciones"] = nuevas + resultado["publicaciones"]
    resultado["consultado"] = ahora.isoformat()
    guardar(f"{len(nuevas)} nuevas leídas")


# ---------------------------------------------------------------- principal

def main():
    carpeta_local = None
    if "--local" in sys.argv:
        carpeta_local = sys.argv[sys.argv.index("--local") + 1]
    with open(os.path.join(RAIZ, "fuentes.json"), encoding="utf-8") as fh:
        lista = json.load(fh)["fuentes"]
    fuentes = {f["id"]: f for f in lista}

    ahora = datetime.now(timezone.utc)
    limite = ahora - timedelta(hours=VENTANA_HORAS)
    piezas, estado = [], []
    with ThreadPoolExecutor(max_workers=8) as ex:
        for fuente, ps, errores in ex.map(lambda f: leer_fuente(f, carpeta_local), lista):
            validas = []
            for p in ps:
                if p["fecha"] is None:
                    p["fecha"] = ahora  # sin fecha: la tratamos como recién publicada
                if p["fecha"] > ahora + timedelta(hours=1):
                    p["fecha"] = ahora
                if p["fecha"] >= limite:
                    validas.append(p)
            piezas.extend(validas)
            estado.append({"id": fuente["id"], "nombre": fuente["nombre"], "tipo": fuente["tipo"],
                           "orientacion": fuente["orientacion"], "pais": fuente.get("pais", "España"),
                           "idioma": fuente.get("idioma", "es"), "titularidad": fuente.get("titularidad", ""),
                           "piezas": len(validas),
                           "ok": bool(validas)})
            marca = "OK " if validas else "-- "
            print(f"{marca}{fuente['nombre']}: {len(validas)} piezas" + (f"  ({'; '.join(errores)})" if errores else ""))

    if not piezas:
        print("No se pudo leer ninguna fuente; se mantiene la edición anterior.")
        sys.exit(1)

    if not carpeta_local:
        try:
            traducir_piezas(piezas, fuentes)
        except Exception as e:  # sin traducción solo se pierden los medios extranjeros
            print("Traducción: fallo general:", e)
            piezas[:] = [p for p in piezas if fuentes[p["fuente"]].get("idioma", "es") == "es"]
    vectorizar(piezas)
    grupos = agrupar(piezas)
    noticias = [construir_noticia(g, fuentes, ahora) for g in grupos]
    noticias.sort(key=lambda n: n["puntuacion"], reverse=True)
    noticias = noticias[:MAX_NOTICIAS]
    if not carpeta_local:
        try:
            completar_imagenes(noticias)
        except Exception as e:  # las fotos son un extra: nunca deben impedir publicar
            print("Imágenes: no se pudieron completar:", e)

    resultado = {
        "generado": ahora.isoformat(),
        "ventana_horas": VENTANA_HORAS,
        "fuentes": estado,
        "noticias": noticias,
    }
    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    with open(SALIDA, "w", encoding="utf-8") as fh:
        json.dump(resultado, fh, ensure_ascii=False, separators=(",", ":"))
    if not carpeta_local:
        try:
            actualizar_archivo(noticias, ahora)
        except RuntimeError as e:
            print("Archivo:", e, "- se cancela esta actualización para no perder los días guardados")
            sys.exit(1)
        except Exception as e:  # un fallo del propio archivo no debe impedir publicar las noticias
            print("Archivo: error inesperado:", e)
        # el apartado de redes es un extra: nunca debe impedir publicar
        for red, funcion in (("Bluesky", actualizar_bluesky), ("X", actualizar_x)):
            try:
                funcion(ahora)
            except Exception as e:
                print(f"{red}: error inesperado:", e)
    niveles = {k: sum(1 for n in noticias if n["nivel"] == k) for k in ("contrastada", "confirmada", "unica")}
    print(f"{len(piezas)} piezas -> {len(noticias)} noticias {niveles}")
    if "--informe" in sys.argv:  # para revisar a mano cómo se agrupan
        print("\n=== Noticias con varios medios ===")
        for n in [n for n in noticias if n["n_fuentes"] > 1][:30]:
            print(f"[{n['n_fuentes']}] {n['seccion']} | {n['titulo']}")
            for c in n["cobertura"]:
                print(f"     - {c['fuente']}: {c['titulo']}")
        print("\n=== Noticias de una sola fuente (más recientes) ===")
        for n in sorted([n for n in noticias if n["n_fuentes"] == 1], key=lambda n: n["ultima"], reverse=True)[:60]:
            print(f"  {n['cobertura'][0]['fuente']}: {n['titulo']}")


if __name__ == "__main__":
    main()
    if "--local" not in sys.argv:
        generar_local(datetime.now(timezone.utc))
