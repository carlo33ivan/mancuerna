'use strict';
/* Catálogo de ejercicios con mancuernas.
   c: multiarticular (true) o aislamiento · b: necesita banca · sub: alternativa sin banca
   mus/sec: músculos principales/secundarios (regiones del mapa) · an: animación (pose A → B) */
window.EXDB = (() => {
  const AK = [100, 156];
  const ST = (o = {}) => ({ hip: [100, 85], t: 0, ...o });
  const LIE = (o = {}) => ({ hip: [120, 118], t: -90, ln: { to: [144, 156], k: 'up' }, ...o });
  const FLAT = [{ pad: [55, 125, 132, 125] }];
  const SEAT_F = { hip: [100, 110], ts: .3, l: { to: [112, 156], k: 'out' } };
  const FSEAT = [{ box: [84, 113, 32] }];
  const X = [];
  const E = (id, name, m, o) => X.push({ id, name, m, ...o });

  /* ---------------- PECHO ---------------- */
  E('press_banca', 'Press de pecho en banca', 'Pecho', { c: true, b: true, sub: 'press_suelo', mus: ['pecho'], sec: ['triceps', 'hombro'],
    steps: ['Siéntate en la orilla de la banca con las mancuernas sobre los muslos. Recuéstate y súbelas con ayuda de las rodillas.', 'Brazos extendidos sobre el pecho, omóplatos juntos y hacia abajo, pies firmes en el piso.', 'Baja controlando hasta que las mancuernas queden a los lados del pecho, con los codos a unos 45° del torso.', 'Empuja hacia arriba hasta extender los brazos, sin chocar las mancuernas.'],
    tips: ['Baja en 2–3 segundos y sube con decisión.', 'Muñecas rectas, justo encima de los codos.'],
    errs: ['Abrir los codos a 90° (carga de más al hombro).', 'Despegar la cadera o rebotar abajo.'],
    an: { view: 'side', cap: 'Vista lateral', props: FLAT, A: LIE({ an: { to: [80, 104], k: 'down' } }), B: LIE({ an: { to: [76, 72], k: 'fwd' } }) } });
  E('press_incl', 'Press inclinado', 'Pecho', { c: true, b: true, sub: 'press_suelo', mus: ['pecho'], sec: ['hombro', 'triceps'],
    steps: ['Ajusta la banca a 30–45°. Siéntate con la espalda apoyada y las mancuernas a la altura del pecho alto.', 'Omóplatos juntos, pecho arriba y pies firmes.', 'Empuja hacia arriba sobre la línea de los hombros hasta casi extender.', 'Baja despacio hasta sentir estiramiento en el pecho.'],
    tips: ['A más inclinación, más trabajo de hombro: 30° es buen punto de partida.'],
    errs: ['Arquear la espalda baja para empujar.', 'Bajar solo a medias.'],
    an: { view: 'side', cap: 'Vista lateral', props: [{ pad: [111, 123, 66, 91] }, { pad: [108, 123, 136, 123] }], A: { hip: [115, 116], t: -55, ln: { to: [150, 156], k: 'up' }, an: { to: [82, 82], k: 'down' } }, B: { hip: [115, 116], t: -55, ln: { to: [150, 156], k: 'up' }, an: { to: [80, 45], k: 'fwd' } } } });
  E('press_suelo', 'Press en el suelo (floor press)', 'Pecho', { c: true, mus: ['pecho', 'triceps'], sec: ['hombro'],
    steps: ['Acuéstate boca arriba en el piso, rodillas flexionadas y pies apoyados.', 'Mancuernas sobre el pecho con los brazos extendidos.', 'Baja hasta que la parte trasera del brazo toque el piso; pausa un instante.', 'Empuja de vuelta hasta extender.'],
    tips: ['Ideal si no tienes banca: el piso limita el recorrido y protege el hombro.'],
    errs: ['Dejar caer los codos de golpe contra el piso.'],
    an: { view: 'side', cap: 'Vista lateral', A: { hip: [120, 151], t: -90, ln: { to: [140, 156], k: 'up' }, an: { to: [82, 132], k: 'down' } }, B: { hip: [120, 151], t: -90, ln: { to: [140, 156], k: 'up' }, an: { to: [76, 105], k: 'fwd' } } } });
  const FLY = (ang) => ({ view: 'top', cap: 'Vista desde arriba (acostado en la banca)', props: [{ rect: [84, 20, 32, 108] }], A: { hip: [100, 112], ts: .8, l: { to: [108, 168], k: 'out' }, a: { a: [ang, ang + 6] } }, B: { hip: [100, 112], ts: .8, l: { to: [108, 168], k: 'out' }, a: { a: [-100, -80], s: .3 } } });
  E('aperturas', 'Aperturas', 'Pecho', { b: true, sub: 'press_suelo', mus: ['pecho'], sec: ['hombro'],
    steps: ['Acostado en banca plana, mancuernas sobre el pecho con palmas enfrentadas.', 'Codos ligeramente flexionados y fijos durante todo el movimiento.', 'Abre los brazos en arco hacia los lados hasta sentir estiramiento en el pecho.', 'Cierra como si abrazaras un árbol hasta juntar las mancuernas.'],
    tips: ['Usa menos peso que en el press: es un ejercicio de aislamiento.'],
    errs: ['Bajar demasiado (estresa el hombro).', 'Doblar y estirar los codos, convirtiéndolo en un press.'],
    an: FLY(92) });
  E('aperturas_incl', 'Aperturas inclinadas', 'Pecho', { b: true, sub: 'press_suelo', mus: ['pecho'], sec: ['hombro'],
    steps: ['Banca a 30°. Mancuernas arriba con palmas enfrentadas y codos suaves.', 'Abre en arco hasta sentir estiramiento en el pecho alto.', 'Cierra apretando el pecho.'],
    tips: ['Movimiento lento y controlado; el peso es secundario.'],
    errs: ['Bajar los brazos por debajo de la línea del hombro.'],
    an: { ...FLY(96), cap: 'Vista desde arriba (banca inclinada)' } });
  E('pullover', 'Pullover', 'Pecho', { mus: ['pecho', 'espalda'], sec: ['triceps', 'core'],
    steps: ['Acostado en banca (o en el piso), sostén una mancuerna con ambas manos sobre el pecho.', 'Con los codos ligeramente flexionados, baja la mancuerna por detrás de la cabeza.', 'Detente cuando sientas estiramiento en pecho y dorsales.', 'Regresa a la posición inicial en arco.'],
    tips: ['Mantén el abdomen firme para no arquear la espalda.'],
    errs: ['Doblar mucho los codos.', 'Bajar más allá de lo que permite tu hombro.'],
    an: { view: 'side', cap: 'Vista lateral', props: FLAT, dbAt: 'mid', A: LIE({ an: { a: [-100, -100] } }), B: LIE({ an: { a: [-4, -4] } }) } });

  /* ---------------- ESPALDA ---------------- */
  const ROW1 = (t, B) => ({ view: 'side', cap: 'Vista lateral', dbAt: 'near', props: [{ pad: [48, 126, 150, 126] }],
    A: { hip: [88, 86], t, ln: { to: [86, 156] }, lf: { a: [178, -88], fa: -100 }, an: { a: [180, 180] }, af: { a: [180, 180] } },
    B: { hip: [88, 86], t, ln: { to: [86, 156] }, lf: { a: [178, -88], fa: -100 }, an: { a: [B, 178] }, af: { a: [180, 180] } } });
  E('remo_1', 'Remo a una mano', 'Espalda', { c: true, mus: ['espalda'], sec: ['biceps', 'hombro'],
    steps: ['Apoya la rodilla y la mano del mismo lado en una banca (o la mano en una silla firme).', 'Espalda plana, casi paralela al piso; la mancuerna cuelga con el brazo estirado.', 'Jala la mancuerna hacia la cadera llevando el codo hacia atrás, pegado al cuerpo.', 'Baja controlando hasta estirar el brazo por completo.'],
    tips: ['Piensa en «meter el codo al bolsillo trasero».', 'Aprieta el omóplato al final de cada rep.'],
    errs: ['Girar el torso para subir el peso.', 'Jalar hacia el pecho en lugar de hacia la cadera.'],
    an: ROW1(80, 252) });
  E('remo_2', 'Remo inclinado a dos manos', 'Espalda', { c: true, mus: ['espalda'], sec: ['biceps', 'hombro', 'femoral'],
    steps: ['De pie, rodillas ligeramente flexionadas. Lleva la cadera atrás hasta que el torso quede a unos 45°.', 'Espalda neutra (ni redonda ni arqueada) y mancuernas colgando.', 'Jala ambas mancuernas hacia las costillas bajas juntando los omóplatos.', 'Baja controlando.'],
    tips: ['Mira al piso un poco delante de ti para mantener el cuello neutro.'],
    errs: ['Redondear la espalda.', 'Enderezar el torso en cada rep para «ayudarte».'],
    an: { view: 'side', cap: 'Vista lateral', A: { hip: [92, 88], t: 62, an: HANG() }, B: { hip: [92, 88], t: 62, an: { a: [245, 176] } } } });
  E('remo_apoyado', 'Remo con pecho apoyado', 'Espalda', { c: true, b: true, sub: 'remo_2', mus: ['espalda'], sec: ['biceps', 'hombro'],
    steps: ['Banca inclinada a 30–45°. Acuéstate boca abajo con el pecho apoyado en el respaldo.', 'Brazos colgando con las mancuernas.', 'Rema llevando los codos atrás y juntando los omóplatos.', 'Baja hasta estirar los brazos.'],
    tips: ['Al estar apoyado, la espalda baja descansa: buena opción si te molesta.'],
    errs: ['Despegar el pecho de la banca.'],
    an: { view: 'side', cap: 'Vista lateral', props: [{ pad: [86, 112, 140, 74] }], A: { hip: [95, 100], t: 55, ln: { to: [66, 156] }, an: HANG() }, B: { hip: [95, 100], t: 55, ln: { to: [66, 156] }, an: { a: [240, 176] } } } });
  E('remo_kroc', 'Remo Kroc (pesado, a una mano)', 'Espalda', { c: true, mus: ['espalda'], sec: ['biceps', 'antebrazo', 'trapecio'],
    steps: ['Como el remo a una mano, pero con apoyo de mano y pies separados (sin rodilla en banca).', 'Torso un poco más alto, a unos 20–30° del piso.', 'Jala con fuerza hacia la cadera; se permite un poco de impulso.', 'Baja controlado y estira por completo.'],
    tips: ['Se hace a reps altas (12–20) con peso pesado. Para intermedios.'],
    errs: ['Usar tanto impulso que la espalda se redondee.'],
    an: ROW1(70, 248) });
  E('encogimientos', 'Encogimientos (trapecio)', 'Espalda', { mus: ['trapecio'], sec: ['antebrazo'],
    steps: ['De pie con una mancuerna en cada mano a los lados del cuerpo.', 'Sube los hombros en línea recta hacia las orejas.', 'Mantén arriba un segundo.', 'Baja despacio.'],
    tips: ['Brazos relajados: el movimiento es solo de hombros.'],
    errs: ['Girar los hombros en círculos.', 'Doblar los codos.'],
    an: { view: 'front', cap: 'Vista de frente', A: { hip: [100, 85], shr: 0 }, B: { hip: [100, 85], shr: 7 } } });

  /* ---------------- HOMBRO ---------------- */
  const PRESS_F = (seat, A, B, k = 'down') => ({ view: 'front', cap: seat ? 'Vista de frente (sentado)' : 'Vista de frente', db: 'bar', props: seat ? FSEAT : [],
    A: { ...(seat ? SEAT_F : { hip: [100, 85] }), a: { to: A, k } }, B: { ...(seat ? SEAT_F : { hip: [100, 85] }), a: { to: B, k: 'out' } } });
  E('press_hombro', 'Press de hombro sentado', 'Hombro', { c: true, b: true, sub: 'press_hombro_pie', mus: ['hombro'], sec: ['triceps', 'trapecio'],
    steps: ['Sentado en banca con respaldo vertical, mancuernas a la altura de los hombros y palmas al frente.', 'Abdomen firme y espalda pegada al respaldo.', 'Empuja hacia arriba hasta casi extender los brazos.', 'Baja hasta que las mancuernas queden a la altura de las orejas.'],
    tips: ['Codos ligeramente adelante del cuerpo, no totalmente abiertos.'],
    errs: ['Arquear la espalda baja.', 'Bajar solo unos centímetros.'],
    an: PRESS_F(true, [123, 61], [109, 20]) });
  E('press_hombro_pie', 'Press de hombro de pie', 'Hombro', { c: true, mus: ['hombro'], sec: ['triceps', 'core'],
    steps: ['De pie, pies a la anchura de la cadera, mancuernas a la altura de los hombros.', 'Aprieta glúteos y abdomen.', 'Empuja hacia arriba hasta extender los brazos sobre la cabeza.', 'Baja controlando a la altura de las orejas.'],
    tips: ['Trabaja también el core; usa algo menos de peso que sentado.'],
    errs: ['Echar la cadera adelante y arquear la espalda.'],
    an: PRESS_F(false, [123, 36], [109, -5]) });
  E('arnold', 'Press Arnold', 'Hombro', { c: true, mus: ['hombro'], sec: ['triceps'],
    steps: ['Sentado o de pie, mancuernas frente a la cara con las palmas hacia ti.', 'Al empujar, abre los codos y gira las muñecas.', 'Termina arriba con las palmas al frente.', 'Al bajar, revierte el giro hasta la posición inicial.'],
    tips: ['El giro debe ser fluido; usa un peso menor que en el press normal.'],
    errs: ['Girar solo las muñecas sin mover los codos.'],
    an: PRESS_F(true, [106, 58], [109, 20], 'down') });
  E('laterales', 'Elevaciones laterales', 'Hombro', { mus: ['hombro'], sec: ['trapecio'],
    steps: ['De pie, mancuernas a los lados, torso ligeramente inclinado al frente.', 'Codos un poco flexionados y fijos.', 'Sube los brazos hacia los lados hasta la altura de los hombros, guiando con los codos.', 'Baja despacio, sin dejar caer.'],
    tips: ['Peso ligero: es de los ejercicios donde menos peso se usa.', 'Imagina que empujas las paredes hacia los lados.'],
    errs: ['Balancear el cuerpo para subir.', 'Encoger el cuello o subir más arriba de los hombros.'],
    an: { view: 'front', cap: 'Vista de frente', A: { hip: [100, 85], a: { a: [170, 174] } }, B: { hip: [100, 85], a: { a: [88, 96] } } } });
  E('frontales', 'Elevaciones frontales', 'Hombro', { mus: ['hombro'], sec: ['pecho'],
    steps: ['De pie con las mancuernas frente a los muslos.', 'Con los brazos casi rectos, sube al frente hasta la altura de los hombros.', 'Pausa breve.', 'Baja controlando.'],
    tips: ['Puedes alternar brazos para controlar mejor.'],
    errs: ['Inclinarte hacia atrás para subir el peso.'],
    an: { view: 'side', cap: 'Vista lateral', A: ST({ an: { a: [176, 176] } }), B: ST({ an: { a: [92, 88] } }) } });
  E('pajaros', 'Pájaros (deltoide posterior)', 'Hombro', { mus: ['hombro', 'trapecio'], sec: ['espalda'],
    steps: ['Lleva la cadera atrás hasta que el torso quede casi paralelo al piso, espalda recta.', 'Mancuernas colgando con palmas enfrentadas y codos suaves.', 'Abre los brazos hacia los lados apretando la parte trasera de los hombros.', 'Baja despacio.'],
    tips: ['Peso ligero y movimiento lento; siente el hombro trasero, no la espalda baja.'],
    errs: ['Subir el torso con cada rep.', 'Jalar con los brazos doblados como si fuera remo.'],
    an: { view: 'front', cap: 'Vista de frente, con el torso inclinado', A: { hip: [100, 82], tl: .58, a: { a: [178, 180] } }, B: { hip: [100, 82], tl: .58, a: { a: [100, 96] } } } });
  E('remo_menton', 'Remo al mentón', 'Hombro', { c: true, mus: ['hombro', 'trapecio'], sec: ['biceps'],
    steps: ['De pie con las mancuernas frente a los muslos, palmas hacia ti.', 'Sube las mancuernas pegadas al cuerpo llevando los codos hacia afuera y arriba.', 'Detente cuando los codos lleguen a la altura de los hombros.', 'Baja controlando.'],
    tips: ['Si te molesta el hombro, sube solo hasta el pecho bajo.'],
    errs: ['Subir las manos más alto que los codos.'],
    an: { view: 'front', cap: 'Vista de frente', A: { hip: [100, 85], a: { to: [105, 90], k: 'out' } }, B: { hip: [100, 85], a: { to: [106, 50], k: 'up' } } } });

  /* ---------------- BÍCEPS ---------------- */
  const CURL = { view: 'side', cap: 'Vista lateral', A: ST({ an: { a: [182, 182] } }), B: ST({ an: { a: [172, 22] } }) };
  E('curl', 'Curl de bíceps', 'Bíceps', { mus: ['biceps'], sec: ['antebrazo'],
    steps: ['De pie, mancuernas a los lados con las palmas al frente.', 'Codos pegados a los costados.', 'Flexiona los codos subiendo las mancuernas hacia los hombros.', 'Baja despacio hasta estirar casi por completo.'],
    tips: ['Solo se mueven los antebrazos; los codos se quedan quietos.'],
    errs: ['Balancear el torso.', 'Llevar los codos al frente al subir.'],
    an: CURL });
  E('curl_martillo', 'Curl martillo', 'Bíceps', { mus: ['biceps', 'antebrazo'], sec: [],
    steps: ['De pie con las palmas enfrentadas (agarre neutro, como sosteniendo un martillo).', 'Codos pegados al cuerpo.', 'Sube las mancuernas sin girar las muñecas.', 'Baja controlando.'],
    tips: ['Trabaja mucho el antebrazo; puedes hacerlo alternado.'],
    errs: ['Dar impulso con la cadera.'],
    an: CURL });
  E('curl_concentrado', 'Curl concentrado', 'Bíceps', { mus: ['biceps'], sec: [],
    steps: ['Sentado, piernas abiertas, apoya el codo en la cara interna del muslo.', 'Brazo estirado con la mancuerna colgando.', 'Sube la mancuerna hacia el hombro apretando el bíceps.', 'Baja despacio hasta estirar.'],
    tips: ['Pausa de un segundo arriba para sentir la contracción.'],
    errs: ['Mover el hombro para ayudarte.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'near', props: [{ pad: [55, 119, 104, 119] }], A: { hip: [90, 112], t: 35, ln: { to: [124, 156], k: 'up' }, an: { a: [170, 176] }, af: { a: [150, 168] } }, B: { hip: [90, 112], t: 35, ln: { to: [124, 156], k: 'up' }, an: { a: [170, 38] }, af: { a: [150, 168] } } } });
  E('curl_incl', 'Curl inclinado', 'Bíceps', { b: true, sub: 'curl', mus: ['biceps'], sec: ['antebrazo'],
    steps: ['Recuéstate en una banca inclinada a 45–60°, brazos colgando por detrás del torso.', 'Palmas al frente.', 'Flexiona los codos sin moverlos hacia adelante.', 'Baja hasta estirar por completo.'],
    tips: ['El estiramiento inicial es la clave: usa menos peso que en el curl de pie.'],
    errs: ['Adelantar los codos al subir.'],
    an: { view: 'side', cap: 'Vista lateral', props: [{ pad: [95, 119, 60, 78] }, { pad: [92, 119, 122, 119] }], A: { hip: [100, 112], t: -40, ln: { to: [132, 156], k: 'up' }, an: { a: [190, 190] } }, B: { hip: [100, 112], t: -40, ln: { to: [132, 156], k: 'up' }, an: { a: [190, 35] } } } });
  E('curl_zottman', 'Curl Zottman', 'Bíceps', { mus: ['biceps', 'antebrazo'], sec: [],
    steps: ['Sube como un curl normal, con las palmas hacia arriba.', 'Arriba, gira las muñecas para que las palmas miren hacia abajo.', 'Baja lento con las palmas abajo.', 'Abajo, vuelve a girar y repite.'],
    tips: ['La bajada lenta con palmas abajo trabaja mucho el antebrazo.'],
    errs: ['Bajar rápido y perder el beneficio.'],
    an: CURL });

  /* ---------------- TRÍCEPS ---------------- */
  E('ext_cabeza', 'Extensión de tríceps sobre la cabeza', 'Tríceps', { mus: ['triceps'], sec: [],
    steps: ['Sentado o de pie, sostén una mancuerna con ambas manos por una de sus cabezas.', 'Súbela sobre la cabeza con los brazos extendidos.', 'Baja la mancuerna por detrás de la cabeza doblando solo los codos, que apuntan al techo.', 'Extiende de nuevo hasta arriba.'],
    tips: ['Codos cerca de la cabeza; aprieta el abdomen.'],
    errs: ['Abrir los codos hacia los lados.', 'Arquear la espalda baja.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'mid', A: ST({ an: { a: [12, 196] } }), B: ST({ an: { a: [10, 6] } }) } });
  E('frances', 'Press francés', 'Tríceps', { mus: ['triceps'], sec: [],
    steps: ['Acostado en banca o en el piso, brazos extendidos sobre el pecho con palmas enfrentadas.', 'Mantén los brazos fijos, ligeramente inclinados hacia la cabeza.', 'Dobla los codos bajando las mancuernas a los lados de la cabeza.', 'Extiende de nuevo sin mover los brazos.'],
    tips: ['Solo se mueven los antebrazos.'],
    errs: ['Mover los hombros y convertirlo en un press.'],
    an: { view: 'side', cap: 'Vista lateral', props: FLAT, A: LIE({ an: { a: [-12, -122] } }), B: LIE({ an: { a: [-8, -4] } }) } });
  E('patada', 'Patada de tríceps', 'Tríceps', { mus: ['triceps'], sec: [],
    steps: ['Inclínate apoyando una mano y rodilla en banca (o con torso inclinado y espalda recta).', 'Sube el codo hasta que el brazo quede pegado al cuerpo y paralelo al piso.', 'Extiende el antebrazo hacia atrás hasta que el brazo quede recto.', 'Regresa a 90° despacio.'],
    tips: ['Pausa arriba apretando el tríceps; peso ligero.'],
    errs: ['Dejar caer el codo durante la serie.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'near', props: [{ pad: [48, 126, 150, 126] }], A: { hip: [88, 86], t: 80, ln: { to: [86, 156] }, lf: { a: [178, -88], fa: -100 }, an: { a: [258, 178] }, af: { a: [180, 180] } }, B: { hip: [88, 86], t: 80, ln: { to: [86, 156] }, lf: { a: [178, -88], fa: -100 }, an: { a: [258, 258] }, af: { a: [180, 180] } } } });
  E('press_cerrado', 'Press cerrado', 'Tríceps', { c: true, mus: ['triceps'], sec: ['pecho', 'hombro'],
    steps: ['Acostado en banca o en el piso, junta las mancuernas con las palmas enfrentadas.', 'Baja hacia el pecho con los codos pegados al cuerpo.', 'Empuja hacia arriba hasta extender.', 'Mantén las mancuernas juntas todo el tiempo.'],
    tips: ['Codos pegados = más tríceps.'],
    errs: ['Separar las mancuernas o abrir los codos.'],
    an: { view: 'side', cap: 'Vista lateral', props: FLAT, A: LIE({ an: { to: [84, 104], k: 'down' } }), B: LIE({ an: { to: [77, 72], k: 'fwd' } }) } });

  /* ---------------- PIERNA ---------------- */
  E('goblet', 'Sentadilla goblet', 'Pierna', { c: true, mus: ['cuad', 'gluteo'], sec: ['aductor', 'core'],
    steps: ['Sostén una mancuerna vertical pegada al pecho, con las manos bajo la cabeza superior.', 'Pies un poco más abiertos que la cadera, puntas ligeramente hacia afuera.', 'Baja como si te sentaras entre los talones, con el pecho alto, hasta que los muslos queden paralelos al piso o más.', 'Sube empujando el piso con todo el pie.'],
    tips: ['Las rodillas siguen la dirección de las puntas de los pies.', 'Es el mejor ejercicio para aprender a hacer sentadilla.'],
    errs: ['Rodillas hacia adentro.', 'Despegar los talones o redondear la espalda.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'mid', db: 'vbar', A: { hip: [84, 119], t: 32, an: { a: [160, 20], r: true } }, B: ST({ t: 3, an: { a: [160, 20], r: true } }) } });
  E('bulgara', 'Sentadilla búlgara', 'Pierna', { c: true, b: true, sub: 'zancada_rev', mus: ['cuad', 'gluteo'], sec: ['femoral', 'core'],
    steps: ['Párate frente a una banca (o silla) y apoya el empeine del pie trasero en ella.', 'El pie delantero va un paso largo adelante.', 'Baja la rodilla trasera hacia el piso manteniendo el torso estable.', 'Sube empujando con el talón del pie delantero.'],
    tips: ['Torso un poco inclinado = más glúteo; torso recto = más cuádriceps.', 'Haz todas las reps de una pierna y luego cambia.'],
    errs: ['Pie delantero demasiado cerca de la banca.', 'Rodilla delantera hacia adentro.'],
    an: { view: 'side', cap: 'Vista lateral', props: [{ pad: [22, 120, 58, 120] }], A: { hip: [73, 118], t: 14, ln: { to: AK }, lf: { to: [44, 115], k: 'down', fa: -98 } }, B: { hip: [77, 88], t: 8, ln: { to: AK }, lf: { to: [44, 115], k: 'down', fa: -98 } } } });
  const LUNGE = (B) => ({ view: 'side', cap: 'Vista lateral', A: { hip: [76, 120], t: 4, ln: { to: AK }, lf: { to: [50, 151], k: 'down', fa: 118 } }, B });
  E('zancada', 'Zancadas', 'Pierna', { c: true, mus: ['cuad', 'gluteo'], sec: ['femoral', 'aductor'],
    steps: ['De pie con las mancuernas a los lados.', 'Da un paso largo al frente.', 'Baja hasta que ambas rodillas formen unos 90° y la de atrás casi toque el piso.', 'Empuja con el pie de adelante para regresar. Alterna piernas.'],
    tips: ['Torso recto y mirada al frente.'],
    errs: ['Paso demasiado corto (la rodilla se va muy adelante).', 'Golpear la rodilla trasera contra el piso.'],
    an: LUNGE({ hip: [78, 87], t: 2, ln: { to: AK }, lf: { to: [50, 151], k: 'down', fa: 118 } }) });
  E('zancada_cam', 'Zancadas caminando', 'Pierna', { c: true, mus: ['cuad', 'gluteo'], sec: ['femoral', 'core'],
    steps: ['Como la zancada, pero en lugar de regresar avanzas con la otra pierna.', 'Baja controlado en cada paso.', 'Cuenta las reps por pierna.'],
    tips: ['Necesitas espacio: un pasillo o patio.'],
    errs: ['Perder el equilibrio por ir muy rápido.'],
    an: LUNGE({ hip: [78, 87], t: 2, ln: { to: AK }, lf: { to: [50, 151], k: 'down', fa: 118 } }) });
  E('zancada_rev', 'Zancada hacia atrás', 'Pierna', { c: true, mus: ['cuad', 'gluteo'], sec: ['femoral'],
    steps: ['De pie con las mancuernas a los lados.', 'Da un paso largo hacia atrás y baja la rodilla trasera hacia el piso.', 'El peso queda en el talón de la pierna delantera.', 'Empuja con la pierna delantera para volver a juntar los pies.'],
    tips: ['Más amable con las rodillas que la zancada al frente: ideal para empezar.'],
    errs: ['Inclinar el torso demasiado hacia adelante.'],
    an: LUNGE({ hip: [99, 85], t: 0, ln: { to: AK }, lf: { to: [96, 156], k: 'down', fa: 96 } }) });
  E('stepup', 'Step-up', 'Pierna', { c: true, b: true, sub: 'zancada_rev', mus: ['cuad', 'gluteo'], sec: ['femoral'],
    steps: ['Párate frente a un cajón o banca firme a la altura de la rodilla.', 'Sube un pie completo al cajón.', 'Empuja con ese talón hasta quedar de pie arriba.', 'Baja controlando con la misma pierna.'],
    tips: ['Que trabaje la pierna de arriba: no te impulses con la de abajo.'],
    errs: ['Usar un cajón inestable o demasiado alto.'],
    an: { view: 'side', cap: 'Vista lateral', props: [{ box: [106, 124, 46] }], A: { hip: [95, 92], t: 14, ln: { to: [120, 120] }, lf: { to: [86, 156] } }, B: { hip: [118, 52], t: 2, ln: { to: [120, 120] }, lf: { to: [116, 118], k: 'fwd' } } } });
  E('sumo', 'Sentadilla sumo', 'Pierna', { c: true, mus: ['aductor', 'gluteo', 'cuad'], sec: ['core'],
    steps: ['Pies bien abiertos, puntas hacia afuera.', 'Sostén una mancuerna con ambas manos colgando entre las piernas.', 'Baja con el torso recto llevando las rodillas hacia afuera.', 'Sube apretando glúteos.'],
    tips: ['Siente el trabajo en la cara interna del muslo.'],
    errs: ['Dejar que las rodillas se cierren.'],
    an: { view: 'front', cap: 'Vista de frente', dbAt: 'mid', db: 'vbar', A: { hip: [100, 114], l: { to: [126, 156], k: 'out' }, a: { a: [192, 186] } }, B: { hip: [100, 88], l: { to: [126, 156], k: 'out' }, a: { a: [192, 186] } } } });

  /* ---------------- GLÚTEO / FEMORAL ---------------- */
  E('rdl', 'Peso muerto rumano', 'Glúteo/Femoral', { c: true, mus: ['femoral', 'gluteo'], sec: ['espalda', 'antebrazo'],
    steps: ['De pie con las mancuernas frente a los muslos, rodillas ligeramente flexionadas.', 'Empuja la cadera hacia atrás bajando las mancuernas pegadas a las piernas.', 'Baja hasta media espinilla o hasta sentir estiramiento fuerte atrás de los muslos.', 'Sube empujando la cadera al frente y apretando glúteos.'],
    tips: ['Es una bisagra de cadera, no una sentadilla: las rodillas casi no se mueven.', 'Espalda neutra en todo momento.'],
    errs: ['Redondear la espalda.', 'Bajar las mancuernas lejos del cuerpo.'],
    an: { view: 'side', cap: 'Vista lateral', A: { hip: [84, 86], t: 78 }, B: ST() } });
  E('pm', 'Peso muerto con mancuernas', 'Glúteo/Femoral', { c: true, mus: ['gluteo', 'femoral', 'cuad'], sec: ['espalda', 'trapecio', 'antebrazo'],
    steps: ['Mancuernas a los lados de los pies, pies a la anchura de la cadera.', 'Flexiona cadera y rodillas, pecho alto y espalda neutra, y toma las mancuernas.', 'Empuja el piso con los pies hasta quedar de pie.', 'Regresa llevando primero la cadera atrás.'],
    tips: ['Aprieta abdomen y «saca pecho» antes de cada rep.'],
    errs: ['Jalar con la espalda redonda.', 'Hiperextender la espalda arriba.'],
    an: { view: 'side', cap: 'Vista lateral', A: { hip: [86, 113], t: 52 }, B: ST() } });
  E('rdl_1', 'Peso muerto a una pierna', 'Glúteo/Femoral', { c: true, mus: ['femoral', 'gluteo'], sec: ['core'],
    steps: ['De pie sobre una pierna con la rodilla ligeramente flexionada.', 'Inclina el torso al frente mientras la otra pierna sube hacia atrás en línea con la espalda.', 'Baja hasta que el torso quede casi paralelo al piso.', 'Regresa apretando el glúteo de la pierna de apoyo.'],
    tips: ['Empieza sin peso o con uno ligero para dominar el equilibrio.', 'Caderas niveladas, apuntando al piso.'],
    errs: ['Abrir la cadera de la pierna que sube.'],
    an: { view: 'side', cap: 'Vista lateral', A: { hip: [86, 86], t: 80, lf: { a: [262, 262] } }, B: { hip: [100, 85], t: 0, lf: { a: [184, 184] } } } });
  const BRIDGE = (bench, A, B) => ({ view: 'side', cap: 'Vista lateral', dbAt: 'hip', props: bench ? [{ pad: [16, 120, 62, 120] }] : [], A, B });
  E('hip_thrust', 'Hip thrust', 'Glúteo/Femoral', { c: true, b: true, sub: 'puente', mus: ['gluteo'], sec: ['femoral', 'core'],
    steps: ['Siéntate en el piso con la parte alta de la espalda apoyada en la orilla de una banca.', 'Coloca una mancuerna sobre la cadera (usa una toalla) y sostenla con las manos.', 'Pies apoyados; sube la cadera hasta que torso y muslos formen una línea.', 'Aprieta glúteos un segundo arriba y baja controlando.'],
    tips: ['Mentón hacia el pecho; arriba las espinillas quedan verticales.'],
    errs: ['Arquear la espalda baja en lugar de extender la cadera.'],
    an: BRIDGE(true, { hip: [92, 141], t: -52, ln: { to: [130, 156], k: 'up' }, an: { hip: [2, -8], k: 'up' } }, { hip: [104, 114], t: -90, ln: { to: [130, 156], k: 'up' }, an: { hip: [2, -8], k: 'up' } }) });
  E('puente', 'Puente de glúteo', 'Glúteo/Femoral', { mus: ['gluteo'], sec: ['femoral'],
    steps: ['Acostado boca arriba, rodillas flexionadas y pies apoyados.', 'Mancuerna sobre la cadera, sujeta con las manos.', 'Sube la cadera apretando los glúteos hasta formar una línea de hombros a rodillas.', 'Baja despacio.'],
    tips: ['Versión sin banca del hip thrust; puedes hacer reps más altas.'],
    errs: ['Empujar con la espalda baja.'],
    an: BRIDGE(false, { hip: [100, 152], t: -90, ln: { to: [126, 156], k: 'up' }, an: { hip: [2, -8], k: 'up' } }, { hip: [100, 130], t: -116, ln: { to: [126, 156], k: 'up' }, an: { hip: [2, -8], k: 'up' } }) });

  /* ---------------- PANTORRILLA ---------------- */
  E('talones', 'Elevación de talones', 'Pantorrilla', { mus: ['pantorrilla'], sec: [],
    steps: ['De pie con las mancuernas a los lados; idealmente con las puntas de los pies sobre un escalón.', 'Sube los talones lo más alto que puedas.', 'Mantén arriba un segundo.', 'Baja despacio hasta sentir estiramiento.'],
    tips: ['Recorrido completo y lento: la pantorrilla responde a pausas y estiramientos.'],
    errs: ['Rebotar abajo.'],
    an: { view: 'side', cap: 'Vista lateral', A: ST({ ln: { to: AK, toe: [111, 159] } }), B: ST({ hip: [100, 76], ln: { to: [100, 147], toe: [111, 159] } }) } });
  E('talones_1', 'Elevación de talones a una pierna', 'Pantorrilla', { mus: ['pantorrilla'], sec: [],
    steps: ['De pie sobre una pierna, mancuerna en la mano del mismo lado.', 'Apóyate con la otra mano en una pared para el equilibrio.', 'Sube el talón lo más alto posible y pausa.', 'Baja despacio.'],
    tips: ['Más difícil que con dos piernas; empieza con poco peso.'],
    errs: ['Doblar la rodilla de apoyo para ayudarte.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'near', A: ST({ ln: { to: AK, toe: [111, 159] }, lf: { a: [184, -64] } }), B: ST({ hip: [100, 76], ln: { to: [100, 147], toe: [111, 159] }, lf: { a: [184, -64] } }) } });

  /* ---------------- CORE ---------------- */
  E('russian', 'Giro ruso', 'Core', { mus: ['core'], sec: [],
    steps: ['Sentado en el piso, rodillas flexionadas, torso inclinado atrás unos 45°.', 'Sostén una mancuerna con ambas manos frente al pecho.', 'Gira el torso llevando la mancuerna a un lado y luego al otro.', 'Cada lado cuenta como una rep.'],
    tips: ['Para principiantes: pies apoyados en el piso.'],
    errs: ['Mover solo los brazos sin girar el torso.', 'Redondear la espalda.'],
    an: { view: 'front', cap: 'Vista de frente', sym: true, dbAt: 'mid', A: { hip: [100, 148], tl: .85, l: { a: [32, 176], s1: .5, s2: .58 }, a: { to: [82, 121], k: 'down' }, aL: { to: [82, 121], k: 'down' } }, B: { hip: [100, 148], tl: .85, l: { a: [32, 176], s1: .5, s2: .58 }, a: { to: [118, 121], k: 'down' }, aL: { to: [118, 121], k: 'down' } } } });
  E('lenador', 'Leñador (woodchop)', 'Core', { mus: ['core'], sec: ['hombro', 'gluteo'],
    steps: ['De pie, sostén una mancuerna con ambas manos junto a una cadera.', 'Llévala en diagonal hacia arriba, por encima del hombro contrario.', 'Gira el torso y pivota el pie de atrás.', 'Regresa controlando. Haz todas las reps de un lado y cambia.'],
    tips: ['El giro sale del torso y la cadera, no solo de los brazos.'],
    errs: ['Arquear la espalda al subir.'],
    an: { view: 'front', cap: 'Vista de frente', dbAt: 'mid', A: { hip: [100, 88], t: -8, a: { to: [80, 100], k: 'out' }, aL: { to: [80, 100], k: 'out' } }, B: { hip: [100, 85], t: 8, a: { to: [126, 22], k: 'out' }, aL: { to: [126, 22], k: 'down' } } } });
  E('flex_lat', 'Flexión lateral', 'Core', { mus: ['core'], sec: [],
    steps: ['De pie con una mancuerna en una mano.', 'Inclínate hacia el lado de la mancuerna, sin girar ni ir al frente.', 'Regresa al centro usando el costado contrario.', 'Haz todas las reps y cambia de lado.'],
    tips: ['Movimiento corto y controlado.'],
    errs: ['Inclinarte hacia adelante o hacia atrás.'],
    an: { view: 'front', cap: 'Vista de frente', dbAt: 'L', A: { hip: [100, 85], t: -16 }, B: { hip: [100, 85], t: 6 } } });
  E('farmer', 'Caminata de granjero (pasos)', 'Core', { mus: ['antebrazo', 'trapecio', 'core'], sec: ['gluteo'],
    steps: ['Toma dos mancuernas pesadas, una en cada mano.', 'Hombros atrás y abajo, abdomen firme, mirada al frente.', 'Camina con pasos cortos y controlados.', 'Cuenta pasos en lugar de repeticiones.'],
    tips: ['Excelente para el agarre y la postura.'],
    errs: ['Dejar que los hombros se caigan al frente.'],
    an: { view: 'side', cap: 'Vista lateral', sym: true, A: { hip: [99, 86], ln: { to: [114, 156], fa: 96 }, lf: { to: [84, 152], fa: 122, k: 'fwd' } }, B: { hip: [101, 86], ln: { to: [86, 152], fa: 122 }, lf: { to: [116, 156], fa: 96, k: 'fwd' } } } });
  E('dead_bug', 'Dead bug con mancuerna', 'Core', { mus: ['core'], sec: [],
    steps: ['Acostado boca arriba, sostén una mancuerna con ambos brazos extendidos hacia el techo.', 'Rodillas y cadera a 90° (piernas «de mesa»).', 'Estira una pierna hasta casi tocar el piso, con la espalda baja pegada al suelo.', 'Regresa y cambia de pierna.'],
    tips: ['Si la espalda baja se despega, no estires tanto la pierna.'],
    errs: ['Arquear la espalda.', 'Ir rápido.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'mid', A: { hip: [112, 151], t: -90, an: { a: [2, 2] }, ln: { a: [94, 94] }, lf: { a: [0, 90] } }, B: { hip: [112, 151], t: -90, an: { a: [2, 2] }, ln: { a: [0, 90] }, lf: { a: [0, 90] } } } });
  E('crunch_peso', 'Crunch con mancuerna', 'Core', { mus: ['core'], sec: [],
    steps: ['Acostado boca arriba, rodillas flexionadas y pies apoyados.', 'Sostén una mancuerna sobre el pecho con ambas manos.', 'Despega los hombros del piso enrollando el torso, como acercando las costillas a la cadera.', 'Baja despacio sin dejar caer la cabeza.'],
    tips: ['El recorrido es corto: no hace falta sentarte por completo.', 'Exhala al subir.'],
    errs: ['Jalar el cuello con los brazos.', 'Usar impulso.'],
    an: { view: 'side', cap: 'Vista lateral', dbAt: 'mid', A: { hip: [112, 151], t: -90, ln: { to: [134, 156], k: 'up' }, an: { a: [160, 20], r: true } }, B: { hip: [112, 151], t: -58, ln: { to: [134, 156], k: 'up' }, an: { a: [160, 20], r: true } } } });
  E('plancha_remo', 'Plancha con remo (renegade row)', 'Core', { mus: ['core'], sec: ['espalda', 'hombro'],
    steps: ['Ponte en plancha alta con las manos sobre las mancuernas y los pies algo separados.', 'Cuerpo recto de cabeza a talones, glúteos y abdomen apretados.', 'Rema una mancuerna hacia la cadera sin girar el cuerpo.', 'Bájala y repite con el otro brazo.'],
    tips: ['Separa más los pies si te cuesta no girar.', 'Usa mancuernas hexagonales o que no rueden.'],
    errs: ['Subir o hundir la cadera.', 'Girar el torso para subir el peso.'],
    an: { view: 'side', cap: 'Vista lateral', sym: true, dbAt: 'hands', A: { hip: [116, 119], t: -76, ln: { to: [178, 156], k: 'up' }, an: { a: [178, 180] }, af: { a: [178, 180] } }, B: { hip: [116, 119], t: -76, ln: { to: [178, 156], k: 'up' }, an: { a: [58, 182] }, af: { a: [178, 180] } } } });
  E('maleta', 'Caminata de maleta', 'Core', { mus: ['core'], sec: ['antebrazo', 'trapecio'],
    steps: ['Toma una mancuerna pesada con una sola mano, como si cargaras una maleta.', 'Párate derecho sin inclinarte hacia el lado del peso.', 'Camina con pasos cortos manteniendo hombros nivelados.', 'Cambia de mano a la mitad. Cuenta pasos.'],
    tips: ['Trabaja el abdomen lateral evitando que el peso te doble.'],
    errs: ['Inclinarte hacia el lado de la mancuerna.'],
    an: { view: 'front', cap: 'Vista de frente', sym: true, dbAt: 'R', A: { hip: [98, 85], t: 0, l: { to: [108, 156], k: 'out' }, lL: { to: [88, 152], k: 'out' } }, B: { hip: [102, 85], t: 0, l: { to: [112, 152], k: 'out' }, lL: { to: [92, 156], k: 'out' } } } });
  return X;
  function HANG() { return { a: [180, 180] }; }
})();

/* Lo básico para principiantes */
window.BASICS = [
  ['Serie y repetición', 'Una repetición (rep) es un movimiento completo. Una serie es un bloque de reps seguidas. «3 × 8–12» significa 3 series de entre 8 y 12 reps.'],
  ['¿Qué peso uso?', 'Uno con el que termines cada serie sintiendo que podías hacer 1–2 reps más con buena técnica. Si llegas al tope del rango fácil, el peso es poco; si no llegas al mínimo, es mucho.'],
  ['Cómo progresas', 'Primero sube reps dentro del rango. Cuando hagas el tope del rango en todas las series, la app te sugiere subir de peso y vuelves a empezar desde el mínimo de reps.'],
  ['Descansos', 'Descansa entre series lo que marca el temporizador: más en ejercicios grandes (sentadilla, press, remo) y menos en los pequeños (curl, laterales).'],
  ['Calentamiento', 'Antes del primer ejercicio, 5 minutos de movimiento suave y 1–2 series ligeras de 10 reps del primer ejercicio.'],
  ['Técnica primero', 'Muévete despacio y con control, sobre todo al bajar. Si sientes dolor punzante en una articulación (no cansancio muscular), detente y revisa la técnica o baja el peso.'],
  ['Constancia', 'Lo que más resultados da es entrenar cada semana sin fallar. Duerme bien y come suficiente proteína para recuperarte.']
];
