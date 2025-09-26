const datos = require("./datos.json");

// PUNTO 1: Retorna correos de estudiantes en una extracurricular específica
function puntoUno(estudiantes, nombreExtracurricular) {
  return estudiantes
    .filter(estudiante => 
      estudiante.info_extra_curriculares && 
      estudiante.info_extra_curriculares.some(extra => extra.nombre === nombreExtracurricular)
    )
    .map(estudiante => estudiante.info_personal.correo)
    .filter(correo => correo);
}

// PUNTO 2: Retorna nombre completo del estudiante con mayor promedio en un semestre
function puntoDos(estudiantes, semestre) {
  const obtenerSemestreActual = (estudiante) => {
    if (!estudiante.info_matricula) return 0;
    return Math.max(...estudiante.info_matricula.map(curso => curso.semestre));
  };

  const calcularPromedioCurso = (curso) => {
    if (!curso.notas || curso.notas.length === 0) return 0;
    const sumaNotasPonderadas = curso.notas.reduce((suma, evaluacion) => 
      suma + (evaluacion.nota * evaluacion.peso), 0
    );
    const sumaPesos = curso.notas.reduce((suma, evaluacion) => 
      suma + evaluacion.peso, 0
    );
    return sumaPesos > 0 ? sumaNotasPonderadas / sumaPesos : 0;
  };

  const calcularPromedioGeneral = (estudiante) => {
    if (!estudiante.info_matricula || estudiante.info_matricula.length === 0) return 0;
    const promedios = estudiante.info_matricula.map(curso => calcularPromedioCurso(curso));
    const suma = promedios.reduce((acc, promedio) => acc + promedio, 0);
    return suma / promedios.length;
  };

  const estudiantesConPromedio = estudiantes
    .filter(estudiante => obtenerSemestreActual(estudiante) === semestre)
    .map(estudiante => ({
      estudiante: estudiante,
      promedio: calcularPromedioGeneral(estudiante)
    }));
  
  if (estudiantesConPromedio.length === 0) return null;
  
  const mejor = estudiantesConPromedio.reduce((mejor, actual) => 
    actual.promedio > mejor.promedio ? actual : mejor
  );
  
  return mejor.estudiante.info_personal ? 
    `${mejor.estudiante.info_personal.nombre} ${mejor.estudiante.info_personal.apellido}` : 
    null;
}

// Opción B: mejor promedio SOLO del semestre indicado
function puntoDosSoloSemestre(estudiantes, semestre) {
  const notaFinalCurso = (curso) => {
    const notas = curso?.notas || [];
    if (!notas.length) return 0;
    const suma = notas.reduce((s, n) => s + n.nota * n.peso, 0);
    const pesos = notas.reduce((s, n) => s + n.peso, 0);
    return pesos > 0 ? suma / pesos : 0;
  };

  const semestreActual = (est) => {
    const sems = (est.info_matricula || []).map(c => c.semestre);
    return sems.length ? Math.max(...sems) : null;
  };

  const candidatos = estudiantes
    // Estudiantes cuyo semestre actual coincide con "semestre"
    .filter(e => semestreActual(e) === semestre)
    // Calcula promedio SOLO de cursos de ese semestre
    .map(e => {
      const cursosDelSem = (e.info_matricula || []).filter(c => c.semestre === semestre);
      if (!cursosDelSem.length) return null;
      const prom = cursosDelSem
        .map(notaFinalCurso)
        .reduce((a, b) => a + b, 0) / cursosDelSem.length;
      return { e, prom };
    })
    .filter(Boolean);

  if (!candidatos.length) return null;

  const mejor = candidatos.reduce((m, cur) => (cur.prom > m.prom ? cur : m));
  const info = mejor.e.info_personal || {};
  return `${info.nombre || ""} ${info.apellido || ""}`.trim();
}

// PUNTO 3: Retorna info personal de estudiantes de primer semestre con formato modificado
function puntoTres(estudiantes) {
  const obtenerSemestreActual = (estudiante) => {
    if (!estudiante.info_matricula) return 0;
    return Math.max(...estudiante.info_matricula.map(curso => curso.semestre));
  };
  
  const calcularEdad = (fechaNacimiento) => {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  };
  
  return estudiantes
    .filter(estudiante => obtenerSemestreActual(estudiante) === 1 && estudiante.info_personal)
    .map(estudiante => {
      const info = estudiante.info_personal;
      return {
        gender: info.gender,
        titulo: info.gender === 'M' ? 'Sr.' : 'Sra.',
        nombreCompleto: `${info.nombre} ${info.apellido}`,
        primerNombre: info.nombre,
        primerApellido: info.apellido,
        altura: Math.round(info.altura * 100),
        edad: calcularEdad(info.nacimiento),
        nacimiento: info.nacimiento,
        correo: info.correo,
        usuario: info.correo ? info.correo.split('@')[0] : ''
      };
    });
}

// PUNTO 4: nombre completo del más alto en Baloncesto en SU semestre actual
function puntoCuatro(estudiantes) {
  const candidato = estudiantes
    .map(e => {
      const semAct = (e.info_matricula && e.info_matricula.length)
        ? Math.max(...e.info_matricula.map(c => c.semestre))
        : null;
      const enBaloncestoSemActual = (e.info_extra_curriculares || []).some(
        ex => ex.nombre === "Baloncesto" && ex.semestre === semAct
      );
      return enBaloncestoSemActual ? e : null;
    })
    .filter(Boolean)
    .reduce((best, cur) => {
      const altBest = best?.info_personal?.altura ?? -Infinity;
      const altCur  = cur?.info_personal?.altura ?? -Infinity;
      return altCur > altBest ? cur : best;
    }, null);

  return candidato
    ? `${candidato.info_personal.nombre} ${candidato.info_personal.apellido}`
    : null;
}

console.log("Punto 1 - Correos de estudiantes en INNOVA:");
console.log(puntoUno(datos, "INNOVA"));

console.log("\nPunto 2 - Estudiante con mayor promedio del semestre 5:");
console.log(puntoDos(datos, 5));

console.log("\nPunto 2 - Mejor estudiante semestre 5 (solo semestre):");
console.log(puntoDosSoloSemestre(datos, 5));

console.log("\nPunto 3 - Info de estudiantes de primer semestre:");
console.log(puntoTres(datos));

console.log("\nPunto 4 corregido - Estudiante más alto en Baloncesto:");
console.log(puntoCuatro(datos));