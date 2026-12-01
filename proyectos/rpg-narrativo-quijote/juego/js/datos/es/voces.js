/* Las cinco voces (habilidades), los personajes que hablan y los arquetipos iniciales. */
QQQ.DATOS.habilidades = {
  juicio: {
    nombre: "Juicio",
    lema: "La razón del licenciado",
    descripcion: "Seca, notarial, siempre con las cuentas hechas. Ve paletas donde otros ven magos. Acierta mucho y consuela poco."
  },
  caballeria: {
    nombre: "Caballería",
    lema: "La voz de los libros",
    descripcion: "Altisonante, generosa y ciega. Convierte ventas en castillos y molinos en gigantes. Sin ella no habría historia; con demasiada, no habría hidalgo."
  },
  cuerpo: {
    nombre: "Duelos y Quebrantos",
    lema: "El cuerpo de cincuenta años",
    descripcion: "Hambre, costillas, frío y sueño. Habla poco y siempre de lo mismo, pero nunca miente. Lleva el nombre del plato de los sábados."
  },
  piedad: {
    nombre: "Piedad",
    lema: "La que mira a los ojos",
    descripcion: "Ve la cara del otro antes que su oficio. Descubre el miedo, el cansancio y el cariño que hay detrás de lo que la gente dice."
  },
  cronista: {
    nombre: "Cronista",
    lema: "Alguien está escribiendo esto",
    descripcion: "Sospecha que vives dentro de un libro y que el autor no es de fiar. Recuerda frases que aún no han pasado. Inquieta a todo el mundo."
  }
};

/* Orden en que se muestran las voces en el panel. */
QQQ.DATOS.ordenVoces = ["juicio", "caballeria", "cuerpo", "piedad", "cronista"];

/* Personajes que hablan en escena (las voces se añaden solas). */
QQQ.DATOS.personajes = {
  narrador: { nombre: "" },
  tu: { nombre: "Tú" },
  ama: { nombre: "El ama" },
  antonia: { nombre: "Antonia" },
  sancho: { nombre: "Sancho" },
  cura: { nombre: "El cura" },
  barbero: { nombre: "Maese Nicolás" },
  teresa: { nombre: "Teresa Panza" }
};

QQQ.DATOS.arquetipos = [
  {
    id: "lector",
    nombre: "El lector desvelado",
    descripcion: "Has leído de claro en claro y de turbio en turbio. Los libros hablan alto en tu cabeza; el cuerpo, apenas.",
    habilidades: { juicio: 2, caballeria: 5, cuerpo: 1, piedad: 2, cronista: 3 }
  },
  {
    id: "hidalgo",
    nombre: "El hidalgo de rocín flaco",
    descripcion: "Equilibrado y terco. Ni muy sabio ni muy loco: lo bastante de cada cosa para meterse en líos.",
    habilidades: { juicio: 3, caballeria: 3, cuerpo: 3, piedad: 2, cronista: 2 }
  },
  {
    id: "vecino",
    nombre: "El vecino bueno",
    descripcion: "Antes de leer, ya mirabas a la gente. La compasión te guía más que la gloria.",
    habilidades: { juicio: 3, caballeria: 2, cuerpo: 2, piedad: 4, cronista: 2 }
  }
];
