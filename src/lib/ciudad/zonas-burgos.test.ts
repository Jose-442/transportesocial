import { describe, expect, it } from "vitest";
import {
  CIUDADES_URBANAS,
  ciudadesParaDesplegable,
  ciudadUrbana,
  compararTextoEs,
  compararZonaEs,
  etiquetaZona,
  tituloTrayectoCiudad,
  zonasParaDesplegable,
  zonaDeCiudad,
} from "@/lib/ciudad/zonas-burgos";

describe("zonas de Burgos", () => {
  it("ofrece Burgos, Aranda y Miranda, con listas cerradas", () => {
    expect(CIUDADES_URBANAS.map((c) => c.id)).toEqual([
      "burgos",
      "aranda",
      "miranda",
      "logrono",
      "palencia",
      "santander",
      "torrelavega",
      "castro",
      "camargo",
      "vitoria",
      "pamplona",
      "tudela",
      "leon",
      "sanandres",
      "ponferrada",
      "soria",
      "segovia",
      "valladolid",
      "zamora",
      "zaragoza",
      "gijon",
      "lugo",
      "ourense",
      "pontevedra",
      "aestrada",
      "cangas",
      "lalin",
      "marin",
      "redondela",
      "vigo",
      "vilagarcia",
      "coruna",
      "santiago",
      "ferrol",
      "naron",
      "oleiros",
      "bilbao",
      "barakaldo",
      "getxo",
      "portugalete",
      "santurtzi",
      "basauri",
      "durango",
      "erandio",
      "galdakao",
      "leioa",
      "sansebastian",
      "irun",
      "errenteria",
      "barcelona",
      "hospitalet",
      "badalona",
      "santacoloma",
      "cornella",
      "santboi",
      "viladecans",
      "elprat",
      "esplugues",
      "gava",
      "montcada",
      "terrassa",
      "sabadell",
      "mataro",
      "santcugat",
      "rubi",
      "vilanova",
      "castelldefels",
      "granollers",
      "cerdanyola",
      "mollet",
      "barbera",
      "manresa",
      "sitges",
      "santpere",
      "vic",
      "igualada",
      "vilafranca",
      "tarragona",
      "reus",
      "elvendrell",
      "cambrils",
      "tortosa",
      "calafell",
      "salou",
      "vilaseca",
      "lleida",
      "girona",
      "lloret",
      "avila",
      "salamanca",
      "madrid",
      "mostoles",
      "alcala",
      "leganes",
      "getafe",
      "fuenlabrada",
      "alcorcon",
      "torrejon",
      "torrelodones",
      "parla",
      "paracuellos",
      "alcobendas",
      "rivas",
      "lasrozas",
      "ssreyes",
      "pozuelo",
      "valdemoro",
      "villanuevacanada",
      "villaviciosa",
      "coslada",
      "majadahonda",
      "mejorada",
      "colladovillalba",
      "boadilla",
      "aranjuez",
      "arganda",
      "colmenar",
      "pinto",
      "trescantos",
      "sanfernando",
      "sanmartinvega",
      "arroyomolinos",
      "galapagar",
      "navalcarnero",
      "sevilla",
      "doshermanas",
      "alcalaguadaira",
      "utrera",
      "mairenaaljarafe",
      "larinconada",
      "ecija",
      "lospalacios",
      "coria",
      "carmona",
      "malaga",
      "marbella",
      "mijas",
      "velezmalaga",
      "fuengirola",
      "estepona",
      "benalmadena",
      "cartama",
      "coin",
      "torremolinos",
      "rincondelavictoria",
      "alhaurindelatorre",
      "alhaurinelgrande",
      "antequera",
      "ronda",
      "huelva",
      "almonte",
      "almeria",
      "roquetas",
      "elejido",
      "nijar",
      "lucena",
      "motril",
      "almunecar",
      "jaen",
      "granada",
      "linares",
      "andujar",
      "ubeda",
      "cordoba",
      "alicante",
      "elche",
      "torrevieja",
      "orihuela",
      "benidorm",
      "alcoy",
      "sanvicentedelraspeig",
      "elda",
      "denia",
      "santapola",
      "villajoyosa",
      "villena",
      "petrer",
      "elcampello",
      "crevillent",
      "javea",
      "huesca",
      "teruel",
      "toledo",
      "talaveradelareina",
      "illescas",
      "sesena",
      "valencia",
      "torrent",
      "gandia",
      "paterna",
      "sagunto",
      "alzira",
      "mislata",
      "burjassot",
      "ontinyent",
      "aldaia",
      "manises",
      "xirivella",
      "xativa",
      "catarroja",
      "alaquas",
      "castellon",
      "vilareal",
      "vinaros",
      "badajoz",
      "merida",
      "donbenito",
      "almendralejo",
      "caceres",
      "plasencia",
      "murcia",
      "cartagena",
      "lorca",
      "molinadesegura",
      "alcantarilla",
      "torrepacheco",
      "aguilas",
      "yecla",
      "sanjavier",
      "sanpedrodelpinatar",
      "cieza",
      "mazarron",
      "totana",
      "albacete",
      "hellin",
      "ciudadreal",
      "puertollano",
      "tomelloso",
      "alcazardesanjuan",
      "valdepenas",
      "cuenca",
      "guadalajara",
      "azuqueca",
      "oviedo",
      "ames",
      "arteixo",
      "carballo",
      "culleredo",
      "ribeira",
      "lanucia",
      "aviles",
      "langreo",
      "mieres",
      "siero",
      "martorell",
      "santaperpetua",
      "palma",
      "calvia",
      "ciutadella",
      "llucmajor",
      "manacor",
      "mao",
      "marratxi",
      "santaeularia",
      "cadiz",
      "algeciras",
      "arcos",
      "chiclana",
      "elpuerto",
      "jerez",
      "puertoreal",
      "sanroque",
      "sanlucar",
      "aguimes",
      "arucas",
      "ingenio",
      "laoliva",
      "laspalmas",
      "puertorosario",
      "tirajana",
      "santalucia",
      "telde",
      "santacruztenerife",
      "adeje",
      "arona",
      "granadilla",
      "laorotava",
      "losrealejos",
      "lalaguna",
    ]);
    const burgos = ciudadUrbana("burgos");
    const aranda = ciudadUrbana("aranda");
    const miranda = ciudadUrbana("miranda");
    expect(burgos?.etiqueta).toBe("Burgos (Burgos)");
    expect(aranda?.etiqueta).toBe("Aranda de Duero (Burgos)");
    expect(miranda?.etiqueta).toBe("Miranda de Ebro (Burgos)");
    expect(zonaDeCiudad(burgos!, "Gamonal Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "Gamonal Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "La Cellophane")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "Los Parralillos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "Juan XXIII")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "San Agustín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "San Juan Bautista (Barriada Yagüe)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "San Juan Bautista")).toBeNull();
    expect(zonaDeCiudad(burgos!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burgos!, "Centro Histórico")).toBeNull();
    expect(zonaDeCiudad(burgos!, "Centro Sur")).toBeNull();
    expect(zonaDeCiudad(burgos!, "Polígono Industrial Villalonquéjar I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burgos!, "Polígono Industrial Gamonal-Villímar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burgos!, "Área Industrial Fábrica Nacional de Moneda y Timbre (FNMT)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burgos!, "Centro de Actividades Económicas (CAE)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burgos!, "Parque Tecnológico de Burgos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burgos!, "Villalonquéjar I")).toBeNull();
    expect(zonaDeCiudad(burgos!, "Burgos Este")).toBeNull();
    expect(zonaDeCiudad(burgos!, "Calle inventada")).toBeNull();
    expect(zonaDeCiudad(aranda!, "Allendeduero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aranda!, "Polígono Allendeduero")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(aranda!, "Prado Marina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aranda!, "Calle inventada")).toBeNull();
    expect(zonaDeCiudad(miranda!, "Bayas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(miranda!, "Polígono de Bayas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(miranda!, "Ircio")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(miranda!, "Miranda Sur")).toBeNull();
    const logrono = ciudadUrbana("logrono");
    expect(logrono?.etiqueta).toBe("Logroño (La Rioja)");
    expect(zonaDeCiudad(logrono!, "Yagüe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(logrono!, "La Portalada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(logrono!, "Calle inventada")).toBeNull();
    const palencia = ciudadUrbana("palencia");
    expect(palencia?.etiqueta).toBe("Palencia (Palencia)");
    expect(zonaDeCiudad(palencia!, "Allende el Río")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palencia!, "San Antolín")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(palencia!, "El Poligonillo")?.tipo).toBe("poligono");
    const santander = ciudadUrbana("santander");
    expect(santander?.etiqueta).toBe("Santander (Cantabria)");
    expect(zonaDeCiudad(santander!, "El Sardinero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santander!, "Candina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santander!, "Pedreña")).toBeNull();
    const torrelavega = ciudadUrbana("torrelavega");
    const castro = ciudadUrbana("castro");
    const camargo = ciudadUrbana("camargo");
    expect(torrelavega?.etiqueta).toBe("Torrelavega (Cantabria)");
    expect(castro?.etiqueta).toBe("Castro-Urdiales (Cantabria)");
    expect(camargo?.etiqueta).toBe("Camargo (Cantabria)");
    expect(camargo?.nombre).toBe("Camargo");
    expect(zonaDeCiudad(torrelavega!, "Barreda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrelavega!, "Tanos-Viérnoles")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrelavega!, "Las Excavadas")).toBeNull();
    expect(zonaDeCiudad(castro!, "Los Marineros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castro!, "Vallegón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(camargo!, "Maliaño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(camargo!, "Muriedas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(camargo!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(camargo!, "Polígono · Camargo")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(camargo!, "Polígono · Camargo")!)).toBe(
      "Polígono · Camargo"
    );
    expect(zonaDeCiudad(camargo!, "Ría del Carmen")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(camargo!, "Trascueto")?.tipo).toBe("poligono");
    const nombresCamargo = camargo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCamargo).size).toBe(nombresCamargo.length);
    expect(
      nombresCamargo.filter(
        (n) => camargo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(8);
    expect(
      nombresCamargo.filter(
        (n) => camargo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(12);
    const vitoria = ciudadUrbana("vitoria");
    expect(vitoria?.etiqueta).toBe("Vitoria-Gasteiz (Álava)");
    expect(zonaDeCiudad(vitoria!, "Salburua")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vitoria!, "Foronda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vitoria!, "Armentia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vitoria!, "Jundiz")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vitoria!, "Polígono Armentia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vitoria!, "Zona Rural Este")).toBeNull();
    const nombres = vitoria!.zonas.map((z) => z.nombre);
    expect(new Set(nombres).size).toBe(nombres.length);
    const pamplona = ciudadUrbana("pamplona");
    expect(pamplona?.etiqueta).toBe("Pamplona (Navarra)");
    expect(zonaDeCiudad(pamplona!, "Rochapea")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pamplona!, "Landaben")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pamplona!, "Cordovilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pamplona!, "Ciudad del Transporte")?.tipo).toBe("poligono");
    const tudela = ciudadUrbana("tudela");
    expect(tudela?.etiqueta).toBe("Tudela (Navarra)");
    expect(zonaDeCiudad(tudela!, "Lourdes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tudela!, "Casco Viejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tudela!, "La Serna")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tudela!, "Las Labradas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tudela!, "La Albea")).toBeNull();
    const nombresTudela = tudela!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTudela).size).toBe(nombresTudela.length);
    const leon = ciudadUrbana("leon");
    expect(leon?.etiqueta).toBe("León (León)");
    expect(zonaDeCiudad(leon!, "Barrio Húmedo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leon!, "Polígono 58")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leon!, "Onzonilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(leon!, "Parque Tecnológico de León")?.tipo).toBe(
      "poligono"
    );
    const nombresLeon = leon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLeon).size).toBe(nombresLeon.length);
    const sanAndres = ciudadUrbana("sanandres");
    expect(sanAndres?.etiqueta).toBe("San Andrés del Rabanedo (León)");
    expect(zonaDeCiudad(sanAndres!, "Trobajo del Camino")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanAndres!, "Pinilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanAndres!, "Polígono Industrial de Trobajo")?.tipo).toBe(
      "poligono"
    );
    const nombresSanAndres = sanAndres!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanAndres).size).toBe(nombresSanAndres.length);
    const ponferrada = ciudadUrbana("ponferrada");
    expect(ponferrada?.etiqueta).toBe("Ponferrada (León)");
    expect(zonaDeCiudad(ponferrada!, "Flores del Sil")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ponferrada!, "La Rosaleda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ponferrada!, "La Martina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ponferrada!, "La Llanada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ponferrada!, "El Bayo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ponferrada!, "Polígono La Martina")?.tipo).toBe(
      "poligono"
    );
    const nombresPonferrada = ponferrada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPonferrada).size).toBe(nombresPonferrada.length);
    const soria = ciudadUrbana("soria");
    expect(soria?.etiqueta).toBe("Soria (Soria)");
    expect(zonaDeCiudad(soria!, "El Calaverón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(soria!, "La Barriada (Yagüe)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(soria!, "Las Casas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(soria!, "Polígono Industrial Las Casas")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(soria!, "Valcorba")?.tipo).toBe("poligono");
    const nombresSoria = soria!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSoria).size).toBe(nombresSoria.length);
    const segovia = ciudadUrbana("segovia");
    expect(segovia?.etiqueta).toBe("Segovia (Segovia)");
    expect(zonaDeCiudad(segovia!, "San Millán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(segovia!, "Hontoria")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(segovia!, "El Cerro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(segovia!, "Polígono Industrial de Hontoria")?.tipo).toBe(
      "poligono"
    );
    const nombresSegovia = segovia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSegovia).size).toBe(nombresSegovia.length);
    const valladolid = ciudadUrbana("valladolid");
    expect(valladolid?.etiqueta).toBe("Valladolid (Valladolid)");
    expect(zonaDeCiudad(valladolid!, "Parquesol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valladolid!, "Delicias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valladolid!, "Polígono de Argales")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(valladolid!, "San Cristóbal")?.tipo).toBe("poligono");
    const nombresValladolid = valladolid!.zonas.map((z) => z.nombre);
    expect(new Set(nombresValladolid).size).toBe(nombresValladolid.length);
    const zamora = ciudadUrbana("zamora");
    expect(zamora?.etiqueta).toBe("Zamora (Zamora)");
    expect(zonaDeCiudad(zamora!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(zamora!, "Carrascal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(zamora!, "Los Llanos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(zamora!, "La Hiniesta")?.tipo).toBe("poligono");
    const nombresZamora = zamora!.zonas.map((z) => z.nombre);
    expect(new Set(nombresZamora).size).toBe(nombresZamora.length);
    const zaragoza = ciudadUrbana("zaragoza");
    expect(zaragoza?.etiqueta).toBe("Zaragoza (Zaragoza)");
    expect(zonaDeCiudad(zaragoza!, "Delicias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(zaragoza!, "Valdespartera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(zaragoza!, "Casetas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(zaragoza!, "Polígono Malpica")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(zaragoza!, "PLAZA")?.tipo).toBe("poligono");
    const nombresZaragoza = zaragoza!.zonas.map((z) => z.nombre);
    expect(new Set(nombresZaragoza).size).toBe(nombresZaragoza.length);
    const gijon = ciudadUrbana("gijon");
    expect(gijon?.etiqueta).toBe("Gijón (Asturias)");
    expect(zonaDeCiudad(gijon!, "Cimavilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gijon!, "La Calzada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gijon!, "Somonte 1")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gijon!, "Polígono de La Calzada")?.tipo).toBe("poligono");
    const nombresGijon = gijon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGijon).size).toBe(nombresGijon.length);
    const lugo = ciudadUrbana("lugo");
    expect(lugo?.etiqueta).toBe("Lugo (Lugo)");
    expect(zonaDeCiudad(lugo!, "Recatelo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lugo!, "As Gándaras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lugo!, "Calde (San Pedro)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lugo!, "O Ceao")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lugo!, "Polígono As Gándaras")?.tipo).toBe("poligono");
    const nombresLugo = lugo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLugo).size).toBe(nombresLugo.length);
    const ourense = ciudadUrbana("ourense");
    expect(ourense?.etiqueta).toBe("Ourense (Ourense)");
    expect(zonaDeCiudad(ourense!, "O Couto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ourense!, "Seixalbo (San Breixo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ourense!, "Polígono Quintela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ourense!, "Polígono Seixalbo")?.tipo).toBe("poligono");
    const nombresOurense = ourense!.zonas.map((z) => z.nombre);
    expect(new Set(nombresOurense).size).toBe(nombresOurense.length);
    const pontevedra = ciudadUrbana("pontevedra");
    expect(pontevedra?.etiqueta).toBe("Pontevedra (Pontevedra)");
    expect(zonaDeCiudad(pontevedra!, "O Burgo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pontevedra!, "Campolongo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pontevedra!, "Lérez (San Salvador)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pontevedra!, "O Campiño")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pontevedra!, "O Vao")?.tipo).toBe("poligono");
    const nombresPontevedra = pontevedra!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPontevedra).size).toBe(nombresPontevedra.length);
    const aEstrada = ciudadUrbana("aestrada");
    expect(aEstrada?.etiqueta).toBe("A Estrada (Pontevedra)");
    expect(aEstrada?.nombre).toBe("A Estrada");
    expect(zonaDeCiudad(aEstrada!, "A Estrada (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "Codeseda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "Parada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "Paradela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "Ribeira")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "Toedo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "A Somoza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aEstrada!, "A Estrada")).toBeNull();
    expect(zonaDeCiudad(aEstrada!, "Polígono Industrial de Toedo")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(aEstrada!, "Polígono Industrial de Toedo")!)).toBe("Polígono Industrial de Toedo");
    expect(zonaDeCiudad(aEstrada!, "Polígono Industrial de Ribeira")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(aEstrada!, "Polígono Industrial de Ribeira")!)).toBe("Polígono Industrial de Ribeira");
    const nombresAEstrada = aEstrada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAEstrada).size).toBe(nombresAEstrada.length);
    expect(nombresAEstrada.filter((n) => aEstrada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(51);
    expect(nombresAEstrada.filter((n) => aEstrada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const cangas = ciudadUrbana("cangas");
    expect(cangas?.etiqueta).toBe("Cangas (Pontevedra)");
    expect(cangas?.nombre).toBe("Cangas");
    expect(zonaDeCiudad(cangas!, "Cangas (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cangas!, "Aldán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cangas!, "A Serra de Nacente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cangas!, "A Serra de Poente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cangas!, "Donón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cangas!, "Cangas")).toBeNull();
    expect(zonaDeCiudad(cangas!, "A Portela")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(cangas!, "A Portela")!)).toBe("Polígono · A Portela");
    expect(zonaDeCiudad(cangas!, "Alto de San Cosme")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(cangas!, "Alto de San Cosme")!)).toBe("Polígono · Alto de San Cosme");
    const nombresCangas = cangas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCangas).size).toBe(nombresCangas.length);
    expect(nombresCangas.filter((n) => cangas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(37);
    expect(nombresCangas.filter((n) => cangas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const lalin = ciudadUrbana("lalin");
    expect(lalin?.etiqueta).toBe("Lalín (Pontevedra)");
    expect(lalin?.nombre).toBe("Lalín");
    expect(zonaDeCiudad(lalin!, "Lalín (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lalin!, "Botos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lalin!, "Catasós")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lalin!, "Vilatuxe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lalin!, "Lalín")).toBeNull();
    expect(zonaDeCiudad(lalin!, "Polígono Industrial de Botos")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(lalin!, "Polígono Industrial de Botos")!)).toBe("Polígono Industrial de Botos");
    expect(zonaDeCiudad(lalin!, "Parque Empresarial Lalín 2000")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(lalin!, "Parque Empresarial Lalín 2000")!)).toBe("Polígono · Parque Empresarial Lalín 2000");
    const nombresLalin = lalin!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLalin).size).toBe(nombresLalin.length);
    expect(nombresLalin.filter((n) => lalin!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresLalin.filter((n) => lalin!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const marin = ciudadUrbana("marin");
    expect(marin?.etiqueta).toBe("Marín (Pontevedra)");
    expect(marin?.nombre).toBe("Marín");
    expect(zonaDeCiudad(marin!, "Casco Vello")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marin!, "Aguete")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marin!, "Ardán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marin!, "Mogor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marin!, "Marín")).toBeNull();
    expect(zonaDeCiudad(marin!, "Puerto de Marín (zona industrial y logística portuaria)")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(marin!, "Puerto de Marín (zona industrial y logística portuaria)")!)).toBe("Polígono · Puerto de Marín (zona industrial y logística portuaria)");
    const nombresMarin = marin!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMarin).size).toBe(nombresMarin.length);
    expect(nombresMarin.filter((n) => marin!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(19);
    expect(nombresMarin.filter((n) => marin!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const redondela = ciudadUrbana("redondela");
    expect(redondela?.etiqueta).toBe("Redondela (Pontevedra)");
    expect(redondela?.nombre).toBe("Redondela");
    expect(zonaDeCiudad(redondela!, "Redondela (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(redondela!, "Asnelle de Abaixo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(redondela!, "Asnelle de Arriba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(redondela!, "Chapela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(redondela!, "Cesantes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(redondela!, "Redondela")).toBeNull();
    expect(zonaDeCiudad(redondela!, "O Muro")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(redondela!, "O Muro")!)).toBe("Polígono · O Muro");
    const nombresRedondela = redondela!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRedondela).size).toBe(nombresRedondela.length);
    expect(nombresRedondela.filter((n) => redondela!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresRedondela.filter((n) => redondela!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const vigo = ciudadUrbana("vigo");
    expect(vigo?.etiqueta).toBe("Vigo (Pontevedra)");
    expect(zonaDeCiudad(vigo!, "Casco Vello")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vigo!, "Bouzas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vigo!, "Teis (San Salvador)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vigo!, "Polígono de Balaídos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vigo!, "Parque Tecnológico de Valadares")?.tipo).toBe(
      "poligono"
    );
    const nombresVigo = vigo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVigo).size).toBe(nombresVigo.length);
    const vilagarcia = ciudadUrbana("vilagarcia");
    expect(vilagarcia?.etiqueta).toBe("Vilagarcía de Arousa (Pontevedra)");
    expect(zonaDeCiudad(vilagarcia!, "Vilagarcía (Santa Baia)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(vilagarcia!, "O Carril (Santiago)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(vilagarcia!, "Vilaxoán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilagarcia!, "Polígono Bamio")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilagarcia!, "Trabanca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilagarcia!, "O Pousadoiro")?.tipo).toBe("poligono");
    const nombresVilagarcia = vilagarcia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVilagarcia).size).toBe(nombresVilagarcia.length);
    const aEstradaIdx = ciudadesParaDesplegable().findIndex((c) => c.value === "aestrada");
    const ciudadesPontevedra = ciudadesParaDesplegable();
    expect(ciudadesPontevedra[aEstradaIdx]?.label).toBe("A Estrada");
    expect(ciudadesPontevedra[aEstradaIdx]?.negrita).toBeUndefined();
    expect(ciudadesPontevedra[aEstradaIdx - 1]?.label).toBe("Pontevedra");
    expect(ciudadesPontevedra[aEstradaIdx - 1]?.negrita).toBe(true);
    expect(ciudadesPontevedra[aEstradaIdx + 1]?.label).toBe("Cangas");
    const cangasIdx = ciudadesPontevedra.findIndex((c) => c.value === "cangas");
    expect(ciudadesPontevedra[cangasIdx]?.label).toBe("Cangas");
    expect(ciudadesPontevedra[cangasIdx]?.negrita).toBeUndefined();
    expect(ciudadesPontevedra[cangasIdx - 1]?.label).toBe("A Estrada");
    expect(ciudadesPontevedra[cangasIdx + 1]?.label).toBe("Lalín");
    const lalinIdx = ciudadesPontevedra.findIndex((c) => c.value === "lalin");
    expect(ciudadesPontevedra[lalinIdx]?.label).toBe("Lalín");
    expect(ciudadesPontevedra[lalinIdx]?.negrita).toBeUndefined();
    expect(ciudadesPontevedra[lalinIdx - 1]?.label).toBe("Cangas");
    expect(ciudadesPontevedra[lalinIdx + 1]?.label).toBe("Marín");
    const marinIdx = ciudadesPontevedra.findIndex((c) => c.value === "marin");
    expect(ciudadesPontevedra[marinIdx]?.label).toBe("Marín");
    expect(ciudadesPontevedra[marinIdx]?.negrita).toBeUndefined();
    expect(ciudadesPontevedra[marinIdx - 1]?.label).toBe("Lalín");
    expect(ciudadesPontevedra[marinIdx + 1]?.label).toBe("Redondela");
    const redondelaIdx = ciudadesPontevedra.findIndex((c) => c.value === "redondela");
    expect(ciudadesPontevedra[redondelaIdx]?.label).toBe("Redondela");
    expect(ciudadesPontevedra[redondelaIdx]?.negrita).toBeUndefined();
    expect(ciudadesPontevedra[redondelaIdx - 1]?.label).toBe("Marín");
    expect(ciudadesPontevedra[redondelaIdx + 1]?.label).toBe("Vigo");
    const coruna = ciudadUrbana("coruna");
    expect(coruna?.etiqueta).toBe("A Coruña (A Coruña)");
    expect(zonaDeCiudad(coruna!, "Cidade Vella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coruna!, "Os Castros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coruna!, "San Vicenzo de Elviña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coruna!, "Meicende")).toBeNull();
    expect(zonaDeCiudad(coruna!, "Parque Empresarial de Pocomaco")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(coruna!, "Polígono de Someso")?.tipo).toBe("poligono");
    const nombresCoruna = coruna!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCoruna).size).toBe(nombresCoruna.length);
    const santiago = ciudadUrbana("santiago");
    expect(santiago?.etiqueta).toBe("Santiago de Compostela (A Coruña)");
    expect(zonaDeCiudad(santiago!, "Zona Monumental")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santiago!, "As Fontiñas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santiago!, "Conxo (Santa María)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santiago!, "Milladoiro")).toBeNull();
    expect(zonaDeCiudad(santiago!, "Polígono do Tambre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santiago!, "Boisaca")?.tipo).toBe("poligono");
    const nombresSantiago = santiago!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantiago).size).toBe(nombresSantiago.length);
    const ferrol = ciudadUrbana("ferrol");
    expect(ferrol?.etiqueta).toBe("Ferrol (A Coruña)");
    expect(zonaDeCiudad(ferrol!, "Ferrol Vello")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ferrol!, "Caranza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ferrol!, "Doniños (San Román)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ferrol!, "Polígono de Caranza")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ferrol!, "Polígono de A Gándara")?.tipo).toBe("poligono");
    const nombresFerrol = ferrol!.zonas.map((z) => z.nombre);
    expect(new Set(nombresFerrol).size).toBe(nombresFerrol.length);
    const naron = ciudadUrbana("naron");
    expect(naron?.etiqueta).toBe("Narón (A Coruña)");
    expect(zonaDeCiudad(naron!, "A Gándara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(naron!, "Xuvia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(naron!, "O Val (Santa María a Maior)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(naron!, "Río do Pozo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(naron!, "Polígono da Gándara")?.tipo).toBe("poligono");
    const nombresNaron = naron!.zonas.map((z) => z.nombre);
    expect(new Set(nombresNaron).size).toBe(nombresNaron.length);
    const oleiros = ciudadUrbana("oleiros");
    expect(oleiros?.etiqueta).toBe("Oleiros (A Coruña)");
    expect(zonaDeCiudad(oleiros!, "Perillo (Santa Locaia)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oleiros!, "Santa Cristina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oleiros!, "Liáns (Santaia)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oleiros!, "Icaria")?.tipo).toBe("poligono");
    const nombresOleiros = oleiros!.zonas.map((z) => z.nombre);
    expect(new Set(nombresOleiros).size).toBe(nombresOleiros.length);
    const bilbao = ciudadUrbana("bilbao");
    expect(bilbao?.etiqueta).toBe("Bilbao (Bizkaia)");
    expect(zonaDeCiudad(bilbao!, "Casco Viejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(bilbao!, "Indautxu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(bilbao!, "Zorrotzaurre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(bilbao!, "Buia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(bilbao!, "Fátima")).toBeNull();
    const nombresBilbao = bilbao!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBilbao).size).toBe(nombresBilbao.length);
    const barakaldo = ciudadUrbana("barakaldo");
    expect(barakaldo?.etiqueta).toBe("Barakaldo (Bizkaia)");
    expect(zonaDeCiudad(barakaldo!, "Gurutzeta (Cruces)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barakaldo!, "Bagatza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barakaldo!, "Lutxana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barakaldo!, "Polígono Kareaga Norte")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(barakaldo!, "Beurko Viejo")?.tipo).toBe("poligono");
    const nombresBarakaldo = barakaldo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBarakaldo).size).toBe(nombresBarakaldo.length);
    const getxo = ciudadUrbana("getxo");
    expect(getxo?.etiqueta).toBe("Getxo (Bizkaia)");
    expect(zonaDeCiudad(getxo!, "Algorta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getxo!, "Romo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getxo!, "Las Arenas (Areeta)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getxo!, "Neguri")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getxo!, "Polígono Industrial Errotatxu")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(getxo!, "Mimenaga")).toBeNull();
    const nombresGetxo = getxo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGetxo).size).toBe(nombresGetxo.length);
    const portugalete = ciudadUrbana("portugalete");
    expect(portugalete?.etiqueta).toBe("Portugalete (Bizkaia)");
    expect(zonaDeCiudad(portugalete!, "Casco Viejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(portugalete!, "Repélega")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(portugalete!, "Buenavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(portugalete!, "Abatxolo")?.tipo).toBe("barrio");
    expect(
      zonaDeCiudad(portugalete!, "Polígono Industrial Ballonti")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(portugalete!, "Mamariga")).toBeNull();
    const nombresPortugalete = portugalete!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPortugalete).size).toBe(nombresPortugalete.length);
    const santurtzi = ciudadUrbana("santurtzi");
    expect(santurtzi?.etiqueta).toBe("Santurtzi (Bizkaia)");
    expect(zonaDeCiudad(santurtzi!, "Mamariga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santurtzi!, "Kabiezes (Cabieces)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santurtzi!, "Las Viñas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santurtzi!, "Polígono Balparda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santurtzi!, "Polígono El Árbol")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santurtzi!, "Repélega")).toBeNull();
    expect(zonaDeCiudad(santurtzi!, "Etxe-Uli")).toBeNull();
    const nombresSanturtzi = santurtzi!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanturtzi).size).toBe(nombresSanturtzi.length);
    const basauri = ciudadUrbana("basauri");
    expect(basauri?.etiqueta).toBe("Basauri (Bizkaia)");
    expect(zonaDeCiudad(basauri!, "Ariz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(basauri!, "Pozokoetxe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(basauri!, "Kareaga (Careaga)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(basauri!, "Bidebieta (Estación)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(basauri!, "Polígono Industrial Artunduaga")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(basauri!, "Sarratu")).toBeNull();
    const nombresBasauri = basauri!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBasauri).size).toBe(nombresBasauri.length);
    const durango = ciudadUrbana("durango");
    expect(durango?.etiqueta).toBe("Durango (Bizkaia)");
    expect(durango?.nombre).toBe("Durango");
    expect(zonaDeCiudad(durango!, "Aramotz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(durango!, "Landako")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(durango!, "Montorreta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(durango!, "San Roke")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(durango!, "Tabira")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(durango!, "Durango")).toBeNull();
    expect(zonaDeCiudad(durango!, "Arriandi")).toBeNull();
    expect(zonaDeCiudad(durango!, "Mallabiena")).toBeNull();
    expect(zonaDeCiudad(durango!, "Trañapadura")).toBeNull();
    expect(zonaDeCiudad(durango!, "Aliendalde")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(durango!, "Landako Elkartegia")!)).toBe("Polígono · Landako Elkartegia");
    expect(zonaDeCiudad(durango!, "Polígono · Montorreta")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(durango!, "Polígono · Montorreta")!)).toBe("Polígono · Montorreta");
    expect(etiquetaZona(zonaDeCiudad(durango!, "Polígono · San Roke")!)).toBe("Polígono · San Roke");
    expect(etiquetaZona(zonaDeCiudad(durango!, "Polígono · Tabira")!)).toBe("Polígono · Tabira");
    const nombresDurango = durango!.zonas.map((z) => z.nombre);
    expect(new Set(nombresDurango).size).toBe(nombresDurango.length);
    expect(nombresDurango.filter((n) => durango!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresDurango.filter((n) => durango!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const erandio = ciudadUrbana("erandio");
    expect(erandio?.etiqueta).toBe("Erandio (Bizkaia)");
    expect(erandio?.nombre).toBe("Erandio");
    expect(zonaDeCiudad(erandio!, "Altzaga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(erandio!, "Astrabudua")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(erandio!, "Lutxana-Enekuri")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(erandio!, "Erandio")).toBeNull();
    expect(zonaDeCiudad(erandio!, "Axpe")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(erandio!, "Axpe-Industrialdeak")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(erandio!, "Axpe")!)).toBe("Polígono · Axpe");
    expect(etiquetaZona(zonaDeCiudad(erandio!, "Axpe-Industrialdeak")!)).toBe("Polígono · Axpe-Industrialdeak");
    const nombresErandio = erandio!.zonas.map((z) => z.nombre);
    expect(new Set(nombresErandio).size).toBe(nombresErandio.length);
    expect(nombresErandio.filter((n) => erandio!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(7);
    expect(nombresErandio.filter((n) => erandio!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const galdakao = ciudadUrbana("galdakao");
    expect(galdakao?.etiqueta).toBe("Galdakao (Bizkaia)");
    expect(galdakao?.nombre).toBe("Galdakao");
    expect(zonaDeCiudad(galdakao!, "Aperribai")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galdakao!, "Kurtzea (Kurutze)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galdakao!, "Urreta-Egia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galdakao!, "Zuhatzu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galdakao!, "Galdakao")).toBeNull();
    expect(zonaDeCiudad(galdakao!, "Polígono · Aperribai")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(galdakao!, "Polígono · Aperribai")!)).toBe("Polígono · Aperribai");
    expect(zonaDeCiudad(galdakao!, "Izaga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(galdakao!, "Itzaga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(galdakao!, "Urreta")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(galdakao!, "Urreta")!)).toBe("Polígono · Urreta");
    expect(zonaDeCiudad(galdakao!, "Zuhatzu-Zuazo")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(galdakao!, "Usansolo industrial")!)).toBe("Polígono · Usansolo industrial");
    const nombresGaldakao = galdakao!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGaldakao).size).toBe(nombresGaldakao.length);
    expect(nombresGaldakao.filter((n) => galdakao!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(15);
    expect(nombresGaldakao.filter((n) => galdakao!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(10);
    const leioa = ciudadUrbana("leioa");
    expect(leioa?.etiqueta).toBe("Leioa (Bizkaia)");
    expect(leioa?.nombre).toBe("Leioa");
    expect(zonaDeCiudad(leioa!, "Aketxe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leioa!, "Ibaiondo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leioa!, "Lamiako-Txopoeta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leioa!, "Tellería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leioa!, "Leioa")).toBeNull();
    expect(zonaDeCiudad(leioa!, "Dow Chemical")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(leioa!, "Polígono · Ibaiondo")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(leioa!, "Polígono · Ibaiondo")!)).toBe("Polígono · Ibaiondo");
    expect(zonaDeCiudad(leioa!, "Parque Empresarial Ibaiondo")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(leioa!, "Parque Empresarial Ibaiondo")!)).toBe("Polígono · Parque Empresarial Ibaiondo");
    expect(zonaDeCiudad(leioa!, "Lamiako")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(leioa!, "Parque Tecnológico de Euskadi – Campus Leioa")!)).toBe("Polígono · Parque Tecnológico de Euskadi – Campus Leioa");
    expect(zonaDeCiudad(leioa!, "Ribera de Axpe")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(leioa!, "Peri Astrabudua")?.tipo).toBe("poligono");
    const nombresLeioa = leioa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLeioa).size).toBe(nombresLeioa.length);
    expect(nombresLeioa.filter((n) => leioa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(22);
    expect(nombresLeioa.filter((n) => leioa!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const sanSebastian = ciudadUrbana("sansebastian");
    expect(sanSebastian?.etiqueta).toBe("San Sebastián (Gipuzkoa)");
    expect(zonaDeCiudad(sanSebastian!, "Gros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanSebastian!, "Amara Berri")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanSebastian!, "Centro (Erdialdea)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(sanSebastian!, "Polígono 27 (Torrua Zahar)")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(sanSebastian!, "Igara")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanSebastian!, "Belartza Alto")).toBeNull();
    const nombresSanSebastian = sanSebastian!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanSebastian).size).toBe(nombresSanSebastian.length);
    const irun = ciudadUrbana("irun");
    expect(irun?.etiqueta).toBe("Irun (Gipuzkoa)");
    expect(irun?.nombre).toBe("Irun");
    expect(zonaDeCiudad(irun!, "Behobia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(irun!, "Dunboa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(irun!, "Araso")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(irun!, "Polígono 54")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(irun!, "Zubieta")).toBeNull();
    const nombresIrun = irun!.zonas.map((z) => z.nombre);
    expect(new Set(nombresIrun).size).toBe(nombresIrun.length);
    const errenteria = ciudadUrbana("errenteria");
    expect(errenteria?.etiqueta).toBe("Errenteria (Gipuzkoa)");
    expect(errenteria?.nombre).toBe("Errenteria (Rentería)");
    expect(zonaDeCiudad(errenteria!, "Galtzaraborda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(errenteria!, "Capuchinos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(errenteria!, "Txirrita-Maleo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(errenteria!, "Sagasti")).toBeNull();
    const nombresErrenteria = errenteria!.zonas.map((z) => z.nombre);
    expect(new Set(nombresErrenteria).size).toBe(nombresErrenteria.length);
    const barcelona = ciudadUrbana("barcelona");
    expect(barcelona?.etiqueta).toBe("Barcelona (Barcelona)");
    expect(barcelona?.nombre).toBe("Barcelona");
    expect(zonaDeCiudad(barcelona!, "el Raval")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barcelona!, "el Barri Gòtic")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barcelona!, "la Vila de Gràcia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barcelona!, "Zona Franca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(barcelona!, "22@")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(barcelona!, "La Verneda")).toBeNull();
    const nombresBarcelona = barcelona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBarcelona).size).toBe(nombresBarcelona.length);
    expect(nombresBarcelona.filter((n) => barcelona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(73);
    const hospitalet = ciudadUrbana("hospitalet");
    expect(hospitalet?.etiqueta).toBe("Hospitalet de Llobregat (Barcelona)");
    expect(hospitalet?.nombre).toBe("L'Hospitalet de Llobregat");
    expect(zonaDeCiudad(hospitalet!, "Bellvitge")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hospitalet!, "Granvia Sud")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hospitalet!, "Pedrosa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(hospitalet!, "Zona Franca")).toBeNull();
    const nombresHospitalet = hospitalet!.zonas.map((z) => z.nombre);
    expect(new Set(nombresHospitalet).size).toBe(nombresHospitalet.length);
    expect(nombresHospitalet.filter((n) => hospitalet!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    const badalona = ciudadUrbana("badalona");
    expect(badalona?.etiqueta).toBe("Badalona (Barcelona)");
    expect(badalona?.nombre).toBe("Badalona");
    expect(zonaDeCiudad(badalona!, "Gorg")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badalona!, "Dalt la Vila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badalona!, "Badalona Sud")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(badalona!, "El Sot")).toBeNull();
    const nombresBadalona = badalona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBadalona).size).toBe(nombresBadalona.length);
    expect(nombresBadalona.filter((n) => badalona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(34);
    const santaColoma = ciudadUrbana("santacoloma");
    expect(santaColoma?.etiqueta).toBe("Santa Coloma de Gramenet (Barcelona)");
    expect(santaColoma?.nombre).toBe("Santa Coloma de Gramenet");
    expect(zonaDeCiudad(santaColoma!, "Fondo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaColoma!, "Singuerlín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaColoma!, "Bosc Llarg i les Canyes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santaColoma!, "Montigalà")).toBeNull();
    const nombresSantaColoma = santaColoma!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaColoma).size).toBe(nombresSantaColoma.length);
    expect(nombresSantaColoma.filter((n) => santaColoma!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    const cornella = ciudadUrbana("cornella");
    expect(cornella?.etiqueta).toBe("Cornellà de Llobregat (Barcelona)");
    expect(cornella?.nombre).toBe("Cornellà de Llobregat");
    expect(zonaDeCiudad(cornella!, "Almeda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cornella!, "Sant Ildefons")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cornella!, "Famades")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cornella!, "Pedrosa")).toBeNull();
    const nombresCornella = cornella!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCornella).size).toBe(nombresCornella.length);
    expect(nombresCornella.filter((n) => cornella!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(7);
    const santBoi = ciudadUrbana("santboi");
    expect(santBoi?.etiqueta).toBe("Sant Boi de Llobregat (Barcelona)");
    expect(santBoi?.nombre).toBe("Sant Boi de Llobregat");
    expect(zonaDeCiudad(santBoi!, "Marianao")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santBoi!, "Casablanca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santBoi!, "Can Calderon")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santBoi!, "Famades")).toBeNull();
    const nombresSantBoi = santBoi!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantBoi).size).toBe(nombresSantBoi.length);
    expect(nombresSantBoi.filter((n) => santBoi!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(6);
    const viladecans = ciudadUrbana("viladecans");
    expect(viladecans?.etiqueta).toBe("Viladecans (Barcelona)");
    expect(viladecans?.nombre).toBe("Viladecans");
    expect(zonaDeCiudad(viladecans!, "Barri Antic")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(viladecans!, "Montserratina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(viladecans!, "Ca n'Alemany")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(viladecans!, "Polígono industrial Centre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(viladecans!, "Salas")).toBeNull();
    const nombresViladecans = viladecans!.zonas.map((z) => z.nombre);
    expect(new Set(nombresViladecans).size).toBe(nombresViladecans.length);
    expect(nombresViladecans.filter((n) => viladecans!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    const elPrat = ciudadUrbana("elprat");
    expect(elPrat?.etiqueta).toBe("Prat de Llobregat, El (Barcelona)");
    expect(elPrat?.nombre).toBe("El Prat de Llobregat");
    expect(zonaDeCiudad(elPrat!, "Sant Cosme")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPrat!, "Eixample Sud")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPrat!, "Ca l'Alaio")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elPrat!, "Mas Blau II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elPrat!, "Famades")).toBeNull();
    const nombresElPrat = elPrat!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElPrat).size).toBe(nombresElPrat.length);
    expect(nombresElPrat.filter((n) => elPrat!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    const esplugues = ciudadUrbana("esplugues");
    expect(esplugues?.etiqueta).toBe("Esplugues de Llobregat (Barcelona)");
    expect(esplugues?.nombre).toBe("Esplugues de Llobregat");
    expect(zonaDeCiudad(esplugues!, "Can Clota")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(esplugues!, "El Gall")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(esplugues!, "Montesa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(esplugues!, "Can Cervera")).toBeNull();
    const nombresEsplugues = esplugues!.zonas.map((z) => z.nombre);
    expect(new Set(nombresEsplugues).size).toBe(nombresEsplugues.length);
    expect(nombresEsplugues.filter((n) => esplugues!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    const gava = ciudadUrbana("gava");
    expect(gava?.etiqueta).toBe("Gavà (Barcelona)");
    expect(gava?.nombre).toBe("Gavà");
    expect(zonaDeCiudad(gava!, "Gavà Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gava!, "Ca n'Espinós")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gava!, "El Regàs")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gava!, "La Marina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gava!, "Torre Lluch")).toBeNull();
    const nombresGava = gava!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGava).size).toBe(nombresGava.length);
    expect(nombresGava.filter((n) => gava!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(18);
    const montcada = ciudadUrbana("montcada");
    expect(montcada?.etiqueta).toBe("Montcada i Reixac (Barcelona)");
    expect(montcada?.nombre).toBe("Montcada i Reixac");
    expect(zonaDeCiudad(montcada!, "Can Cuiàs")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(montcada!, "Montcada Centre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(montcada!, "Pla d'en Coll")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(montcada!, "Asland")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(montcada!, "Can Pomada")).toBeNull();
    const nombresMontcada = montcada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMontcada).size).toBe(nombresMontcada.length);
    expect(nombresMontcada.filter((n) => montcada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    const terrassa = ciudadUrbana("terrassa");
    expect(terrassa?.etiqueta).toBe("Terrassa (Barcelona)");
    expect(terrassa?.nombre).toBe("Terrassa");
    expect(zonaDeCiudad(terrassa!, "Ca n'Anglada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(terrassa!, "Segle XX")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(terrassa!, "Can Palet")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(terrassa!, "Can Farcan")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(terrassa!, "Els Bellots")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(terrassa!, "Palau Nord")).toBeNull();
    const nombresTerrassa = terrassa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTerrassa).size).toBe(nombresTerrassa.length);
    expect(nombresTerrassa.filter((n) => terrassa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    const sabadell = ciudadUrbana("sabadell");
    expect(sabadell?.etiqueta).toBe("Sabadell (Barcelona)");
    expect(sabadell?.nombre).toBe("Sabadell");
    expect(zonaDeCiudad(sabadell!, "Ca n'Oriac")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sabadell!, "Can Roqueta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sabadell!, "Can Feu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sabadell!, "Sud-Oest")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sabadell!, "Gràcia Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sabadell!, "Palau Nord")).toBeNull();
    const nombresSabadell = sabadell!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSabadell).size).toBe(nombresSabadell.length);
    expect(nombresSabadell.filter((n) => sabadell!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    const mataro = ciudadUrbana("mataro");
    expect(mataro?.etiqueta).toBe("Mataró (Barcelona)");
    expect(mataro?.nombre).toBe("Mataró");
    expect(zonaDeCiudad(mataro!, "Rocafonda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mataro!, "Pla d'en Boet")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mataro!, "Mata-Rocafonda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mataro!, "El Rengle II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mataro!, "Vallverich")).toBeNull();
    const nombresMataro = mataro!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMataro).size).toBe(nombresMataro.length);
    expect(nombresMataro.filter((n) => mataro!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(12);
    const santcugat = ciudadUrbana("santcugat");
    expect(santcugat?.etiqueta).toBe("Sant Cugat del Vallès (Barcelona)");
    expect(santcugat?.nombre).toBe("Sant Cugat del Vallès");
    expect(zonaDeCiudad(santcugat!, "Collserola - Centre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santcugat!, "Ca n'Ametller")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santcugat!, "Can Calopa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santcugat!, "La Guinardera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santcugat!, "Sant Mamet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santcugat!, "Can Sant Joan")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santcugat!, "Can Rabella")).toBeNull();
    const nombresSantCugat = santcugat!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantCugat).size).toBe(nombresSantCugat.length);
    expect(nombresSantCugat.filter((n) => santcugat!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(68);
    const rubi = ciudadUrbana("rubi");
    expect(rubi?.etiqueta).toBe("Rubí (Barcelona)");
    expect(rubi?.nombre).toBe("Rubí");
    expect(zonaDeCiudad(rubi!, "Can Serrafossà – La Perla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rubi!, "Ca n’Alzamora")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rubi!, "El Pinar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rubi!, "CiT 3A Can Sant Joan Oest")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rubi!, "CiT 5B La Llana- Can Serra")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rubi!, "Escardívol")).toBeNull();
    const nombresRubi = rubi!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRubi).size).toBe(nombresRubi.length);
    expect(nombresRubi.filter((n) => rubi!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    const vilanova = ciudadUrbana("vilanova");
    expect(vilanova?.etiqueta).toBe("Vilanova i la Geltrú (Barcelona)");
    expect(vilanova?.nombre).toBe("Vilanova i la Geltrú");
    expect(zonaDeCiudad(vilanova!, "L'Aragai")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilanova!, "Centrevila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilanova!, "La Collada - Els Sis Camins")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilanova!, "Masia d'en Frederic")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilanova!, "Industrial Roquetes Subsector V")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilanova!, "Centre Vila")).toBeNull();
    const nombresVilanova = vilanova!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVilanova).size).toBe(nombresVilanova.length);
    expect(nombresVilanova.filter((n) => vilanova!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(18);
    const castelldefels = ciudadUrbana("castelldefels");
    expect(castelldefels?.etiqueta).toBe("Castelldefels (Barcelona)");
    expect(castelldefels?.nombre).toBe("Castelldefels");
    expect(zonaDeCiudad(castelldefels!, "El Castell-Poble Vell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castelldefels!, "Can Vinader")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castelldefels!, "Camí Ral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castelldefels!, "Polígono Industrial del Camí Ral")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(castelldefels!, "Parc Mediterrani de la Tecnologia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(castelldefels!, "Pla de Carat")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(castelldefels!, "Can Cargol")).toBeNull();
    const nombresCastelldefels = castelldefels!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCastelldefels).size).toBe(nombresCastelldefels.length);
    expect(nombresCastelldefels.filter((n) => castelldefels!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(19);
    const granollers = ciudadUrbana("granollers");
    expect(granollers?.etiqueta).toBe("Granollers (Barcelona)");
    expect(granollers?.nombre).toBe("Granollers");
    expect(zonaDeCiudad(granollers!, "L'Hostal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granollers!, "Zona Industrial")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granollers!, "Palou")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granollers!, "El Congost")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granollers!, "Palou Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granollers!, "Bellavista")).toBeNull();
    const nombresGranollers = granollers!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGranollers).size).toBe(nombresGranollers.length);
    expect(nombresGranollers.filter((n) => granollers!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    const cerdanyola = ciudadUrbana("cerdanyola");
    expect(cerdanyola?.etiqueta).toBe("Cerdanyola del Vallès (Barcelona)");
    expect(cerdanyola?.nombre).toBe("Cerdanyola del Vallès");
    expect(zonaDeCiudad(cerdanyola!, "Can Fatjó dels Aurons")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cerdanyola!, "Parc Tecnològic del Vallès")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cerdanyola!, "Can Fatjó Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cerdanyola!, "Riviere – Can Mitjans")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cerdanyola!, "Santa Anna – Xarau")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cerdanyola!, "Can Fatjó")).toBeNull();
    const nombresCerdanyola = cerdanyola!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCerdanyola).size).toBe(nombresCerdanyola.length);
    expect(nombresCerdanyola.filter((n) => cerdanyola!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(46);
    const mollet = ciudadUrbana("mollet");
    expect(mollet?.etiqueta).toBe("Mollet del Vallès (Barcelona)");
    expect(mollet?.nombre).toBe("Mollet del Vallès");
    expect(zonaDeCiudad(mollet!, "Barri de l'Estació de França")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mollet!, "Barri dels Col·legis Nous")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mollet!, "Mollet Centre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mollet!, "Can Magarola")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mollet!, "Mas Regà")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mollet!, "Can Borrell")).toBeNull();
    const nombresMollet = mollet!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMollet).size).toBe(nombresMollet.length);
    expect(nombresMollet.filter((n) => mollet!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    const barbera = ciudadUrbana("barbera");
    expect(barbera?.etiqueta).toBe("Barberà del Vallès (Barcelona)");
    expect(barbera?.nombre).toBe("Barberà del Vallès");
    expect(zonaDeCiudad(barbera!, "Ca n'Esteper")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barbera!, "Santiga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barbera!, "Zona Nord")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(barbera!, "Can Gorgs")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(barbera!, "Polígono A")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(barbera!, "Santiga – Provasa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(barbera!, "Barberà de la Conca")).toBeNull();
    const nombresBarbera = barbera!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBarbera).size).toBe(nombresBarbera.length);
    expect(nombresBarbera.filter((n) => barbera!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    const manresa = ciudadUrbana("manresa");
    expect(manresa?.etiqueta).toBe("Manresa (Barcelona)");
    expect(manresa?.nombre).toBe("Manresa");
    expect(zonaDeCiudad(manresa!, "Barri Antic")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manresa!, "El Xup")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manresa!, "Els Comtals")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manresa!, "Guix")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manresa!, "Bufalvent")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(manresa!, "El Guix")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(manresa!, "Pont Nou I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(manresa!, "Pare Ignasi Puig")).toBeNull();
    const nombresManresa = manresa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresManresa).size).toBe(nombresManresa.length);
    expect(nombresManresa.filter((n) => manresa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(36);
    const sitges = ciudadUrbana("sitges");
    expect(sitges?.etiqueta).toBe("Sitges (Barcelona)");
    expect(sitges?.nombre).toBe("Sitges");
    expect(zonaDeCiudad(sitges!, "Vallcarca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sitges!, "Rat-Penat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sitges!, "Mas Alba")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sitges!, "Vallcarca – Uniland")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sitges!, "Uniland")).toBeNull();
    const nombresSitges = sitges!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSitges).size).toBe(nombresSitges.length);
    expect(nombresSitges.filter((n) => sitges!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(39);
    const santpere = ciudadUrbana("santpere");
    expect(santpere?.etiqueta).toBe("Sant Pere de Ribes (Barcelona)");
    expect(santpere?.nombre).toBe("Sant Pere de Ribes");
    expect(zonaDeCiudad(santpere!, "Ribes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santpere!, "Vilanoveta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santpere!, "Tecnològic – Can Puig")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santpere!, "Variant C-31")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santpere!, "Can Marcer")).toBeNull();
    const nombresSantPere = santpere!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantPere).size).toBe(nombresSantPere.length);
    expect(nombresSantPere.filter((n) => santpere!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    const vic = ciudadUrbana("vic");
    expect(vic?.etiqueta).toBe("Vic (Barcelona)");
    expect(vic?.nombre).toBe("Vic");
    expect(zonaDeCiudad(vic!, "Barri de l'Estadi")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vic!, "Barri Serra-de-senferm")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vic!, "El Bruguer")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vic!, "Mas d'en Prat")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vic!, "Quatre Estacions")).toBeNull();
    const nombresVic = vic!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVic).size).toBe(nombresVic.length);
    expect(nombresVic.filter((n) => vic!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    const igualada = ciudadUrbana("igualada");
    expect(igualada?.etiqueta).toBe("Igualada (Barcelona)");
    expect(igualada?.nombre).toBe("Igualada");
    expect(zonaDeCiudad(igualada!, "Les Comes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(igualada!, "Barri de les Comes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(igualada!, "El Rec")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(igualada!, "Polígono Industrial Les Comes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(igualada!, "Polígono Industrial del Rec")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(igualada!, "Comes")).toBeNull();
    const nombresIgualada = igualada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresIgualada).size).toBe(nombresIgualada.length);
    expect(nombresIgualada.filter((n) => igualada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    const vilafranca = ciudadUrbana("vilafranca");
    expect(vilafranca?.etiqueta).toBe("Vilafranca del Penedès (Barcelona)");
    expect(vilafranca?.nombre).toBe("Vilafranca del Penedès");
    expect(zonaDeCiudad(vilafranca!, "L'Espirall")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilafranca!, "Domenys I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilafranca!, "PAU 19 – Carretera de Barcelona")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilafranca!, "Domenys")).toBeNull();
    const nombresVilafranca = vilafranca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVilafranca).size).toBe(nombresVilafranca.length);
    expect(nombresVilafranca.filter((n) => vilafranca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    const tarragona = ciudadUrbana("tarragona");
    expect(tarragona?.etiqueta).toBe("Tarragona (Tarragona)");
    expect(tarragona?.nombre).toBe("Tarragona");
    expect(zonaDeCiudad(tarragona!, "Albada, l'")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tarragona!, "Els Gavarres")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tarragona!, "Riu Clar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tarragona!, "Les Gavarres")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tarragona!, "Francolí")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tarragona!, "Polígono Francolí")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tarragona!, "Polígono PPU-54 (CIM El Camp)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tarragona!, "Serrallo")).toBeNull();
    const nombresTarragona = tarragona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTarragona).size).toBe(nombresTarragona.length);
    expect(nombresTarragona.filter((n) => tarragona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(56);
    const reus = ciudadUrbana("reus");
    expect(reus?.etiqueta).toBe("Reus (Tarragona)");
    expect(reus?.nombre).toBe("Reus");
    expect(zonaDeCiudad(reus!, "Pinar, el")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(reus!, "Mas d'Iglésies")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(reus!, "Parc Tecnoparc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(reus!, "Agro-Reus")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(reus!, "CIMALSA – CIM del Camp")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(reus!, "Polígono de la Carretera de Montblanc")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(reus!, "Mas Iglesies")).toBeNull();
    const nombresReus = reus!.zonas.map((z) => z.nombre);
    expect(new Set(nombresReus).size).toBe(nombresReus.length);
    expect(nombresReus.filter((n) => reus!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(38);
    const elVendrell = ciudadUrbana("elvendrell");
    expect(elVendrell?.etiqueta).toBe("Vendrell, El (Tarragona)");
    expect(elVendrell?.nombre).toBe("El Vendrell");
    expect(zonaDeCiudad(elVendrell!, "Els Masos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elVendrell!, "Vendrell (Centre)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elVendrell!, "Edèn Parc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elVendrell!, "Parc Empresarial Els Masets")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elVendrell!, "La Cometa I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "La Muntanyeta")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "Les Mates")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "Casa Larrienaga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "Edèn Parc Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "Els Masets")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elVendrell!, "La Cometa")).toBeNull();
    expect(zonaDeCiudad(elVendrell!, "Barri del Centre (Casco Antiguo)")).toBeNull();
    const nombresElVendrell = elVendrell!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElVendrell).size).toBe(nombresElVendrell.length);
    expect(nombresElVendrell.filter((n) => elVendrell!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(44);
    const cambrils = ciudadUrbana("cambrils");
    expect(cambrils?.etiqueta).toBe("Cambrils (Tarragona)");
    expect(cambrils?.nombre).toBe("Cambrils");
    expect(zonaDeCiudad(cambrils!, "Els Antígons")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cambrils!, "La Cava")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cambrils!, "El Mas d'en Bosc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cambrils!, "Belianes Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cambrils!, "Les Comes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cambrils!, "Belianes")).toBeNull();
    const nombresCambrils = cambrils!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCambrils).size).toBe(nombresCambrils.length);
    expect(nombresCambrils.filter((n) => cambrils!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(38);
    const tortosa = ciudadUrbana("tortosa");
    expect(tortosa?.etiqueta).toBe("Tortosa (Tarragona)");
    expect(tortosa?.nombre).toBe("Tortosa");
    expect(zonaDeCiudad(tortosa!, "Ferreries")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tortosa!, "Centre (Centro)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tortosa!, "Nucli Antic (Casco Antiguo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tortosa!, "Polígono Industrial Ferreries")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tortosa!, "Polígono Industrial Pla de l'Estació")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tortosa!, "Polígon Industrial Baix Ebre")).toBeNull();
    const nombresTortosa = tortosa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTortosa).size).toBe(nombresTortosa.length);
    expect(nombresTortosa.filter((n) => tortosa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(22);
    const calafell = ciudadUrbana("calafell");
    expect(calafell?.etiqueta).toBe("Calafell (Tarragona)");
    expect(calafell?.nombre).toBe("Calafell");
    expect(zonaDeCiudad(calafell!, "Calafell Poble (casco antiguo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calafell!, "Parc Empresarial")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calafell!, "La Sínia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calafell!, "El Mas Mel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calafell!, "Mas de la Mel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calafell!, "Parc Empresarial de Calafell")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(calafell!, "Polígono Industrial de la Sínia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(calafell!, "Zona industrial de la carretera de Bellvei")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(calafell!, "Polígon Industrial de la Sínia")).toBeNull();
    expect(zonaDeCiudad(calafell!, "Bellvei")).toBeNull();
    const nombresCalafell = calafell!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCalafell).size).toBe(nombresCalafell.length);
    expect(nombresCalafell.filter((n) => calafell!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(29);
    const salou = ciudadUrbana("salou");
    expect(salou?.etiqueta).toBe("Salou (Tarragona)");
    expect(salou?.nombre).toBe("Salou");
    expect(zonaDeCiudad(salou!, "Nucli Antic (casco antiguo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(salou!, "Centre Recreatiu Turístic (CRT)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(salou!, "Complex Turístic Integrat (CTI)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(salou!, "Vila-seca")).toBeNull();
    const nombresSalou = salou!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSalou).size).toBe(nombresSalou.length);
    expect(nombresSalou.filter((n) => salou!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(33);
    expect(nombresSalou.filter((n) => salou!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(0);
    const vilaseca = ciudadUrbana("vilaseca");
    expect(vilaseca?.etiqueta).toBe("Vila-seca (Tarragona)");
    expect(vilaseca?.nombre).toBe("Vila-seca");
    expect(zonaDeCiudad(vilaseca!, "La Pineda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilaseca!, "Nucli Antic (casco antiguo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilaseca!, "Miramar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilaseca!, "Vila-seca")).toBeNull();
    expect(zonaDeCiudad(vilaseca!, "Creu de la Beguda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilaseca!, "Gran Indústria I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilaseca!, "Gran Indústria II")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(vilaseca!, "L'Alba (Parque Tecnológico y de Servicios)")!)).toBe("Polígono · L'Alba (Parque Tecnológico y de Servicios)");
    expect(zonaDeCiudad(vilaseca!, "L'Estació")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(vilaseca!, "Polígono Químico Sur")!)).toBe("Polígono Químico Sur");
    expect(zonaDeCiudad(vilaseca!, "Zona industrial de la avenida de Ramon d'Olzina")?.tipo).toBe("poligono");
    const nombresVilaseca = vilaseca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVilaseca).size).toBe(nombresVilaseca.length);
    expect(nombresVilaseca.filter((n) => vilaseca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(6);
    expect(nombresVilaseca.filter((n) => vilaseca!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const vilasecaIdx = ciudadesParaDesplegable().findIndex((c) => c.value === "vilaseca");
    const ciudadesTarragona = ciudadesParaDesplegable();
    expect(ciudadesTarragona[vilasecaIdx]?.label).toBe("Vila-seca");
    expect(ciudadesTarragona[vilasecaIdx]?.negrita).toBeUndefined();
    expect(ciudadesTarragona[vilasecaIdx - 1]?.label).toBe("Tortosa");
    expect(ciudadesTarragona[vilasecaIdx + 1]?.label).toBe("Teruel");
    expect(ciudadesTarragona[vilasecaIdx + 1]?.negrita).toBe(true);
    const lleida = ciudadUrbana("lleida");
    expect(lleida?.etiqueta).toBe("Lleida (Lleida)");
    expect(lleida?.nombre).toBe("Lleida");
    expect(zonaDeCiudad(lleida!, "Balàfia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lleida!, "Barri del Secà de Sant Pere")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lleida!, "Centre Històric")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lleida!, "Turó de Gardeny")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lleida!, "Zona Alta - Ricard Viñes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lleida!, "Activa Park")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lleida!, "CIM Lleida")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lleida!, "Parc Agrobiotech Lleida")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lleida!, "Polígono Industrial de Gardeny")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lleida!, "Zona Industrial de la N-240")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lleida!, "Gardeny")).toBeNull();
    const nombresLleida = lleida!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLleida).size).toBe(nombresLleida.length);
    expect(nombresLleida.filter((n) => lleida!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresLleida.filter((n) => lleida!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const avila = ciudadUrbana("avila");
    expect(avila?.etiqueta).toBe("Ávila (Ávila)");
    expect(avila?.nombre).toBe("Ávila");
    expect(zonaDeCiudad(avila!, "Pinar de las Hervencias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(avila!, "Santo Tomás – Universidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(avila!, "Las Hervencias")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(avila!, "Parque Empresarial Pinar de las Hervencias")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(avila!, "Vicolozano")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(avila!, "Centro Logístico CyLoG")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(avila!, "Tornadizos de Ávila")).toBeNull();
    const nombresAvila = avila!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAvila).size).toBe(nombresAvila.length);
    expect(nombresAvila.filter((n) => avila!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(28);
    const salamanca = ciudadUrbana("salamanca");
    expect(salamanca?.etiqueta).toBe("Salamanca (Salamanca)");
    expect(salamanca?.nombre).toBe("Salamanca");
    expect(zonaDeCiudad(salamanca!, "Montalvo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(salamanca!, "Carmelitas Oeste (Barrio del Oeste)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(salamanca!, "El Montalvo I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(salamanca!, "Mercasalamanca – ZALDESA")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(salamanca!, "Los Villares")).toBeNull();
    expect(zonaDeCiudad(salamanca!, "Villares de la Reina")).toBeNull();
    const nombresSalamanca = salamanca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSalamanca).size).toBe(nombresSalamanca.length);
    expect(nombresSalamanca.filter((n) => salamanca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(50);
    const madrid = ciudadUrbana("madrid");
    expect(madrid?.etiqueta).toBe("Madrid (Madrid)");
    expect(madrid?.nombre).toBe("Madrid");
    expect(zonaDeCiudad(madrid!, "Embajadores")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(madrid!, "Cuatro Vientos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(madrid!, "Opañel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(madrid!, "Alameda de Osuna")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(madrid!, "Alameda de Osuna – N-II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(madrid!, "Polígono Industrial de Villaverde")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(madrid!, "Polígono de Las Mercedes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(madrid!, "Medina de Pomar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(madrid!, "Las Tablas")).toBeNull();
    const nombresMadrid = madrid!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMadrid).size).toBe(nombresMadrid.length);
    expect(nombresMadrid.filter((n) => madrid!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(131);
    expect(nombresMadrid.filter((n) => madrid!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(92);
    const mostoles = ciudadUrbana("mostoles");
    expect(mostoles?.etiqueta).toBe("Móstoles (Madrid)");
    expect(mostoles?.nombre).toBe("Móstoles");
    expect(zonaDeCiudad(mostoles!, "Los Rosales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mostoles!, "Las Nieves")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mostoles!, "Móstoles Sur (PAU-4)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mostoles!, "Parque Coimbra")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mostoles!, "Polígono Industrial Los Rosales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mostoles!, "Polígono Industrial Arroyomolinos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mostoles!, "Polígono Industrial nº 1")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mostoles!, "Móstoles Industrial")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mostoles!, "Arroyomolinos")).toBeNull();
    const nombresMostoles = mostoles!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMostoles).size).toBe(nombresMostoles.length);
    expect(nombresMostoles.filter((n) => mostoles!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    const alcala = ciudadUrbana("alcala");
    expect(alcala?.etiqueta).toBe("Alcalá de Henares (Madrid)");
    expect(alcala?.nombre).toBe("Alcalá de Henares");
    expect(zonaDeCiudad(alcala!, "Ciudad del Aire")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "El Olivar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "Las Sedas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "El Pilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "Urbanización El Pilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "La Garena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcala!, "Polígono Industrial La Garena")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcala!, "Área Industrial La Garena")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcala!, "Meco")).toBeNull();
    const nombresAlcala = alcala!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcala).size).toBe(nombresAlcala.length);
    expect(nombresAlcala.filter((n) => alcala!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresAlcala.filter((n) => alcala!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(23);
    const leganes = ciudadUrbana("leganes");
    expect(leganes?.etiqueta).toBe("Leganés (Madrid)");
    expect(leganes?.nombre).toBe("Leganés");
    expect(zonaDeCiudad(leganes!, "El Carrascal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leganes!, "Vereda de los Estudiantes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leganes!, "Las Flores")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leganes!, "La Fortuna")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leganes!, "Solagua")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(leganes!, "El Portillo – Ciudad del Automóvil")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(leganes!, "Leganés Tecnológico (LEGATEC)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(leganes!, "Carrascal")).toBeNull();
    expect(zonaDeCiudad(leganes!, "Getafe")).toBeNull();
    const nombresLeganes = leganes!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLeganes).size).toBe(nombresLeganes.length);
    expect(nombresLeganes.filter((n) => leganes!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresLeganes.filter((n) => leganes!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(10);
    const getafe = ciudadUrbana("getafe");
    expect(getafe?.etiqueta).toBe("Getafe (Madrid)");
    expect(getafe?.nombre).toBe("Getafe");
    expect(zonaDeCiudad(getafe!, "Los Molinos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getafe!, "Arroyo Culebro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getafe!, "Kelvinator")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(getafe!, "Polígono Industrial El Culebro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(getafe!, "Centro Logístico de Abastecimiento (CLA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(getafe!, "TecnoGetafe (Área Tecnológica del Sur)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(getafe!, "Alcorcón")).toBeNull();
    const nombresGetafe = getafe!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGetafe).size).toBe(nombresGetafe.length);
    expect(nombresGetafe.filter((n) => getafe!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(15);
    expect(nombresGetafe.filter((n) => getafe!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const fuenlabrada = ciudadUrbana("fuenlabrada");
    expect(fuenlabrada?.etiqueta).toBe("Fuenlabrada (Madrid)");
    expect(fuenlabrada?.nombre).toBe("Fuenlabrada");
    expect(zonaDeCiudad(fuenlabrada!, "El Naranjo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuenlabrada!, "La Pollina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuenlabrada!, "Universidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuenlabrada!, "La Avanzada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuenlabrada!, "El Arroyo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuenlabrada!, "Cobo Calleja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuenlabrada!, "La Vega I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuenlabrada!, "Carretera de Humanes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuenlabrada!, "Humanes")).toBeNull();
    expect(zonaDeCiudad(fuenlabrada!, "Naranjo-La Serna")).toBeNull();
    const nombresFuenlabrada = fuenlabrada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresFuenlabrada).size).toBe(nombresFuenlabrada.length);
    expect(nombresFuenlabrada.filter((n) => fuenlabrada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(24);
    expect(nombresFuenlabrada.filter((n) => fuenlabrada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(41);
    const alcorcon = ciudadUrbana("alcorcon");
    expect(alcorcon?.etiqueta).toBe("Alcorcón (Madrid)");
    expect(alcorcon?.nombre).toBe("Alcorcón");
    expect(zonaDeCiudad(alcorcon!, "Campodón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcorcon!, "Montepríncipe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcorcon!, "San José de Valderas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcorcon!, "Torres Bellas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcorcon!, "Industrias Especiales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcorcon!, "Urtinsa I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcorcon!, "Urtinsa II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcorcon!, "Ventorro del Cano")?.tipo).toBe("poligono");
    const nombresAlcorcon = alcorcon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcorcon).size).toBe(nombresAlcorcon.length);
    expect(nombresAlcorcon.filter((n) => alcorcon!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(21);
    expect(nombresAlcorcon.filter((n) => alcorcon!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const torrejon = ciudadUrbana("torrejon");
    expect(torrejon?.etiqueta).toBe("Torrejón de Ardoz (Madrid)");
    expect(torrejon?.nombre).toBe("Torrejón de Ardoz");
    expect(zonaDeCiudad(torrejon!, "Las Fronteras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "La Mancha Amarilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Mancha Amarilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Las Veredillas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Veredillas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Coivisa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Parque Florencia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Torrejón 2000")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrejon!, "Casablanca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrejon!, "Ctra. de Loeches")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrejon!, "Los Almendros")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrejon!, "Polígono Industrial El Rosario")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrejon!, "Polígono Industrial Las Polvaredas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrejon!, "Loeches")).toBeNull();
    const nombresTorrejon = torrejon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorrejon).size).toBe(nombresTorrejon.length);
    expect(nombresTorrejon.filter((n) => torrejon!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    expect(nombresTorrejon.filter((n) => torrejon!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(17);
    const torrelodones = ciudadUrbana("torrelodones");
    expect(torrelodones?.etiqueta).toBe("Torrelodones (Madrid)");
    expect(torrelodones?.nombre).toBe("Torrelodones");
    expect(zonaDeCiudad(torrelodones!, "Casco Urbano (Pueblo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrelodones!, "Los Peñascales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrelodones!, "Las Marías")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrelodones!, "Barrio Vasco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrelodones!, "Torrelodones")).toBeNull();
    const nombresTorrelodones = torrelodones!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorrelodones).size).toBe(nombresTorrelodones.length);
    expect(nombresTorrelodones.filter((n) => torrelodones!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresTorrelodones.filter((n) => torrelodones!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(0);
    const parla = ciudadUrbana("parla");
    expect(parla?.etiqueta).toBe("Parla (Madrid)");
    expect(parla?.nombre).toBe("Parla");
    expect(zonaDeCiudad(parla!, "Fuentebella (Fuente Bella)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Inlasa (Parque Inlasa)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "La Laguna (Laguna Park)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "La Ermita")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Parla Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Las Estrellas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Los Planetas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Las Constelaciones")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(parla!, "Polígono Industrial La Ermita")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(parla!, "Polígono Industrial García Rivera (Buenavista)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(parla!, "Parque Empresarial y Tecnológico Parla Progresa (PAU-5)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(parla!, "Buenavista")).toBeNull();
    const nombresParla = parla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresParla).size).toBe(nombresParla.length);
    expect(nombresParla.filter((n) => parla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresParla.filter((n) => parla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const paracuellos = ciudadUrbana("paracuellos");
    expect(paracuellos?.etiqueta).toBe("Paracuellos de Jarama (Madrid)");
    expect(paracuellos?.nombre).toBe("Paracuellos de Jarama");
    expect(zonaDeCiudad(paracuellos!, "Altos de Jarama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paracuellos!, "Belvis de Jarama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paracuellos!, "Miramadrid")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paracuellos!, "Poblado del INTA")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paracuellos!, "Paracuellos de Jarama")).toBeNull();
    expect(zonaDeCiudad(paracuellos!, "El Cervellón I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paracuellos!, "El Cervellón II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paracuellos!, "El Cervellón III")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(paracuellos!, "El Cervellón I")!)).toBe("Polígono · El Cervellón I");
    expect(zonaDeCiudad(paracuellos!, "Igarsa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paracuellos!, "La Granja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paracuellos!, "La Perla")?.tipo).toBe("poligono");
    const nombresParacuellos = paracuellos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresParacuellos).size).toBe(nombresParacuellos.length);
    expect(nombresParacuellos.filter((n) => paracuellos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(12);
    expect(nombresParacuellos.filter((n) => paracuellos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const alcobendas = ciudadUrbana("alcobendas");
    expect(alcobendas?.etiqueta).toBe("Alcobendas (Madrid)");
    expect(alcobendas?.nombre).toBe("Alcobendas");
    expect(zonaDeCiudad(alcobendas!, "Fuente Hito")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "Valdelasfuentes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "Fuentelucha")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "Arroyo de la Vega")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "El Juncal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "La Moraleja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "El Soto de La Moraleja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "El Encinar de los Reyes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "Carretera de Fuencarral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcobendas!, "Polígono Industrial de Alcobendas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcobendas!, "Parque Empresarial La Moraleja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcobendas!, "Parque Empresarial Arroyo de la Vega")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcobendas!, "Zona empresarial El Juncal")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcobendas!, "Fuencarral")).toBeNull();
    const nombresAlcobendas = alcobendas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcobendas).size).toBe(nombresAlcobendas.length);
    expect(nombresAlcobendas.filter((n) => alcobendas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    expect(nombresAlcobendas.filter((n) => alcobendas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const rivas = ciudadUrbana("rivas");
    expect(rivas?.etiqueta).toBe("Rivas-Vaciamadrid (Madrid)");
    expect(rivas?.nombre).toBe("Rivas-Vaciamadrid");
    expect(zonaDeCiudad(rivas!, "Barrio Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Barrio Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Barrio Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Casco Antiguo (Rivas Pueblo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Rivas Futura")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Cómic")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rivas!, "Polígono Industrial de Santa Ana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rivas!, "Área de Servicios Santa Ana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rivas!, "Zona Industrial Urbana (Los Areneros)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rivas!, "Parque Empresarial Rivas Futura")?.tipo).toBe("poligono");
    const nombresRivas = rivas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRivas).size).toBe(nombresRivas.length);
    expect(nombresRivas.filter((n) => rivas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresRivas.filter((n) => rivas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const lasrozas = ciudadUrbana("lasrozas");
    expect(lasrozas?.etiqueta).toBe("Rozas de Madrid, Las (Madrid)");
    expect(lasrozas?.nombre).toBe("Las Rozas de Madrid");
    expect(zonaDeCiudad(lasrozas!, "Európolis")).toBeNull();
    expect(zonaDeCiudad(lasrozas!, "Polígono Industrial Európolis")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lasrozas!, "La Cornisa-Yucatán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "Yucatán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "La Marazuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "La Marazuela Vieja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "La Marazuela Nueva")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "El Encinar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "El Encinar de Las Matas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasrozas!, "Europa Empresarial")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lasrozas!, "Parque Empresarial de Camilo José Cela")?.tipo).toBe("poligono");
    const nombresRozas = lasrozas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRozas).size).toBe(nombresRozas.length);
    expect(nombresRozas.filter((n) => lasrozas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(44);
    expect(nombresRozas.filter((n) => lasrozas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const ssreyes = ciudadUrbana("ssreyes");
    expect(ssreyes?.etiqueta).toBe("San Sebastián de los Reyes (Madrid)");
    expect(ssreyes?.nombre).toBe("San Sebastián de los Reyes");
    expect(ciudadUrbana("sansebastian")?.etiqueta).toBe("San Sebastián (Gipuzkoa)");
    expect(zonaDeCiudad(ssreyes!, "Dehesa Vieja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Dehesa Vieja Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Dehesa Vieja Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Dehesa Vieja Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Tempranales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Tempranales Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Tempranales Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Santa Bárbara-Baunatal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Moscatelares Residencial")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ssreyes!, "Polígono Industrial Moscatelares")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ssreyes!, "Polígono Industrial Norte-Los Alamillos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ssreyes!, "Zona empresarial Moscatelares Comercial")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ssreyes!, "Zona empresarial Comercial Dehesa Vieja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ssreyes!, "Alcobendas")).toBeNull();
    const nombresReyes = ssreyes!.zonas.map((z) => z.nombre);
    expect(new Set(nombresReyes).size).toBe(nombresReyes.length);
    expect(nombresReyes.filter((n) => ssreyes!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresReyes.filter((n) => ssreyes!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const pozuelo = ciudadUrbana("pozuelo");
    expect(pozuelo?.etiqueta).toBe("Pozuelo de Alarcón (Madrid)");
    expect(pozuelo?.nombre).toBe("Pozuelo de Alarcón");
    expect(zonaDeCiudad(pozuelo!, "Casco Urbano (Pueblo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Casablanca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Casablanca (sector residencial)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "El Montecillo (Húmera)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Ciudad de la Imagen")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "La Finca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Avenida de Europa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Cerro de los Gamos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Somosaguas A")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Somosaguas B")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pozuelo!, "Polígono Industrial Ciudad de la Imagen")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Polígono Industrial de la M-40")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Parque Empresarial La Finca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Parque Empresarial Avenida de Europa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Parque Empresarial Cerro de los Gamos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Parque Empresarial Ática")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pozuelo!, "Pozuelo del Rey")).toBeNull();
    const nombresPozuelo = pozuelo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPozuelo).size).toBe(nombresPozuelo.length);
    expect(nombresPozuelo.filter((n) => pozuelo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(34);
    expect(nombresPozuelo.filter((n) => pozuelo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const valdemoro = ciudadUrbana("valdemoro");
    expect(valdemoro?.etiqueta).toBe("Valdemoro (Madrid)");
    expect(valdemoro?.nombre).toBe("Valdemoro");
    expect(zonaDeCiudad(valdemoro!, "El Restón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "La Taeña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "Egido del Cristo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "La Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "Paseo de la Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "Valle de San Sebastián")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdemoro!, "Polígono Industrial Albresa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdemoro!, "Polígono Industrial La Carrehuela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdemoro!, "Polígono Industrial El Prado (Paseo del Prado)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdemoro!, "Polígono Industrial Yesos Ibéricos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdemoro!, "El Prado")).toBeNull();
    const nombresValdemoro = valdemoro!.zonas.map((z) => z.nombre);
    expect(new Set(nombresValdemoro).size).toBe(nombresValdemoro.length);
    expect(nombresValdemoro.filter((n) => valdemoro!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(49);
    expect(nombresValdemoro.filter((n) => valdemoro!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(10);
    const villanuevaCanada = ciudadUrbana("villanuevacanada");
    expect(villanuevaCanada?.etiqueta).toBe("Villanueva de la Cañada (Madrid)");
    expect(villanuevaCanada?.nombre).toBe("Villanueva de la Cañada");
    expect(zonaDeCiudad(villanuevaCanada!, "Casco Urbano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villanuevaCanada!, "Villafranca del Castillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villanuevaCanada!, "Guadamonte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villanuevaCanada!, "Villanueva de la Cañada")).toBeNull();
    expect(zonaDeCiudad(villanuevaCanada!, "Polígono Industrial Calle Navarra")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(villanuevaCanada!, "Polígono Industrial Calle Navarra")!)).toBe("Polígono Industrial Calle Navarra");
    expect(zonaDeCiudad(villanuevaCanada!, "Polígono Industrial Sector IV – La Pasada")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(villanuevaCanada!, "Polígono Industrial Sector IV – La Pasada")!)).toBe("Polígono Industrial Sector IV – La Pasada");
    const nombresVillanuevaCanada = villanuevaCanada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVillanuevaCanada).size).toBe(nombresVillanuevaCanada.length);
    expect(nombresVillanuevaCanada.filter((n) => villanuevaCanada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(6);
    expect(nombresVillanuevaCanada.filter((n) => villanuevaCanada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const villaviciosa = ciudadUrbana("villaviciosa");
    expect(villaviciosa?.etiqueta).toBe("Villaviciosa de Odón (Madrid)");
    expect(villaviciosa?.nombre).toBe("Villaviciosa de Odón");
    expect(zonaDeCiudad(villaviciosa!, "Campodón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "Castillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "Castillo de Villaviciosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "El Bosque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "El Bosque Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "El Bosque Bajo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "Señorío de Villaviciosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villaviciosa!, "Villaviciosa de Odón")).toBeNull();
    expect(zonaDeCiudad(villaviciosa!, "La Florida")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(villaviciosa!, "La Florida")!)).toBe("Polígono · La Florida");
    expect(zonaDeCiudad(villaviciosa!, "Pinares Llanos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villaviciosa!, "Quitapesares (Villapark)")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(villaviciosa!, "Quitapesares (Villapark)")!)).toBe("Polígono · Quitapesares (Villapark)");
    const nombresVillaviciosa = villaviciosa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVillaviciosa).size).toBe(nombresVillaviciosa.length);
    expect(nombresVillaviciosa.filter((n) => villaviciosa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresVillaviciosa.filter((n) => villaviciosa!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const coslada = ciudadUrbana("coslada");
    expect(coslada?.etiqueta).toBe("Coslada (Madrid)");
    expect(coslada?.nombre).toBe("Coslada");
    expect(zonaDeCiudad(coslada!, "Casco (Coslada Pueblo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Ciudad 70 (Ciudad San Pablo)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Ciudad San Pablo")).toBeNull();
    expect(zonaDeCiudad(coslada!, "La Espinilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Parque Blanco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Barrio del Jarama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Barrio del Jarama (nuevo desarrollo residencial)")).toBeNull();
    expect(zonaDeCiudad(coslada!, "Zona de La Rambla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Zona residencial del entorno del Hospital")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Zona de la Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Barrio de la Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coslada!, "Polígono Industrial de Coslada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Polígono Industrial Puerto Seco")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Polígono Industrial La Estación")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Zona Industrial de Coslada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Polígono Escofet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Centro de Transportes de Coslada (CTC)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "SEGRO Park Coslada III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "SEGRO Park Coslada II")).toBeNull();
    expect(zonaDeCiudad(coslada!, "Centro de Empresas de Base Tecnológica")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Centro de Excelencia Empresarial de Coslada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coslada!, "Polígono – Puerto Seco")).toBeNull();
    const nombresCoslada = coslada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCoslada).size).toBe(nombresCoslada.length);
    expect(nombresCoslada.filter((n) => coslada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresCoslada.filter((n) => coslada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(15);
    const majadahonda = ciudadUrbana("majadahonda");
    expect(majadahonda?.etiqueta).toBe("Majadahonda (Madrid)");
    expect(majadahonda?.nombre).toBe("Majadahonda");
    expect(zonaDeCiudad(majadahonda!, "El Carralero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(majadahonda!, "Los Satélites")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(majadahonda!, "Cabañas, Las")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(majadahonda!, "Hospital Puerta de Hierro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(majadahonda!, "Polígono Industrial Carralero")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(majadahonda!, "Paraje I+D")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(majadahonda!, "Polígono Satélites")).toBeNull();
    const nombresMaja = majadahonda!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMaja).size).toBe(nombresMaja.length);
    expect(nombresMaja.filter((n) => majadahonda!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(60);
    expect(nombresMaja.filter((n) => majadahonda!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const mejorada = ciudadUrbana("mejorada");
    expect(mejorada?.etiqueta).toBe("Mejorada del Campo (Madrid)");
    expect(mejorada?.nombre).toBe("Mejorada del Campo");
    expect(zonaDeCiudad(mejorada!, "El Trébol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mejorada!, "Las Acacias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mejorada!, "Los Ángeles")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mejorada!, "Mejorada del Campo")).toBeNull();
    expect(zonaDeCiudad(mejorada!, "Acacias")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(mejorada!, "Acacias")!)).toBe("Polígono · Acacias");
    expect(zonaDeCiudad(mejorada!, "Mejorada")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(mejorada!, "Mejorada")!)).toBe("Polígono · Mejorada");
    expect(zonaDeCiudad(mejorada!, "Camino Alto de Velilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mejorada!, "La Ladrillera Sur")?.tipo).toBe("poligono");
    const nombresMejorada = mejorada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMejorada).size).toBe(nombresMejorada.length);
    expect(nombresMejorada.filter((n) => mejorada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(12);
    expect(nombresMejorada.filter((n) => mejorada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const collado = ciudadUrbana("colladovillalba");
    expect(collado?.etiqueta).toBe("Collado Villalba (Madrid)");
    expect(collado?.nombre).toBe("Collado Villalba");
    expect(zonaDeCiudad(collado!, "Los Negrales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(collado!, "Los Llanos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(collado!, "Balconada, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(collado!, "Romacalderas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(collado!, "Polígono Industrial Los Llanos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(collado!, "Polígono Industrial Roma-Caldera")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(collado!, "Parque Empresarial Sierra Norte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(collado!, "Roma-Caldera")).toBeNull();
    const nombresCollado = collado!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCollado).size).toBe(nombresCollado.length);
    expect(nombresCollado.filter((n) => collado!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    expect(nombresCollado.filter((n) => collado!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const boadilla = ciudadUrbana("boadilla");
    expect(boadilla?.etiqueta).toBe("Boadilla del Monte (Madrid)");
    expect(boadilla?.nombre).toBe("Boadilla del Monte");
    expect(zonaDeCiudad(boadilla!, "El Encinar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(boadilla!, "Los Fresnos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(boadilla!, "Prado del Espino")).toBeNull();
    expect(zonaDeCiudad(boadilla!, "Ventorro del Cano")).toBeNull();
    expect(zonaDeCiudad(boadilla!, "Parque Empresarial Prado del Espino")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(boadilla!, "Ciudad Financiera del Banco Santander")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(boadilla!, "Sector Terciario 4.2")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(boadilla!, "Zona Empresarial Sur")?.tipo).toBe("poligono");
    const nombresBoadilla = boadilla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBoadilla).size).toBe(nombresBoadilla.length);
    expect(nombresBoadilla.filter((n) => boadilla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(24);
    expect(nombresBoadilla.filter((n) => boadilla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const aranjuez = ciudadUrbana("aranjuez");
    expect(aranjuez?.etiqueta).toBe("Aranjuez (Madrid)");
    expect(aranjuez?.nombre).toBe("Aranjuez");
    expect(zonaDeCiudad(aranjuez!, "Agfa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aranjuez!, "La Montaña (PAU de La Montaña)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aranjuez!, "Cortijo de San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aranjuez!, "Real Cortijo de San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aranjuez!, "Industrial AGFA")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aranjuez!, "Industrial Gonzalo Chacón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aranjuez!, "Polígono Industrial Gonzalo Chacón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aranjuez!, "Polígono Industrial del Automóvil")?.tipo).toBe("poligono");
    const nombresAranjuez = aranjuez!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAranjuez).size).toBe(nombresAranjuez.length);
    expect(nombresAranjuez.filter((n) => aranjuez!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(31);
    expect(nombresAranjuez.filter((n) => aranjuez!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const arganda = ciudadUrbana("arganda");
    expect(arganda?.etiqueta).toBe("Arganda del Rey (Madrid)");
    expect(arganda?.nombre).toBe("Arganda del Rey");
    expect(zonaDeCiudad(arganda!, "Área de Centralidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Colonia de los Almendros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "El Guijar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "La Campaña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Nuevo Guijar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Puerta de la Dehesa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Valdemaría")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "La Poveda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Los Villares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arganda!, "Cañal, El")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arganda!, "Polígono El Guijar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arganda!, "El Alquitón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arganda!, "José María Llanos")?.tipo).toBe("poligono");
    const nombresArganda = arganda!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArganda).size).toBe(nombresArganda.length);
    expect(nombresArganda.filter((n) => arganda!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresArganda.filter((n) => arganda!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(17);
    const colmenar = ciudadUrbana("colmenar");
    expect(colmenar?.etiqueta).toBe("Colmenar Viejo (Madrid)");
    expect(colmenar?.nombre).toBe("Colmenar Viejo");
    expect(zonaDeCiudad(colmenar!, "Arcos, Los")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(colmenar!, "Cerrillo, El")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(colmenar!, "Cristo del Perdón – La Magdalena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(colmenar!, "La Estación – El Rosario")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(colmenar!, "Santa Teresa de Ávila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(colmenar!, "Polígono Industrial Artesanos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(colmenar!, "Polígono Industrial La Mina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(colmenar!, "Polígono Industrial La Yedra")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(colmenar!, "Polígono Industrial Sur")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(colmenar!, "La Mina")).toBeNull();
    const nombresColmenar = colmenar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresColmenar).size).toBe(nombresColmenar.length);
    expect(nombresColmenar.filter((n) => colmenar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(31);
    expect(nombresColmenar.filter((n) => colmenar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const pinto = ciudadUrbana("pinto");
    expect(pinto?.etiqueta).toBe("Pinto (Madrid)");
    expect(pinto?.nombre).toBe("Pinto");
    expect(zonaDeCiudad(pinto!, "8 de Marzo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "Rábida, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "La Tenería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "La Tenería II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "La Cristina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "Las Cristinas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(pinto!, "Pinto-Estación")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pinto!, "La Estación")).toBeNull();
    expect(zonaDeCiudad(pinto!, "Área Empresarial Andalucía")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pinto!, "Industrial Norte (Sector 1)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(pinto!, "Parque Empresarial Las Aves")?.tipo).toBe("poligono");
    const nombresPinto = pinto!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPinto).size).toBe(nombresPinto.length);
    expect(nombresPinto.filter((n) => pinto!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(19);
    expect(nombresPinto.filter((n) => pinto!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const tresCantos = ciudadUrbana("trescantos");
    expect(tresCantos?.etiqueta).toBe("Tres Cantos (Madrid)");
    expect(tresCantos?.nombre).toBe("Tres Cantos");
    expect(zonaDeCiudad(tresCantos!, "Centro – Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Foresta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Forestal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Nuevo Tres Cantos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Soto de Viñuelas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Residencial El Pinar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tresCantos!, "Parque Empresarial Euronova")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tresCantos!, "Parque Empresarial UA-3 / UA-4")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tresCantos!, "Parque Tecnológico Nuevo Tres Cantos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tresCantos!, "Polígono Industrial de Tres Cantos (Zona Industrial Este)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tresCantos!, "Zona Industrial Oeste")?.tipo).toBe("poligono");
    const nombresTresCantos = tresCantos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTresCantos).size).toBe(nombresTresCantos.length);
    expect(nombresTresCantos.filter((n) => tresCantos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(18);
    expect(nombresTresCantos.filter((n) => tresCantos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const sanFernando = ciudadUrbana("sanfernando");
    expect(sanFernando?.etiqueta).toBe("San Fernando de Henares (Madrid)");
    expect(sanFernando?.nombre).toBe("San Fernando de Henares");
    expect(zonaDeCiudad(sanFernando!, "Barrio de la OTAN")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanFernando!, "Ciudad Parque Henares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanFernando!, "Parque Henares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanFernando!, "Zona del Hospital")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanFernando!, "El Barral (Parque Logístico)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanFernando!, "Las Fronteras")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanFernando!, "Parque Industrial SUP I-2")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanFernando!, "Parque Industrial SUE-5")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanFernando!, "Prologis Park San Fernando")?.tipo).toBe("poligono");
    const nombresSanFernando = sanFernando!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanFernando).size).toBe(nombresSanFernando.length);
    expect(nombresSanFernando.filter((n) => sanFernando!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresSanFernando.filter((n) => sanFernando!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(14);
    const sanMartinVega = ciudadUrbana("sanmartinvega");
    expect(sanMartinVega?.etiqueta).toBe("San Martín de la Vega (Madrid)");
    expect(sanMartinVega?.nombre).toBe("San Martín de la Vega");
    expect(zonaDeCiudad(sanMartinVega!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanMartinVega!, "El Quiñón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanMartinVega!, "Vallequillas Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanMartinVega!, "Vallequillas Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanMartinVega!, "El Pingarrón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanMartinVega!, "San Martín de la Vega")).toBeNull();
    expect(zonaDeCiudad(sanMartinVega!, "Aimayr (Almayr)")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(sanMartinVega!, "Aimayr (Almayr)")!)).toBe("Polígono · Aimayr (Almayr)");
    const nombresSanMartinVega = sanMartinVega!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanMartinVega).size).toBe(nombresSanMartinVega.length);
    expect(nombresSanMartinVega.filter((n) => sanMartinVega!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresSanMartinVega.filter((n) => sanMartinVega!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const arroyomolinos = ciudadUrbana("arroyomolinos");
    expect(arroyomolinos?.etiqueta).toBe("Arroyomolinos (Madrid)");
    expect(arroyomolinos?.nombre).toBe("Arroyomolinos");
    expect(zonaDeCiudad(arroyomolinos!, "Castañeras, Las")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Carrizos, Los")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Castillo, El")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Dehesa, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Encinar, El")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "El Bosque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Ciudad Jardín Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Ciudad Jardín Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arroyomolinos!, "Valdearenal Norte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arroyomolinos!, "Valdearenal Sur")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arroyomolinos!, "Valdefuentes")?.tipo).toBe("poligono");
    const nombresArroyomolinos = arroyomolinos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArroyomolinos).size).toBe(nombresArroyomolinos.length);
    expect(nombresArroyomolinos.filter((n) => arroyomolinos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresArroyomolinos.filter((n) => arroyomolinos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const galapagar = ciudadUrbana("galapagar");
    expect(galapagar?.etiqueta).toBe("Galapagar (Madrid)");
    expect(galapagar?.nombre).toBe("Galapagar");
    expect(zonaDeCiudad(galapagar!, "El Encinar – San Alberto Magno")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galapagar!, "La Navata")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galapagar!, "Galapagar Casco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galapagar!, "Nido del Águila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galapagar!, "Colonia de los Peregrinos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(galapagar!, "Centro de Negocios de Galapagar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(galapagar!, "Zona empresarial de La Navata")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(galapagar!, "Zona empresarial del casco urbano")?.tipo).toBe("poligono");
    const nombresGalapagar = galapagar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGalapagar).size).toBe(nombresGalapagar.length);
    expect(nombresGalapagar.filter((n) => galapagar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresGalapagar.filter((n) => galapagar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const navalcarnero = ciudadUrbana("navalcarnero");
    expect(navalcarnero?.etiqueta).toBe("Navalcarnero (Madrid)");
    expect(navalcarnero?.nombre).toBe("Navalcarnero");
    expect(zonaDeCiudad(navalcarnero!, "Calypo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(navalcarnero!, "La Dehesa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(navalcarnero!, "La Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(navalcarnero!, "San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(navalcarnero!, "Alparrache I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(navalcarnero!, "Alparrache II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(navalcarnero!, "Carril Toledano")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(navalcarnero!, "Mancigordo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(navalcarnero!, "Polígono San Isidro")?.tipo).toBe("poligono");
    const nombresNavalcarnero = navalcarnero!.zonas.map((z) => z.nombre);
    expect(new Set(nombresNavalcarnero).size).toBe(nombresNavalcarnero.length);
    expect(nombresNavalcarnero.filter((n) => navalcarnero!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresNavalcarnero.filter((n) => navalcarnero!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const sevilla = ciudadUrbana("sevilla");
    expect(sevilla?.etiqueta).toBe("Sevilla (Sevilla)");
    expect(sevilla?.nombre).toBe("Sevilla");
    expect(zonaDeCiudad(sevilla!, "Arenal, El")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Triana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Polígono Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Polígono Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Pino Montano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Barriada Pino Montano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "San Jerónimo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sevilla!, "Parque Industrial San Jerónimo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sevilla!, "Carretera Amarilla (PICA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sevilla!, "Parque Empresarial PICA")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sevilla!, "Zona de Actividades Logísticas (ZAL)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sevilla!, "PISA")).toBeNull();
    expect(zonaDeCiudad(sevilla!, "PIBO")).toBeNull();
    const nombresSevilla = sevilla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSevilla).size).toBe(nombresSevilla.length);
    expect(nombresSevilla.filter((n) => sevilla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(70);
    expect(nombresSevilla.filter((n) => sevilla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(16);
    const dosHermanas = ciudadUrbana("doshermanas");
    expect(dosHermanas?.etiqueta).toBe("Dos Hermanas (Sevilla)");
    expect(dosHermanas?.nombre).toBe("Dos Hermanas");
    expect(zonaDeCiudad(dosHermanas!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Barrio Centro")).toBeNull();
    expect(zonaDeCiudad(dosHermanas!, "Condequinto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Ibarburu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Fuente del Rey")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Huerta del Pilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Huerta del Pilar II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "La Jimena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "La Jimena II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(dosHermanas!, "Polígono Ibarburu")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(dosHermanas!, "Polígono Fuente del Rey")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(dosHermanas!, "Parque Empresarial La Isla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(dosHermanas!, "Zona Industrial Autovía I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(dosHermanas!, "Zona Industrial Autovía II")?.tipo).toBe("poligono");
    const nombresDosHermanas = dosHermanas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresDosHermanas).size).toBe(nombresDosHermanas.length);
    expect(nombresDosHermanas.filter((n) => dosHermanas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(87);
    expect(nombresDosHermanas.filter((n) => dosHermanas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(12);
    const alcalaGuadaira = ciudadUrbana("alcalaguadaira");
    expect(alcalaGuadaira?.etiqueta).toBe("Alcalá de Guadaíra (Sevilla)");
    expect(alcalaGuadaira?.nombre).toBe("Alcalá de Guadaíra");
    expect(zonaDeCiudad(alcalaGuadaira!, "Los Lirios")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcalaGuadaira!, "Las Lirios")).toBeNull();
    expect(zonaDeCiudad(alcalaGuadaira!, "El Castillo – San Miguel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcalaGuadaira!, "Barriada La Liebre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcalaGuadaira!, "Venta La Liebre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcalaGuadaira!, "Parque Empresarial Alcalá X")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcalaGuadaira!, "Polígono Industrial Alcalá X")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcalaGuadaira!, "Polígono Industrial La Liebre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcalaGuadaira!, "Polígono Industrial Venta La Liebre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcalaGuadaira!, "Parque Empresarial La Red Sur")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcalaGuadaira!, "Polígono Industrial La Red Sur")?.tipo).toBe("poligono");
    const nombresAlcalaGuadaira = alcalaGuadaira!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcalaGuadaira).size).toBe(nombresAlcalaGuadaira.length);
    expect(nombresAlcalaGuadaira.filter((n) => alcalaGuadaira!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(33);
    expect(nombresAlcalaGuadaira.filter((n) => alcalaGuadaira!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(36);
    const utrera = ciudadUrbana("utrera");
    expect(utrera?.etiqueta).toBe("Utrera (Sevilla)");
    expect(utrera?.nombre).toBe("Utrera");
    expect(zonaDeCiudad(utrera!, "Ibárrburu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(utrera!, "Ibarburu")).toBeNull();
    expect(zonaDeCiudad(utrera!, "Doña Jacinta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(utrera!, "Doña Jacinta Baja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(utrera!, "Arroyo del Búho")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(utrera!, "Carretera Amarilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(utrera!, "Innovatorno")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(utrera!, "Las Marías Bajas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(utrera!, "Orippo")?.tipo).toBe("poligono");
    const nombresUtrera = utrera!.zonas.map((z) => z.nombre);
    expect(new Set(nombresUtrera).size).toBe(nombresUtrera.length);
    expect(nombresUtrera.filter((n) => utrera!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(56);
    expect(nombresUtrera.filter((n) => utrera!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const mairena = ciudadUrbana("mairenaaljarafe");
    expect(mairena?.etiqueta).toBe("Mairena del Aljarafe (Sevilla)");
    expect(mairena?.nombre).toBe("Mairena del Aljarafe");
    expect(zonaDeCiudad(mairena!, "Simón Verde")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Pinar de Simón Verde")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Las Brisas I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Las Brisas II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Poniente Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Poniente Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mairena!, "Parque Industrial y de Servicios del Aljarafe (PISA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mairena!, "Polígono Industrial Hacienda Peralta")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mairena!, "PISA")).toBeNull();
    const nombresMairena = mairena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMairena).size).toBe(nombresMairena.length);
    expect(nombresMairena.filter((n) => mairena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(31);
    expect(nombresMairena.filter((n) => mairena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const rinconada = ciudadUrbana("larinconada");
    expect(rinconada?.etiqueta).toBe("La Rinconada (Sevilla)");
    expect(rinconada?.nombre).toBe("La Rinconada");
    expect(zonaDeCiudad(rinconada!, "La Rinconada (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rinconada!, "San José de la Rinconada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rinconada!, "El Gordillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rinconada!, "Polígono El Gordillo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "El Cáñamo I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "El Cáñamo II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "El Cáñamo III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "Aerópolis (Parque Tecnológico Aeroespacial de Andalucía)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "La Jarilla (Polígono Agroalimentario)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rinconada!, "Polígono 28 de Febrero")?.tipo).toBe("poligono");
    const nombresRinconada = rinconada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRinconada).size).toBe(nombresRinconada.length);
    expect(nombresRinconada.filter((n) => rinconada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(14);
    expect(nombresRinconada.filter((n) => rinconada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(14);
    const ecija = ciudadUrbana("ecija");
    expect(ecija?.etiqueta).toBe("Écija (Sevilla)");
    expect(ecija?.nombre).toBe("Écija");
    expect(zonaDeCiudad(ecija!, "Barriada El Limero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ecija!, "El Limero")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ecija!, "Isla Redonda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ecija!, "Isla Redonda-La Aceñuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ecija!, "Villanueva del Rey")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ecija!, "Polígono Villanueva del Rey")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ecija!, "Vía Augusta (Cuesta Blanca)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ecija!, "Astigi (Urbanización)")?.tipo).toBe("barrio");
    const nombresEcija = ecija!.zonas.map((z) => z.nombre);
    expect(new Set(nombresEcija).size).toBe(nombresEcija.length);
    expect(nombresEcija.filter((n) => ecija!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresEcija.filter((n) => ecija!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const palacios = ciudadUrbana("lospalacios");
    expect(palacios?.etiqueta).toBe("Los Palacios y Villafranca (Sevilla)");
    expect(palacios?.nombre).toBe("Los Palacios y Villafranca");
    expect(zonaDeCiudad(palacios!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palacios!, "Centro-Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palacios!, "El Trobal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palacios!, "Maribáñez")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palacios!, "Polígono El Trobal")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(palacios!, "Polígono Maribáñez")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(palacios!, "Palenquivir (Parque Logístico Empresarial)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(palacios!, "Los Chapatales")?.tipo).toBe("poligono");
    const nombresPalacios = palacios!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPalacios).size).toBe(nombresPalacios.length);
    expect(nombresPalacios.filter((n) => palacios!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresPalacios.filter((n) => palacios!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const coria = ciudadUrbana("coria");
    expect(coria?.etiqueta).toBe("Coria del Río (Sevilla)");
    expect(coria?.nombre).toBe("Coria del Río");
    expect(zonaDeCiudad(coria!, "Barriada de Cuatro Caminos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coria!, "Barrio del Guadalquivir")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coria!, "Urbanización Carramolos (Los Carramolos)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coria!, "Tixe")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coria!, "Polígono Industrial Coria")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coria!, "Polígono Industrial El Rocío")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coria!, "Polígono Industrial La Estrella")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coria!, "Polígono Industrial La Ladrillera")?.tipo).toBe("poligono");
    const nombresCoria = coria!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCoria).size).toBe(nombresCoria.length);
    expect(nombresCoria.filter((n) => coria!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresCoria.filter((n) => coria!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const carmona = ciudadUrbana("carmona");
    expect(carmona?.etiqueta).toBe("Carmona (Sevilla)");
    expect(carmona?.nombre).toBe("Carmona");
    expect(zonaDeCiudad(carmona!, "Guadajoz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carmona!, "La Barca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carmona!, "La Baronesa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carmona!, "Matallana (Virgen del Rocío)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carmona!, "Brenes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(carmona!, "Parque Logístico de Carmona")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(carmona!, "Parque Logístico e Industrial de Carmona")?.tipo).toBe("poligono");
    const nombresCarmona = carmona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCarmona).size).toBe(nombresCarmona.length);
    expect(nombresCarmona.filter((n) => carmona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(37);
    expect(nombresCarmona.filter((n) => carmona!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const malaga = ciudadUrbana("malaga");
    expect(malaga?.etiqueta).toBe("Málaga (Málaga)");
    expect(malaga?.nombre).toBe("Málaga");
    expect(zonaDeCiudad(malaga!, "El Viso")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(malaga!, "La Pelusa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(malaga!, "La Pelusilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(malaga!, "Dos Hermanas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(malaga!, "Churriana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(malaga!, "Polígono El Viso")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(malaga!, "Polígono La Pelusa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(malaga!, "Parque Empresarial El Viso")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(malaga!, "Parque Tecnológico de Andalucía (PTA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(malaga!, "Polígono de Cártama")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(malaga!, "Mercamálaga")?.tipo).toBe("poligono");
    const nombresMalaga = malaga!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMalaga).size).toBe(nombresMalaga.length);
    expect(nombresMalaga.filter((n) => malaga!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(181);
    expect(nombresMalaga.filter((n) => malaga!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(39);
    const marbella = ciudadUrbana("marbella");
    expect(marbella?.etiqueta).toBe("Marbella (Málaga)");
    expect(marbella?.nombre).toBe("Marbella");
    expect(zonaDeCiudad(marbella!, "Elviria")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "La Campana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Las Albarizas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Albarizas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Nueva Campana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "San Pedro Alcántara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Casco Antiguo de Marbella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Nueva Andalucía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Las Chapas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Bello Horizonte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Bello Horizonte I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Trapiche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "El Trapiche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marbella!, "Cancelada")).toBeNull();
    expect(zonaDeCiudad(marbella!, "Polígono Elviria")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(marbella!, "Polígono La Campana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(marbella!, "Polígono Las Albarizas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(marbella!, "Polígono Nueva Campana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(marbella!, "San Pedro de Alcántara")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(marbella!, "Costa del Sol")?.tipo).toBe("poligono");
    const nombresMarbella = marbella!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMarbella).size).toBe(nombresMarbella.length);
    expect(nombresMarbella.filter((n) => marbella!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(209);
    expect(nombresMarbella.filter((n) => marbella!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const mijas = ciudadUrbana("mijas");
    expect(mijas?.etiqueta).toBe("Mijas (Málaga)");
    expect(mijas?.nombre).toBe("Mijas");
    expect(zonaDeCiudad(mijas!, "Mijas Pueblo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Las Lagunas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "La Cala de Mijas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Alquería, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Alcaparra, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Entrerríos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "La Torre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "El Sierrezuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "La Sierrezuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Esparragales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Espartales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Los Espartales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Valtocado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Sitio de Valtocado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mijas!, "Polígono Entrerríos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "Polígono La Torre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "Camino de Campanales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "Carretera de Mijas-Fuengirola")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "La Vega")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "Los Perales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mijas!, "San Rafael")?.tipo).toBe("poligono");
    const nombresMijas = mijas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMijas).size).toBe(nombresMijas.length);
    expect(nombresMijas.filter((n) => mijas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(94);
    expect(nombresMijas.filter((n) => mijas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const velez = ciudadUrbana("velezmalaga");
    expect(velez?.etiqueta).toBe("Vélez-Málaga (Málaga)");
    expect(velez?.nombre).toBe("Vélez-Málaga");
    expect(zonaDeCiudad(velez!, "Torre del Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "Caleta de Vélez")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "Vélez-Málaga (Casco Histórico)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "Cajiz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "El Trapiche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "Triana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(velez!, "Arroyo de la Miel")).toBeNull();
    expect(zonaDeCiudad(velez!, "El Higueral")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "El Zamorano (Los Zamoranos)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "La Matita – El Olivarillo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "La Pañoleta – Campiñuela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "Parque Tecnoalimentario de Vélez-Málaga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "Polígono Industrial Cajiz")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(velez!, "Zona de Mercovélez")?.tipo).toBe("poligono");
    const nombresVelez = velez!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVelez).size).toBe(nombresVelez.length);
    expect(nombresVelez.filter((n) => velez!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(25);
    expect(nombresVelez.filter((n) => velez!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(12);
    const fuengirola = ciudadUrbana("fuengirola");
    expect(fuengirola?.etiqueta).toBe("Fuengirola (Málaga)");
    expect(fuengirola?.nombre).toBe("Fuengirola");
    expect(zonaDeCiudad(fuengirola!, "Los Boliches")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "El Higuerón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "Higuerón West")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "La Reserva del Higuerón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "Torreblanca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "Torreblanca del Sol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(fuengirola!, "Polígono Industrial La Morena")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuengirola!, "Polígono Industrial Las Salinas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuengirola!, "Polígono Industrial Los Campanales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuengirola!, "Polígono Industrial Rancho Hermoso")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(fuengirola!, "Polígono Industrial San Rafael")?.tipo).toBe("poligono");
    const nombresFuengirola = fuengirola!.zonas.map((z) => z.nombre);
    expect(new Set(nombresFuengirola).size).toBe(nombresFuengirola.length);
    expect(nombresFuengirola.filter((n) => fuengirola!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(28);
    expect(nombresFuengirola.filter((n) => fuengirola!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const estepona = ciudadUrbana("estepona");
    expect(estepona?.etiqueta).toBe("Estepona (Málaga)");
    expect(estepona?.nombre).toBe("Estepona");
    expect(zonaDeCiudad(estepona!, "Cancelada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "El Paraíso")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Paraíso-Barronal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Valle Romano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Valle Romano Golf")).toBeNull();
    expect(zonaDeCiudad(estepona!, "Vista África")).toBeNull();
    expect(zonaDeCiudad(estepona!, "Punta de la Doncella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Punta Doncella")).toBeNull();
    expect(zonaDeCiudad(estepona!, "Diana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Diana Park")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Altos de Calancha")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(estepona!, "Polígono Industrial José Martín Méndez")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(estepona!, "Polígono Industrial Llanos del Negro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(estepona!, "Polígono Industrial Ampliación de Llanos del Negro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(estepona!, "Polígono Industrial Llano del Negro")).toBeNull();
    expect(zonaDeCiudad(estepona!, "Zona de Servicios de Estepona")).toBeNull();
    const nombresEstepona = estepona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresEstepona).size).toBe(nombresEstepona.length);
    expect(nombresEstepona.filter((n) => estepona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(70);
    expect(nombresEstepona.filter((n) => estepona!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const benalmadena = ciudadUrbana("benalmadena");
    expect(benalmadena?.etiqueta).toBe("Benalmádena (Málaga)");
    expect(benalmadena?.nombre).toBe("Benalmádena");
    expect(zonaDeCiudad(benalmadena!, "Arroyo de la Miel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Benalmádena Pueblo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Benalmádena Costa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Capellanía (La)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "La Leala")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "El Tomillar Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Monte Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Montealto II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Reserva del Higuerón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benalmadena!, "Polígono Industrial Arroyo de la Miel")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(benalmadena!, "Polígono Industrial El Tomillar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(benalmadena!, "Polígono Industrial La Léala")?.tipo).toBe("poligono");
    const nombresBenalmadena = benalmadena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBenalmadena).size).toBe(nombresBenalmadena.length);
    expect(nombresBenalmadena.filter((n) => benalmadena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(49);
    expect(nombresBenalmadena.filter((n) => benalmadena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const cartama = ciudadUrbana("cartama");
    expect(cartama?.etiqueta).toBe("Cártama (Málaga)");
    expect(cartama?.nombre).toBe("Cártama");
    expect(zonaDeCiudad(cartama!, "Aljaima")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartama!, "Nueva Aljaima")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartama!, "Cártama Pueblo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartama!, "Cártama Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartama!, "Atalaya de Cártama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartama!, "Cártama")).toBeNull();
    expect(zonaDeCiudad(cartama!, "El Cerro")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(cartama!, "El Cerro")!)).toBe("Polígono · El Cerro");
    expect(zonaDeCiudad(cartama!, "Fahala")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(cartama!, "Fahala")!)).toBe("Polígono · Fahala");
    const nombresCartama = cartama!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCartama).size).toBe(nombresCartama.length);
    expect(nombresCartama.filter((n) => cartama!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresCartama.filter((n) => cartama!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const coin = ciudadUrbana("coin");
    expect(coin?.etiqueta).toBe("Coín (Málaga)");
    expect(coin?.nombre).toBe("Coín");
    expect(zonaDeCiudad(coin!, "Alberos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coin!, "Jardines del Guadalhorce")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coin!, "Viña Borrego")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(coin!, "Coín")).toBeNull();
    expect(zonaDeCiudad(coin!, "Cantarranas")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(coin!, "Cantarranas")!)).toBe("Polígono · Cantarranas");
    expect(zonaDeCiudad(coin!, "La Trocha")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(coin!, "Parque Empresarial Coín")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(coin!, "Parque Empresarial Coín")!)).toBe("Polígono · Parque Empresarial Coín");
    expect(zonaDeCiudad(coin!, "Río Cuevas")?.tipo).toBe("poligono");
    const nombresCoin = coin!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCoin).size).toBe(nombresCoin.length);
    expect(nombresCoin.filter((n) => coin!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(14);
    expect(nombresCoin.filter((n) => coin!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const torremolinos = ciudadUrbana("torremolinos");
    expect(torremolinos?.etiqueta).toBe("Torremolinos (Málaga)");
    expect(torremolinos?.nombre).toBe("Torremolinos");
    expect(zonaDeCiudad(torremolinos!, "El Pinillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "La Colina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Los Pinares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "La Carihuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Torremolinos Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Pinillo Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Pinillo Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torremolinos!, "Parque Empresarial El Pinillo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torremolinos!, "Polígono Industrial La Colina (zona productiva)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torremolinos!, "Zona Empresarial Los Pinares")?.tipo).toBe("poligono");
    const nombresTorremolinos = torremolinos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorremolinos).size).toBe(nombresTorremolinos.length);
    expect(nombresTorremolinos.filter((n) => torremolinos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(33);
    expect(nombresTorremolinos.filter((n) => torremolinos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const rincon = ciudadUrbana("rincondelavictoria");
    expect(rincon?.etiqueta).toBe("Rincón de la Victoria (Málaga)");
    expect(rincon?.nombre).toBe("Rincón de la Victoria");
    expect(zonaDeCiudad(rincon!, "Añoreta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Añoreta Golf - Paraíso del Sol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Cala del Moral (La)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Benagalbón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Cotomar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Rincón de la Victoria (Centro)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Jardines de la Factoria")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Paraisos del Golf")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(rincon!, "Área empresarial de Benagalbón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rincon!, "Área comercial de La Cala del Moral")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rincon!, "Área comercial de Rincón de la Victoria")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(rincon!, "Zona empresarial de Cotomar")?.tipo).toBe("poligono");
    const nombresRincon = rincon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRincon).size).toBe(nombresRincon.length);
    expect(nombresRincon.filter((n) => rincon!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(40);
    expect(nombresRincon.filter((n) => rincon!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const alhaurin = ciudadUrbana("alhaurindelatorre");
    expect(alhaurin?.etiqueta).toBe("Alhaurín de la Torre (Málaga)");
    expect(alhaurin?.nombre).toBe("Alhaurín de la Torre");
    expect(zonaDeCiudad(alhaurin!, "Capellanía (La)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Viñagrande")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Altos de Viñagrande")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "La Alquería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Torre Alquería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Torrealquería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Platero I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Platero II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurin!, "Polígono Industrial La Moraga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alhaurin!, "Polígono Industrial Las Américas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alhaurin!, "Polígono Industrial Laurotorre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alhaurin!, "Polígono Industrial Zamorilla")?.tipo).toBe("poligono");
    const nombresAlhaurin = alhaurin!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlhaurin).size).toBe(nombresAlhaurin.length);
    expect(nombresAlhaurin.filter((n) => alhaurin!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(47);
    expect(nombresAlhaurin.filter((n) => alhaurin!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const alhaurinGrande = ciudadUrbana("alhaurinelgrande");
    expect(alhaurinGrande?.etiqueta).toBe("Alhaurín el Grande (Málaga)");
    expect(alhaurinGrande?.nombre).toBe("Alhaurín el Grande");
    expect(zonaDeCiudad(alhaurinGrande!, "Alhaurín Golf")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurinGrande!, "Villafranco del Guadalhorce")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurinGrande!, "El Zángano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurinGrande!, "La Chíchara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alhaurinGrande!, "Alhaurín el Grande")).toBeNull();
    expect(zonaDeCiudad(alhaurinGrande!, "Los Pedregales")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(alhaurinGrande!, "Los Pedregales")!)).toBe("Polígono · Los Pedregales");
    expect(zonaDeCiudad(alhaurinGrande!, "La Rosa")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(alhaurinGrande!, "La Rosa")!)).toBe("Polígono · La Rosa");
    const nombresAlhaurinGrande = alhaurinGrande!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlhaurinGrande).size).toBe(nombresAlhaurinGrande.length);
    expect(nombresAlhaurinGrande.filter((n) => alhaurinGrande!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresAlhaurinGrande.filter((n) => alhaurinGrande!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const antequera = ciudadUrbana("antequera");
    expect(antequera?.etiqueta).toBe("Antequera (Málaga)");
    expect(antequera?.nombre).toBe("Antequera");
    expect(zonaDeCiudad(antequera!, "Bobadilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Bobadilla Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Villanueva de Cauche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Los Nogales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Los Llanos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Llanos de Antequera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Cañadas de Pareja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Barriada Ortiz Recio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Ensanche Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(antequera!, "Centro Logístico de Antequera (CLA / CLAA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(antequera!, "Parque Empresarial de Antequera (PEAN)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(antequera!, "Parque Empresarial Este")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(antequera!, "Parque Empresarial Oeste")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(antequera!, "Polígono Industrial Azucarera")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(antequera!, "Polígono Industrial de Antequera (PIA)")?.tipo).toBe("poligono");
    const nombresAntequera = antequera!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAntequera).size).toBe(nombresAntequera.length);
    expect(nombresAntequera.filter((n) => antequera!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(39);
    expect(nombresAntequera.filter((n) => antequera!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const ronda = ciudadUrbana("ronda");
    expect(ronda?.etiqueta).toBe("Ronda (Málaga)");
    expect(ronda?.nombre).toBe("Ronda");
    expect(zonaDeCiudad(ronda!, "Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "El Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "El Fuerte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "Los Prados")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "Casco Histórico (La Ciudad)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "La Cimada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "Montecorto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "Serrato")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ronda!, "Polígono Industrial El Fuerte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ronda!, "Polígono Industrial La Serranía")?.tipo).toBe("poligono");
    const nombresRonda = ronda!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRonda).size).toBe(nombresRonda.length);
    expect(nombresRonda.filter((n) => ronda!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresRonda.filter((n) => ronda!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const huelva = ciudadUrbana("huelva");
    expect(huelva?.etiqueta).toBe("Huelva (Huelva)");
    expect(huelva?.nombre).toBe("Huelva");
    expect(zonaDeCiudad(huelva!, "Polígono San Sebastián")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "San Sebastián")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Tartessos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Cardeñas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "El Polvorín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Balbueno")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Pinar de Balbueno")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Barrio Obrero (Reina Victoria)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huelva!, "Polígono Industrial Tartessos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huelva!, "Polígono Industrial Las Yucas-Cardeñas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huelva!, "Polígono Industrial Marismas del Polvorín")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huelva!, "Huelva Empresarial")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huelva!, "Vaciadero Norte")?.tipo).toBe("poligono");
    const nombresHuelva = huelva!.zonas.map((z) => z.nombre);
    expect(new Set(nombresHuelva).size).toBe(nombresHuelva.length);
    expect(nombresHuelva.filter((n) => huelva!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(54);
    expect(nombresHuelva.filter((n) => huelva!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(22);
    const almonte = ciudadUrbana("almonte");
    expect(almonte?.etiqueta).toBe("Almonte (Huelva)");
    expect(almonte?.nombre).toBe("Almonte");
    expect(zonaDeCiudad(almonte!, "Almonte (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almonte!, "Cabezudos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almonte!, "El Rocío")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almonte!, "Matalascañas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almonte!, "Almonte")).toBeNull();
    expect(zonaDeCiudad(almonte!, "Ballestares")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(almonte!, "Ballestares")!)).toBe("Polígono · Ballestares");
    expect(zonaDeCiudad(almonte!, "Camino Alto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almonte!, "El Tomillar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almonte!, "Matalagrana")?.tipo).toBe("poligono");
    const nombresAlmonte = almonte!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlmonte).size).toBe(nombresAlmonte.length);
    expect(nombresAlmonte.filter((n) => almonte!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(4);
    expect(nombresAlmonte.filter((n) => almonte!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const almeria = ciudadUrbana("almeria");
    expect(almeria?.etiqueta).toBe("Almería (Almería)");
    expect(almeria?.nombre).toBe("Almería");
    expect(zonaDeCiudad(almeria!, "El Puche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almeria!, "Cabo de Gata")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almeria!, "El Toyo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almeria!, "Zapillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almeria!, "500 Viviendas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almeria!, "Polígono El Puche")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almeria!, "Parque Científico-Tecnológico de Almería (PITA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almeria!, "Sector 20 (SEPES)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almeria!, "Avenida de Monserrat")?.tipo).toBe("poligono");
    const nombresAlmeria = almeria!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlmeria).size).toBe(nombresAlmeria.length);
    expect(nombresAlmeria.filter((n) => almeria!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(47);
    expect(nombresAlmeria.filter((n) => almeria!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const roquetas = ciudadUrbana("roquetas");
    expect(roquetas?.etiqueta).toBe("Roquetas de Mar (Almería)");
    expect(roquetas?.nombre).toBe("Roquetas de Mar");
    expect(zonaDeCiudad(roquetas!, "Aguadulce")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Aguadulce Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Aguadulce Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Cortijos de Marín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "La Algaida")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "El Puerto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "El Puerto - La Romanilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "La Romanilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Las Salinas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Las Salinas de San Rafael")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Urbanización de Roquetas de Mar (La Urba)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Villa África")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(roquetas!, "Polígono Industrial Cortijos de Marín")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(roquetas!, "Polígono Industrial Gran Plaza")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(roquetas!, "Polígono Industrial La Algaida")?.tipo).toBe("poligono");
    const nombresRoquetas = roquetas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRoquetas).size).toBe(nombresRoquetas.length);
    expect(nombresRoquetas.filter((n) => roquetas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    expect(nombresRoquetas.filter((n) => roquetas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const elejido = ciudadUrbana("elejido");
    expect(elejido?.etiqueta).toBe("El Ejido (Almería)");
    expect(elejido?.nombre).toBe("El Ejido");
    expect(zonaDeCiudad(elejido!, "Balerma")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "La Redonda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Las Norias de Daza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Almerimar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Almerimar Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Almerimar Playa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Ejido Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Ejido Norte Residencial")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Paraíso Al Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Paraíso Al Mar Residencial")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Santa María del Águila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elejido!, "Polígono Industrial Balerma")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elejido!, "Polígono Industrial La Redonda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elejido!, "Polígono Industrial Las Norias")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elejido!, "Polígono Industrial Puesto Rubio (Las Norias)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elejido!, "Polígono Industrial Carretera N-340")?.tipo).toBe("poligono");
    const nombresElejido = elejido!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElejido).size).toBe(nombresElejido.length);
    expect(nombresElejido.filter((n) => elejido!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(24);
    expect(nombresElejido.filter((n) => elejido!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const nijar = ciudadUrbana("nijar");
    expect(nijar?.etiqueta).toBe("Níjar (Almería)");
    expect(nijar?.nombre).toBe("Níjar");
    expect(zonaDeCiudad(nijar!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "San José")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Las Negras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Rodalquilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Agua Amarga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Saladar y Leche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Las Norias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(nijar!, "Área Logística de Níjar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(nijar!, "Parque Industrial Balsaseca")?.tipo).toBe("poligono");
    const nombresNijar = nijar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresNijar).size).toBe(nombresNijar.length);
    expect(nombresNijar.filter((n) => nijar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(37);
    expect(nombresNijar.filter((n) => nijar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const lucena = ciudadUrbana("lucena");
    expect(lucena?.etiqueta).toBe("Lucena (Córdoba)");
    expect(lucena?.nombre).toBe("Lucena");
    expect(zonaDeCiudad(lucena!, "Barrio de Araceli")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lucena!, "Las Navas del Selpillar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lucena!, "La Torca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lucena!, "Los Polvillares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lucena!, "El Zarpazo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lucena!, "Parque Empresarial Príncipe Felipe")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lucena!, "Polígono Industrial La Torca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lucena!, "Polígono Industrial Los Polvillares")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lucena!, "Polígono Industrial Camino de la Torca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lucena!, "Araceli")).toBeNull();
    const nombresLucena = lucena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLucena).size).toBe(nombresLucena.length);
    expect(nombresLucena.filter((n) => lucena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresLucena.filter((n) => lucena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(16);
    const motril = ciudadUrbana("motril");
    expect(motril?.etiqueta).toBe("Motril (Granada)");
    expect(motril?.nombre).toBe("Motril");
    expect(zonaDeCiudad(motril!, "Aguas del Hospital-La Matraquilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "Las Angustias-Las Monjas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "El Pilar-Manuel Peña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "San Antonio-Calle Ancha")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "Puerto-Varadero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "Las Explanadas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "El Vadillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "Zona Comercial de La Puchilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(motril!, "Polígono Industrial El Vadillo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(motril!, "Polígono Industrial Alborán")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(motril!, "Polígono Industrial Las Algaidas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(motril!, "Zona de Actividades Logísticas del Puerto de Motril (ZAL)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(motril!, "Las Angustias")).toBeNull();
    expect(zonaDeCiudad(motril!, "Las Monjas")).toBeNull();
    expect(zonaDeCiudad(motril!, "Varadero")).toBeNull();
    expect(zonaDeCiudad(motril!, "San Antonio-Gale Alta")).toBeNull();
    expect(zonaDeCiudad(motril!, "Área Industrial El Vadillo")).toBeNull();
    expect(zonaDeCiudad(motril!, "Motril Este")).toBeNull();
    const nombresMotril = motril!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMotril).size).toBe(nombresMotril.length);
    expect(nombresMotril.filter((n) => motril!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresMotril.filter((n) => motril!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const almunecar = ciudadUrbana("almunecar");
    expect(almunecar?.etiqueta).toBe("Almuñécar (Granada)");
    expect(almunecar?.nombre).toBe("Almuñécar");
    expect(zonaDeCiudad(almunecar!, "Almuñécar centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almunecar!, "La Herradura")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almunecar!, "La Paloma")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almunecar!, "Las Palomas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almunecar!, "Taramay")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almunecar!, "Almuñécar")).toBeNull();
    expect(zonaDeCiudad(almunecar!, "Polígono · La Paloma")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(almunecar!, "Polígono · La Paloma")!)).toBe("Polígono · La Paloma");
    expect(zonaDeCiudad(almunecar!, "Polígono Industrial Taramay")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(almunecar!, "Polígono Industrial Taramay")!)).toBe("Polígono Industrial Taramay");
    const nombresAlmunecar = almunecar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlmunecar).size).toBe(nombresAlmunecar.length);
    expect(nombresAlmunecar.filter((n) => almunecar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(24);
    expect(nombresAlmunecar.filter((n) => almunecar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const jaen = ciudadUrbana("jaen");
    expect(jaen?.etiqueta).toBe("Jaén (Jaén)");
    expect(jaen?.nombre).toBe("Jaén");
    expect(zonaDeCiudad(jaen!, "Egido de Belén")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jaen!, "Peñamefécit")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jaen!, "San Vicente de Paúl")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jaen!, "Polígono del Valle")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jaen!, "Nuevo Mundo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jaen!, "Parque Empresarial Nuevo Jaén")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(jaen!, "Polígono Industrial del Valle")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(jaen!, "Polígono Industrial Quiebracántaros")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(jaen!, "Valle")).toBeNull();
    const nombresJaen = jaen!.zonas.map((z) => z.nombre);
    expect(new Set(nombresJaen).size).toBe(nombresJaen.length);
    expect(nombresJaen.filter((n) => jaen!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(50);
    expect(nombresJaen.filter((n) => jaen!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(10);
    const granada = ciudadUrbana("granada");
    expect(granada?.etiqueta).toBe("Granada (Granada)");
    expect(granada?.nombre).toBe("Granada");
    expect(zonaDeCiudad(granada!, "Albaicín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granada!, "Angustias – Chana – Encina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granada!, "Zaidín – Vergeles")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granada!, "Cartuja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granada!, "Polígono Cartuja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granada!, "Almanjáyar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granada!, "El Florío")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granada!, "Sierra Elvira")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(granada!, "Castaño-Mirasierra")).toBeNull();
    const nombresGranada = granada!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGranada).size).toBe(nombresGranada.length);
    expect(nombresGranada.filter((n) => granada!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresGranada.filter((n) => granada!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const linares = ciudadUrbana("linares");
    expect(linares?.etiqueta).toBe("Linares (Jaén)");
    expect(linares?.nombre).toBe("Linares");
    expect(zonaDeCiudad(linares!, "Arrayanes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "Barriada de los Países Europeos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "Camino de Úbeda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "La Zarzuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "Pozico Don Ramón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "Urbanización Puerta de Castro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(linares!, "Parque Científico Tecnológico del Transporte Santana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(linares!, "Polígono Agroindustrial Fuente Piedra")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(linares!, "Polígono Industrial La Zarzuela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(linares!, "Polígono Industrial Los Rubiales II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(linares!, "Polígono Industrial Carretera de Jabalquinto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(linares!, "Zarzuela")).toBeNull();
    const nombresLinares = linares!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLinares).size).toBe(nombresLinares.length);
    expect(nombresLinares.filter((n) => linares!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(29);
    expect(nombresLinares.filter((n) => linares!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const andujar = ciudadUrbana("andujar");
    expect(andujar?.etiqueta).toBe("Andújar (Jaén)");
    expect(andujar?.nombre).toBe("Andújar");
    expect(zonaDeCiudad(andujar!, "Barrio de la Paz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "Barrio Montañés")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "San Eufrasio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "Sector San Eufrasio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "Sector Sierra de Andújar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "Zona de la Piscina Cubierta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(andujar!, "Parque Empresarial Europa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(andujar!, "Parque Comercial y Empresarial Vegas de Triana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(andujar!, "Polígono Industrial Ave María")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(andujar!, "Polígono Industrial Santa Úrsula")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(andujar!, "La Paz")).toBeNull();
    const nombresAndujar = andujar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAndujar).size).toBe(nombresAndujar.length);
    expect(nombresAndujar.filter((n) => andujar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(30);
    expect(nombresAndujar.filter((n) => andujar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(12);
    const ubeda = ciudadUrbana("ubeda");
    expect(ubeda?.etiqueta).toBe("Úbeda (Jaén)");
    expect(ubeda?.nombre).toBe("Úbeda");
    expect(zonaDeCiudad(ubeda!, "Ávila Rojas-El Comendador")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Barrio de San Pedro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Barrio de San Pedro Nuevo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Urbanización Huertañalda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Solana de Torralba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Santa Eulalia (Santolaya)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Donadío")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Veracruz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ubeda!, "Polígono Agrícola Huertañalda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ubeda!, "Polígono Agrícola La Unión")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ubeda!, "Polígono Industrial Las Naves (Solana de Torralba)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ubeda!, "Huertañalda")).toBeNull();
    const nombresUbeda = ubeda!.zonas.map((z) => z.nombre);
    expect(new Set(nombresUbeda).size).toBe(nombresUbeda.length);
    expect(nombresUbeda.filter((n) => ubeda!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(37);
    expect(nombresUbeda.filter((n) => ubeda!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const cordoba = ciudadUrbana("cordoba");
    expect(cordoba?.etiqueta).toBe("Córdoba (Córdoba)");
    expect(cordoba?.nombre).toBe("Córdoba");
    expect(zonaDeCiudad(cordoba!, "Alcolea")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "Campo de la Merced-Molinos Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "El Salvador y la Compañía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "Polígono de Poniente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "Polígono de la Fuensanta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "Viñuela-Rescatado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cordoba!, "Área Logística de Córdoba")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cordoba!, "Parque Científico-Tecnológico de Córdoba (Rabanales 21)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cordoba!, "Polígono Industrial de Poniente")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cordoba!, "Polígono Industrial Amargacena")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cordoba!, "Poniente")).toBeNull();
    const nombresCordoba = cordoba!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCordoba).size).toBe(nombresCordoba.length);
    expect(nombresCordoba.filter((n) => cordoba!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(65);
    expect(nombresCordoba.filter((n) => cordoba!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const alicante = ciudadUrbana("alicante");
    expect(alicante?.etiqueta).toBe("Alicante (Alicante)");
    expect(alicante?.nombre).toBe("Alicante");
    expect(zonaDeCiudad(alicante!, "Albufereta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Monnegre-Cabeçó d'Or")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Babel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Polígono Babel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Rabasa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Pla de la Vallonga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Polígono San Blas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "San Nicolás de Bari")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Lo Morant-San Nicolás de Bari")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Vistahermosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alicante!, "Área Industrial Aguamarga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Zona Industrial de Agua Amarga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Polígono Industrial de Babel")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Polígono Industrial Rabasa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Polígono Industrial Pla de la Vallonga")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Polígono Industrial de San Blas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alicante!, "Agua Amarga")).toBeNull();
    const nombresAlicante = alicante!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlicante).size).toBe(nombresAlicante.length);
    expect(nombresAlicante.filter((n) => alicante!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(62);
    expect(nombresAlicante.filter((n) => alicante!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const elche = ciudadUrbana("elche");
    expect(elche?.etiqueta).toBe("Elche (Alicante)");
    expect(elche?.nombre).toBe("Elche");
    expect(zonaDeCiudad(elche!, "Altabix")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Altabix Nuevo-Ciudad Deportiva")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "La Galia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Carrús")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Carrús Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Carrús Oeste")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "San Antón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Sant Antoni")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "L'Algeps-Sagrada Familia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Peña de las Águilas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Saladas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Vallongas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elche!, "Área Industrial de Carrús")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Área Industrial de Altabix")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Área Industrial de l'Aljub")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Polígono Industrial de Altabix")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Polígono Industrial de Carrús")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Polígono Industrial de Las Saladas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Polígono Industrial de Peña de las Águilas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elche!, "Aljub")).toBeNull();
    const nombresElche = elche!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElche).size).toBe(nombresElche.length);
    expect(nombresElche.filter((n) => elche!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(66);
    expect(nombresElche.filter((n) => elche!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(14);
    const torrevieja = ciudadUrbana("torrevieja");
    expect(torrevieja?.etiqueta).toBe("Torrevieja (Alicante)");
    expect(torrevieja?.nombre).toBe("Torrevieja");
    expect(zonaDeCiudad(torrevieja!, "Aguas Nuevas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Doña Inés")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "El Acequión")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Playa del Acequión")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "La Hoya")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "La Torreta I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "La Torreta II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "La Torreta III")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Los Náufragos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Playa de los Náufragos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Villasol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrevieja!, "Polígono Industrial Casa Grande")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Polígono Industrial Casa Grande II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Polígono Industrial La Hoya")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Polígono Industrial Salinas de Torrevieja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Zona Industrial Salinas de Torrevieja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Zona Comercial Habaneras")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrevieja!, "Acequión")).toBeNull();
    const nombresTorrevieja = torrevieja!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorrevieja).size).toBe(nombresTorrevieja.length);
    expect(nombresTorrevieja.filter((n) => torrevieja!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(61);
    expect(nombresTorrevieja.filter((n) => torrevieja!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const orihuela = ciudadUrbana("orihuela");
    expect(orihuela?.etiqueta).toBe("Orihuela (Alicante)");
    expect(orihuela?.nombre).toBe("Orihuela");
    expect(zonaDeCiudad(orihuela!, "Barrio de las Espeñetas-San Francisco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "El Escorratel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "La Murada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Aguamarina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Campoamor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Dehesa de Campoamor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Lomas de Campoamor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "La Zenia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "La Zenia II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Playa Flamenca I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Playa Flamenca II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Villa Rosa-La Ciñuelica")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Vistabella Golf")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(orihuela!, "Polígono Industrial Puente Alto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(orihuela!, "Zona industrial de El Escorratel (área de actividad vinculada a Puente Alto)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(orihuela!, "Polígono Industrial de La Murada")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(orihuela!, "Zona Industrial junto al sistema ferroviario de Orihuela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(orihuela!, "Polígono Industrial de El Escorratel")).toBeNull();
    const nombresOrihuela = orihuela!.zonas.map((z) => z.nombre);
    expect(new Set(nombresOrihuela).size).toBe(nombresOrihuela.length);
    expect(nombresOrihuela.filter((n) => orihuela!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(80);
    expect(nombresOrihuela.filter((n) => orihuela!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const benidorm = ciudadUrbana("benidorm");
    expect(benidorm?.etiqueta).toBe("Benidorm (Alicante)");
    expect(benidorm?.nombre).toBe("Benidorm");
    expect(zonaDeCiudad(benidorm!, "Armanello")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "El Rincón de Loix")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Racó de l'Oix")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Mont Benidorm")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Urbanización Mont Benidorm")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "La Huerta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "L'Horta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Levante")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Ensanche Levante")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Zona Playa de Levante")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Poniente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Urbanización Playa de Poniente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Benidorm Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Zona Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Zona Puerto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(benidorm!, "Área industrial y comercial PP 3/1")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(benidorm!, "Polígono Industrial PP 3/1 «Industrial»")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(benidorm!, "Agenda Urbana Benidorm+2")).toBeNull();
    const nombresBenidorm = benidorm!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBenidorm).size).toBe(nombresBenidorm.length);
    expect(nombresBenidorm.filter((n) => benidorm!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(34);
    expect(nombresBenidorm.filter((n) => benidorm!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const alcoy = ciudadUrbana("alcoy");
    expect(alcoy?.etiqueta).toBe("Alcoy (Alicante)");
    expect(alcoy?.nombre).toBe("Alcoy");
    expect(zonaDeCiudad(alcoy!, "Batoi")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Baradello Gelat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Baradello de Moya")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "El Estepar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Sol i Camp")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Cases del Salt")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Sargento")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcoy!, "Cotes Altes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcoy!, "Cotes Baixes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcoy!, "El Clérigo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcoy!, "Santiago Payá-Sant Benet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcoy!, "Ayuntamiento de Alcoy+4")).toBeNull();
    const nombresAlcoy = alcoy!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcoy).size).toBe(nombresAlcoy.length);
    expect(nombresAlcoy.filter((n) => alcoy!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(14);
    expect(nombresAlcoy.filter((n) => alcoy!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const raspeig = ciudadUrbana("sanvicentedelraspeig");
    expect(raspeig?.etiqueta).toBe("San Vicente del Raspeig (Alicante)");
    expect(raspeig?.nombre).toBe("San Vicente del Raspeig");
    expect(zonaDeCiudad(raspeig!, "Alcalde Felipe Mallol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Barrio de Santa Isabel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Colonia de Santa Isabel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "L'Advocat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Pla Contxeta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Pla Olivera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Ras-Pas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Zona Universidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(raspeig!, "Polígono Industrial Canastell")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(raspeig!, "Polígono Industrial Inmediaciones")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(raspeig!, "Polígono Industrial Torregroses")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(raspeig!, "SEFYCU 5108665+4")).toBeNull();
    const nombresRaspeig = raspeig!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRaspeig).size).toBe(nombresRaspeig.length);
    expect(nombresRaspeig.filter((n) => raspeig!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    expect(nombresRaspeig.filter((n) => raspeig!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const elda = ciudadUrbana("elda");
    expect(elda?.etiqueta).toBe("Elda (Alicante)");
    expect(elda?.nombre).toBe("Elda");
    expect(zonaDeCiudad(elda!, "Agualejas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Las Aguarejas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Almafrá")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "La Fraternidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Nueva Fraternidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "La Torreta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Las 300")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Numancia-Tenerías")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Zona Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elda!, "Polígono Industrial Campo Alto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elda!, "Polígono Industrial Finca Lacy")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elda!, "Polígono Industrial Finca Lacy, segunda fase")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elda!, "Polígono Industrial La Torreta-Río")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elda!, "elda.es+3")).toBeNull();
    const nombresElda = elda!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElda).size).toBe(nombresElda.length);
    expect(nombresElda.filter((n) => elda!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(28);
    expect(nombresElda.filter((n) => elda!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const denia = ciudadUrbana("denia");
    expect(denia?.etiqueta).toBe("Dénia (Alicante)");
    expect(denia?.nombre).toBe("Dénia");
    expect(zonaDeCiudad(denia!, "Baix la Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Baix la Mar-Darrere del Castell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Darrere del Castell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Jesús Pobre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "La Pedrera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "La Jara (La Xara)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "La Xara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Les Marines")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Les Marines Nord")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Les Marines Sud")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Las Marinas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Centro-Port")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Port-Centre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "L'Estanyó")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Santa Llúcia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(denia!, "Polígono Industrial Les Madrigueres-Juyarco")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(denia!, "Polígono Industrial de Dénia (CV-725)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(denia!, "Área Industrial Madrigueres Sud")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(denia!, "Área Industrial Madrigueres Nord")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(denia!, "policia.denia.es+4")).toBeNull();
    const nombresDenia = denia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresDenia).size).toBe(nombresDenia.length);
    expect(nombresDenia.filter((n) => denia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(39);
    expect(nombresDenia.filter((n) => denia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const santaPola = ciudadUrbana("santapola");
    expect(santaPola?.etiqueta).toBe("Santa Pola (Alicante)");
    expect(santaPola?.nombre).toBe("Santa Pola");
    expect(zonaDeCiudad(santaPola!, "Gran Alacant")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Tamarit")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Playa Tamarit")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Varadero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Ensanche Varadero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Zona de Levante")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Ensanche de Levante")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Zona de Poniente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Ensanche de Poniente")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Paseo Santiago Bernabéu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Els Siprerets")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPola!, "Polígono Industrial IN-2")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santaPola!, "Polígono Industrial de Santa Pola")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santaPola!, "Zona Industrial Urbana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santaPola!, "Zona Industrial de la carretera de Elche")?.tipo).toBe("poligono");
    const nombresSantaPola = santaPola!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaPola).size).toBe(nombresSantaPola.length);
    expect(nombresSantaPola.filter((n) => santaPola!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(28);
    expect(nombresSantaPola.filter((n) => santaPola!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const villajoyosa = ciudadUrbana("villajoyosa");
    expect(villajoyosa?.etiqueta).toBe("Villajoyosa (Alicante)");
    expect(villajoyosa?.nombre).toBe("Villajoyosa");
    expect(zonaDeCiudad(villajoyosa!, "Almadrava")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "El Paradís")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Urbanización Villajoyosa Paradís")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "El Torres")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Cala Torres")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Torres I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Torres II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "La Malladeta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Urbanización Mirador de la Malladeta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Poble Nou")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Racó de Conill")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Urbanización Azaleas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villajoyosa!, "Área Industrial de la Avenida de Finestrat")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Área Industrial El Torres")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Parc Empresarial El Torres")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Área Industrial Poble Nou-Camino Viejo de Valencia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Polígono Industrial PP-33 Bulevar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Zona Industrial de la N-332")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villajoyosa!, "Entidades Locales+4")).toBeNull();
    const nombresVillajoyosa = villajoyosa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVillajoyosa).size).toBe(nombresVillajoyosa.length);
    expect(nombresVillajoyosa.filter((n) => villajoyosa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(36);
    expect(nombresVillajoyosa.filter((n) => villajoyosa!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const villena = ciudadUrbana("villena");
    expect(villena?.etiqueta).toBe("Villena (Alicante)");
    expect(villena?.nombre).toBe("Villena");
    expect(zonaDeCiudad(villena!, "Barrio de la Música")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Barrio de las Morerías")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Barrio del Mercado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Zona del Mercado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Casas de Cabanes y Las Fuentes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Casas de Jordán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "El Morrón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "San Bernabé")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Santa Eulalia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(villena!, "Parque Empresarial Bulilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villena!, "Polígono Industrial El Rubial I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villena!, "Polígono Industrial El Rubial II-Casa del Padre")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villena!, "Polígono Industrial La Condomina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(villena!, "Zona de Servicios de la Autovía A-31")?.tipo).toBe("poligono");
    const nombresVillena = villena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVillena).size).toBe(nombresVillena.length);
    expect(nombresVillena.filter((n) => villena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(33);
    expect(nombresVillena.filter((n) => villena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const petrer = ciudadUrbana("petrer");
    expect(petrer?.etiqueta).toBe("Petrer (Alicante)");
    expect(petrer?.nombre).toBe("Petrer");
    expect(zonaDeCiudad(petrer!, "Almafrà")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Almafrà Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Barrio de La Frontera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "La Frontera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "La Loma Badá")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Lloma Bada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Barrio de San Rafael")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Parque San Rafael")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Salinetas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Guirney")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Médico Luis Sempere")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Coves del Riu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(petrer!, "Polígono Industrial Acceso a Salinetas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(petrer!, "Polígono Industrial Salinetas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(petrer!, "Polígono Industrial Guirney-San Rafael")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(petrer!, "Polígono Industrial de Balsa del Moro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(petrer!, "Polígono Industrial de Barchell")?.tipo).toBe("poligono");
    const nombresPetrer = petrer!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPetrer).size).toBe(nombresPetrer.length);
    expect(nombresPetrer.filter((n) => petrer!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(33);
    expect(nombresPetrer.filter((n) => petrer!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const elcampello = ciudadUrbana("elcampello");
    expect(elcampello?.etiqueta).toBe("El Campello (Alicante)");
    expect(elcampello?.nombre).toBe("El Campello");
    expect(zonaDeCiudad(elcampello!, "Almadraba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "La Almadraba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Bonalba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Bonalba Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Bonalba Baja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Coveta Fumà")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "La Coveta Fumada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Muchavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Urbanización Mutxavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "San Ramón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "El Mesell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Amerador (L'Amerador)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Banyets (Els Banyets)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Cala d'Or")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elcampello!, "Polígono Industrial El Pla del Mesell")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elcampello!, "Polígono Industrial San Ramón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elcampello!, "Polígono Industrial Sector L-3")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(elcampello!, "Puerto Pesquero de El Campello")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Puerto Pesquero de El Campello", tipo: "poligono" })).toBe(
      "Polígono · Puerto Pesquero de El Campello",
    );
    const nombresElCampello = elcampello!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElCampello).size).toBe(nombresElCampello.length);
    expect(nombresElCampello.filter((n) => elcampello!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(42);
    expect(nombresElCampello.filter((n) => elcampello!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const crevillent = ciudadUrbana("crevillent");
    expect(crevillent?.etiqueta).toBe("Crevillent (Alicante)");
    expect(crevillent?.nombre).toBe("Crevillent");
    expect(zonaDeCiudad(crevillent!, "Barrio de la Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(crevillent!, "I-4 (La Estación)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(crevillent!, "La Morería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(crevillent!, "Núcleo Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(crevillent!, "Vila Vella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(crevillent!, "Industrial Este")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(crevillent!, "Industrial Oeste")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(crevillent!, "El Boch (I-6 / I-7)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(crevillent!, "I-1, I-2 e I-3")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(crevillent!, "La Cerámica (Cerámica de la Asunción)")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Cachapets", tipo: "poligono" })).toBe("Polígono · Cachapets");
    expect(etiquetaZona({ nombre: "La Cerámica (Cerámica de la Asunción)", tipo: "poligono" })).toBe(
      "Polígono · La Cerámica (Cerámica de la Asunción)",
    );
    const nombresCrevillent = crevillent!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCrevillent).size).toBe(nombresCrevillent.length);
    expect(nombresCrevillent.filter((n) => crevillent!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresCrevillent.filter((n) => crevillent!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const javea = ciudadUrbana("javea");
    expect(javea?.etiqueta).toBe("Jávea (Xàbia) (Alicante)");
    expect(javea?.nombre).toBe("Jávea (Xàbia)");
    expect(zonaDeCiudad(javea!, "Cala del Portitxol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "El Portichol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Portitxol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Cala Granadella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Granadella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Costa Nova")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Costa Nova Panorama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Cansalades")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Puerto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Monte Jávéa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Xàbia Histórica")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(javea!, "Polígono Industrial Catarrojes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(javea!, "Polígono Industrial de la Carretera de Gata")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(javea!, "Zona Empresarial de Les Cansalades")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(javea!, "Zona Comercial y Empresarial del Arenal")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(javea!, "Zona Comercial y Empresarial del Puerto")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Zona Empresarial de Les Cansalades", tipo: "poligono" })).toBe(
      "Polígono · Zona Empresarial de Les Cansalades",
    );
    const nombresJavea = javea!.zonas.map((z) => z.nombre);
    expect(new Set(nombresJavea).size).toBe(nombresJavea.length);
    expect(nombresJavea.filter((n) => javea!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(51);
    expect(nombresJavea.filter((n) => javea!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const huesca = ciudadUrbana("huesca");
    expect(huesca?.etiqueta).toBe("Huesca (Huesca)");
    expect(huesca?.nombre).toBe("Huesca");
    expect(zonaDeCiudad(huesca!, "Barrio de San Francisco de Asís")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huesca!, "Barrio de María Auxiliadora")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huesca!, "Barrio de Santo Domingo y San Martín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huesca!, "Polígono 25")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huesca!, "Polígono 29")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(huesca!, "heraldo.es+4")).toBeNull();
    expect(zonaDeCiudad(huesca!, "Parque Tecnológico Walqa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huesca!, "Plataforma Logística Huesca Sur (PLHUS)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huesca!, "Polígono Industrial Huesca Industrial (SEPES)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huesca!, "Polígono Industrial La Magantina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huesca!, "Polígono Industrial Martínez de Velasco (polígonos 26 y 27)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(huesca!, "Polígono Industrial Monzú")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Tecnológico Walqa", tipo: "poligono" })).toBe(
      "Polígono · Parque Tecnológico Walqa",
    );
    expect(etiquetaZona({ nombre: "Plataforma Logística Huesca Sur (PLHUS)", tipo: "poligono" })).toBe(
      "Polígono · Plataforma Logística Huesca Sur (PLHUS)",
    );
    expect(etiquetaZona({ nombre: "Polígono 25", tipo: "barrio" })).toBe("Polígono 25");
    const nombresHuesca = huesca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresHuesca).size).toBe(nombresHuesca.length);
    expect(nombresHuesca.filter((n) => huesca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(22);
    expect(nombresHuesca.filter((n) => huesca!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const teruel = ciudadUrbana("teruel");
    expect(teruel?.etiqueta).toBe("Teruel (Teruel)");
    expect(teruel?.nombre).toBe("Teruel");
    expect(zonaDeCiudad(teruel!, "Caudé")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(teruel!, "Centro Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(teruel!, "San Julián")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(teruel!, "San León")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(teruel!, "Arrabal-Carrel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(teruel!, "Parque Empresarial La Paz")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(teruel!, "Plataforma Aeroportuaria de Teruel (PLATA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(teruel!, "Plataforma Logístico-Industrial de Teruel (PLATEA)")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Empresarial La Paz", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial La Paz",
    );
    expect(etiquetaZona({ nombre: "Plataforma Aeroportuaria de Teruel (PLATA)", tipo: "poligono" })).toBe(
      "Polígono · Plataforma Aeroportuaria de Teruel (PLATA)",
    );
    expect(etiquetaZona({ nombre: "Plataforma Logístico-Industrial de Teruel (PLATEA)", tipo: "poligono" })).toBe(
      "Polígono · Plataforma Logístico-Industrial de Teruel (PLATEA)",
    );
    const nombresTeruel = teruel!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTeruel).size).toBe(nombresTeruel.length);
    expect(nombresTeruel.filter((n) => teruel!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresTeruel.filter((n) => teruel!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const toledo = ciudadUrbana("toledo");
    expect(toledo?.etiqueta).toBe("Toledo (Toledo)");
    expect(toledo?.nombre).toBe("Toledo");
    expect(zonaDeCiudad(toledo!, "La Abadía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Parque Empresarial de la Abadía")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(toledo!, "Buenavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Tres Culturas-Finca Buenavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Santa María de Benquerencia (zona residencial)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Polígono Industrial de Santa María de Benquerencia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(toledo!, "Casco Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "San Martín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Santa Bárbara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Valparaíso")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(toledo!, "Polígono Industrial de Toledo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(toledo!, "Polígono Industrial Ventalomar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(toledo!, "Polígono Industrial de la carretera de Madrid")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Empresarial de la Abadía", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial de la Abadía",
    );
    const nombresToledo = toledo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresToledo).size).toBe(nombresToledo.length);
    expect(nombresToledo.filter((n) => toledo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(29);
    expect(nombresToledo.filter((n) => toledo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const talavera = ciudadUrbana("talaveradelareina");
    expect(talavera?.etiqueta).toBe("Talavera de la Reina (Toledo)");
    expect(talavera?.nombre).toBe("Talavera de la Reina");
    expect(zonaDeCiudad(talavera!, "Patrocinio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Patrocinio San José")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Polígono Industrial Patrocinio San José")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(talavera!, "Talavera la Nueva")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Polígono Industrial Talavera la Nueva II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(talavera!, "La Esperanza-Paredón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "San Jerónimo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Santa María")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Urbanización El Madroño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Urbanización Ntra. Sra. del Prado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "El Casar de Talavera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(talavera!, "Polígono Industrial El Barrago")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(talavera!, "Polígono Industrial de Talavera")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(talavera!, "Polígono Industrial Torrehierro")?.tipo).toBe("poligono");
    const nombresTalavera = talavera!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTalavera).size).toBe(nombresTalavera.length);
    expect(nombresTalavera.filter((n) => talavera!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresTalavera.filter((n) => talavera!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const illescas = ciudadUrbana("illescas");
    expect(illescas?.etiqueta).toBe("Illescas (Toledo)");
    expect(illescas?.nombre).toBe("Illescas");
    expect(zonaDeCiudad(illescas!, "El Señorío de Illescas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "La Alameda del Señorío")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Señorío de Illescas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Los Pradillos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Los Pradillos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Veredilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial La Veredilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Veredilla II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Veredilla III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial La Veredilla III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Cárcavas I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial Cárcavas II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Polígono Industrial El Paño")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Viñas Perdidas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "Urbanización El Maulón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(illescas!, "Parque Industrial y Tecnológico de Illescas (ITAC)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(illescas!, "Plataforma Central Iberum")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Industrial y Tecnológico de Illescas (ITAC)", tipo: "poligono" })).toBe(
      "Polígono · Parque Industrial y Tecnológico de Illescas (ITAC)",
    );
    expect(etiquetaZona({ nombre: "Plataforma Central Iberum", tipo: "poligono" })).toBe(
      "Polígono · Plataforma Central Iberum",
    );
    const nombresIllescas = illescas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresIllescas).size).toBe(nombresIllescas.length);
    expect(nombresIllescas.filter((n) => illescas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresIllescas.filter((n) => illescas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(17);
    const sesena = ciudadUrbana("sesena");
    expect(sesena?.etiqueta).toBe("Seseña (Toledo)");
    expect(sesena?.nombre).toBe("Seseña");
    expect(zonaDeCiudad(sesena!, "El Quiñón (Residencial Francisco Hernando)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sesena!, "La Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sesena!, "Polígono Industrial La Estación")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sesena!, "Seseña Nuevo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sesena!, "Seseña Viejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sesena!, "Vallegrande")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sesena!, "Polígono Industrial Cuesta de la Reina")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sesena!, "Polígono Industrial Nuestra Señora del Rosario")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sesena!, "Polígono Industrial San Isidro")?.tipo).toBe("poligono");
    const nombresSesena = sesena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSesena).size).toBe(nombresSesena.length);
    expect(nombresSesena.filter((n) => sesena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(5);
    expect(nombresSesena.filter((n) => sesena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const valencia = ciudadUrbana("valencia");
    expect(valencia?.etiqueta).toBe("Valencia (Valencia)");
    expect(valencia?.nombre).toBe("Valencia");
    expect(zonaDeCiudad(valencia!, "Faitanar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Sant Antoni")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "San Antonio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Sant Isidre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Polígono Industrial de San Isidro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "Sant Marcel·lí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "San Marcelino")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Benimàmet")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Polígono Industrial Benimàmet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "Vara de Quart")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Área Empresarial Vara de Quart")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "Polígono Industrial Vara de Quart")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "La Punta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Polígono Industrial de la Punta")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "Natzaret")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Polígono Industrial de Nazaret")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "El Forn d'Alcedo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Ciutat de les Arts i les Ciències")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valencia!, "Parque Tecnológico de València")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valencia!, "Zona Industrial de la Avenida del Cid")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Tecnológico de València", tipo: "poligono" })).toBe(
      "Polígono · Parque Tecnológico de València",
    );
    expect(etiquetaZona({ nombre: "Zona Industrial de la Avenida del Cid", tipo: "poligono" })).toBe(
      "Polígono · Zona Industrial de la Avenida del Cid",
    );
    const nombresValencia = valencia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresValencia).size).toBe(nombresValencia.length);
    expect(nombresValencia.filter((n) => n === "Faitanar").length).toBe(1);
    expect(nombresValencia.filter((n) => valencia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(86);
    expect(nombresValencia.filter((n) => valencia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(12);
    const torrent = ciudadUrbana("torrent");
    expect(torrent?.etiqueta).toBe("Torrent (Valencia)");
    expect(torrent?.nombre).toBe("Torrent");
    expect(zonaDeCiudad(torrent!, "1.º Ensanche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "2.º Ensanche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "3.º Ensanche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Calicanto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Cumbres de Calicanto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "El Vedat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Monte Vedat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "El Molí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "El Pantà")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Camí de Barbeta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "La Canyada d'Alonso i Birlet")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "La Pirámide")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Las Américas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Santo Ángel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Mas del Jutge")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrent!, "Mas del Jutge (Masía del Juez)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrent!, "Toll i l'Alberca")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Mas del Jutge (Masía del Juez)", tipo: "poligono" })).toBe(
      "Polígono · Mas del Jutge (Masía del Juez)",
    );
    expect(etiquetaZona({ nombre: "Toll i l'Alberca", tipo: "poligono" })).toBe("Polígono · Toll i l'Alberca");
    const nombresTorrent = torrent!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorrent).size).toBe(nombresTorrent.length);
    expect(nombresTorrent.filter((n) => n === "El Molí").length).toBe(1);
    expect(nombresTorrent.filter((n) => torrent!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(32);
    expect(nombresTorrent.filter((n) => torrent!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const gandia = ciudadUrbana("gandia");
    expect(gandia?.etiqueta).toBe("Gandia (Valencia)");
    expect(gandia?.nombre).toBe("Gandia");
    expect(zonaDeCiudad(gandia!, "Alqueria de Martorell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "L'Ermita de Marxuquera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Marxuquera Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Marxuquera Baixa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Monte Pino")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Monte Sol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Parc de l'Alqueria Nova (Parc Sant Pere)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Plaça El·líptica")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Rafalcaïd")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Roís de Corella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Venècia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Bennàcer")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Molí de Santa Maria")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Joaquín Ballester")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Grupo Porta (Las 500)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Racó dels Frares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Molló de la Creu")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(gandia!, "Polígono Industrial Alcodar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gandia!, "Polígono Industrial Benieto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gandia!, "Polígono Industrial El Rajolar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gandia!, "Polígono Industrial Sanxo Llop")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(gandia!, "Polígono Industrial Carretera de la Vital")?.tipo).toBe("poligono");
    const nombresGandia = gandia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGandia).size).toBe(nombresGandia.length);
    expect(nombresGandia.filter((n) => n === "Alqueria de Martorell").length).toBe(1);
    expect(nombresGandia.filter((n) => gandia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(34);
    expect(nombresGandia.filter((n) => gandia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const paterna = ciudadUrbana("paterna");
    expect(paterna?.etiqueta).toBe("Paterna (Valencia)");
    expect(paterna?.nombre).toBe("Paterna");
    expect(zonaDeCiudad(paterna!, "Alborgí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "El Plantío")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "La Cañada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "Loma Llarga-Valterna")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "Lloma Llarga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "Mas del Rosari")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(paterna!, "Parque Científico de la Universitat de València")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Parque Empresarial Táctica")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Parque Tecnológico de Paterna")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial Fuente del Jarro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial L'Andana")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial Molí del Testar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial de Ademuz")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial Municipal")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(paterna!, "Polígono Industrial Boluda")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Científico de la Universitat de València", tipo: "poligono" })).toBe(
      "Polígono · Parque Científico de la Universitat de València",
    );
    expect(etiquetaZona({ nombre: "Parque Empresarial Táctica", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial Táctica",
    );
    expect(etiquetaZona({ nombre: "Parque Tecnológico de Paterna", tipo: "poligono" })).toBe(
      "Polígono · Parque Tecnológico de Paterna",
    );
    const nombresPaterna = paterna!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPaterna).size).toBe(nombresPaterna.length);
    expect(nombresPaterna.filter((n) => paterna!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(21);
    expect(nombresPaterna.filter((n) => paterna!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const sagunto = ciudadUrbana("sagunto");
    expect(sagunto?.etiqueta).toBe("Sagunto (Valencia)");
    expect(sagunto?.nombre).toBe("Sagunto");
    expect(zonaDeCiudad(sagunto!, "Almardà")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Antigua Morería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Centro Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Los Monasterios")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Urbanización Los Monasterios")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Puerto de Sagunto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Puerto Marítimo de Sagunto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Zona de la Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Urbanización Gato Montés")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Bajo Vías")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Camí a la Mar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Camí de Llíria")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial El Regló")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Montíber")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Racó de l'Horta")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Polígono Industrial Químico")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Parque Empresarial Parc Sagunt I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sagunto!, "Parque Empresarial Parc Sagunt II")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Empresarial Parc Sagunt I", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial Parc Sagunt I",
    );
    expect(etiquetaZona({ nombre: "Parque Empresarial Parc Sagunt II", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial Parc Sagunt II",
    );
    expect(etiquetaZona({ nombre: "Puerto Marítimo de Sagunto", tipo: "poligono" })).toBe(
      "Polígono · Puerto Marítimo de Sagunto",
    );
    const nombresSagunto = sagunto!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSagunto).size).toBe(nombresSagunto.length);
    expect(nombresSagunto.filter((n) => sagunto!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresSagunto.filter((n) => sagunto!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(14);
    const alzira = ciudadUrbana("alzira");
    expect(alzira?.etiqueta).toBe("Alzira (Valencia)");
    expect(alzira?.nombre).toBe("Alzira");
    expect(zonaDeCiudad(alzira!, "Alborxí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Barraca d'Aigües Vives")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Vall d'Aigües Vives")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Sant Agustí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Sant Bernat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Urbanización San Bernat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "El Pla de Corbera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "El Racó")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Venècia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Valletes de Brú")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Carretera de Albalat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alzira!, "Parque Empresarial El Pla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Industrial El Pla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Sector PPI-11 El Pla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Ciudad del Transporte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Sector PPI-08 Ciudad del Transporte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Industrial número 1")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Industrial número 2 (Carretera de Albalat)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Industrial Partida Materna (Alzicoop)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alzira!, "Polígono Industrial Ice Cream Factory")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parque Empresarial El Pla", tipo: "poligono" })).toBe(
      "Polígono · Parque Empresarial El Pla",
    );
    expect(etiquetaZona({ nombre: "Sector PPI-08 Ciudad del Transporte", tipo: "poligono" })).toBe(
      "Polígono · Sector PPI-08 Ciudad del Transporte",
    );
    expect(etiquetaZona({ nombre: "Sector PPI-11 El Pla", tipo: "poligono" })).toBe(
      "Polígono · Sector PPI-11 El Pla",
    );
    const nombresAlzira = alzira!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlzira).size).toBe(nombresAlzira.length);
    expect(nombresAlzira.filter((n) => alzira!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(31);
    expect(nombresAlzira.filter((n) => alzira!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(15);
    const mislata = ciudadUrbana("mislata");
    expect(mislata?.etiqueta).toBe("Mislata (Valencia)");
    expect(mislata?.nombre).toBe("Mislata");
    expect(zonaDeCiudad(mislata!, "El Cerdanet")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mislata!, "La Morería")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mislata!, "Zona de La Canaleta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mislata!, "Zona de la Avenida del Cid")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mislata!, "Zona de Blasco Ibáñez")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mislata!, "Mislata+1")).toBeNull();
    expect(zonaDeCiudad(mislata!, "Polígono Industrial Nou d'Octubre (Polígono Industrial de Mislata)")?.tipo).toBe(
      "poligono",
    );
    const nombresMislata = mislata!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMislata).size).toBe(nombresMislata.length);
    expect(nombresMislata.filter((n) => mislata!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresMislata.filter((n) => mislata!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const burjassot = ciudadUrbana("burjassot");
    expect(burjassot?.etiqueta).toBe("Burjassot (Valencia)");
    expect(burjassot?.nombre).toBe("Burjassot");
    expect(zonaDeCiudad(burjassot!, "613 Viviendas-Rajolar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burjassot!, "Nucli Antic-L'Almara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burjassot!, "Zona de Parque Albán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burjassot!, "El Calvari")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burjassot!, "Sant Roc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(burjassot!, "transparencia.burjassot.org+3")).toBeNull();
    expect(zonaDeCiudad(burjassot!, "Polígono Industrial de Burjassot")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burjassot!, "Zona Empresarial Parque Albán")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(burjassot!, "Parque Comercial Ademuz")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Zona Empresarial Parque Albán", tipo: "poligono" })).toBe(
      "Polígono · Zona Empresarial Parque Albán",
    );
    expect(etiquetaZona({ nombre: "Parque Comercial Ademuz", tipo: "poligono" })).toBe(
      "Polígono · Parque Comercial Ademuz",
    );
    const nombresBurjassot = burjassot!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBurjassot).size).toBe(nombresBurjassot.length);
    expect(nombresBurjassot.filter((n) => burjassot!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresBurjassot.filter((n) => burjassot!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const ontinyent = ciudadUrbana("ontinyent");
    expect(ontinyent?.etiqueta).toBe("Ontinyent (Valencia)");
    expect(ontinyent?.nombre).toBe("Ontinyent");
    expect(zonaDeCiudad(ontinyent!, "La Vila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "El Raval-Poble Nou")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "Cantereria")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "Sant Josep")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "Sant Rafael")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "El Llombo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "Les Casetes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ontinyent!, "Las Casitas")).toBeNull();
    expect(zonaDeCiudad(ontinyent!, "Avenida de Valencia")).toBeNull();
    expect(zonaDeCiudad(ontinyent!, "Polígono Industrial El Pla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ontinyent!, "Polígono Industrial El Pla Área 27 y 30 bis")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ontinyent!, "Polígono Industrial Área 45 Pla de Sant Vicent")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ontinyent!, "Polígono Industrial L'Altet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ontinyent!, "Polígono Terciario AH-37")?.tipo).toBe("poligono");
    const nombresOntinyent = ontinyent!.zonas.map((z) => z.nombre);
    expect(new Set(nombresOntinyent).size).toBe(nombresOntinyent.length);
    expect(nombresOntinyent.filter((n) => ontinyent!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(7);
    expect(nombresOntinyent.filter((n) => ontinyent!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const aldaia = ciudadUrbana("aldaia");
    expect(aldaia?.etiqueta).toBe("Aldaia (Valencia)");
    expect(aldaia?.nombre).toBe("Aldaia");
    expect(zonaDeCiudad(aldaia!, "Sant Antoni-Sant Miquel-Santa Rita")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Tama")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Brillantina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Casc Antic")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Colonia-Mercat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Barri del Cristo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Barri del Cayo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Barranquet Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Calle Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aldaia!, "Hort de Melcior")).toBeNull();
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial La Lloma")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial El Pou")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial Coscollar/Encreullades")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial Del Cristo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial La Fillola")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Polígono Industrial Cementeri Vell")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aldaia!, "Centro Comercial Bonaire")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Centro Comercial Bonaire", tipo: "poligono" })).toBe(
      "Polígono · Centro Comercial Bonaire",
    );
    const nombresAldaia = aldaia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAldaia).size).toBe(nombresAldaia.length);
    expect(nombresAldaia.filter((n) => aldaia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(9);
    expect(nombresAldaia.filter((n) => aldaia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const manises = ciudadUrbana("manises");
    expect(manises?.etiqueta).toBe("Manises (Valencia)");
    expect(manises?.nombre).toBe("Manises");
    expect(zonaDeCiudad(manises!, "El Carme")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Socusa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Obradors")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Sant Jeroni")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Santa Félix")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Alameda Parc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Sant Francesc")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "La Presa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "La Cova")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manises!, "El Carmen")).toBeNull();
    expect(zonaDeCiudad(manises!, "San Francisco")).toBeNull();
    expect(zonaDeCiudad(manises!, "Parc Empresarial Aeroport")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(manises!, "Polígono Industrial El Barranquet")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(manises!, "Polígono Industrial La Cova")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Parc Empresarial Aeroport", tipo: "poligono" })).toBe(
      "Polígono · Parc Empresarial Aeroport",
    );
    const nombresManises = manises!.zonas.map((z) => z.nombre);
    expect(new Set(nombresManises).size).toBe(nombresManises.length);
    expect(nombresManises.filter((n) => manises!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(10);
    expect(nombresManises.filter((n) => manises!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const xirivella = ciudadUrbana("xirivella");
    expect(xirivella?.etiqueta).toBe("Xirivella (Valencia)");
    expect(xirivella?.nombre).toBe("Xirivella");
    expect(zonaDeCiudad(xirivella!, "Barri Sant Ramon")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xirivella!, "Mont de Pietat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xirivella!, "Barri de la Llum")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xirivella!, "Vicentica La Serrana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xirivella!, "El Cano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xirivella!, "Sant Josep")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Alqueria Nova")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Polígono Industrial Verge de la Salut")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(xirivella!, "Polígono Industrial Els Oficis")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(xirivella!, "Polígono Industrial Zamarra")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(xirivella!, "Mare de Déu de la Salut")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Virgen de La Salud")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Sector D")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Vara de Quart")).toBeNull();
    expect(zonaDeCiudad(xirivella!, "Centro Comercial Gran Turia")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Centro Comercial Gran Turia", tipo: "poligono" })).toBe(
      "Polígono · Centro Comercial Gran Turia",
    );
    const nombresXirivella = xirivella!.zonas.map((z) => z.nombre);
    expect(new Set(nombresXirivella).size).toBe(nombresXirivella.length);
    expect(nombresXirivella.filter((n) => xirivella!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(5);
    expect(nombresXirivella.filter((n) => xirivella!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const xativa = ciudadUrbana("xativa");
    expect(xativa?.etiqueta).toBe("Xàtiva (Valencia)");
    expect(xativa?.nombre).toBe("Xàtiva");
    expect(zonaDeCiudad(xativa!, "Núcleo histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Las Santas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "San Pedro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "San José")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Alto del Raval")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Raval de San Juan")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Las Barreras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Ensanche")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Camino dels Dos Molins")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Carmen")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "La Murta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Huertos del Raval")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Torre de Lloris")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Anahuir")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Sorió")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "El Realengo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(xativa!, "Distrito Ciudad")).toBeNull();
    expect(zonaDeCiudad(xativa!, "Camí de l'Estret")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(xativa!, "Polígono A")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Camí de l'Estret", tipo: "poligono" })).toBe(
      "Polígono · Camí de l'Estret",
    );
    const nombresXativa = xativa!.zonas.map((z) => z.nombre);
    expect(new Set(nombresXativa).size).toBe(nombresXativa.length);
    expect(nombresXativa.filter((n) => xativa!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresXativa.filter((n) => xativa!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const catarroja = ciudadUrbana("catarroja");
    expect(catarroja?.etiqueta).toBe("Catarroja (Valencia)");
    expect(catarroja?.nombre).toBe("Catarroja");
    expect(zonaDeCiudad(catarroja!, "Barraques")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Raval-Pilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Regió-Florida-Villa Carme")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Horteta-Vila Romana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Fumeral-Institut")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Charco Tranviaris")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "Mercat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "El Port")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(catarroja!, "El Raval")).toBeNull();
    expect(zonaDeCiudad(catarroja!, "Instituto-Fumeral")).toBeNull();
    expect(zonaDeCiudad(catarroja!, "Polígono Industrial El Bony")?.tipo).toBe("poligono");
    const nombresCatarroja = catarroja!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCatarroja).size).toBe(nombresCatarroja.length);
    expect(nombresCatarroja.filter((n) => catarroja!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(8);
    expect(nombresCatarroja.filter((n) => catarroja!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const alaquas = ciudadUrbana("alaquas");
    expect(alaquas?.etiqueta).toBe("Alaquàs (Valencia)");
    expect(alaquas?.nombre).toBe("Alaquàs");
    expect(zonaDeCiudad(alaquas!, "Centro Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barrio de Ave María")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barri de Sant Vicent")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barri de San Fermín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barri del Carme")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barri Roig")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "El Olivar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alaquas!, "Barrio del Ave María")).toBeNull();
    expect(zonaDeCiudad(alaquas!, "El Bovalar")).toBeNull();
    expect(zonaDeCiudad(alaquas!, "Polígono Industrial El Bovalar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alaquas!, "Polígono Industrial Els Mollons")?.tipo).toBe("poligono");
    const nombresAlaquas = alaquas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlaquas).size).toBe(nombresAlaquas.length);
    expect(nombresAlaquas.filter((n) => alaquas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(7);
    expect(nombresAlaquas.filter((n) => alaquas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const badajoz = ciudadUrbana("badajoz");
    expect(badajoz?.etiqueta).toBe("Badajoz (Badajoz)");
    expect(badajoz?.nombre).toBe("Badajoz");
    expect(zonaDeCiudad(badajoz!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "San Roque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Cerro Gordo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Mirador de Cerro Gordo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "La U.V.A.")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Santa Engracia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Valdepasillas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Gévora")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Valdebótoa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Villafranco del Guadiana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Bótoa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(badajoz!, "Guadiana del Caudillo")).toBeNull();
    expect(zonaDeCiudad(badajoz!, "Polígono Industrial El Nevero")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(badajoz!, "Plataforma Logística del Suroeste Europeo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(badajoz!, "Parque Científico y Tecnológico de Extremadura")?.tipo).toBe("poligono");
    expect(etiquetaZona({ nombre: "Plataforma Logística del Suroeste Europeo", tipo: "poligono" })).toBe(
      "Polígono · Plataforma Logística del Suroeste Europeo",
    );
    expect(etiquetaZona({ nombre: "Parque Científico y Tecnológico de Extremadura", tipo: "poligono" })).toBe(
      "Polígono · Parque Científico y Tecnológico de Extremadura",
    );
    const nombresBadajoz = badajoz!.zonas.map((z) => z.nombre);
    expect(new Set(nombresBadajoz).size).toBe(nombresBadajoz.length);
    expect(nombresBadajoz.filter((n) => badajoz!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(42);
    expect(nombresBadajoz.filter((n) => badajoz!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const merida = ciudadUrbana("merida");
    expect(merida?.etiqueta).toBe("Mérida (Badajoz)");
    expect(merida?.nombre).toBe("Mérida");
    expect(zonaDeCiudad(merida!, "Casco Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Nueva Ciudad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Miralrío")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Nuestra Señora de la Antigua")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Estación de El Carrascalejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "El Prado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Reina Sofía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Carrión")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(merida!, "Centro")).toBeNull();
    expect(zonaDeCiudad(merida!, "Miralrio")).toBeNull();
    expect(zonaDeCiudad(merida!, "La Antigua")).toBeNull();
    expect(zonaDeCiudad(merida!, "Estación de El Carrascal")).toBeNull();
    expect(zonaDeCiudad(merida!, "Estación de Carrascalejo")).toBeNull();
    expect(zonaDeCiudad(merida!, "Polígono Nueva Ciudad")).toBeNull();
    expect(zonaDeCiudad(merida!, "Polígono Industrial La Casera")).toBeNull();
    expect(zonaDeCiudad(merida!, "El Prado Ampliación")).toBeNull();
    expect(zonaDeCiudad(merida!, "Polígono Industrial El Prado")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial Reina Sofía")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial Las Palmeras")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial Albarregas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial Carrión")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial CEPANSA")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Polígono Industrial ExpacioMérida")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(merida!, "Cepansa")).toBeNull();
    expect(zonaDeCiudad(merida!, "Albarregás")).toBeNull();
    expect(zonaDeCiudad(merida!, "Expacio Mérida")).toBeNull();
    const nombresMerida = merida!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMerida).size).toBe(nombresMerida.length);
    expect(nombresMerida.filter((n) => merida!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(46);
    expect(nombresMerida.filter((n) => merida!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const donbenito = ciudadUrbana("donbenito");
    expect(donbenito?.etiqueta).toBe("Don Benito (Badajoz)");
    expect(donbenito?.nombre).toBe("Don Benito");
    expect(zonaDeCiudad(donbenito!, "San Sebastián")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "La Piedad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "San Gregorio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "San Juan")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "Santiago")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "Conquista del Guadiana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "Gargáligas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "El Torviscal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "Vivares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(donbenito!, "Santa María")).toBeNull();
    expect(zonaDeCiudad(donbenito!, "Torviscal")).toBeNull();
    expect(zonaDeCiudad(donbenito!, "Gargaligas")).toBeNull();
    expect(zonaDeCiudad(donbenito!, "Las Albercas")).toBeNull();
    expect(zonaDeCiudad(donbenito!, "Polígono Industrial Avante")).toBeNull();
    expect(zonaDeCiudad(donbenito!, "Polígono Industrial San Isidro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(donbenito!, "Polígono Industrial Isaac Peral")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(donbenito!, "Polígono Industrial Cepansa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(donbenito!, "Polígono Industrial Las Cumbres")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(donbenito!, "CEPANSA")).toBeNull();
    const nombresDonBenito = donbenito!.zonas.map((z) => z.nombre);
    expect(new Set(nombresDonBenito).size).toBe(nombresDonBenito.length);
    expect(nombresDonBenito.filter((n) => donbenito!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresDonBenito.filter((n) => donbenito!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(4);
    const almendralejo = ciudadUrbana("almendralejo");
    expect(almendralejo?.etiqueta).toBe("Almendralejo (Badajoz)");
    expect(almendralejo?.nombre).toBe("Almendralejo");
    expect(zonaDeCiudad(almendralejo!, "San José")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "Las Mercedes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "El Mercado")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "San Roque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "La Paz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "La Florida")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "San Marcos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "Cantalgallo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "La Farola")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "San Antonio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "Santiago")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(almendralejo!, "Ensanche Sur")).toBeNull();
    expect(zonaDeCiudad(almendralejo!, "Barrio del Mercado")).toBeNull();
    expect(zonaDeCiudad(almendralejo!, "Alberca")).toBeNull();
    expect(zonaDeCiudad(almendralejo!, "Las Picadas I")).toBeNull();
    expect(zonaDeCiudad(almendralejo!, "Las Picadas II")).toBeNull();
    expect(zonaDeCiudad(almendralejo!, "Polígono Industrial Tierra de Barros")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almendralejo!, "Polígono Industrial Las Picadas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(almendralejo!, "Polígono Industrial Carretera de Badajoz")?.tipo).toBe("poligono");
    const nombresAlmendralejo = almendralejo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlmendralejo).size).toBe(nombresAlmendralejo.length);
    expect(nombresAlmendralejo.filter((n) => almendralejo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(12);
    expect(nombresAlmendralejo.filter((n) => almendralejo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const caceres = ciudadUrbana("caceres");
    expect(caceres?.etiqueta).toBe("Cáceres (Cáceres)");
    expect(caceres?.nombre).toBe("Cáceres");
    expect(zonaDeCiudad(caceres!, "Ciudad Monumental")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Mejostilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Cabezarubia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Cánovas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Nuevo Cáceres")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Vistahermosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "R-66-A (El Arco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Estación Arroyo-Malpartida")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Rincón de Ballesteros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Valdesalor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(caceres!, "Cabezarrubia")).toBeNull();
    expect(zonaDeCiudad(caceres!, "San Antonio")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Vista Hermosa")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Pinilla")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Dehesa de los Caballos")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Aldea Moret")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Capellanías")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Charca Musia")).toBeNull();
    expect(zonaDeCiudad(caceres!, "Polígono Industrial Aldea Moret")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(caceres!, "Polígono Industrial La Mejostilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(caceres!, "Polígono Industrial Las Capellanías")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(caceres!, "Polígono Ganadero")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(caceres!, "Polígono Industrial Charca Musia")?.tipo).toBe("poligono");
    const nombresCaceres = caceres!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCaceres).size).toBe(nombresCaceres.length);
    expect(nombresCaceres.filter((n) => caceres!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(72);
    expect(nombresCaceres.filter((n) => caceres!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const plasencia = ciudadUrbana("plasencia");
    expect(plasencia?.etiqueta).toBe("Plasencia (Cáceres)");
    expect(plasencia?.nombre).toBe("Plasencia");
    expect(zonaDeCiudad(plasencia!, "Intramuros de Plasencia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(plasencia!, "San Juan")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(plasencia!, "San Gil")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(plasencia!, "Pradochano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(plasencia!, "Cepansa")).toBeNull();
    expect(zonaDeCiudad(plasencia!, "Dehesa de los Caballos")).toBeNull();
    expect(zonaDeCiudad(plasencia!, "Polígono Industrial de Plasencia")?.tipo).toBe("poligono");
    const nombresPlasencia = plasencia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPlasencia).size).toBe(nombresPlasencia.length);
    expect(nombresPlasencia.filter((n) => plasencia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(25);
    expect(nombresPlasencia.filter((n) => plasencia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const murcia = ciudadUrbana("murcia");
    expect(murcia?.etiqueta).toBe("Murcia (Murcia)");
    expect(murcia?.nombre).toBe("Murcia");
    expect(zonaDeCiudad(murcia!, "El Carmen")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "La Catedral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Espinardo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "La Paz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Vistabella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "San Basilio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Santa María de Gracia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "El Palmar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Sangonera la Verde")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Zeneta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(murcia!, "Infante Don Juan Manuel")).toBeNull();
    expect(zonaDeCiudad(murcia!, "Guadalupe de Maciascoque")).toBeNull();
    expect(zonaDeCiudad(murcia!, "El Lugarico")).toBeNull();
    expect(zonaDeCiudad(murcia!, "Alberca de las Torres")).toBeNull();
    expect(zonaDeCiudad(murcia!, "San Benito-Progreso")).toBeNull();
    expect(zonaDeCiudad(murcia!, "Valladolises")).toBeNull();
    expect(zonaDeCiudad(murcia!, "Cabezo Cortado I")).toBeNull();
    expect(zonaDeCiudad(murcia!, "Polígono Industrial Oeste")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(murcia!, "Polígono Industrial Cabezo Cortado")?.tipo).toBe("poligono");
    const nombresMurcia = murcia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMurcia).size).toBe(nombresMurcia.length);
    expect(nombresMurcia.filter((n) => murcia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(83);
    expect(nombresMurcia.filter((n) => murcia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const cartagena = ciudadUrbana("cartagena");
    expect(cartagena?.etiqueta).toBe("Cartagena (Murcia)");
    expect(cartagena?.nombre).toBe("Cartagena");
    expect(zonaDeCiudad(cartagena!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "San Antonio Abad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "Santa Lucía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "Los Dolores")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "La Manga del Mar Menor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "Cabo de Palos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "Polígono de Santa Ana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "Escombreras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cartagena!, "San Antón")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Los Gatos")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "La Manga")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Lentiscar")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Beal")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Los Camachos")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Valle de Escombreras")).toBeNull();
    expect(zonaDeCiudad(cartagena!, "Polígono Industrial Cabezo Beaza")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cartagena!, "Polígono Industrial Los Camachos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cartagena!, "Polígono Industrial La Palma")?.tipo).toBe("poligono");
    const nombresCartagena = cartagena!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCartagena).size).toBe(nombresCartagena.length);
    expect(nombresCartagena.filter((n) => cartagena!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(58);
    expect(nombresCartagena.filter((n) => cartagena!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const lorca = ciudadUrbana("lorca");
    expect(lorca?.etiqueta).toBe("Lorca (Murcia)");
    expect(lorca?.nombre).toBe("Lorca");
    expect(zonaDeCiudad(lorca!, "Los Ángeles-Apolonia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "San Cristóbal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Sutullena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "La Hoya")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Campillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Purias")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Tiata-La Granja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Culebrina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lorca!, "Apolonia")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Los Ángeles")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Alfonso X")).toBeNull();
    expect(zonaDeCiudad(lorca!, "San Juan")).toBeNull();
    expect(zonaDeCiudad(lorca!, "San Fernando")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Tiata")).toBeNull();
    expect(zonaDeCiudad(lorca!, "La Granja")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Escucha")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Torrecilla")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Hinójar")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Pozo de la Higuera")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Polígono Industrial de Lorca")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Serrata")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Polígono Industrial de La Hoya")).toBeNull();
    expect(zonaDeCiudad(lorca!, "Polígono Industrial Saprelorca")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lorca!, "Polígono La Serrata")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(lorca!, "Polígono Industrial La Hoya")?.tipo).toBe("poligono");
    const nombresLorca = lorca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLorca).size).toBe(nombresLorca.length);
    expect(nombresLorca.filter((n) => lorca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(50);
    expect(nombresLorca.filter((n) => lorca!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const molina = ciudadUrbana("molinadesegura");
    expect(molina?.etiqueta).toBe("Molina de Segura (Murcia)");
    expect(molina?.nombre).toBe("Molina de Segura");
    expect(zonaDeCiudad(molina!, "Fátima-Sifón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "San José-Los Ángeles")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "La Alcayna")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "La Torrealta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "Campotéjar Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "Campotéjar Baja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(molina!, "Fátima")).toBeNull();
    expect(zonaDeCiudad(molina!, "El Sifón")).toBeNull();
    expect(zonaDeCiudad(molina!, "San José")).toBeNull();
    expect(zonaDeCiudad(molina!, "Los Ángeles")).toBeNull();
    expect(zonaDeCiudad(molina!, "Balsa del Lino")).toBeNull();
    expect(zonaDeCiudad(molina!, "Las Yeseras")).toBeNull();
    expect(zonaDeCiudad(molina!, "La Barceloneta")).toBeNull();
    expect(zonaDeCiudad(molina!, "Cañada de las Eras")).toBeNull();
    expect(zonaDeCiudad(molina!, "El Panderón II")).toBeNull();
    expect(zonaDeCiudad(molina!, "Tierra Cálida")).toBeNull();
    expect(zonaDeCiudad(molina!, "Finca Maximino")).toBeNull();
    expect(zonaDeCiudad(molina!, "Torrealta")).toBeNull();
    expect(zonaDeCiudad(molina!, "Ribera de Molina")).toBeNull();
    expect(zonaDeCiudad(molina!, "Llano de Molina")).toBeNull();
    expect(zonaDeCiudad(molina!, "Campotéjar")).toBeNull();
    expect(zonaDeCiudad(molina!, "La Serreta Este")).toBeNull();
    expect(zonaDeCiudad(molina!, "La Serreta Oeste")).toBeNull();
    expect(zonaDeCiudad(molina!, "La Polvorista Norte")).toBeNull();
    expect(zonaDeCiudad(molina!, "La Polvorista Sur")).toBeNull();
    expect(zonaDeCiudad(molina!, "Molina Norte")).toBeNull();
    expect(zonaDeCiudad(molina!, "Profusa")).toBeNull();
    expect(zonaDeCiudad(molina!, "Polígono Industrial El Tapiado")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(molina!, "Polígono Industrial La Serreta")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(molina!, "Polígono Industrial La Polvorista")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(molina!, "Polígono Industrial La Estrella")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(molina!, "Polígono Industrial Hercas")?.tipo).toBe("poligono");
    const nombresMolina = molina!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMolina).size).toBe(nombresMolina.length);
    expect(nombresMolina.filter((n) => molina!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(41);
    expect(nombresMolina.filter((n) => molina!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const alcantarilla = ciudadUrbana("alcantarilla");
    expect(alcantarilla?.etiqueta).toBe("Alcantarilla (Murcia)");
    expect(alcantarilla?.nombre).toBe("Alcantarilla");
    expect(zonaDeCiudad(alcantarilla!, "San Pedro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "San Roque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Campoamor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Las Tejeras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Cayitas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Cabezo Verde")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Puebla de Soto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcantarilla!, "Campoamor Norte")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Campoamor Sur")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Vistabella Este")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Vistabella Oeste")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Tejeras")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "La Esencia")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Campico")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Javalí Nuevo")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Carretera de Barqueros")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Polígono Industrial Oeste")).toBeNull();
    expect(zonaDeCiudad(alcantarilla!, "Polígono Industrial Cabezo Verde")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcantarilla!, "Polígono Industrial La Coroneja")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcantarilla!, "Parque Empresarial San Andrés")?.tipo).toBe("poligono");
    const nombresAlcantarilla = alcantarilla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcantarilla).size).toBe(nombresAlcantarilla.length);
    expect(nombresAlcantarilla.filter((n) => alcantarilla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    expect(nombresAlcantarilla.filter((n) => alcantarilla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const torrepacheco = ciudadUrbana("torrepacheco");
    expect(torrepacheco?.etiqueta).toBe("Torre-Pacheco (Murcia)");
    expect(torrepacheco?.nombre).toBe("Torre-Pacheco");
    expect(zonaDeCiudad(torrepacheco!, "Casco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrepacheco!, "Roldán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrepacheco!, "Balsicas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrepacheco!, "Dolores de Pacheco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrepacheco!, "Los Olmos-Hoyamorena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(torrepacheco!, "Dolores")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Meroños")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Hortichuela")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Los Camachos")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Los Olmos")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Hoyamorena")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Los Infiernos")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Polaris World")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial de Balsicas")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial de Dolores de Pacheco")).toBeNull();
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial La Estrella")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial La Hita")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial Municipal de Balsicas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial AUI Nº6 de Roldán")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrepacheco!, "Polígono Industrial Municipal de Dolores de Pacheco")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(torrepacheco!, "Parque Industrial Polaris")?.tipo).toBe("poligono");
    const nombresTorre = torrepacheco!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTorre).size).toBe(nombresTorre.length);
    expect(nombresTorre.filter((n) => torrepacheco!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(18);
    expect(nombresTorre.filter((n) => torrepacheco!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const aguilas = ciudadUrbana("aguilas");
    expect(aguilas?.etiqueta).toBe("Águilas (Murcia)");
    expect(aguilas?.nombre).toBe("Águilas");
    expect(zonaDeCiudad(aguilas!, "Calabardina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguilas!, "Cope")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguilas!, "El Hornillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguilas!, "Las Majadas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguilas!, "Los Arejos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguilas!, "Barranco de los Asensios")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Cocón")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Marina de Cope")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Cuesta de Gos")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "El Garrobillo")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Costas del Hornillo")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Cementerio Viejo")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Polígono Industrial Las Majadas")).toBeNull();
    expect(zonaDeCiudad(aguilas!, "Polígono Industrial El Labradorcico")?.tipo).toBe("poligono");
    const nombresAguilas = aguilas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAguilas).size).toBe(nombresAguilas.length);
    expect(nombresAguilas.filter((n) => aguilas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresAguilas.filter((n) => aguilas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const yecla = ciudadUrbana("yecla");
    expect(yecla?.etiqueta).toBe("Yecla (Murcia)");
    expect(yecla?.nombre).toBe("Yecla");
    expect(zonaDeCiudad(yecla!, "García Lorca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(yecla!, "Las Herratillas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(yecla!, "Raspay")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(yecla!, "Campo Abajo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(yecla!, "Campo Arriba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(yecla!, "Federico García Lorca")).toBeNull();
    expect(zonaDeCiudad(yecla!, "Herratillas")).toBeNull();
    expect(zonaDeCiudad(yecla!, "Casas Altas")).toBeNull();
    expect(zonaDeCiudad(yecla!, "Polígono Industrial Urbayecla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(yecla!, "Polígono Industrial Las Teresas")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(yecla!, "Polígono Industrial La Herrada")?.tipo).toBe("poligono");
    const nombresYecla = yecla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresYecla).size).toBe(nombresYecla.length);
    expect(nombresYecla.filter((n) => yecla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(14);
    expect(nombresYecla.filter((n) => yecla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const sanjavier = ciudadUrbana("sanjavier");
    expect(sanjavier?.etiqueta).toBe("San Javier (Murcia)");
    expect(sanjavier?.nombre).toBe("San Javier");
    expect(zonaDeCiudad(sanjavier!, "Santiago de la Ribera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanjavier!, "La Manga del Mar Menor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanjavier!, "El Mirador")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanjavier!, "Ciudad del Aire")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanjavier!, "Los Cabos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanjavier!, "Colonia Julio Ruiz de Alda")).toBeNull();
    expect(zonaDeCiudad(sanjavier!, "Los Urreas III")).toBeNull();
    expect(zonaDeCiudad(sanjavier!, "Polígono Industrial Venta del Pino")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(sanjavier!, "Polígono Industrial Los Urreas")?.tipo).toBe("poligono");
    const nombresSanJavier = sanjavier!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanJavier).size).toBe(nombresSanJavier.length);
    expect(nombresSanJavier.filter((n) => sanjavier!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(18);
    expect(nombresSanJavier.filter((n) => sanjavier!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const sanPedroPinatar = ciudadUrbana("sanpedrodelpinatar");
    expect(sanPedroPinatar?.etiqueta).toBe("San Pedro del Pinatar (Murcia)");
    expect(sanPedroPinatar?.nombre).toBe("San Pedro del Pinatar");
    expect(zonaDeCiudad(sanPedroPinatar!, "El Mojón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanPedroPinatar!, "Lo Pagán")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanPedroPinatar!, "San Pedro del Pinatar (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanPedroPinatar!, "Villananitos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanPedroPinatar!, "San Pedro del Pinatar")).toBeNull();
    expect(zonaDeCiudad(sanPedroPinatar!, "Las Beatas")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(sanPedroPinatar!, "Las Beatas")!)).toBe("Polígono · Las Beatas");
    const nombresSanPedroPinatar = sanPedroPinatar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanPedroPinatar).size).toBe(nombresSanPedroPinatar.length);
    expect(nombresSanPedroPinatar.filter((n) => sanPedroPinatar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(8);
    expect(nombresSanPedroPinatar.filter((n) => sanPedroPinatar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const cieza = ciudadUrbana("cieza");
    expect(cieza?.etiqueta).toBe("Cieza (Murcia)");
    expect(cieza?.nombre).toBe("Cieza");
    expect(zonaDeCiudad(cieza!, "San Joaquín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cieza!, "La Era-La Asunción")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cieza!, "Residencial Ascoy")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cieza!, "Ascoy")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cieza!, "Fuensantilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cieza!, "La Era-Asunción")).toBeNull();
    expect(zonaDeCiudad(cieza!, "Cabezo de la Fuensantilla")).toBeNull();
    expect(zonaDeCiudad(cieza!, "Polígono Industrial de Ascoy")).toBeNull();
    expect(zonaDeCiudad(cieza!, "El Búho")).toBeNull();
    expect(zonaDeCiudad(cieza!, "Cieza Norte")).toBeNull();
    expect(zonaDeCiudad(cieza!, "Polígono Industrial Los Prados")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cieza!, "Polígono Industrial Sierra Ascoy")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cieza!, "Polígono del Búho")?.tipo).toBe("poligono");
    const nombresCieza = cieza!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCieza).size).toBe(nombresCieza.length);
    expect(nombresCieza.filter((n) => cieza!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresCieza.filter((n) => cieza!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const mazarron = ciudadUrbana("mazarron");
    expect(mazarron?.etiqueta).toBe("Mazarrón (Murcia)");
    expect(mazarron?.nombre).toBe("Mazarrón");
    expect(zonaDeCiudad(mazarron!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Puerto de Mazarrón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Bolnuevo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Ifre-Cañada de Gallego")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Ifre-Pastrana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Saladillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mazarron!, "Las Moreras")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "La Majada")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "El Saladillo")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "La Atalaya")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "Camposol")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "El Alamillo")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "Los Lorentes")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "Las Balsicas")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "El Margajón")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "Cañada de Gallego")).toBeNull();
    expect(zonaDeCiudad(mazarron!, "Pastrana")).toBeNull();
    const nombresMazarron = mazarron!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMazarron).size).toBe(nombresMazarron.length);
    expect(nombresMazarron.filter((n) => mazarron!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresMazarron.filter((n) => mazarron!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(0);
    const totana = ciudadUrbana("totana");
    expect(totana?.etiqueta).toBe("Totana (Murcia)");
    expect(totana?.nombre).toBe("Totana");
    expect(zonaDeCiudad(totana!, "Triana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "Sevilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "La Era Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "El Paretón-Cantareros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "Lébor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "Ñorica")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(totana!, "Era Alta")).toBeNull();
    expect(zonaDeCiudad(totana!, "Barrio de San José")).toBeNull();
    expect(zonaDeCiudad(totana!, "Paretón")).toBeNull();
    expect(zonaDeCiudad(totana!, "El Paretón")).toBeNull();
    expect(zonaDeCiudad(totana!, "Cantareros")).toBeNull();
    expect(zonaDeCiudad(totana!, "La Ñorica")).toBeNull();
    expect(zonaDeCiudad(totana!, "El Raiguero")).toBeNull();
    expect(zonaDeCiudad(totana!, "Raiguero Bajo")).toBeNull();
    expect(zonaDeCiudad(totana!, "Lebor")).toBeNull();
    expect(zonaDeCiudad(totana!, "Carivete")).toBeNull();
    expect(zonaDeCiudad(totana!, "Totana")).toBeNull();
    expect(zonaDeCiudad(totana!, "Polígono Industrial de Totana")).toBeNull();
    expect(zonaDeCiudad(totana!, "Polígono de la Cruz")).toBeNull();
    expect(zonaDeCiudad(totana!, "Polígono Industrial El Saladar")?.tipo).toBe("poligono");
    const nombresTotana = totana!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTotana).size).toBe(nombresTotana.length);
    expect(nombresTotana.filter((n) => totana!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(22);
    expect(nombresTotana.filter((n) => totana!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const albacete = ciudadUrbana("albacete");
    expect(albacete?.etiqueta).toBe("Albacete (Albacete)");
    expect(albacete?.nombre).toBe("Albacete");
    expect(zonaDeCiudad(albacete!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Fátima")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Polígono San Antón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Campollano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Aguas Nuevas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Cerrolobo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Urbanización Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(albacete!, "Ensanche")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Cañicas")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Cerro Lobo")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Parque Empresarial de Campollano")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Polígono Industrial de Romica")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Ajusa")).toBeNull();
    expect(zonaDeCiudad(albacete!, "Parque Empresarial Campollano")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(albacete!, "Polígono Industrial Romica")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(albacete!, "Polígono Industrial de la Automoción")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(albacete!, "Parque Aeronáutico y Logístico de Albacete")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(albacete!, "Parque Científico y Tecnológico de Castilla-La Mancha")?.tipo).toBe("poligono");
    const nombresAlbacete = albacete!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlbacete).size).toBe(nombresAlbacete.length);
    expect(nombresAlbacete.filter((n) => albacete!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(85);
    expect(nombresAlbacete.filter((n) => albacete!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const hellin = ciudadUrbana("hellin");
    expect(hellin?.etiqueta).toBe("Hellín (Albacete)");
    expect(hellin?.nombre).toBe("Hellín");
    expect(zonaDeCiudad(hellin!, "San Rafael")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "El Calvario")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Santa Bárbara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Agramón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Las Minas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Nava de Campaña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Torre Uchea")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(hellin!, "Minas")).toBeNull();
    expect(zonaDeCiudad(hellin!, "Horca")).toBeNull();
    expect(zonaDeCiudad(hellin!, "Nava de Campana")).toBeNull();
    expect(zonaDeCiudad(hellin!, "Uchea")).toBeNull();
    expect(zonaDeCiudad(hellin!, "El Lugarico")).toBeNull();
    expect(zonaDeCiudad(hellin!, "Calvario")).toBeNull();
    expect(zonaDeCiudad(hellin!, "San Rafael 3ª Fase")).toBeNull();
    expect(zonaDeCiudad(hellin!, "Polígono Industrial La Losilla")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(hellin!, "Polígono Industrial de la Fuente")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(hellin!, "Polígono Industrial San Rafael")?.tipo).toBe("poligono");
    const nombresHellin = hellin!.zonas.map((z) => z.nombre);
    expect(new Set(nombresHellin).size).toBe(nombresHellin.length);
    expect(nombresHellin.filter((n) => hellin!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(15);
    expect(nombresHellin.filter((n) => hellin!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const ciudadreal = ciudadUrbana("ciudadreal");
    expect(ciudadreal?.etiqueta).toBe("Ciudad Real (Ciudad Real)");
    expect(ciudadreal?.nombre).toBe("Ciudad Real");
    expect(zonaDeCiudad(ciudadreal!, "Plaza Mayor")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "El Torreón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "Puerta de Toledo-Atalaya")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "Las Casas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "La Poblachuela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "Larache")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciudadreal!, "Santa María")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "San Pedro")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Santiago")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Oriente")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "La Corredera")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Poniente")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Alarcos")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "La Peseta")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Pío XII")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Jacobo Roldán")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Puerta de Toledo")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Atalaya")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Puerta Santa María")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Puerta del AVE")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Polígono Industrial Carretera de Carrión")).toBeNull();
    expect(zonaDeCiudad(ciudadreal!, "Polígono Industrial Avanzado")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ciudadreal!, "Polígono Industrial Larache")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ciudadreal!, "Polígono Industrial Puerta de Toledo")?.tipo).toBe("poligono");
    const nombresCiudadReal = ciudadreal!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCiudadReal).size).toBe(nombresCiudadReal.length);
    expect(nombresCiudadReal.filter((n) => ciudadreal!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(20);
    expect(nombresCiudadReal.filter((n) => ciudadreal!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const puertollano = ciudadUrbana("puertollano");
    expect(puertollano?.etiqueta).toBe("Puertollano (Ciudad Real)");
    expect(puertollano?.nombre).toBe("Puertollano");
    expect(zonaDeCiudad(puertollano!, "Santa Ana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "Las Mercedes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "Fraternidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "El Villar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "Constitución")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "Centro Sur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertollano!, "El Pino")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Las 600")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "El Villar de Puertollano")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Abulagar")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "La Constitución")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Centro")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Puertollano")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "La Nava I")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "La Nava III")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Polígono Industrial de La Nava")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Polígono Industrial de Sepes")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Polígono Industrial Aragonesas")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Industrias Aragonesas")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Complejo Industrial")).toBeNull();
    expect(zonaDeCiudad(puertollano!, "Polígono Industrial La Nava")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(puertollano!, "Polígono Industrial Sepes")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(puertollano!, "Polígono Aragonesas")?.tipo).toBe("poligono");
    const nombresPuertollano = puertollano!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPuertollano).size).toBe(nombresPuertollano.length);
    expect(nombresPuertollano.filter((n) => puertollano!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(11);
    expect(nombresPuertollano.filter((n) => puertollano!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const tomelloso = ciudadUrbana("tomelloso");
    expect(tomelloso?.etiqueta).toBe("Tomelloso (Ciudad Real)");
    expect(tomelloso?.nombre).toBe("Tomelloso");
    expect(zonaDeCiudad(tomelloso!, "San José Obrero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "Nuevo Tomelloso")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "José María del Moral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "El Carmen")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "El Pilar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "Maternidad")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "Europa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tomelloso!, "De San José Obrero")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "De San Antonio")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Del Nuevo Tomelloso")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "José María Del Moral")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Del Carmen")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Carmen")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Del Pilar")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Pilar")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "De Maternidad")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "De San Juan")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "De Europa")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Centro")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Tomelloso")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Parque Empresarial Los Portales")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Polígono SEPES Los Portales")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Polígono de Los Portales")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Polígono El Bombo")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial 23-32")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Virgen de las Viñas")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Bodegas Fundador")).toBeNull();
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial El Bombo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial Los Portales")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial 22")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial 23")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(tomelloso!, "Polígono Industrial 32")?.tipo).toBe("poligono");
    const nombresTomelloso = tomelloso!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTomelloso).size).toBe(nombresTomelloso.length);
    expect(nombresTomelloso.filter((n) => tomelloso!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(9);
    expect(nombresTomelloso.filter((n) => tomelloso!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const alcazar = ciudadUrbana("alcazardesanjuan");
    expect(alcazar?.etiqueta).toBe("Alcázar de San Juan (Ciudad Real)");
    expect(alcazar?.nombre).toBe("Alcázar de San Juan");
    expect(zonaDeCiudad(alcazar!, "Goya")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "La Pradera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "Los Devis")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "El Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "El Porvenir")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "El Santo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "Cinco Casas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "Alameda de Cervera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(alcazar!, "Barrio de Goya")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Barrio La Pradera")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Arenal")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Porvenir")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Barrio del Casco Antiguo")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Urbanización Av. Pablo Iglesias")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Alcázar de San Juan")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Alces I")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Alces II")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Alces III")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Emilio Castro P1")).toBeNull();
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Alces")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(alcazar!, "Polígono Industrial Emilio Castro")?.tipo).toBe("poligono");
    const nombresAlcazar = alcazar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlcazar).size).toBe(nombresAlcazar.length);
    expect(nombresAlcazar.filter((n) => alcazar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    expect(nombresAlcazar.filter((n) => alcazar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const valdepenas = ciudadUrbana("valdepenas");
    expect(valdepenas?.etiqueta).toBe("Valdepeñas (Ciudad Real)");
    expect(valdepenas?.nombre).toBe("Valdepeñas");
    expect(zonaDeCiudad(valdepenas!, "Fátima")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "La Manzana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "El Cristo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "El Lucero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "Cachiporro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "Consolación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "Zona Paseo de la Estación-Calle Cristo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(valdepenas!, "Barrio de Fátima")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Cristo")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Lucero")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Barrio Zona Centro")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Valdepeñas")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial Entrecaminos I")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial Entrecaminos II")).toBeNull();
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial Avenida del Vino")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial El Cachiporro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial Entrecaminos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdepenas!, "Polígono Industrial 1575")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(valdepenas!, "Polígono Logístico de Consolación")?.tipo).toBe("poligono");
    const nombresValdepenas = valdepenas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresValdepenas).size).toBe(nombresValdepenas.length);
    expect(nombresValdepenas.filter((n) => valdepenas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(19);
    expect(nombresValdepenas.filter((n) => valdepenas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
    const cuenca = ciudadUrbana("cuenca");
    expect(cuenca?.etiqueta).toBe("Cuenca (Cuenca)");
    expect(cuenca?.nombre).toBe("Cuenca");
    expect(zonaDeCiudad(cuenca!, "Buenavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Cerro de la Estrella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Los Tiradores Altos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Los Tiradores Bajos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Cólliga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Colliguilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cuenca!, "Cerro de la Horca")).toBeNull();
    expect(zonaDeCiudad(cuenca!, "Cuenca")).toBeNull();
    expect(zonaDeCiudad(cuenca!, "Polígono Industrial Campsa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cuenca!, "Polígono Industrial SEPES")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cuenca!, "Zona Industrial Carretera de Madrid")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(cuenca!, "Zona Industrial Avenida de los Alfares")?.tipo).toBe("poligono");
    const nombresCuenca = cuenca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCuenca).size).toBe(nombresCuenca.length);
    expect(nombresCuenca.filter((n) => cuenca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    expect(nombresCuenca.filter((n) => cuenca!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(10);
    const guadalajara = ciudadUrbana("guadalajara");
    expect(guadalajara?.etiqueta).toBe("Guadalajara (Guadalajara)");
    expect(guadalajara?.nombre).toBe("Guadalajara");
    expect(zonaDeCiudad(guadalajara!, "Aguas Vivas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(guadalajara!, "Los Escritores")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(guadalajara!, "Balconcillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(guadalajara!, "Taracena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(guadalajara!, "Río Henares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(guadalajara!, "Barrio de los Escritores")).toBeNull();
    expect(zonaDeCiudad(guadalajara!, "Guadalajara")).toBeNull();
    expect(zonaDeCiudad(guadalajara!, "Parque Empresarial El Ruiseñor")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(guadalajara!, "Parque Logístico Puerta Centro-Ciudad del Transporte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(guadalajara!, "Polígono Industrial El Balconcillo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(guadalajara!, "Polígono Industrial El Henares")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(guadalajara!, "Polígono Industrial El Henares-Ampliación")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(guadalajara!, "Zona Industrial de Taracena")?.tipo).toBe("poligono");
    const nombresGuadalajara = guadalajara!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGuadalajara).size).toBe(nombresGuadalajara.length);
    expect(nombresGuadalajara.filter((n) => guadalajara!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresGuadalajara.filter((n) => guadalajara!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const azuqueca = ciudadUrbana("azuqueca");
    expect(azuqueca?.etiqueta).toBe("Azuqueca de Henares (Guadalajara)");
    expect(azuqueca?.nombre).toBe("Azuqueca de Henares");
    expect(zonaDeCiudad(azuqueca!, "Asfain")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "La Estación")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "El Vallejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "El Foro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "Parque del Vallejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "Azuqueca Norte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(azuqueca!, "Barrio de La Estación")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Barrio del Vallejo")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Vallejo")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Barrio del Foro")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Foro")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Azuqueca de Henares")).toBeNull();
    expect(zonaDeCiudad(azuqueca!, "Polígono Industrial Aida I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(azuqueca!, "Polígono Industrial Aida II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(azuqueca!, "Polígono Industrial Miralcampo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(azuqueca!, "Polígono Industrial Sena")?.tipo).toBe("poligono");
    const nombresAzuqueca = azuqueca!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAzuqueca).size).toBe(nombresAzuqueca.length);
    expect(nombresAzuqueca.filter((n) => azuqueca!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(16);
    expect(nombresAzuqueca.filter((n) => azuqueca!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(7);
    const oviedo = ciudadUrbana("oviedo");
    expect(oviedo?.etiqueta).toBe("Oviedo (Asturias)");
    expect(oviedo?.nombre).toBe("Oviedo");
    expect(zonaDeCiudad(oviedo!, "Antiguo-Casco Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oviedo!, "Olloniego")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oviedo!, "Tudela Veguín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oviedo!, "Trubia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oviedo!, "Villamiana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(oviedo!, "Oviedo")).toBeNull();
    expect(zonaDeCiudad(oviedo!, "Área Industrial de Olloniego-Tudela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(oviedo!, "Área Industrial de Tudela Agüeria")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(oviedo!, "Área Industrial de Trubia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(oviedo!, "Polígono Industrial Olloniego")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(oviedo!, "Polígono Industrial de Olloniego-Tudela")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(oviedo!, "Polígono Industrial de Tudela Veguín")?.tipo).toBe("poligono");
    const nombresOviedo = oviedo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresOviedo).size).toBe(nombresOviedo.length);
    expect(nombresOviedo.filter((n) => oviedo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(43);
    expect(nombresOviedo.filter((n) => oviedo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(9);
    const ames = ciudadUrbana("ames");
    expect(ames?.etiqueta).toBe("Ames (A Coruña)");
    expect(ames?.nombre).toBe("Ames");
    expect(zonaDeCiudad(ames!, "Agrón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "O Milladoiro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "Ames (San Tomé)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "Bertamiráns")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "Bertamiráns – O Bosque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "Ventín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ames!, "Ames")).toBeNull();
    expect(zonaDeCiudad(ames!, "Polígono Industrial de O Milladoiro")).toBeNull();
    expect(zonaDeCiudad(ames!, "Parque Empresarial Novo Milladoiro")?.tipo).toBe("poligono");
    const nombresAmes = ames!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAmes).size).toBe(nombresAmes.length);
    expect(nombresAmes.filter((n) => ames!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    expect(nombresAmes.filter((n) => ames!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const arteixo = ciudadUrbana("arteixo");
    expect(arteixo?.etiqueta).toBe("Arteixo (A Coruña)");
    expect(arteixo?.nombre).toBe("Arteixo");
    expect(zonaDeCiudad(arteixo!, "A Baiuca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Meicende")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Morás")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Suevos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Sol y Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Urbanización Sol y Mar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Vioño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arteixo!, "Parque Empresarial de Morás")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arteixo!, "Parque Empresarial de Suevos")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arteixo!, "Polígono Industrial de Sabón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arteixo!, "Polígono Industrial O Petón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arteixo!, "Puerto Exterior de Punta Langosteira")?.tipo).toBe("poligono");
    const nombresArteixo = arteixo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArteixo).size).toBe(nombresArteixo.length);
    expect(nombresArteixo.filter((n) => arteixo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(29);
    expect(nombresArteixo.filter((n) => arteixo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const carballo = ciudadUrbana("carballo");
    expect(carballo?.etiqueta).toBe("Carballo (A Coruña)");
    expect(carballo?.nombre).toBe("Carballo");
    expect(zonaDeCiudad(carballo!, "A Granxa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carballo!, "Bértoa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carballo!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carballo!, "Vilela")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(carballo!, "Parque Empresarial de Bértoa fase I")).toBeNull();
    expect(zonaDeCiudad(carballo!, "Parque Empresarial de Bértoa fase II")).toBeNull();
    expect(zonaDeCiudad(carballo!, "Parque Empresarial de Bértoa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(carballo!, "Zona Industrial de Queo de Arriba")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(carballo!, "Zona Industrial de Industrias Calvo")?.tipo).toBe("poligono");
    const nombresCarballo = carballo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCarballo).size).toBe(nombresCarballo.length);
    expect(nombresCarballo.filter((n) => carballo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(23);
    expect(nombresCarballo.filter((n) => carballo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(3);
    const culleredo = ciudadUrbana("culleredo");
    expect(culleredo?.etiqueta).toBe("Culleredo (A Coruña)");
    expect(culleredo?.nombre).toBe("Culleredo");
    expect(zonaDeCiudad(culleredo!, "Almeiras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "A Marisqueira")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "Centro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "Ledoño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "Alvedro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "Monte Xalo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(culleredo!, "Centro Logístico de Transporte de Ledoño")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(culleredo!, "Parque Empresarial de Alvedro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(culleredo!, "Polígono Industrial A Granxa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(culleredo!, "Polígono Industrial A Marisqueira")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(culleredo!, "Zona Industrial de Ledoño")?.tipo).toBe("poligono");
    const nombresCulleredo = culleredo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCulleredo).size).toBe(nombresCulleredo.length);
    expect(nombresCulleredo.filter((n) => culleredo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(24);
    expect(nombresCulleredo.filter((n) => culleredo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(5);
    const ribeira = ciudadUrbana("ribeira");
    expect(ribeira?.etiqueta).toBe("Ribeira (A Coruña)");
    expect(ribeira?.nombre).toBe("Ribeira");
    expect(zonaDeCiudad(ribeira!, "Aguiño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Ribeira (Santa Uxía)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Oleiros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Palmeira")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Areeiros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Areeiros de Carreira")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ribeira!, "Ribeira")).toBeNull();
    expect(zonaDeCiudad(ribeira!, "Santa Uxía")).toBeNull();
    expect(zonaDeCiudad(ribeira!, "Polígono Industrial de Xarás")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(ribeira!, "Nuevo Polígono Industrial de Ribeira (Oleiros-Palmeira)")?.tipo).toBe("poligono");
    const nombresRibeira = ribeira!.zonas.map((z) => z.nombre);
    expect(new Set(nombresRibeira).size).toBe(nombresRibeira.length);
    expect(nombresRibeira.filter((n) => ribeira!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(26);
    expect(nombresRibeira.filter((n) => ribeira!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(2);
    const lanucia = ciudadUrbana("lanucia");
    expect(lanucia?.etiqueta).toBe("La Nucía (Alicante)");
    expect(lanucia?.nombre).toBe("La Nucía");
    expect(zonaDeCiudad(lanucia!, "Arcos Este")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "Colina, La")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "La Nucía Pueblo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "Nou Espai I")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "Nou Espai II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "Varadero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lanucia!, "La Nucía")).toBeNull();
    expect(zonaDeCiudad(lanucia!, "Polígono Industrial L'Alberca")?.tipo).toBe("poligono");
    const nombresLaNucia = lanucia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLaNucia).size).toBe(nombresLaNucia.length);
    expect(nombresLaNucia.filter((n) => lanucia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(43);
    expect(nombresLaNucia.filter((n) => lanucia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const aviles = ciudadUrbana("aviles");
    expect(aviles?.etiqueta).toBe("Avilés (Asturias)");
    expect(aviles?.nombre).toBe("Avilés");
    expect(zonaDeCiudad(aviles!, "Buenavista")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aviles!, "Polígono de La Magdalena")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aviles!, "Valliniello")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aviles!, "San Juan de Nieva")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aviles!, "Avilés")).toBeNull();
    expect(zonaDeCiudad(aviles!, "PEPA")).toBeNull();
    expect(zonaDeCiudad(aviles!, "Parque Empresarial Principado de Asturias (PEPA)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aviles!, "Polígono Industrial de Las Arobias")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aviles!, "Polígono Industrial de La Magdalena")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aviles!, "Polígono Industrial de Valliniello")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(aviles!, "Zona Industrial de San Juan de Nieva")?.tipo).toBe("poligono");
    const nombresAviles = aviles!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAviles).size).toBe(nombresAviles.length);
    expect(nombresAviles.filter((n) => aviles!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(27);
    expect(nombresAviles.filter((n) => aviles!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(6);
    const langreo = ciudadUrbana("langreo");
    expect(langreo?.etiqueta).toBe("Langreo (Asturias)");
    expect(langreo?.nombre).toBe("Langreo");
    expect(zonaDeCiudad(langreo!, "Barros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "La Felguera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "La Felguera - Barrio Urquijo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "Lada")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "Riaño")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "La Felguera - Grupo La Concordia")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(langreo!, "Langreo")).toBeNull();
    expect(zonaDeCiudad(langreo!, "Ciudad Industrial Valnalón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Planta Industrial Alas Iberia")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Planta Industrial Industrial Química del Nalón")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Polígono Industrial Riaño I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Polígono Industrial Riaño II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Polígono Industrial Riaño III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(langreo!, "Zona Industrial de Barros")?.tipo).toBe("poligono");
    const nombresLangreo = langreo!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLangreo).size).toBe(nombresLangreo.length);
    expect(nombresLangreo.filter((n) => langreo!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(28);
    expect(nombresLangreo.filter((n) => langreo!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const mieres = ciudadUrbana("mieres");
    expect(mieres?.etiqueta).toBe("Mieres (Asturias)");
    expect(mieres?.nombre).toBe("Mieres");
    expect(zonaDeCiudad(mieres!, "Ablaña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mieres!, "Baiña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mieres!, "Mieres del Camín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mieres!, "Ujo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mieres!, "Vega de Arriba")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mieres!, "Mieres")).toBeNull();
    expect(zonaDeCiudad(mieres!, "Vega de Baiña")).toBeNull();
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Baiña")).toBeNull();
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Ablaña")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Baiña (Vega de Baiña)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Las Lleras (Ujo)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Loredo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(mieres!, "Polígono Industrial Vega de Arriba")?.tipo).toBe("poligono");
    const nombresMieres = mieres!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMieres).size).toBe(nombresMieres.length);
    expect(nombresMieres.filter((n) => mieres!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(17);
    expect(nombresMieres.filter((n) => mieres!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(11);
    const siero = ciudadUrbana("siero");
    expect(siero?.etiqueta).toBe("Siero (Asturias)");
    expect(siero?.nombre).toBe("Siero");
    expect(zonaDeCiudad(siero!, "Anes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "La Pola Siero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "Granda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "Viella")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "El Berrón")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "Lugones")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(siero!, "Siero")).toBeNull();
    expect(zonaDeCiudad(siero!, "Águila del Nora")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(siero!, "Águila del Nora")!)).toBe("Polígono · Águila del Nora");
    expect(zonaDeCiudad(siero!, "Berrón Este")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(siero!, "Berrón Oeste")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(siero!, "Berrón Sur")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(siero!, "Polígono · Granda")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(siero!, "Polígono · Granda")!)).toBe("Polígono · Granda");
    expect(zonaDeCiudad(siero!, "Polígono · Viella")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(siero!, "Lugones Norte")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(siero!, "Lugones Sur")?.tipo).toBe("poligono");
    const nombresSiero = siero!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSiero).size).toBe(nombresSiero.length);
    expect(nombresSiero.filter((n) => siero!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(34);
    expect(nombresSiero.filter((n) => siero!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(23);
    const martorell = ciudadUrbana("martorell");
    expect(martorell?.etiqueta).toBe("Martorell (Barcelona)");
    expect(martorell?.nombre).toBe("Martorell");
    expect(zonaDeCiudad(martorell!, "Buenos Aires")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(martorell!, "Martorell Vell (La Vila)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(martorell!, "Can Bros")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(martorell!, "Can Cases")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(martorell!, "Rosanes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(martorell!, "Martorell")).toBeNull();
    expect(zonaDeCiudad(martorell!, "Can Cases–Can Sunyol")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "Can Cases–Can Sunyol")!)).toBe("Polígono · Can Cases–Can Sunyol");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "El Congost")!)).toBe("Polígono · El Congost");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "L'Empalme")!)).toBe("Polígono · L'Empalme");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "La Torre")!)).toBe("Polígono · La Torre");
    expect(zonaDeCiudad(martorell!, "Polígono SEAT")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "Polígono SEAT")!)).toBe("Polígono SEAT");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "Polígono Solvay")!)).toBe("Polígono Solvay");
    expect(zonaDeCiudad(martorell!, "Polígono · Can Bros")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "Polígono · Can Bros")!)).toBe("Polígono · Can Bros");
    expect(zonaDeCiudad(martorell!, "Polígono · Rosanes")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(martorell!, "Polígono · Rosanes")!)).toBe("Polígono · Rosanes");
    const nombresMartorell = martorell!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMartorell).size).toBe(nombresMartorell.length);
    expect(nombresMartorell.filter((n) => martorell!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(13);
    expect(nombresMartorell.filter((n) => martorell!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(8);
  });

  it("los desplegables van de la A a la Z y conservan todos los nombres", () => {
    const ciudades = ciudadesParaDesplegable();
    expect(ciudades).toHaveLength(CIUDADES_URBANAS.length);
    expect(ciudades.map((c) => c.value).sort()).toEqual(
      CIUDADES_URBANAS.map((c) => c.id).sort()
    );
    const negritas = ciudades.filter((c) => c.negrita).map((c) => c.label);
    for (let i = 1; i < negritas.length; i++) {
      expect(compararTextoEs(negritas[i - 1], negritas[i])).toBeLessThanOrEqual(0);
    }
    const burgosIdx = ciudades.findIndex((c) => c.value === "burgos");
    expect(ciudades[burgosIdx]?.negrita).toBe(true);
    expect(ciudades[burgosIdx + 1]?.label).toBe("Aranda de Duero");
    expect(ciudades[burgosIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[burgosIdx + 2]?.label).toBe("Miranda de Ebro");
    const santaCruzTenerife = ciudadUrbana("santacruztenerife");
    expect(santaCruzTenerife?.etiqueta).toBe(
      "Santa Cruz de Tenerife (Santa Cruz de Tenerife)"
    );
    expect(santaCruzTenerife?.nombre).toBe("Santa Cruz de Tenerife");
    expect(zonaDeCiudad(santaCruzTenerife!, "Añaza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaCruzTenerife!, "Chamberí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaCruzTenerife!, "Cueva Bermeja")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(santaCruzTenerife!, "Mayorazgo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaCruzTenerife!, "Moraditas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaCruzTenerife!, "Zona Centro")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(santaCruzTenerife!, "Santa Cruz de Tenerife")).toBeNull();
    expect(
      zonaDeCiudad(santaCruzTenerife!, "Chamberí (zona industrial)")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(santaCruzTenerife!, "Costa Sur (polígono industrial)")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(santaCruzTenerife!, "Cueva Bermeja (zona industrial)")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(santaCruzTenerife!, "El Mayorazgo (polígono industrial)")
        ?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(santaCruzTenerife!, "Las Moraditas (zona industrial)")?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(
        zonaDeCiudad(santaCruzTenerife!, "Costa Sur (polígono industrial)")!
      )
    ).toBe("Polígono · Costa Sur (polígono industrial)");
    const nombresSantaCruzTf = santaCruzTenerife!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaCruzTf).size).toBe(nombresSantaCruzTf.length);
    expect(
      nombresSantaCruzTf.filter(
        (n) =>
          santaCruzTenerife!.zonas.find((z) => z.nombre === n)?.tipo ===
          "barrio"
      ).length
    ).toBe(82);
    expect(
      nombresSantaCruzTf.filter(
        (n) =>
          santaCruzTenerife!.zonas.find((z) => z.nombre === n)?.tipo ===
          "poligono"
      ).length
    ).toBe(12);
    const santaCruzTfIdx = ciudades.findIndex(
      (c) => c.value === "santacruztenerife"
    );
    expect(ciudades[santaCruzTfIdx]?.label).toBe("Santa Cruz de Tenerife");
    expect(ciudades[santaCruzTfIdx]?.negrita).toBe(true);
    expect(ciudades[santaCruzTfIdx - 1]?.label).toBe("Irun");
    expect(ciudades[santaCruzTfIdx + 1]?.label).toBe("Adeje");
    expect(ciudades[santaCruzTfIdx + 1]?.negrita).toBeUndefined();
    const adeje = ciudadUrbana("adeje");
    expect(adeje?.etiqueta).toBe("Adeje (Santa Cruz de Tenerife)");
    expect(adeje?.nombre).toBe("Adeje");
    expect(zonaDeCiudad(adeje!, "Adeje Casco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(adeje!, "Costa Adeje")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(adeje!, "Los Olivos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(adeje!, "Sueño Azul")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(adeje!, "Adeje")).toBeNull();
    expect(
      zonaDeCiudad(adeje!, "La Atalaya – Barranco de las Torres")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(adeje!, "Polígono · Los Olivos")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(adeje!, "Polígono · Los Olivos")!)).toBe(
      "Polígono · Los Olivos"
    );
    const nombresAdeje = adeje!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAdeje).size).toBe(nombresAdeje.length);
    expect(
      nombresAdeje.filter(
        (n) => adeje!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(29);
    expect(
      nombresAdeje.filter(
        (n) => adeje!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const adejeIdx = ciudades.findIndex((c) => c.value === "adeje");
    expect(ciudades[adejeIdx]?.label).toBe("Adeje");
    expect(ciudades[adejeIdx]?.negrita).toBeUndefined();
    expect(ciudades[adejeIdx - 1]?.label).toBe("Santa Cruz de Tenerife");
    expect(ciudades[adejeIdx + 1]?.label).toBe("Arona");
    expect(ciudades[adejeIdx + 1]?.negrita).toBeUndefined();
    const arona = ciudadUrbana("arona");
    expect(arona?.etiqueta).toBe("Arona (Santa Cruz de Tenerife)");
    expect(arona?.nombre).toBe("Arona");
    expect(zonaDeCiudad(arona!, "Arona (casco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Los Cristianos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Playa de las Américas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Cho")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Cho II")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Costa del Silencio")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arona!, "Arona")).toBeNull();
    expect(zonaDeCiudad(arona!, "Cho (Cho II)")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(arona!, "Costa del Silencio (zona industrial)")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(arona!, "Parque La Reina")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(arona!, "Parque La Reina")!)).toBe(
      "Polígono · Parque La Reina"
    );
    const nombresArona = arona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArona).size).toBe(nombresArona.length);
    expect(
      nombresArona.filter(
        (n) => arona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(37);
    expect(
      nombresArona.filter(
        (n) => arona!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const aronaIdx = ciudades.findIndex((c) => c.value === "arona");
    expect(ciudades[aronaIdx]?.label).toBe("Arona");
    expect(ciudades[aronaIdx]?.negrita).toBeUndefined();
    expect(ciudades[aronaIdx - 1]?.label).toBe("Adeje");
    expect(ciudades[aronaIdx + 1]?.label).toBe("Granadilla de Abona");
    expect(ciudades[aronaIdx + 1]?.negrita).toBeUndefined();
    const granadilla = ciudadUrbana("granadilla");
    expect(granadilla?.etiqueta).toBe(
      "Granadilla de Abona (Santa Cruz de Tenerife)"
    );
    expect(granadilla?.nombre).toBe("Granadilla de Abona");
    expect(
      zonaDeCiudad(granadilla!, "Granadilla de Abona (casco)")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(granadilla!, "El Médano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granadilla!, "San Isidro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granadilla!, "Los Abrigos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granadilla!, "Yaco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(granadilla!, "Granadilla de Abona")).toBeNull();
    expect(
      zonaDeCiudad(granadilla!, "Polígono Industrial de Granadilla")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(granadilla!, "SP2-01")).toBeNull();
    expect(zonaDeCiudad(granadilla!, "Parque Tecnológico")).toBeNull();
    expect(
      etiquetaZona(
        zonaDeCiudad(granadilla!, "Polígono Industrial de Granadilla")!
      )
    ).toBe("Polígono Industrial de Granadilla");
    const nombresGranadilla = granadilla!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGranadilla).size).toBe(nombresGranadilla.length);
    expect(
      nombresGranadilla.filter(
        (n) => granadilla!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(37);
    expect(
      nombresGranadilla.filter(
        (n) =>
          granadilla!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(1);
    const granadillaIdx = ciudades.findIndex((c) => c.value === "granadilla");
    expect(ciudades[granadillaIdx]?.label).toBe("Granadilla de Abona");
    expect(ciudades[granadillaIdx]?.negrita).toBeUndefined();
    expect(ciudades[granadillaIdx - 1]?.label).toBe("Arona");
    expect(ciudades[granadillaIdx + 1]?.label).toBe("La Orotava");
    expect(ciudades[granadillaIdx + 1]?.negrita).toBeUndefined();
    const laOrotava = ciudadUrbana("laorotava");
    expect(laOrotava?.etiqueta).toBe("La Orotava (Santa Cruz de Tenerife)");
    expect(laOrotava?.nombre).toBe("La Orotava");
    expect(
      zonaDeCiudad(laOrotava!, "La Orotava (casco histórico y centro)")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(laOrotava!, "La Perdoma")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOrotava!, "Pinolere")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOrotava!, "Pinoleris")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOrotava!, "San Jerónimo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOrotava!, "Las Cañadas del Teide")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(laOrotava!, "La Orotava")).toBeNull();
    expect(
      zonaDeCiudad(laOrotava!, "Polígono Industrial San Jerónimo")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(laOrotava!, "El Trompo")).toBeNull();
    expect(zonaDeCiudad(laOrotava!, "La Villa")).toBeNull();
    expect(
      etiquetaZona(
        zonaDeCiudad(laOrotava!, "Polígono Industrial San Jerónimo")!
      )
    ).toBe("Polígono Industrial San Jerónimo");
    const nombresLaOrotava = laOrotava!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLaOrotava).size).toBe(nombresLaOrotava.length);
    expect(
      nombresLaOrotava.filter(
        (n) => laOrotava!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(33);
    expect(
      nombresLaOrotava.filter(
        (n) =>
          laOrotava!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(1);
    const laOrotavaIdx = ciudades.findIndex((c) => c.value === "laorotava");
    expect(ciudades[laOrotavaIdx]?.label).toBe("La Orotava");
    expect(ciudades[laOrotavaIdx]?.negrita).toBeUndefined();
    expect(ciudades[laOrotavaIdx - 1]?.label).toBe("Granadilla de Abona");
    expect(ciudades[laOrotavaIdx + 1]?.label).toBe("Los Realejos");
    expect(ciudades[laOrotavaIdx + 1]?.negrita).toBeUndefined();
    const losRealejos = ciudadUrbana("losrealejos");
    expect(losRealejos?.etiqueta).toBe(
      "Los Realejos (Santa Cruz de Tenerife)"
    );
    expect(losRealejos?.nombre).toBe("Los Realejos");
    expect(zonaDeCiudad(losRealejos!, "Realejo Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(losRealejos!, "Realejo Bajo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(losRealejos!, "Icod el Alto")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(losRealejos!, "San Benito")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(losRealejos!, "Los Realejos")).toBeNull();
    expect(zonaDeCiudad(losRealejos!, "La Gañanía")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(losRealejos!, "Polígono · San Benito")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(losRealejos!, "Polígono · San Benito")!)).toBe(
      "Polígono · San Benito"
    );
    const nombresLosRealejos = losRealejos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLosRealejos).size).toBe(nombresLosRealejos.length);
    expect(
      nombresLosRealejos.filter(
        (n) =>
          losRealejos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(21);
    expect(
      nombresLosRealejos.filter(
        (n) =>
          losRealejos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const losRealejosIdx = ciudades.findIndex((c) => c.value === "losrealejos");
    expect(ciudades[losRealejosIdx]?.label).toBe("Los Realejos");
    expect(ciudades[losRealejosIdx]?.negrita).toBeUndefined();
    expect(ciudades[losRealejosIdx - 1]?.label).toBe("La Orotava");
    expect(ciudades[losRealejosIdx + 1]?.label).toBe(
      "San Cristóbal de La Laguna"
    );
    expect(ciudades[losRealejosIdx + 1]?.negrita).toBeUndefined();
    const laLaguna = ciudadUrbana("lalaguna");
    expect(laLaguna?.etiqueta).toBe(
      "San Cristóbal de La Laguna (Santa Cruz de Tenerife)"
    );
    expect(laLaguna?.nombre).toBe("San Cristóbal de La Laguna");
    expect(zonaDeCiudad(laLaguna!, "La Laguna (casco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laLaguna!, "Tejina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laLaguna!, "Taco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laLaguna!, "Bajamar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laLaguna!, "Punta del Hidalgo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laLaguna!, "San Cristóbal de La Laguna")).toBeNull();
    expect(zonaDeCiudad(laLaguna!, "Las Torres de Taco")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(
        laLaguna!,
        "Los Majuelos (incluye el ámbito del Polígono 5e)"
      )?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(
        laLaguna!,
        "Parque Científico y Tecnológico de Tenerife – Enclave Las Mantecas (INtech La Laguna e IACtec)"
      )?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(
        laLaguna!,
        "Parque Científico y Tecnológico de Tenerife – Enclave Innovaparq ULL"
      )?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(laLaguna!, "Polígono 5e")).toBeNull();
    const nombresLaLaguna = laLaguna!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLaLaguna).size).toBe(nombresLaLaguna.length);
    expect(
      nombresLaLaguna.filter(
        (n) => laLaguna!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(24);
    expect(
      nombresLaLaguna.filter(
        (n) => laLaguna!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(4);
    const laLagunaIdx = ciudades.findIndex((c) => c.value === "lalaguna");
    expect(ciudades[laLagunaIdx]?.label).toBe("San Cristóbal de La Laguna");
    expect(ciudades[laLagunaIdx]?.negrita).toBeUndefined();
    expect(ciudades[laLagunaIdx - 1]?.label).toBe("Los Realejos");
    expect(ciudades[laLagunaIdx + 1]?.label).toBe("Santander");
    expect(ciudades[laLagunaIdx + 1]?.negrita).toBe(true);
    const santanderIdx = ciudades.findIndex((c) => c.value === "santander");
    expect(ciudades[santanderIdx]?.label).toBe("Santander");
    expect(ciudades[santanderIdx]?.negrita).toBe(true);
    expect(ciudades[santanderIdx - 1]?.label).toBe(
      "San Cristóbal de La Laguna"
    );
    expect(ciudades[santanderIdx + 1]?.label).toBe("Camargo");
    expect(ciudades[santanderIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[santanderIdx + 2]?.label).toBe("Castro-Urdiales");
    expect(ciudades[santanderIdx + 3]?.label).toBe("Torrelavega");
    const madridIdx = ciudades.findIndex((c) => c.value === "madrid");
    expect(ciudades.slice(madridIdx, madridIdx + 34).map((c) => c.label)).toEqual([
      "Madrid",
      "Alcalá de Henares",
      "Alcobendas",
      "Alcorcón",
      "Aranjuez",
      "Arganda del Rey",
      "Arroyomolinos",
      "Boadilla del Monte",
      "Collado Villalba",
      "Colmenar Viejo",
      "Coslada",
      "Fuenlabrada",
      "Galapagar",
      "Getafe",
      "Las Rozas de Madrid",
      "Leganés",
      "Majadahonda",
      "Mejorada del Campo",
      "Móstoles",
      "Navalcarnero",
      "Paracuellos de Jarama",
      "Parla",
      "Pinto",
      "Pozuelo de Alarcón",
      "Rivas-Vaciamadrid",
      "San Fernando de Henares",
      "San Martín de la Vega",
      "San Sebastián de los Reyes",
      "Torrejón de Ardoz",
      "Torrelodones",
      "Tres Cantos",
      "Valdemoro",
      "Villanueva de la Cañada",
      "Villaviciosa de Odón",
    ]);
    expect(ciudades.find((c) => c.value === "malaga")?.negrita).toBe(true);
    const malagaIdx = ciudades.findIndex((c) => c.value === "malaga");
    expect(ciudades[malagaIdx + 1]?.label).toBe("Alhaurín de la Torre");
    expect(ciudades[malagaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 2]?.label).toBe("Alhaurín el Grande");
    expect(ciudades[malagaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 3]?.label).toBe("Antequera");
    expect(ciudades[malagaIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 4]?.label).toBe("Benalmádena");
    expect(ciudades[malagaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 5]?.label).toBe("Cártama");
    expect(ciudades[malagaIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 6]?.label).toBe("Coín");
    expect(ciudades[malagaIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 7]?.label).toBe("Estepona");
    expect(ciudades[malagaIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 8]?.label).toBe("Fuengirola");
    expect(ciudades[malagaIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 9]?.label).toBe("Marbella");
    expect(ciudades[malagaIdx + 9]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 10]?.label).toBe("Mijas");
    expect(ciudades[malagaIdx + 10]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 11]?.label).toBe("Rincón de la Victoria");
    expect(ciudades[malagaIdx + 11]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 12]?.label).toBe("Ronda");
    expect(ciudades[malagaIdx + 12]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 13]?.label).toBe("Torremolinos");
    expect(ciudades[malagaIdx + 13]?.negrita).toBeUndefined();
    expect(ciudades[malagaIdx + 14]?.label).toBe("Vélez-Málaga");
    expect(ciudades[malagaIdx + 14]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "almeria")?.negrita).toBe(true);
    const almeriaIdx = ciudades.findIndex((c) => c.value === "almeria");
    expect(ciudades[almeriaIdx + 1]?.label).toBe("El Ejido");
    expect(ciudades[almeriaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[almeriaIdx + 2]?.label).toBe("Níjar");
    expect(ciudades[almeriaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[almeriaIdx + 3]?.label).toBe("Roquetas de Mar");
    expect(ciudades[almeriaIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "huelva")?.negrita).toBe(true);
    const almonteIdx = ciudades.findIndex((c) => c.value === "almonte");
    expect(ciudades[almonteIdx]?.label).toBe("Almonte");
    expect(ciudades[almonteIdx]?.negrita).toBeUndefined();
    expect(ciudades[almonteIdx - 1]?.label).toBe("Huelva");
    expect(ciudades[almonteIdx - 1]?.negrita).toBe(true);
    expect(ciudades[almonteIdx + 1]?.label).toBe("Huesca");
    expect(ciudades[almonteIdx + 1]?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "huesca")?.label).toBe("Huesca");
    expect(ciudades.find((c) => c.value === "huesca")?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "teruel")?.label).toBe("Teruel");
    expect(ciudades.find((c) => c.value === "teruel")?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "toledo")?.label).toBe("Toledo");
    expect(ciudades.find((c) => c.value === "toledo")?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "valencia")?.label).toBe("Valencia");
    expect(ciudades.find((c) => c.value === "valencia")?.negrita).toBe(true);
    const valenciaIdx = ciudades.findIndex((c) => c.value === "valencia");
    expect(ciudades[valenciaIdx + 1]?.label).toBe("Alaquàs");
    expect(ciudades[valenciaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 2]?.label).toBe("Aldaia");
    expect(ciudades[valenciaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 3]?.label).toBe("Alzira");
    expect(ciudades[valenciaIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 4]?.label).toBe("Burjassot");
    expect(ciudades[valenciaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 5]?.label).toBe("Catarroja");
    expect(ciudades[valenciaIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 6]?.label).toBe("Gandia");
    expect(ciudades[valenciaIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 7]?.label).toBe("Manises");
    expect(ciudades[valenciaIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 8]?.label).toBe("Mislata");
    expect(ciudades[valenciaIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 9]?.label).toBe("Ontinyent");
    expect(ciudades[valenciaIdx + 9]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 10]?.label).toBe("Paterna");
    expect(ciudades[valenciaIdx + 10]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 11]?.label).toBe("Sagunto");
    expect(ciudades[valenciaIdx + 11]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 12]?.label).toBe("Torrent");
    expect(ciudades[valenciaIdx + 12]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 13]?.label).toBe("Xàtiva");
    expect(ciudades[valenciaIdx + 13]?.negrita).toBeUndefined();
    expect(ciudades[valenciaIdx + 14]?.label).toBe("Xirivella");
    expect(ciudades[valenciaIdx + 14]?.negrita).toBeUndefined();
    const toledoIdx = ciudades.findIndex((c) => c.value === "toledo");
    expect(ciudades[toledoIdx + 1]?.label).toBe("Illescas");
    expect(ciudades[toledoIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[toledoIdx + 2]?.label).toBe("Seseña");
    expect(ciudades[toledoIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[toledoIdx + 3]?.label).toBe("Talavera de la Reina");
    expect(ciudades[toledoIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "sevilla")?.negrita).toBe(true);
    const sevillaIdx = ciudades.findIndex((c) => c.value === "sevilla");
    expect(ciudades[sevillaIdx + 1]?.label).toBe("Alcalá de Guadaíra");
    expect(ciudades[sevillaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 2]?.label).toBe("Carmona");
    expect(ciudades[sevillaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 3]?.label).toBe("Coria del Río");
    expect(ciudades[sevillaIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 4]?.label).toBe("Dos Hermanas");
    expect(ciudades[sevillaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 5]?.label).toBe("Écija");
    expect(ciudades[sevillaIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 6]?.label).toBe("La Rinconada");
    expect(ciudades[sevillaIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 7]?.label).toBe("Los Palacios y Villafranca");
    expect(ciudades[sevillaIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 8]?.label).toBe("Mairena del Aljarafe");
    expect(ciudades[sevillaIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[sevillaIdx + 9]?.label).toBe("Utrera");
    expect(ciudades[sevillaIdx + 9]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "lleida")?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "lleida")?.label).toBe("Lleida");
    expect(ciudades.find((c) => c.value === "lucena")?.label).toBe("Lucena");
    expect(ciudades.find((c) => c.value === "lucena")?.negrita).toBeUndefined();
    const cordobaIdx = ciudades.findIndex((c) => c.value === "cordoba");
    expect(ciudades[cordobaIdx - 5]?.label).toBe("Ciudad Real");
    expect(ciudades[cordobaIdx - 5]?.negrita).toBe(true);
    expect(ciudades[cordobaIdx - 4]?.label).toBe("Alcázar de San Juan");
    expect(ciudades[cordobaIdx - 4]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx - 3]?.label).toBe("Puertollano");
    expect(ciudades[cordobaIdx - 3]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx - 2]?.label).toBe("Tomelloso");
    expect(ciudades[cordobaIdx - 2]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx - 1]?.label).toBe("Valdepeñas");
    expect(ciudades[cordobaIdx - 1]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx]?.label).toBe("Córdoba");
    expect(ciudades[cordobaIdx]?.negrita).toBe(true);
    expect(ciudades[cordobaIdx + 1]?.label).toBe("Lucena");
    expect(ciudades[cordobaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx + 2]?.label).toBe("Cuenca");
    expect(ciudades[cordobaIdx + 2]?.negrita).toBe(true);
    expect(ciudades[cordobaIdx + 3]?.label).toBe("Girona");
    expect(ciudades[cordobaIdx + 3]?.negrita).toBe(true);
    expect(ciudades[cordobaIdx + 4]?.label).toBe("Lloret de Mar");
    expect(ciudades[cordobaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[cordobaIdx + 5]?.label).toBe("Granada");
    expect(ciudades[cordobaIdx + 5]?.negrita).toBe(true);
    const girona = ciudadUrbana("girona");
    expect(girona?.etiqueta).toBe("Girona (Girona)");
    expect(girona?.nombre).toBe("Girona");
    expect(zonaDeCiudad(girona!, "Barri Vell")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(girona!, "Sant Narcís")?.tipo).toBe("barrio");
    expect(
      zonaDeCiudad(girona!, "Palau – Avellaneda – Mas Xirgu")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(girona!, "Grup Sant Daniel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(girona!, "Sant Daniel")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(girona!, "Girona")).toBeNull();
    expect(zonaDeCiudad(girona!, "Avellaneda")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(girona!, "Mas Xirgu")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(girona!, "Pla d'Abastaments")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(girona!, "Torroella-Nestlé")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(girona!, "Avellaneda")!)).toBe(
      "Polígono · Avellaneda"
    );
    const nombresGirona = girona!.zonas.map((z) => z.nombre);
    expect(new Set(nombresGirona).size).toBe(nombresGirona.length);
    expect(
      nombresGirona.filter(
        (n) => girona!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(31);
    expect(
      nombresGirona.filter(
        (n) => girona!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(5);
    const gironaIdx = ciudades.findIndex((c) => c.value === "girona");
    expect(ciudades[gironaIdx]?.label).toBe("Girona");
    expect(ciudades[gironaIdx]?.negrita).toBe(true);
    expect(ciudades[gironaIdx - 1]?.label).toBe("Cuenca");
    expect(ciudades[gironaIdx + 1]?.label).toBe("Lloret de Mar");
    expect(ciudades[gironaIdx + 1]?.negrita).toBeUndefined();
    const lloret = ciudadUrbana("lloret");
    expect(lloret?.etiqueta).toBe("Lloret de Mar (Girona)");
    expect(lloret?.nombre).toBe("Lloret de Mar");
    expect(zonaDeCiudad(lloret!, "Fenals")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lloret!, "Can Coll d'Horta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lloret!, "Mas Arboç – Sant Quirze")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(lloret!, "Puig d'en Pla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lloret!, "Lloret de Mar")).toBeNull();
    expect(
      zonaDeCiudad(
        lloret!,
        "Zona Industrial de Lloret de Mar (carretera de Vidreres)"
      )?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(lloret!, "Polígono Industrial Sector 3 B-13")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(lloret!, "Zona Industrial Nau B2, Sector Q")?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(
        zonaDeCiudad(lloret!, "Polígono Industrial Sector 3 B-13")!
      )
    ).toBe("Polígono Industrial Sector 3 B-13");
    const nombresLloret = lloret!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLloret).size).toBe(nombresLloret.length);
    expect(
      nombresLloret.filter(
        (n) => lloret!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(47);
    expect(
      nombresLloret.filter(
        (n) => lloret!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const lloretIdx = ciudades.findIndex((c) => c.value === "lloret");
    expect(ciudades[lloretIdx]?.label).toBe("Lloret de Mar");
    expect(ciudades[lloretIdx]?.negrita).toBeUndefined();
    expect(ciudades[lloretIdx - 1]?.label).toBe("Girona");
    expect(ciudades[lloretIdx + 1]?.label).toBe("Granada");
    expect(ciudades[lloretIdx + 1]?.negrita).toBe(true);
    const oviedoIdx = ciudades.findIndex((c) => c.value === "oviedo");
    expect(ciudades[oviedoIdx]?.label).toBe("Oviedo");
    expect(ciudades[oviedoIdx]?.negrita).toBe(true);
    expect(ciudades[oviedoIdx - 1]?.label).toBe("Ourense");
    expect(ciudades[oviedoIdx + 1]?.label).toBe("Avilés");
    expect(ciudades[oviedoIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[oviedoIdx + 2]?.label).toBe("Gijón");
    expect(ciudades[oviedoIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[oviedoIdx + 3]?.label).toBe("Langreo");
    expect(ciudades[oviedoIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[oviedoIdx + 4]?.label).toBe("Mieres");
    expect(ciudades[oviedoIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[oviedoIdx + 5]?.label).toBe("Siero");
    expect(ciudades[oviedoIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[oviedoIdx + 6]?.label).toBe("Palencia");
    const martorellIdx = ciudades.findIndex((c) => c.value === "martorell");
    expect(ciudades[martorellIdx]?.label).toBe("Martorell");
    expect(ciudades[martorellIdx]?.negrita).toBeUndefined();
    expect(ciudades[martorellIdx - 1]?.label).toBe("Manresa");
    expect(ciudades[martorellIdx + 1]?.label).toBe("Mataró");
    const santaPerpetua = ciudadUrbana("santaperpetua");
    expect(santaPerpetua?.etiqueta).toBe("Santa Perpètua de Mogoda (Barcelona)");
    expect(santaPerpetua?.nombre).toBe("Santa Perpètua de Mogoda");
    expect(zonaDeCiudad(santaPerpetua!, "Can Folguera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPerpetua!, "Centre Vila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPerpetua!, "La Florida")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPerpetua!, "Mogoda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPerpetua!, "Santiga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaPerpetua!, "Santa Perpètua de Mogoda")).toBeNull();
    expect(zonaDeCiudad(santaPerpetua!, "Alstom")).toBeNull();
    expect(zonaDeCiudad(santaPerpetua!, "Ca n’Oller")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(santaPerpetua!, "Ca n’Oller")!)).toBe("Polígono · Ca n’Oller");
    expect(etiquetaZona(zonaDeCiudad(santaPerpetua!, "Can Bernades-Subirà")!)).toBe("Polígono · Can Bernades-Subirà");
    expect(zonaDeCiudad(santaPerpetua!, "Can Vinyalets")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(santaPerpetua!, "Can Vinyals")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(santaPerpetua!, "CIM Vallès – Les Minetes")!)).toBe("Polígono · CIM Vallès – Les Minetes");
    expect(zonaDeCiudad(santaPerpetua!, "Polígono · La Florida")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(santaPerpetua!, "Polígono · La Florida")!)).toBe("Polígono · La Florida");
    expect(zonaDeCiudad(santaPerpetua!, "Polígono · Santiga")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(santaPerpetua!, "Polígono · Santiga")!)).toBe("Polígono · Santiga");
    const nombresSantaPerpetua = santaPerpetua!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaPerpetua).size).toBe(nombresSantaPerpetua.length);
    expect(nombresSantaPerpetua.filter((n) => santaPerpetua!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(8);
    expect(nombresSantaPerpetua.filter((n) => santaPerpetua!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(12);
    const santaPerpetuaIdx = ciudades.findIndex((c) => c.value === "santaperpetua");
    expect(ciudades[santaPerpetuaIdx]?.label).toBe("Santa Perpètua de Mogoda");
    expect(ciudades[santaPerpetuaIdx]?.negrita).toBeUndefined();
    expect(ciudades[santaPerpetuaIdx - 1]?.label).toBe("Santa Coloma de Gramenet");
    expect(ciudades[santaPerpetuaIdx + 1]?.label).toBe("Sitges");
    const palma = ciudadUrbana("palma");
    expect(palma?.etiqueta).toBe("Palma (Illes Balears)");
    expect(palma?.nombre).toBe("Palma");
    expect(zonaDeCiudad(palma!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palma!, "Santa Catalina")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palma!, "Coll d’en Rabassa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palma!, "L’Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palma!, "Son Ferriol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(palma!, "Palma")).toBeNull();
    expect(zonaDeCiudad(palma!, "Can Valero")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(palma!, "Can Valero")!)).toBe(
      "Polígono · Can Valero"
    );
    expect(zonaDeCiudad(palma!, "Parc Bit")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(palma!, "Polígono · Son Ferriol")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(palma!, "Polígono · Son Ferriol")!)).toBe(
      "Polígono · Son Ferriol"
    );
    expect(zonaDeCiudad(palma!, "Son Castelló")?.tipo).toBe("poligono");
    const nombresPalma = palma!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPalma).size).toBe(nombresPalma.length);
    expect(
      nombresPalma.filter(
        (n) => palma!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(62);
    expect(
      nombresPalma.filter(
        (n) => palma!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(11);
    const palmaIdx = ciudades.findIndex((c) => c.value === "palma");
    expect(ciudades[palmaIdx]?.label).toBe("Palma");
    expect(ciudades[palmaIdx]?.negrita).toBe(true);
    expect(ciudades[palmaIdx - 1]?.label).toBe("Palencia");
    expect(ciudades[palmaIdx - 1]?.negrita).toBe(true);
    expect(ciudades[palmaIdx + 1]?.label).toBe("Calvià");
    expect(ciudades[palmaIdx + 1]?.negrita).toBeUndefined();
    const calvia = ciudadUrbana("calvia");
    expect(calvia?.etiqueta).toBe("Calvià (Illes Balears)");
    expect(calvia?.nombre).toBe("Calvià");
    expect(zonaDeCiudad(calvia!, "Bendinat")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Calvià Vila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Magaluf")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Palmanova")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Peguera")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Santa Ponça")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Costa d'en Blanes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(calvia!, "Calvià")).toBeNull();
    expect(zonaDeCiudad(calvia!, "Son Bugadelles")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(calvia!, "Son Bugadelles")!)).toBe(
      "Polígono · Son Bugadelles"
    );
    const nombresCalvia = calvia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCalvia).size).toBe(nombresCalvia.length);
    expect(nombresCalvia.filter((n) => calvia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio").length).toBe(22);
    expect(nombresCalvia.filter((n) => calvia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono").length).toBe(1);
    const calviaIdx = ciudades.findIndex((c) => c.value === "calvia");
    expect(ciudades[calviaIdx]?.label).toBe("Calvià");
    expect(ciudades[calviaIdx]?.negrita).toBeUndefined();
    expect(ciudades[calviaIdx - 1]?.label).toBe("Palma");
    expect(ciudades[calviaIdx - 1]?.negrita).toBe(true);
    expect(ciudades[calviaIdx + 1]?.label).toBe("Ciutadella de Menorca");
    expect(ciudades[calviaIdx + 1]?.negrita).toBeUndefined();
    const ciutadella = ciudadUrbana("ciutadella");
    expect(ciutadella?.etiqueta).toBe("Ciutadella de Menorca (Illes Balears)");
    expect(ciutadella?.nombre).toBe("Ciutadella de Menorca");
    expect(zonaDeCiudad(ciutadella!, "Cala Blanca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciutadella!, "Cala en Bosch")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciutadella!, "Ciutadella (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciutadella!, "Son Xoriguer")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciutadella!, "Cap d'Artrutx")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ciutadella!, "Ciutadella de Menorca")).toBeNull();
    expect(zonaDeCiudad(ciutadella!, "Ciutadella")).toBeNull();
    expect(
      zonaDeCiudad(ciutadella!, "Polígono Industrial de Ciutadella (POICI)")?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(
        zonaDeCiudad(ciutadella!, "Polígono Industrial de Ciutadella (POICI)")!
      )
    ).toBe("Polígono Industrial de Ciutadella (POICI)");
    const nombresCiutadella = ciutadella!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCiutadella).size).toBe(nombresCiutadella.length);
    expect(
      nombresCiutadella.filter(
        (n) => ciutadella!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(12);
    expect(
      nombresCiutadella.filter(
        (n) => ciutadella!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(1);
    const ciutadellaIdx = ciudades.findIndex((c) => c.value === "ciutadella");
    expect(ciudades[ciutadellaIdx]?.label).toBe("Ciutadella de Menorca");
    expect(ciudades[ciutadellaIdx]?.negrita).toBeUndefined();
    expect(ciudades[ciutadellaIdx - 1]?.label).toBe("Calvià");
    expect(ciudades[ciutadellaIdx + 1]?.label).toBe("Llucmajor");
    expect(ciudades[ciutadellaIdx + 1]?.negrita).toBeUndefined();
    const llucmajor = ciudadUrbana("llucmajor");
    expect(llucmajor?.etiqueta).toBe("Llucmajor (Illes Balears)");
    expect(llucmajor?.nombre).toBe("Llucmajor");
    expect(zonaDeCiudad(llucmajor!, "Badia Gran")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(llucmajor!, "Llucmajor (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(llucmajor!, "S'Arenal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(llucmajor!, "S'Estanyol de Migjorn")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(llucmajor!, "Maioris Dècima")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(llucmajor!, "Llucmajor")).toBeNull();
    expect(zonaDeCiudad(llucmajor!, "Son Noguera")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(llucmajor!, "Son Noguera")!)).toBe(
      "Polígono · Son Noguera"
    );
    expect(zonaDeCiudad(llucmajor!, "Son Fosquet")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(llucmajor!, "Son Fosquet")!)).toBe(
      "Polígono · Son Fosquet"
    );
    const nombresLlucmajor = llucmajor!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLlucmajor).size).toBe(nombresLlucmajor.length);
    expect(
      nombresLlucmajor.filter(
        (n) => llucmajor!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(17);
    expect(
      nombresLlucmajor.filter(
        (n) => llucmajor!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const llucmajorIdx = ciudades.findIndex((c) => c.value === "llucmajor");
    expect(ciudades[llucmajorIdx]?.label).toBe("Llucmajor");
    expect(ciudades[llucmajorIdx]?.negrita).toBeUndefined();
    expect(ciudades[llucmajorIdx - 1]?.label).toBe("Ciutadella de Menorca");
    expect(ciudades[llucmajorIdx + 1]?.label).toBe("Manacor");
    expect(ciudades[llucmajorIdx + 1]?.negrita).toBeUndefined();
    const manacor = ciudadUrbana("manacor");
    expect(manacor?.etiqueta).toBe("Manacor (Illes Balears)");
    expect(manacor?.nombre).toBe("Manacor");
    expect(zonaDeCiudad(manacor!, "Cala Anguila")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manacor!, "Manacor (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manacor!, "Porto Cristo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manacor!, "s’Illot")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manacor!, "Son Macià")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(manacor!, "Manacor")).toBeNull();
    expect(zonaDeCiudad(manacor!, "Polígono Industrial de Manacor")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(manacor!, "Polígono Agroalimentario de Manacor")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(
        manacor!,
        "Son Talent (zona de servicios y actividad económica)"
      )?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(
        zonaDeCiudad(
          manacor!,
          "Son Talent (zona de servicios y actividad económica)"
        )!
      )
    ).toBe("Polígono · Son Talent (zona de servicios y actividad económica)");
    const nombresManacor = manacor!.zonas.map((z) => z.nombre);
    expect(new Set(nombresManacor).size).toBe(nombresManacor.length);
    expect(
      nombresManacor.filter(
        (n) => manacor!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(9);
    expect(
      nombresManacor.filter(
        (n) => manacor!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const manacorIdx = ciudades.findIndex((c) => c.value === "manacor");
    expect(ciudades[manacorIdx]?.label).toBe("Manacor");
    expect(ciudades[manacorIdx]?.negrita).toBeUndefined();
    expect(ciudades[manacorIdx - 1]?.label).toBe("Llucmajor");
    expect(ciudades[manacorIdx + 1]?.label).toBe("Maó");
    expect(ciudades[manacorIdx + 1]?.negrita).toBeUndefined();
    const mao = ciudadUrbana("mao");
    expect(mao?.etiqueta).toBe("Maó (Illes Balears)");
    expect(mao?.nombre).toBe("Maó");
    expect(zonaDeCiudad(mao!, "Binixíquer")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Maó (casco urbano)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Es Grau")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Camí d’en Barrotes")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Fort de l’Eau")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "S’altra Banda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Binidalí")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(mao!, "Maó")).toBeNull();
    expect(zonaDeCiudad(mao!, "POIMA (Polígono Industrial de Maó)")?.tipo).toBe(
      "poligono"
    );
    expect(
      etiquetaZona(zonaDeCiudad(mao!, "POIMA (Polígono Industrial de Maó)")!)
    ).toBe("Polígono · POIMA (Polígono Industrial de Maó)");
    const nombresMao = mao!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMao).size).toBe(nombresMao.length);
    expect(
      nombresMao.filter(
        (n) => mao!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(20);
    expect(
      nombresMao.filter(
        (n) => mao!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(1);
    const maoIdx = ciudades.findIndex((c) => c.value === "mao");
    expect(ciudades[maoIdx]?.label).toBe("Maó");
    expect(ciudades[maoIdx]?.negrita).toBeUndefined();
    expect(ciudades[maoIdx - 1]?.label).toBe("Manacor");
    expect(ciudades[maoIdx + 1]?.label).toBe("Marratxí");
    expect(ciudades[maoIdx + 1]?.negrita).toBeUndefined();
    const marratxi = ciudadUrbana("marratxi");
    expect(marratxi?.etiqueta).toBe("Marratxí (Illes Balears)");
    expect(marratxi?.nombre).toBe("Marratxí");
    expect(zonaDeCiudad(marratxi!, "Cas Capità")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Es Pont d’Inca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Es Pont d’Inca Nou")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Pòrtol")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Sa Cabaneta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Son Macià")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(marratxi!, "Marratxí")).toBeNull();
    expect(zonaDeCiudad(marratxi!, "Can Rubiol")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(marratxi!, "Can Rubiol")!)).toBe(
      "Polígono · Can Rubiol"
    );
    expect(
      zonaDeCiudad(marratxi!, "Polígono Industrial de Marratxí")?.tipo
    ).toBe("poligono");
    const nombresMarratxi = marratxi!.zonas.map((z) => z.nombre);
    expect(new Set(nombresMarratxi).size).toBe(nombresMarratxi.length);
    expect(
      nombresMarratxi.filter(
        (n) => marratxi!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(22);
    expect(
      nombresMarratxi.filter(
        (n) => marratxi!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const marratxiIdx = ciudades.findIndex((c) => c.value === "marratxi");
    expect(ciudades[marratxiIdx]?.label).toBe("Marratxí");
    expect(ciudades[marratxiIdx]?.negrita).toBeUndefined();
    expect(ciudades[marratxiIdx - 1]?.label).toBe("Maó");
    expect(ciudades[marratxiIdx + 1]?.label).toBe("Santa Eulària des Riu");
    expect(ciudades[marratxiIdx + 1]?.negrita).toBeUndefined();
    const santaEularia = ciudadUrbana("santaeularia");
    expect(santaEularia?.etiqueta).toBe("Santa Eulària des Riu (Illes Balears)");
    expect(santaEularia?.nombre).toBe("Santa Eulària des Riu");
    expect(zonaDeCiudad(santaEularia!, "Cala Llonga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaEularia!, "Es Canar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaEularia!, "Can Negre")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaEularia!, "Puig d’en Valls")?.tipo).toBe("barrio");
    expect(
      zonaDeCiudad(santaEularia!, "Santa Eulària des Riu (casco urbano)")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(santaEularia!, "Santa Eulària des Riu")).toBeNull();
    expect(zonaDeCiudad(santaEularia!, "Ca na Negreta")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(santaEularia!, "Ca na Negreta")!)).toBe(
      "Polígono · Ca na Negreta"
    );
    expect(zonaDeCiudad(santaEularia!, "Polígono · Can Negre")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(santaEularia!, "Polígono · Can Negre")!)).toBe(
      "Polígono · Can Negre"
    );
    expect(zonaDeCiudad(santaEularia!, "Can Bufí")?.tipo).toBe("poligono");
    const nombresSantaEularia = santaEularia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaEularia).size).toBe(nombresSantaEularia.length);
    expect(
      nombresSantaEularia.filter(
        (n) => santaEularia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(17);
    expect(
      nombresSantaEularia.filter(
        (n) =>
          santaEularia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(6);
    const santaEulariaIdx = ciudades.findIndex((c) => c.value === "santaeularia");
    expect(ciudades[santaEulariaIdx]?.label).toBe("Santa Eulària des Riu");
    expect(ciudades[santaEulariaIdx]?.negrita).toBeUndefined();
    expect(ciudades[santaEulariaIdx - 1]?.label).toBe("Marratxí");
    expect(ciudades[santaEulariaIdx + 1]?.label).toBe("Pamplona");
    expect(ciudades[santaEulariaIdx + 1]?.negrita).toBe(true);
    const cadiz = ciudadUrbana("cadiz");
    expect(cadiz?.etiqueta).toBe("Cádiz (Cádiz)");
    expect(cadiz?.nombre).toBe("Cádiz");
    expect(zonaDeCiudad(cadiz!, "El Pópulo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cadiz!, "La Viña")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cadiz!, "Puntales")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cadiz!, "Barriada de La Paz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cadiz!, "Paseo Marítimo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(cadiz!, "Cádiz")).toBeNull();
    expect(
      zonaDeCiudad(cadiz!, "Recinto Exterior de la Zona Franca")?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(zonaDeCiudad(cadiz!, "Recinto Exterior de la Zona Franca")!)
    ).toBe("Polígono · Recinto Exterior de la Zona Franca");
    expect(
      zonaDeCiudad(cadiz!, "Recinto Interior de la Zona Franca")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(cadiz!, "Zona Industrial de Cádiz")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(cadiz!, "Zona portuaria e industrial")?.tipo).toBe(
      "poligono"
    );
    const nombresCadiz = cadiz!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCadiz).size).toBe(nombresCadiz.length);
    expect(
      nombresCadiz.filter(
        (n) => cadiz!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(32);
    expect(
      nombresCadiz.filter(
        (n) => cadiz!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(4);
    const cadizIdx = ciudades.findIndex((c) => c.value === "cadiz");
    expect(ciudades[cadizIdx]?.label).toBe("Cádiz");
    expect(ciudades[cadizIdx]?.negrita).toBe(true);
    expect(ciudades[cadizIdx - 1]?.label).toBe("Plasencia");
    expect(ciudades[cadizIdx + 1]?.label).toBe("Algeciras");
    expect(ciudades[cadizIdx + 1]?.negrita).toBeUndefined();
    const algeciras = ciudadUrbana("algeciras");
    expect(algeciras?.etiqueta).toBe("Algeciras (Cádiz)");
    expect(algeciras?.nombre).toBe("Algeciras");
    expect(zonaDeCiudad(algeciras!, "El Rinconcillo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(algeciras!, "Getares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(algeciras!, "La Bajadilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(algeciras!, "San José Artesano")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(algeciras!, "Villa Vieja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(algeciras!, "Algeciras")).toBeNull();
    expect(zonaDeCiudad(algeciras!, "Cortijo Real")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(algeciras!, "Cortijo Real")!)).toBe(
      "Polígono · Cortijo Real"
    );
    expect(zonaDeCiudad(algeciras!, "La Menacha")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(algeciras!, "Las Pilas")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(algeciras!, "Parque Empresarial Bahía de Algeciras")?.tipo
    ).toBe("poligono");
    const nombresAlgeciras = algeciras!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAlgeciras).size).toBe(nombresAlgeciras.length);
    expect(
      nombresAlgeciras.filter(
        (n) => algeciras!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(25);
    expect(
      nombresAlgeciras.filter(
        (n) => algeciras!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(4);
    const algecirasIdx = ciudades.findIndex((c) => c.value === "algeciras");
    expect(ciudades[algecirasIdx]?.label).toBe("Algeciras");
    expect(ciudades[algecirasIdx]?.negrita).toBeUndefined();
    expect(ciudades[algecirasIdx - 1]?.label).toBe("Cádiz");
    expect(ciudades[algecirasIdx - 1]?.negrita).toBe(true);
    expect(ciudades[algecirasIdx + 1]?.label).toBe("Arcos de la Frontera");
    expect(ciudades[algecirasIdx + 1]?.negrita).toBeUndefined();
    const arcos = ciudadUrbana("arcos");
    expect(arcos?.etiqueta).toBe("Arcos de la Frontera (Cádiz)");
    expect(arcos?.nombre).toBe("Arcos de la Frontera");
    expect(zonaDeCiudad(arcos!, "Casco Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arcos!, "El Retiro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arcos!, "Jédula")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arcos!, "La Perdiz")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arcos!, "Arcos de la Frontera")).toBeNull();
    expect(zonaDeCiudad(arcos!, "El Peral (Parque Empresarial)")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(arcos!, "Polígono · El Retiro")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(arcos!, "Polígono · El Retiro")!)).toBe(
      "Polígono · El Retiro"
    );
    expect(zonaDeCiudad(arcos!, "Jadramil")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(arcos!, "Polígono · Jédula")?.tipo).toBe("poligono");
    const nombresArcos = arcos!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArcos).size).toBe(nombresArcos.length);
    expect(
      nombresArcos.filter(
        (n) => arcos!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(15);
    expect(
      nombresArcos.filter(
        (n) => arcos!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(4);
    const arcosIdx = ciudades.findIndex((c) => c.value === "arcos");
    expect(ciudades[arcosIdx]?.label).toBe("Arcos de la Frontera");
    expect(ciudades[arcosIdx]?.negrita).toBeUndefined();
    expect(ciudades[arcosIdx - 1]?.label).toBe("Algeciras");
    expect(ciudades[arcosIdx + 1]?.label).toBe("Chiclana de la Frontera");
    expect(ciudades[arcosIdx + 1]?.negrita).toBeUndefined();
    const chiclana = ciudadUrbana("chiclana");
    expect(chiclana?.etiqueta).toBe("Chiclana de la Frontera (Cádiz)");
    expect(chiclana?.nombre).toBe("Chiclana de la Frontera");
    expect(zonaDeCiudad(chiclana!, "La Barrosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(chiclana!, "Novo Sancti Petri")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(chiclana!, "Fuente Amarga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(chiclana!, "Urbisur")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(chiclana!, "Chiclana de la Frontera")).toBeNull();
    expect(zonaDeCiudad(chiclana!, "El Torno")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(chiclana!, "El Torno")!)).toBe(
      "Polígono · El Torno"
    );
    expect(zonaDeCiudad(chiclana!, "Pelagatos I")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(chiclana!, "Pelagatos II (Miralrío)")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(chiclana!, "Parque Comercial e Industrial Urbisur")?.tipo
    ).toBe("poligono");
    expect(
      zonaDeCiudad(chiclana!, "Carretera Nacional 340 – Avenida del Mueble")
        ?.tipo
    ).toBe("poligono");
    const nombresChiclana = chiclana!.zonas.map((z) => z.nombre);
    expect(new Set(nombresChiclana).size).toBe(nombresChiclana.length);
    expect(
      nombresChiclana.filter(
        (n) => chiclana!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(34);
    expect(
      nombresChiclana.filter(
        (n) => chiclana!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(6);
    const chiclanaIdx = ciudades.findIndex((c) => c.value === "chiclana");
    expect(ciudades[chiclanaIdx]?.label).toBe("Chiclana de la Frontera");
    expect(ciudades[chiclanaIdx]?.negrita).toBeUndefined();
    expect(ciudades[chiclanaIdx - 1]?.label).toBe("Arcos de la Frontera");
    expect(ciudades[chiclanaIdx + 1]?.label).toBe("El Puerto de Santa María");
    expect(ciudades[chiclanaIdx + 1]?.negrita).toBeUndefined();
    const elPuerto = ciudadUrbana("elpuerto");
    expect(elPuerto?.etiqueta).toBe("El Puerto de Santa María (Cádiz)");
    expect(elPuerto?.nombre).toBe("El Puerto de Santa María");
    expect(zonaDeCiudad(elPuerto!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPuerto!, "Valdelagrana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPuerto!, "Puerto Sherry")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPuerto!, "Vistahermosa")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(elPuerto!, "El Puerto de Santa María")).toBeNull();
    expect(zonaDeCiudad(elPuerto!, "Bahía de Cádiz")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(elPuerto!, "Bahía de Cádiz")!)).toBe(
      "Polígono · Bahía de Cádiz"
    );
    expect(zonaDeCiudad(elPuerto!, "Las Salinas de Levante")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(elPuerto!, "Las Salinas de San José Bajo")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(elPuerto!, "TecnoBahía (Parque Tecnológico)")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(elPuerto!, "Parque Comercial La Isleta")?.tipo).toBe(
      "poligono"
    );
    const nombresElPuerto = elPuerto!.zonas.map((z) => z.nombre);
    expect(new Set(nombresElPuerto).size).toBe(nombresElPuerto.length);
    expect(
      nombresElPuerto.filter(
        (n) => elPuerto!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(24);
    expect(
      nombresElPuerto.filter(
        (n) => elPuerto!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(11);
    const elPuertoIdx = ciudades.findIndex((c) => c.value === "elpuerto");
    expect(ciudades[elPuertoIdx]?.label).toBe("El Puerto de Santa María");
    expect(ciudades[elPuertoIdx]?.negrita).toBeUndefined();
    expect(ciudades[elPuertoIdx - 1]?.label).toBe("Chiclana de la Frontera");
    expect(ciudades[elPuertoIdx + 1]?.label).toBe("Jerez de la Frontera");
    expect(ciudades[elPuertoIdx + 1]?.negrita).toBeUndefined();
    const jerez = ciudadUrbana("jerez");
    expect(jerez?.etiqueta).toBe("Jerez de la Frontera (Cádiz)");
    expect(jerez?.nombre).toBe("Jerez de la Frontera");
    expect(zonaDeCiudad(jerez!, "Santiago")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "La Plata")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "Guadalcacín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "El Portal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "Pozoalbero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "Estella del Marqués")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(jerez!, "Jerez de la Frontera")).toBeNull();
    expect(zonaDeCiudad(jerez!, "Polígono · El Portal")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(jerez!, "Polígono · El Portal")!)).toBe(
      "Polígono · El Portal"
    );
    expect(zonaDeCiudad(jerez!, "Polígono · Estella del Marqués")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(jerez!, "Polígono · Pozoalbero")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(jerez!, "Ciudad del Transporte – Cañada Ancha")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(jerez!, "Parque Empresarial de Jerez")?.tipo).toBe(
      "poligono"
    );
    const nombresJerez = jerez!.zonas.map((z) => z.nombre);
    expect(new Set(nombresJerez).size).toBe(nombresJerez.length);
    expect(
      nombresJerez.filter(
        (n) => jerez!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(102);
    expect(
      nombresJerez.filter(
        (n) => jerez!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(19);
    const jerezIdx = ciudades.findIndex((c) => c.value === "jerez");
    expect(ciudades[jerezIdx]?.label).toBe("Jerez de la Frontera");
    expect(ciudades[jerezIdx]?.negrita).toBeUndefined();
    expect(ciudades[jerezIdx - 1]?.label).toBe("El Puerto de Santa María");
    expect(ciudades[jerezIdx + 1]?.label).toBe("Puerto Real");
    expect(ciudades[jerezIdx + 1]?.negrita).toBeUndefined();
    const puertoReal = ciudadUrbana("puertoreal");
    expect(puertoReal?.etiqueta).toBe("Puerto Real (Cádiz)");
    expect(puertoReal?.nombre).toBe("Puerto Real");
    expect(zonaDeCiudad(puertoReal!, "Casco Histórico")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertoReal!, "Río San Pedro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertoReal!, "Torre Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertoReal!, "Villanueva–Aldea Real")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(puertoReal!, "Puerto Real")).toBeNull();
    expect(zonaDeCiudad(puertoReal!, "Astilleros (Matagorda)")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(puertoReal!, "La Cabezuela")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(puertoReal!, "Río San Pedro – Zona Industrial")?.tipo
    ).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(puertoReal!, "Trocadero")!)).toBe(
      "Polígono · Trocadero"
    );
    expect(zonaDeCiudad(puertoReal!, "Tres Caminos")?.tipo).toBe("poligono");
    const nombresPuertoReal = puertoReal!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPuertoReal).size).toBe(nombresPuertoReal.length);
    expect(
      nombresPuertoReal.filter(
        (n) => puertoReal!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(9);
    expect(
      nombresPuertoReal.filter(
        (n) =>
          puertoReal!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(5);
    const puertoRealIdx = ciudades.findIndex((c) => c.value === "puertoreal");
    expect(ciudades[puertoRealIdx]?.label).toBe("Puerto Real");
    expect(ciudades[puertoRealIdx]?.negrita).toBeUndefined();
    expect(ciudades[puertoRealIdx - 1]?.label).toBe("Jerez de la Frontera");
    expect(ciudades[puertoRealIdx + 1]?.label).toBe("San Roque");
    expect(ciudades[puertoRealIdx + 1]?.negrita).toBeUndefined();
    const sanRoque = ciudadUrbana("sanroque");
    expect(sanRoque?.etiqueta).toBe("San Roque (Cádiz)");
    expect(sanRoque?.nombre).toBe("San Roque");
    expect(zonaDeCiudad(sanRoque!, "Sotogrande")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanRoque!, "San Roque (casco urbano)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(sanRoque!, "Guadarranque")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanRoque!, "Campamento")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanRoque!, "San Roque")).toBeNull();
    expect(zonaDeCiudad(sanRoque!, "Campamento (Incosur)")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(sanRoque!, "Polígono · Guadarranque")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(sanRoque!, "Polígono · Guadarranque")!)).toBe(
      "Polígono · Guadarranque"
    );
    expect(zonaDeCiudad(sanRoque!, "SEPES (Taraguilla)")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(
        sanRoque!,
        "Zona de Actividades Logísticas (ZAL) del Campo de Gibraltar – Sector San Roque"
      )?.tipo
    ).toBe("poligono");
    const nombresSanRoque = sanRoque!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanRoque).size).toBe(nombresSanRoque.length);
    expect(
      nombresSanRoque.filter(
        (n) => sanRoque!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(18);
    expect(
      nombresSanRoque.filter(
        (n) => sanRoque!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(4);
    const sanRoqueIdx = ciudades.findIndex((c) => c.value === "sanroque");
    expect(ciudades[sanRoqueIdx]?.label).toBe("San Roque");
    expect(ciudades[sanRoqueIdx]?.negrita).toBeUndefined();
    expect(ciudades[sanRoqueIdx - 1]?.label).toBe("Puerto Real");
    expect(ciudades[sanRoqueIdx + 1]?.label).toBe("Sanlúcar de Barrameda");
    expect(ciudades[sanRoqueIdx + 1]?.negrita).toBeUndefined();
    const sanlucar = ciudadUrbana("sanlucar");
    expect(sanlucar?.etiqueta).toBe("Sanlúcar de Barrameda (Cádiz)");
    expect(sanlucar?.nombre).toBe("Sanlúcar de Barrameda");
    expect(zonaDeCiudad(sanlucar!, "Bajo de Guía")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanlucar!, "Bonanza")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanlucar!, "La Gallarda")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanlucar!, "Las Palmeras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(sanlucar!, "Sanlúcar de Barrameda")).toBeNull();
    expect(zonaDeCiudad(sanlucar!, "Polígono · La Gallarda")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(sanlucar!, "Polígono · La Gallarda")!)).toBe(
      "Polígono · La Gallarda"
    );
    expect(zonaDeCiudad(sanlucar!, "Polígono · Las Palmeras")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(
        sanlucar!,
        "Parque Empresarial Las Dunas (antiguo Rematacaudales)"
      )?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(
        zonaDeCiudad(
          sanlucar!,
          "Parque Empresarial Las Dunas (antiguo Rematacaudales)"
        )!
      )
    ).toBe("Polígono · Parque Empresarial Las Dunas (antiguo Rematacaudales)");
    const nombresSanlucar = sanlucar!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSanlucar).size).toBe(nombresSanlucar.length);
    expect(
      nombresSanlucar.filter(
        (n) => sanlucar!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(36);
    expect(
      nombresSanlucar.filter(
        (n) => sanlucar!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const sanlucarIdx = ciudades.findIndex((c) => c.value === "sanlucar");
    expect(ciudades[sanlucarIdx]?.label).toBe("Sanlúcar de Barrameda");
    expect(ciudades[sanlucarIdx]?.negrita).toBeUndefined();
    expect(ciudades[sanlucarIdx - 1]?.label).toBe("San Roque");
    expect(ciudades[sanlucarIdx + 1]?.label).toBe("Castellón de la Plana");
    expect(ciudades[sanlucarIdx + 1]?.negrita).toBe(true);
    const castellon = ciudadUrbana("castellon");
    expect(castellon?.etiqueta).toBe("Castellón de la Plana (Castellón)");
    expect(castellon?.nombre).toBe("Castellón de la Plana");
    expect(zonaDeCiudad(castellon!, "Grao (Grau)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castellon!, "Censal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castellon!, "Sensal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castellon!, "Grupo San Agustín")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castellon!, "San Agustín")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(castellon!, "Grupo San Lorenzo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(castellon!, "San Lorenzo")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(castellon!, "Castellón de la Plana")).toBeNull();
    expect(zonaDeCiudad(castellon!, "La Ratlla i l'Estepar")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(castellon!, "Los Cipreses (Els Ciprers)")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(castellon!, "Ciudad del Transporte")?.tipo).toBe(
      "poligono"
    );
    expect(etiquetaZona(zonaDeCiudad(castellon!, "Ciudad del Transporte")!)).toBe(
      "Polígono · Ciudad del Transporte"
    );
    const nombresCastellon = castellon!.zonas.map((z) => z.nombre);
    expect(new Set(nombresCastellon).size).toBe(nombresCastellon.length);
    expect(
      nombresCastellon.filter(
        (n) => castellon!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(25);
    expect(
      nombresCastellon.filter(
        (n) => castellon!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(18);
    const castellonIdx = ciudades.findIndex((c) => c.value === "castellon");
    expect(ciudades[castellonIdx]?.label).toBe("Castellón de la Plana");
    expect(ciudades[castellonIdx]?.negrita).toBe(true);
    expect(ciudades[castellonIdx - 1]?.label).toBe("Sanlúcar de Barrameda");
    expect(ciudades[castellonIdx + 1]?.label).toBe("Vila-real");
    expect(ciudades[castellonIdx + 1]?.negrita).toBeUndefined();
    const vilareal = ciudadUrbana("vilareal");
    expect(vilareal?.etiqueta).toBe("Vila-real (Castellón)");
    expect(vilareal?.nombre).toBe("Vila-real");
    expect(zonaDeCiudad(vilareal!, "El Madrigal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilareal!, "Melilla (Casas Capote)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(vilareal!, "Poi d'Amorós")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilareal!, "Sant Pasqual")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vilareal!, "Vila-real")).toBeNull();
    expect(zonaDeCiudad(vilareal!, "El Canal (Reg Nou)")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilareal!, "Miralcamp")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vilareal!, "Zona Renfe")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(vilareal!, "Miralcamp")!)).toBe(
      "Polígono · Miralcamp"
    );
    const nombresVilareal = vilareal!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVilareal).size).toBe(nombresVilareal.length);
    expect(
      nombresVilareal.filter(
        (n) => vilareal!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(14);
    expect(
      nombresVilareal.filter(
        (n) => vilareal!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(9);
    const vilarealIdx = ciudades.findIndex((c) => c.value === "vilareal");
    expect(ciudades[vilarealIdx]?.label).toBe("Vila-real");
    expect(ciudades[vilarealIdx]?.negrita).toBeUndefined();
    expect(ciudades[vilarealIdx - 1]?.label).toBe("Castellón de la Plana");
    expect(ciudades[vilarealIdx + 1]?.label).toBe("Vinaròs");
    expect(ciudades[vilarealIdx + 1]?.negrita).toBeUndefined();
    const vinaros = ciudadUrbana("vinaros");
    expect(vinaros?.etiqueta).toBe("Vinaròs (Castellón)");
    expect(vinaros?.nombre).toBe("Vinaròs");
    expect(zonaDeCiudad(vinaros!, "Casco Antiguo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(vinaros!, "Centro Histórico")?.tipo).toBe("barrio");
    expect(
      zonaDeCiudad(vinaros!, "Ensanche – Avenida Juan XXIII")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(vinaros!, "Zona Hospital–Estación")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(vinaros!, "Vinaròs")).toBeNull();
    expect(zonaDeCiudad(vinaros!, "Les Capçades")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(vinaros!, "Portal del Mediterráneo")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(vinaros!, "Saldonar Oeste")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(vinaros!, "Planes Altes")!)).toBe(
      "Polígono · Planes Altes"
    );
    const nombresVinaros = vinaros!.zonas.map((z) => z.nombre);
    expect(new Set(nombresVinaros).size).toBe(nombresVinaros.length);
    expect(
      nombresVinaros.filter(
        (n) => vinaros!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(19);
    expect(
      nombresVinaros.filter(
        (n) => vinaros!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(5);
    const vinarosIdx = ciudades.findIndex((c) => c.value === "vinaros");
    expect(ciudades[vinarosIdx]?.label).toBe("Vinaròs");
    expect(ciudades[vinarosIdx]?.negrita).toBeUndefined();
    expect(ciudades[vinarosIdx - 1]?.label).toBe("Vila-real");
    expect(ciudades[vinarosIdx + 1]?.label).toBe("Ciudad Real");
    expect(ciudades[vinarosIdx + 1]?.negrita).toBe(true);
    const amesIdx = ciudades.findIndex((c) => c.value === "ames");
    expect(ciudades[amesIdx]?.label).toBe("Ames");
    expect(ciudades[amesIdx]?.negrita).toBeUndefined();
    expect(ciudades[amesIdx - 1]?.label).toBe("A Coruña");
    expect(ciudades[amesIdx - 1]?.negrita).toBe(true);
    expect(ciudades[amesIdx + 1]?.label).toBe("Arteixo");
    expect(ciudades[amesIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[amesIdx + 2]?.label).toBe("Carballo");
    expect(ciudades[amesIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[amesIdx + 3]?.label).toBe("Culleredo");
    expect(ciudades[amesIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[amesIdx + 4]?.label).toBe("Ferrol");
    const ribeiraIdx = ciudades.findIndex((c) => c.value === "ribeira");
    expect(ciudades[ribeiraIdx]?.label).toBe("Ribeira");
    expect(ciudades[ribeiraIdx]?.negrita).toBeUndefined();
    expect(ciudades[ribeiraIdx - 1]?.label).toBe("Oleiros");
    expect(ciudades[ribeiraIdx + 1]?.label).toBe("Santiago de Compostela");
    const aguimes = ciudadUrbana("aguimes");
    expect(aguimes?.etiqueta).toBe("Agüimes (Las Palmas)");
    expect(aguimes?.nombre).toBe("Agüimes");
    expect(zonaDeCiudad(aguimes!, "Agüimes (casco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguimes!, "Playa de Arinaga")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguimes!, "Polígono Residencial de Arinaga")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(aguimes!, "Temisas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguimes!, "Agüimes")).toBeNull();
    expect(zonaDeCiudad(aguimes!, "Espinales (Los)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(aguimes!, "Polígono Industrial de Arinaga")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(aguimes!, "Espinales Industrial")?.tipo).toBe(
      "poligono"
    );
    expect(
      etiquetaZona(zonaDeCiudad(aguimes!, "Polígono Industrial de Arinaga")!)
    ).toBe("Polígono Industrial de Arinaga");
    expect(etiquetaZona(zonaDeCiudad(aguimes!, "Espinales Industrial")!)).toBe(
      "Polígono · Espinales Industrial"
    );
    const nombresAguimes = aguimes!.zonas.map((z) => z.nombre);
    expect(new Set(nombresAguimes).size).toBe(nombresAguimes.length);
    expect(
      nombresAguimes.filter(
        (n) => aguimes!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(16);
    expect(
      nombresAguimes.filter(
        (n) => aguimes!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const aguimesIdx = ciudades.findIndex((c) => c.value === "aguimes");
    expect(ciudades[aguimesIdx]?.label).toBe("Agüimes");
    expect(ciudades[aguimesIdx]?.negrita).toBeUndefined();
    expect(ciudades[aguimesIdx - 1]?.label).toBe("Las Palmas de Gran Canaria");
    expect(ciudades[aguimesIdx - 1]?.negrita).toBe(true);
    expect(ciudades[aguimesIdx + 1]?.label).toBe("Arucas");
    expect(ciudades[aguimesIdx + 1]?.negrita).toBeUndefined();
    const arucas = ciudadUrbana("arucas");
    expect(arucas?.etiqueta).toBe("Arucas (Las Palmas)");
    expect(arucas?.nombre).toBe("Arucas");
    expect(zonaDeCiudad(arucas!, "Arucas (casco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Bañaderos")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Cardones")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Cardonal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Montaña Blanca")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "El Portichuelo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Hoya López")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Rosa Silva")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(arucas!, "Arucas")).toBeNull();
    const nombresArucas = arucas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresArucas).size).toBe(nombresArucas.length);
    expect(
      nombresArucas.filter(
        (n) => arucas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(41);
    expect(
      nombresArucas.filter(
        (n) => arucas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(0);
    const arucasIdx = ciudades.findIndex((c) => c.value === "arucas");
    expect(ciudades[arucasIdx]?.label).toBe("Arucas");
    expect(ciudades[arucasIdx]?.negrita).toBeUndefined();
    expect(ciudades[arucasIdx - 1]?.label).toBe("Agüimes");
    expect(ciudades[arucasIdx + 1]?.label).toBe("Ingenio");
    expect(ciudades[arucasIdx + 1]?.negrita).toBeUndefined();
    const ingenio = ciudadUrbana("ingenio");
    expect(ingenio?.etiqueta).toBe("Ingenio (Las Palmas)");
    expect(ingenio?.nombre).toBe("Ingenio");
    expect(zonaDeCiudad(ingenio!, "Ingenio (casco urbano)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(ingenio!, "El Carrizal")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ingenio!, "Las Majoreras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ingenio!, "La Pasadilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ingenio!, "Pasadilla")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(ingenio!, "Ingenio")).toBeNull();
    expect(zonaDeCiudad(ingenio!, "Capellanía del Lozano")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(ingenio!, "Las Majoreras – Lomo el Cardón")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(ingenio!, "Lomo Cementerio")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(ingenio!, "Lomo Cementerio")!)).toBe(
      "Polígono · Lomo Cementerio"
    );
    const nombresIngenio = ingenio!.zonas.map((z) => z.nombre);
    expect(new Set(nombresIngenio).size).toBe(nombresIngenio.length);
    expect(
      nombresIngenio.filter(
        (n) => ingenio!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(30);
    expect(
      nombresIngenio.filter(
        (n) => ingenio!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const ingenioIdx = ciudades.findIndex((c) => c.value === "ingenio");
    expect(ciudades[ingenioIdx]?.label).toBe("Ingenio");
    expect(ciudades[ingenioIdx]?.negrita).toBeUndefined();
    expect(ciudades[ingenioIdx - 1]?.label).toBe("Arucas");
    expect(ciudades[ingenioIdx + 1]?.label).toBe("La Oliva");
    expect(ciudades[ingenioIdx + 1]?.negrita).toBeUndefined();
    const laOliva = ciudadUrbana("laoliva");
    expect(laOliva?.etiqueta).toBe("La Oliva (Las Palmas)");
    expect(laOliva?.nombre).toBe("La Oliva");
    expect(zonaDeCiudad(laOliva!, "Corralejo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOliva!, "El Cotillo (Tostón)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOliva!, "La Oliva (casco)")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOliva!, "Lajares")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOliva!, "Parque Holandés")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(laOliva!, "La Oliva")).toBeNull();
    expect(zonaDeCiudad(laOliva!, "Casilla Costa")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(laOliva!, "SAU PSI-2 La Oliva")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(laOliva!, "Casilla Costa")!)).toBe(
      "Polígono · Casilla Costa"
    );
    const nombresLaOliva = laOliva!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLaOliva).size).toBe(nombresLaOliva.length);
    expect(
      nombresLaOliva.filter(
        (n) => laOliva!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(12);
    expect(
      nombresLaOliva.filter(
        (n) => laOliva!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const laOlivaIdx = ciudades.findIndex((c) => c.value === "laoliva");
    expect(ciudades[laOlivaIdx]?.label).toBe("La Oliva");
    expect(ciudades[laOlivaIdx]?.negrita).toBeUndefined();
    expect(ciudades[laOlivaIdx - 1]?.label).toBe("Ingenio");
    expect(ciudades[laOlivaIdx + 1]?.label).toBe("Puerto del Rosario");
    expect(ciudades[laOlivaIdx + 1]?.negrita).toBeUndefined();
    const puertoRosario = ciudadUrbana("puertorosario");
    expect(puertoRosario?.etiqueta).toBe("Puerto del Rosario (Las Palmas)");
    expect(puertoRosario?.nombre).toBe("Puerto del Rosario");
    expect(
      zonaDeCiudad(puertoRosario!, "Puerto del Rosario (casco urbano)")?.tipo
    ).toBe("barrio");
    expect(zonaDeCiudad(puertoRosario!, "Casillas del Ángel")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(puertoRosario!, "El Matorral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(puertoRosario!, "Puerto del Rosario")).toBeNull();
    expect(zonaDeCiudad(puertoRosario!, "Polígono · El Matorral")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(puertoRosario!, "Risco Prieto")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(puertoRosario!, "La Hondura")?.tipo).toBe("poligono");
    expect(
      zonaDeCiudad(puertoRosario!, "Parque Tecnológico de Fuerteventura")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(puertoRosario!, "Barranco de Negrín")).toBeNull();
    expect(etiquetaZona(zonaDeCiudad(puertoRosario!, "Polígono · El Matorral")!)).toBe(
      "Polígono · El Matorral"
    );
    const nombresPuertoRosario = puertoRosario!.zonas.map((z) => z.nombre);
    expect(new Set(nombresPuertoRosario).size).toBe(nombresPuertoRosario.length);
    expect(
      nombresPuertoRosario.filter(
        (n) =>
          puertoRosario!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(27);
    expect(
      nombresPuertoRosario.filter(
        (n) =>
          puertoRosario!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(6);
    const puertoRosarioIdx = ciudades.findIndex(
      (c) => c.value === "puertorosario"
    );
    expect(ciudades[puertoRosarioIdx]?.label).toBe("Puerto del Rosario");
    expect(ciudades[puertoRosarioIdx]?.negrita).toBeUndefined();
    expect(ciudades[puertoRosarioIdx - 1]?.label).toBe("La Oliva");
    expect(ciudades[puertoRosarioIdx + 1]?.label).toBe(
      "San Bartolomé de Tirajana"
    );
    expect(ciudades[puertoRosarioIdx + 1]?.negrita).toBeUndefined();
    const tirajana = ciudadUrbana("tirajana");
    expect(tirajana?.etiqueta).toBe(
      "San Bartolomé de Tirajana (Las Palmas)"
    );
    expect(tirajana?.nombre).toBe("San Bartolomé de Tirajana");
    expect(zonaDeCiudad(tirajana!, "Playa del Inglés")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tirajana!, "Meloneras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tirajana!, "San Bartolomé (Tunte)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(tirajana!, "Tunte")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tirajana!, "El Tablero")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(tirajana!, "San Bartolomé de Tirajana")).toBeNull();
    expect(zonaDeCiudad(tirajana!, "Juan Grande Industrial")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(tirajana!, "Polígono Industrial El Tablero")?.tipo
    ).toBe("poligono");
    expect(
      etiquetaZona(zonaDeCiudad(tirajana!, "Polígono Industrial El Tablero")!)
    ).toBe("Polígono Industrial El Tablero");
    const nombresTirajana = tirajana!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTirajana).size).toBe(nombresTirajana.length);
    expect(
      nombresTirajana.filter(
        (n) => tirajana!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(35);
    expect(
      nombresTirajana.filter(
        (n) => tirajana!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(2);
    const tirajanaIdx = ciudades.findIndex((c) => c.value === "tirajana");
    expect(ciudades[tirajanaIdx]?.label).toBe("San Bartolomé de Tirajana");
    expect(ciudades[tirajanaIdx]?.negrita).toBeUndefined();
    expect(ciudades[tirajanaIdx - 1]?.label).toBe("Puerto del Rosario");
    expect(ciudades[tirajanaIdx + 1]?.label).toBe("Santa Lucía de Tirajana");
    expect(ciudades[tirajanaIdx + 1]?.negrita).toBeUndefined();
    const santaLucia = ciudadUrbana("santalucia");
    expect(santaLucia?.etiqueta).toBe(
      "Santa Lucía de Tirajana (Las Palmas)"
    );
    expect(santaLucia?.nombre).toBe("Santa Lucía de Tirajana");
    expect(zonaDeCiudad(santaLucia!, "Vecindario")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "Santa Lucía (casco)")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(santaLucia!, "Pozo Izquierdo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "Rosiana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "Rosiana Alta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "Rosiana Baja")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "El Doctoral")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(santaLucia!, "Santa Lucía de Tirajana")).toBeNull();
    expect(zonaDeCiudad(santaLucia!, "El Doctoral Industrial")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(santaLucia!, "La Blanca – Zona Industrial Agrícola")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(santaLucia!, "Santa Lucía 1 Industrial")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(santaLucia!, "Parque Tecnológico de Santa Lucía")).toBeNull();
    const nombresSantaLucia = santaLucia!.zonas.map((z) => z.nombre);
    expect(new Set(nombresSantaLucia).size).toBe(nombresSantaLucia.length);
    expect(
      nombresSantaLucia.filter(
        (n) => santaLucia!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(28);
    expect(
      nombresSantaLucia.filter(
        (n) =>
          santaLucia!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(3);
    const santaLuciaIdx = ciudades.findIndex((c) => c.value === "santalucia");
    expect(ciudades[santaLuciaIdx]?.label).toBe("Santa Lucía de Tirajana");
    expect(ciudades[santaLuciaIdx]?.negrita).toBeUndefined();
    expect(ciudades[santaLuciaIdx - 1]?.label).toBe(
      "San Bartolomé de Tirajana"
    );
    expect(ciudades[santaLuciaIdx + 1]?.label).toBe("Telde");
    expect(ciudades[santaLuciaIdx + 1]?.negrita).toBeUndefined();
    const telde = ciudadUrbana("telde");
    expect(telde?.etiqueta).toBe("Telde (Las Palmas)");
    expect(telde?.nombre).toBe("Telde");
    expect(zonaDeCiudad(telde!, "Jinámar")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(telde!, "El Goro")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(telde!, "Melenara")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(telde!, "Salinetas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(telde!, "Valle de los Nueve Alto")?.tipo).toBe(
      "barrio"
    );
    expect(zonaDeCiudad(telde!, "Telde")).toBeNull();
    expect(zonaDeCiudad(telde!, "Polígono · El Goro")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(telde!, "El Goro II")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(telde!, "El Goro III")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(telde!, "Polígono · Jinámar")?.tipo).toBe("poligono");
    expect(zonaDeCiudad(telde!, "Parque Empresarial Melenara")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(telde!, "Las Salinetas")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(telde!, "Polígono · El Goro")!)).toBe(
      "Polígono · El Goro"
    );
    const nombresTelde = telde!.zonas.map((z) => z.nombre);
    expect(new Set(nombresTelde).size).toBe(nombresTelde.length);
    expect(
      nombresTelde.filter(
        (n) => telde!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(74);
    expect(
      nombresTelde.filter(
        (n) => telde!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(14);
    const teldeIdx = ciudades.findIndex((c) => c.value === "telde");
    expect(ciudades[teldeIdx]?.label).toBe("Telde");
    expect(ciudades[teldeIdx]?.negrita).toBeUndefined();
    expect(ciudades[teldeIdx - 1]?.label).toBe("Santa Lucía de Tirajana");
    expect(ciudades[teldeIdx + 1]?.label).toBe("León");
    expect(ciudades[teldeIdx + 1]?.negrita).toBe(true);
    const lasPalmas = ciudadUrbana("laspalmas");
    expect(lasPalmas?.etiqueta).toBe(
      "Las Palmas de Gran Canaria (Las Palmas)"
    );
    expect(lasPalmas?.nombre).toBe("Las Palmas de Gran Canaria");
    expect(zonaDeCiudad(lasPalmas!, "Vegueta")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Triana")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Las Canteras")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Barranco Seco")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Escaleritas")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Miller Bajo")?.tipo).toBe("barrio");
    expect(zonaDeCiudad(lasPalmas!, "Las Palmas de Gran Canaria")).toBeNull();
    expect(zonaDeCiudad(lasPalmas!, "Polígono · Barranco Seco")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(lasPalmas!, "Polígono · Escaleritas")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(lasPalmas!, "Polígono · Miller Bajo")?.tipo).toBe(
      "poligono"
    );
    expect(
      zonaDeCiudad(lasPalmas!, "Díaz Casanova (Vista Hermosa)")?.tipo
    ).toBe("poligono");
    expect(zonaDeCiudad(lasPalmas!, "Las Torres – Lomo Blanco")?.tipo).toBe(
      "poligono"
    );
    expect(zonaDeCiudad(lasPalmas!, "El Sebadal")?.tipo).toBe("poligono");
    expect(etiquetaZona(zonaDeCiudad(lasPalmas!, "Polígono · Barranco Seco")!)).toBe(
      "Polígono · Barranco Seco"
    );
    const nombresLasPalmas = lasPalmas!.zonas.map((z) => z.nombre);
    expect(new Set(nombresLasPalmas).size).toBe(nombresLasPalmas.length);
    expect(
      nombresLasPalmas.filter(
        (n) => lasPalmas!.zonas.find((z) => z.nombre === n)?.tipo === "barrio"
      ).length
    ).toBe(106);
    expect(
      nombresLasPalmas.filter(
        (n) => lasPalmas!.zonas.find((z) => z.nombre === n)?.tipo === "poligono"
      ).length
    ).toBe(8);
    const lasPalmasIdx = ciudades.findIndex((c) => c.value === "laspalmas");
    expect(ciudades[lasPalmasIdx]?.label).toBe("Las Palmas de Gran Canaria");
    expect(ciudades[lasPalmasIdx]?.negrita).toBe(true);
    expect(ciudades[lasPalmasIdx - 1]?.label).toBe("Úbeda");
    expect(ciudades[lasPalmasIdx + 1]?.label).toBe("Agüimes");
    expect(ciudades[lasPalmasIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[lasPalmasIdx + 5]?.label).toBe("Puerto del Rosario");
    expect(ciudades[lasPalmasIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[lasPalmasIdx + 6]?.label).toBe(
      "San Bartolomé de Tirajana"
    );
    expect(ciudades[lasPalmasIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[lasPalmasIdx + 7]?.label).toBe("Santa Lucía de Tirajana");
    expect(ciudades[lasPalmasIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[lasPalmasIdx + 8]?.label).toBe("Telde");
    expect(ciudades[lasPalmasIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[lasPalmasIdx + 9]?.label).toBe("León");
    expect(ciudades[lasPalmasIdx + 9]?.negrita).toBe(true);
    const albaceteIdx = ciudades.findIndex((c) => c.value === "albacete");
    expect(ciudades[albaceteIdx]?.label).toBe("Albacete");
    expect(ciudades[albaceteIdx]?.negrita).toBe(true);
    expect(ciudades[albaceteIdx - 1]?.label).toBe("Santiago de Compostela");
    expect(ciudades[albaceteIdx + 1]?.label).toBe("Hellín");
    expect(ciudades[albaceteIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[albaceteIdx + 2]?.label).toBe("Alicante");
    expect(ciudades.find((c) => c.value === "alicante")?.label).toBe("Alicante");
    expect(ciudades.find((c) => c.value === "alicante")?.negrita).toBe(true);
    const alicanteIdx = ciudades.findIndex((c) => c.value === "alicante");
    expect(ciudades[alicanteIdx + 1]?.label).toBe("Alcoy");
    expect(ciudades[alicanteIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 2]?.label).toBe("Benidorm");
    expect(ciudades[alicanteIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 3]?.label).toBe("Crevillent");
    expect(ciudades[alicanteIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 4]?.label).toBe("Dénia");
    expect(ciudades[alicanteIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 5]?.label).toBe("El Campello");
    expect(ciudades[alicanteIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 6]?.label).toBe("Elche");
    expect(ciudades[alicanteIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 7]?.label).toBe("Elda");
    expect(ciudades[alicanteIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 8]?.label).toBe("Jávea (Xàbia)");
    expect(ciudades[alicanteIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 9]?.label).toBe("La Nucía");
    expect(ciudades[alicanteIdx + 9]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 10]?.label).toBe("Orihuela");
    expect(ciudades[alicanteIdx + 10]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 11]?.label).toBe("Petrer");
    expect(ciudades[alicanteIdx + 11]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 12]?.label).toBe("San Vicente del Raspeig");
    expect(ciudades[alicanteIdx + 12]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 13]?.label).toBe("Santa Pola");
    expect(ciudades[alicanteIdx + 13]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 14]?.label).toBe("Torrevieja");
    expect(ciudades[alicanteIdx + 14]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 15]?.label).toBe("Villajoyosa");
    expect(ciudades[alicanteIdx + 15]?.negrita).toBeUndefined();
    expect(ciudades[alicanteIdx + 16]?.label).toBe("Villena");
    expect(ciudades[alicanteIdx + 16]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "motril")?.label).toBe("Motril");
    expect(ciudades.find((c) => c.value === "motril")?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "jaen")?.label).toBe("Jaén");
    expect(ciudades.find((c) => c.value === "jaen")?.negrita).toBe(true);
    const jaenIdx = ciudades.findIndex((c) => c.value === "jaen");
    expect(ciudades[jaenIdx + 1]?.label).toBe("Andújar");
    expect(ciudades[jaenIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[jaenIdx + 2]?.label).toBe("Linares");
    expect(ciudades[jaenIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[jaenIdx + 3]?.label).toBe("Úbeda");
    expect(ciudades[jaenIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[jaenIdx + 4]?.label).toBe("Las Palmas de Gran Canaria");
    expect(ciudades[jaenIdx + 4]?.negrita).toBe(true);
    const granadaIdx = ciudades.findIndex((c) => c.value === "granada");
    expect(ciudades[granadaIdx]?.label).toBe("Granada");
    expect(ciudades[granadaIdx]?.negrita).toBe(true);
    expect(ciudades[granadaIdx + 1]?.label).toBe("Almuñécar");
    expect(ciudades[granadaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[granadaIdx + 2]?.label).toBe("Motril");
    expect(ciudades[granadaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[granadaIdx + 3]?.label).toBe("Guadalajara");
    expect(ciudades[granadaIdx + 3]?.negrita).toBe(true);
    expect(ciudades[granadaIdx + 4]?.label).toBe("Azuqueca de Henares");
    expect(ciudades[granadaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "huelva") && ciudades[ciudades.findIndex((c) => c.value === "huelva") - 1]?.label).toBe("Azuqueca de Henares");
    expect(ciudades.find((c) => c.value === "gijon")?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "bilbao")?.negrita).toBe(true);
    const durangoIdx = ciudades.findIndex((c) => c.value === "durango");
    expect(ciudades[durangoIdx]?.label).toBe("Durango");
    expect(ciudades[durangoIdx]?.negrita).toBeUndefined();
    expect(ciudades[durangoIdx - 1]?.label).toBe("Basauri");
    expect(ciudades[durangoIdx + 1]?.label).toBe("Erandio");
    const erandioIdx = ciudades.findIndex((c) => c.value === "erandio");
    expect(ciudades[erandioIdx]?.label).toBe("Erandio");
    expect(ciudades[erandioIdx]?.negrita).toBeUndefined();
    expect(ciudades[erandioIdx - 1]?.label).toBe("Durango");
    expect(ciudades[erandioIdx + 1]?.label).toBe("Galdakao");
    const galdakaoIdx = ciudades.findIndex((c) => c.value === "galdakao");
    expect(ciudades[galdakaoIdx]?.label).toBe("Galdakao");
    expect(ciudades[galdakaoIdx]?.negrita).toBeUndefined();
    expect(ciudades[galdakaoIdx - 1]?.label).toBe("Erandio");
    expect(ciudades[galdakaoIdx + 1]?.label).toBe("Getxo");
    const leioaIdx = ciudades.findIndex((c) => c.value === "leioa");
    expect(ciudades[leioaIdx]?.label).toBe("Leioa");
    expect(ciudades[leioaIdx]?.negrita).toBeUndefined();
    expect(ciudades[leioaIdx - 1]?.label).toBe("Getxo");
    expect(ciudades[leioaIdx + 1]?.label).toBe("Portugalete");
    const badajozIdx = ciudades.findIndex((c) => c.value === "badajoz");
    expect(ciudades[badajozIdx]?.label).toBe("Badajoz");
    expect(ciudades[badajozIdx]?.negrita).toBe(true);
    expect(ciudades.find((c) => c.value === "caceres")?.label).toBe("Cáceres");
    expect(ciudades.find((c) => c.value === "caceres")?.negrita).toBe(true);
    const caceresIdx = ciudades.findIndex((c) => c.value === "caceres");
    expect(ciudades[caceresIdx + 1]?.label).toBe("Plasencia");
    expect(ciudades[caceresIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "murcia")?.label).toBe("Murcia");
    expect(ciudades.find((c) => c.value === "murcia")?.negrita).toBe(true);
    const murciaIdx = ciudades.findIndex((c) => c.value === "murcia");
    expect(ciudades[murciaIdx + 1]?.label).toBe("Águilas");
    expect(ciudades[murciaIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 2]?.label).toBe("Alcantarilla");
    expect(ciudades[murciaIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 3]?.label).toBe("Cartagena");
    expect(ciudades[murciaIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 4]?.label).toBe("Cieza");
    expect(ciudades[murciaIdx + 4]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 5]?.label).toBe("Lorca");
    expect(ciudades[murciaIdx + 5]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 6]?.label).toBe("Mazarrón");
    expect(ciudades[murciaIdx + 6]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 7]?.label).toBe("Molina de Segura");
    expect(ciudades[murciaIdx + 7]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 8]?.label).toBe("San Javier");
    expect(ciudades[murciaIdx + 8]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 9]?.label).toBe("San Pedro del Pinatar");
    expect(ciudades[murciaIdx + 9]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 10]?.label).toBe("Torre-Pacheco");
    expect(ciudades[murciaIdx + 10]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 11]?.label).toBe("Totana");
    expect(ciudades[murciaIdx + 11]?.negrita).toBeUndefined();
    expect(ciudades[murciaIdx + 12]?.label).toBe("Yecla");
    expect(ciudades[murciaIdx + 12]?.negrita).toBeUndefined();
    expect(ciudades[badajozIdx + 1]?.label).toBe("Almendralejo");
    expect(ciudades[badajozIdx + 1]?.negrita).toBeUndefined();
    expect(ciudades[badajozIdx + 2]?.label).toBe("Don Benito");
    expect(ciudades[badajozIdx + 2]?.negrita).toBeUndefined();
    expect(ciudades[badajozIdx + 3]?.label).toBe("Mérida");
    expect(ciudades[badajozIdx + 3]?.negrita).toBeUndefined();
    expect(ciudades.find((c) => c.value === "vitoria")?.negrita).toBe(true);
    for (const ciudad of CIUDADES_URBANAS) {
      const opciones = zonasParaDesplegable(ciudad);
      expect(opciones).toHaveLength(ciudad.zonas.length);
      expect(opciones.map((z) => z.value).sort()).toEqual(
        ciudad.zonas.map((z) => z.nombre).sort()
      );
      const corte = opciones.findIndex((z) => z.group === "Polígonos");
      const barrios = corte === -1 ? opciones : opciones.slice(0, corte);
      const poligonos = corte === -1 ? [] : opciones.slice(corte);
      expect(barrios.every((z) => z.group === "Barrios")).toBe(true);
      expect(poligonos.every((z) => z.group === "Polígonos")).toBe(true);
      expect(barrios).toHaveLength(
        ciudad.zonas.filter((z) => z.tipo === "barrio").length
      );
      expect(poligonos).toHaveLength(
        ciudad.zonas.filter((z) => z.tipo === "poligono").length
      );
      for (let i = 1; i < barrios.length; i++) {
        expect(
          compararZonaEs(barrios[i - 1].value, barrios[i].value)
        ).toBeLessThanOrEqual(0);
      }
      for (let i = 1; i < poligonos.length; i++) {
        expect(
          compararZonaEs(poligonos[i - 1].value, poligonos[i].value)
        ).toBeLessThanOrEqual(0);
      }
    }
  });

  it("ordena barrios y polígonos por el nombre propio, sin quitar el artículo", () => {
    const burgos = ciudadUrbana("burgos");
    expect(burgos).not.toBeNull();
    const barrios = zonasParaDesplegable(burgos!).filter(
      (z) => z.group === "Barrios"
    );
    const nombres = barrios.map((z) => z.value);
    expect(nombres).toContain("La Cellophane");
    expect(nombres).toContain("Los Vadillos");
    expect(nombres).toContain("Los Parralillos");
    expect(nombres.indexOf("La Cellophane")).toBeGreaterThan(
      nombres.indexOf("Capiscol")
    );
    expect(nombres.indexOf("La Cellophane")).toBeLessThan(
      nombres.indexOf("Centro")
    );
    expect(nombres.indexOf("Los Parralillos")).toBeGreaterThan(
      nombres.indexOf("Juan XXIII")
    );
    expect(nombres.indexOf("Los Vadillos")).toBeGreaterThan(
      nombres.indexOf("San Pedro y San Felices")
    );
    expect(nombres.indexOf("Los Vadillos")).toBeLessThan(
      nombres.indexOf("Villafría")
    );
  });

  it("el título del trayecto corto usa la población y los barrios", () => {
    expect(
      tituloTrayectoCiudad({
        origen: "Burgos (Burgos)",
        destino: "Burgos (Burgos)",
        en_ciudad: true,
        barrio_origen: "Gamonal Norte",
        barrio_destino: "Villalonquéjar I",
      })
    ).toBe("En Burgos: Gamonal Norte → Villalonquéjar I");
    expect(
      tituloTrayectoCiudad({
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe("");
  });
});
