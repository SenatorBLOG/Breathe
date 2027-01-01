// Spanish guides. Same structure and same rules as guides.ru.mjs.
const DISCLAIMER = 'Esta página ofrece información general, no consejo médico. Si te mareas, para y respira con normalidad. Si tienes una enfermedad cardíaca o respiratoria, estás embarazada o sufres ataques de pánico, consulta antes con un profesional.';

const BOX = { label: 'Respiración cuadrada', href: '/breathing/box-breathing' };
const FSE = { label: 'Respiración 4-7-8', href: '/breathing/4-7-8' };
const ANX = { label: 'Respiración para la ansiedad', href: '/breathing/anxiety' };
const MED = { label: 'Meditación online', href: '/meditation' };
const BEL = { label: 'Respiración diafragmática', href: '/breathing/belly-breathing' };
const FOC = { label: 'Respiración para concentrarse', href: '/breathing/focus' };
const SLP = { label: 'Ejercicios de respiración para dormir', href: '/sleep/breathwork-for-deep-sleep' };
const FAQ = { label: 'Preguntas frecuentes', href: '/faq' };

export default {
  '/breathing/box-breathing': {
    eyebrow: 'Técnica de respiración',
    titleTop: 'Respiración cuadrada',
    titleAccent: '4-4-4-4 online',
    intro: 'Inhala, mantén, exhala, mantén: cuatro segundos en cada fase. Es fácil de recordar y se puede hacer en cualquier sitio. Pulsa el botón y la esfera de la pantalla contará por ti.',
    seo: {
      title: 'Respiración cuadrada 4-4-4-4: guía online gratis',
      description: 'Practica la respiración cuadrada (box breathing) con una guía visual gratis: inhala 4, mantén 4, exhala 4, mantén 4. Cómo hacerla bien, cuántos ciclos y errores comunes.',
      canonical: '/breathing/box-breathing',
    },
    ctaLabel: 'Empezar la respiración cuadrada',
    preset: { inhale: 4, hold: 4, exhale: 4, pause: 4 },
    presetName: 'Respiración cuadrada',
    sections: [
      { heading: 'Cómo se hace', steps: [
        { n: '1', label: 'Inhala por la nariz', note: '4 s' },
        { n: '2', label: 'Mantén el aire', note: '4 s' },
        { n: '3', label: 'Exhala despacio', note: '4 s' },
        { n: '4', label: 'Haz una pausa sin aire', note: '4 s' },
      ], footnote: 'Un ciclo dura 16 segundos. Para empezar bastan cuatro ciclos, poco más de un minuto.' },
      { heading: 'Qué es la respiración cuadrada', paragraphs: [
        'La respiración cuadrada, también llamada respiración en caja o box breathing, es una técnica en la que las cuatro partes del ciclo duran lo mismo. Imagina que recorres los lados de un cuadrado: una fase por lado.',
        'La popularizó Mark Divine, excomandante de los Navy SEAL de Estados Unidos, que la enseñaba para mantener la cabeza clara bajo presión. La idea de respirar contando es mucho más antigua y aparece en el pranayama del yoga.',
      ] },
      { heading: 'Por qué ayuda', paragraphs: [
        'Respirar despacio ayuda al cuerpo a salir del modo «lucha o huida»: el pulso baja poco a poco y la tensión afloja. Contar también ayuda, porque da a una mente inquieta una sola tarea sencilla.',
        'La respiración lenta está bastante estudiada, pero hay pocos estudios sobre el patrón 4-4-4-4 en concreto. Lo más honesto es probarlo: haz cuatro ciclos y compara cómo te sentías antes y después.',
      ] },
      { heading: 'Cuándo usarla', cards: [
        { icon: '🎯', title: 'Antes de una reunión o un examen', desc: 'Calma sin dar sueño.' },
        { icon: '💻', title: 'Antes de concentrarte', desc: 'Un par de minutos ayudan a dejar a un lado el ruido y empezar.' },
        { icon: '😤', title: 'En mitad de un día difícil', desc: 'Puedes hacerla en tu mesa sin que nadie lo note.' },
        { icon: '🌙', title: 'Antes de dormir', desc: 'También sirve, aunque para dormir suele ir mejor la 4-7-8, con una exhalación más larga.' },
      ] },
      { heading: 'Errores comunes', cards: [
        { icon: '✕', title: 'Forzar las pausas', desc: 'Deben ser suaves. Si te cuesta, cuenta hasta tres: 3-3-3-3.' },
        { icon: '✕', title: 'Respirar con el pecho', desc: 'Al inhalar sube el abdomen, no los hombros.' },
        { icon: '✕', title: 'Contar con prisa', desc: 'Mejor un poco más lento de lo que te pide el cuerpo.' },
        { icon: '✕', title: 'Usarla solo en momentos de crisis', desc: 'Si practicas en días tranquilos, te saldrá mejor cuando la necesites.' },
      ] },
      { heading: 'Cómo avanzar', paragraphs: [
        'Cuando 4-4-4-4 te resulte fácil, prueba 5-5-5-5 o 6-6-6-6. Si las pausas te incomodan, quítalas y respira de forma regular: cinco segundos al inhalar y cinco al exhalar.',
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: '¿Cuántos ciclos debo hacer?', a: 'Empieza con cuatro, alrededor de un minuto. Cuando te acostumbres, sube a ocho o diez.' },
      { q: '¿Sirve para la ansiedad?', a: 'A muchas personas les ayuda: contar sujeta la atención y el ritmo lento calma el cuerpo. Durante un ataque de pánico las pausas pueden molestar; en ese caso, alarga solo la exhalación.' },
      { q: '¿Se puede hacer tumbado?', a: 'Sí. Tumbado va bien para preparar el sueño; sentado es más fácil mantenerse despierto y centrado.' },
      { q: '¿En qué se diferencia de la 4-7-8?', a: 'En la cuadrada todas las fases son iguales: calma y mantiene la atención. En la 4-7-8 la exhalación dura el doble que la inhalación, por eso se usa más para dormir.' },
      { q: '¿Quién debe tener cuidado?', a: 'Si tienes problemas de corazón o de pulmón, asma o estás embarazada, pregunta antes a tu médico y acorta las pausas. No la practiques conduciendo ni en el agua.' },
      { q: '¿Hay que instalar algo?', a: 'No. Funciona en el navegador del móvil o del ordenador, gratis y sin registro.' },
    ],
    related: [FSE, ANX, FOC, MED, FAQ],
  },

  '/breathing/4-7-8': {
    eyebrow: 'Sueño y calma',
    titleTop: 'Respiración 4-7-8',
    titleAccent: 'para dormir, online',
    intro: 'Inhala en cuatro, mantén siete, exhala en ocho. La exhalación larga ayuda al cuerpo a bajar el ritmo, por eso mucha gente la hace antes de dormir. Túmbate, pulsa el botón y sigue la esfera.',
    seo: {
      title: 'Respiración 4-7-8 para dormir: técnica y guía online gratis',
      description: 'Cómo hacer la respiración 4-7-8 para relajarte y dormir mejor: inhala 4, mantén 7, exhala 8. Paso a paso, errores comunes y guía visual gratis en el navegador.',
      canonical: '/breathing/4-7-8',
    },
    ctaLabel: 'Empezar la respiración 4-7-8',
    preset: { inhale: 4, hold: 7, exhale: 8, pause: 1 },
    presetName: 'Respiración 4-7-8',
    sections: [
      { heading: 'Cómo se hace', steps: [
        { n: '1', label: 'Inhala en silencio por la nariz', note: '4 s' },
        { n: '2', label: 'Mantén el aire', note: '7 s' },
        { n: '3', label: 'Exhala despacio y del todo por la boca', note: '8 s' },
      ], footnote: 'Haz tres o cuatro rondas. Más que los segundos exactos importa la proporción: exhalar el doble de lo que inhalas.' },
      { heading: 'De dónde viene', paragraphs: [
        'La dio a conocer el médico estadounidense Andrew Weil, a partir del pranayama, las prácticas de respiración del yoga.',
        'En internet abundan las promesas de «dormirse en un minuto», pero no hay pruebas sólidas que las respalden. Lo que sí se sabe es que respirar despacio, con exhalaciones largas, ayuda a muchas personas a calmarse, y desde la calma es más fácil dormir.',
      ] },
      { heading: 'Cuándo probarla', cards: [
        { icon: '🌙', title: 'No consigues dormir', desc: 'Hazla en la cama, con los ojos cerrados y la luz apagada.' },
        { icon: '💭', title: 'No paras de darle vueltas a todo', desc: 'Contar ocupa la atención y deja menos sitio a las preocupaciones.' },
        { icon: '⏰', title: 'Te despiertas de madrugada', desc: 'Baja el brillo de la pantalla, haz tres rondas y deja el móvil.' },
        { icon: '🧘', title: 'Después de un día pesado', desc: 'Ayuda a separar el trabajo de la noche.' },
      ] },
      { heading: 'Si siete segundos son demasiado', paragraphs: [
        'Cuenta más rápido, pero mantén la proporción. Por ejemplo, 2-3,5-4: dos segundos al inhalar, tres y medio de pausa y cuatro al exhalar. Con el tiempo irás más despacio sin darte cuenta.',
        'Si la pausa te inquieta, sáltatela. Inhalar en cuatro y exhalar en ocho también relaja.',
      ] },
      { heading: 'Errores comunes', cards: [
        { icon: '✕', title: 'Demasiadas rondas al principio', desc: 'Con cuatro basta. Si te excedes, puedes marearte.' },
        { icon: '✕', title: 'Hacerla antes de algo importante', desc: 'Puede darte sueño. Para estar centrado va mejor la respiración cuadrada.' },
        { icon: '✕', title: 'Vigilar si ya te has dormido', desc: 'El objetivo es relajarte. El sueño llega solo.' },
        { icon: '✕', title: 'Esperar un milagro la primera noche', desc: 'Date una o dos semanas de práctica.' },
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: '¿La respiración 4-7-8 ayuda de verdad a dormir?', a: 'A muchas personas les ayuda a relajarse antes de dormir, pero no es un somnífero ni un tratamiento para el insomnio. Si llevas varias semanas durmiendo mal, habla con tu médico.' },
      { q: '¿Cuántas veces hay que repetirla?', a: 'Tres o cuatro rondas. Cada una dura 19 segundos, así que es poco más de un minuto.' },
      { q: '¿Se puede hacer durante el día?', a: 'Sí, si necesitas calmarte. Ten en cuenta que puede darte sueño y no la practiques conduciendo.' },
      { q: '¿Qué es mejor para dormir, la 4-7-8 o la cuadrada?', a: 'Para dormir se suele elegir la 4-7-8 por su exhalación larga. La cuadrada 4-4-4-4 va mejor para estar tranquilo y atento.' },
      { q: '¿Por qué me mareo?', a: 'Casi siempre por respirar demasiado hondo o demasiado rápido. Para, respira con normalidad y la próxima vez hazlo más suave y cuenta más rápido.' },
    ],
    related: [SLP, BOX, ANX, MED, FAQ],
  },

  '/breathing/anxiety': {
    eyebrow: 'Calma',
    titleTop: 'Respiración para la ansiedad:',
    titleAccent: 'tres ejercicios sencillos',
    intro: 'Con la ansiedad la respiración se vuelve rápida y superficial, y eso la aumenta todavía más. Puedes romper ese círculo alargando la exhalación. Aquí tienes tres ejercicios que puedes hacer ahora mismo con una guía en pantalla.',
    seo: {
      title: 'Ejercicios de respiración para la ansiedad: 3 técnicas',
      description: 'Tres ejercicios de respiración para la ansiedad y el estrés: abdominal, cuadrada 4-4-4-4 y 4-7-8. Cuál elegir ante el pánico, antes de hablar en público o de noche. Gratis.',
      canonical: '/breathing/anxiety',
    },
    ctaLabel: 'Respirar ahora',
    preset: { inhale: 4, hold: 0, exhale: 6, pause: 2 },
    presetName: 'Respiración abdominal',
    notice: { title: 'Si no parece ansiedad', body: 'El dolor en el pecho, un desmayo o una falta de aire intensa necesitan atención urgente: llama a emergencias. Si te sientes muy mal o piensas en hacerte daño, llama a una línea de ayuda de tu país o a alguien de confianza.' },
    sections: [
      { heading: 'Empieza por aquí', steps: [
        { n: '1', label: 'Pon una mano en el abdomen y baja los hombros' },
        { n: '2', label: 'Inhala por la nariz, el abdomen sube', note: '4 s' },
        { n: '3', label: 'Exhala despacio, el abdomen baja', note: '6 s' },
        { n: '4', label: 'Espera un momento y vuelve a inhalar', note: '2 s' },
      ], footnote: 'Es la respiración abdominal, la más sencilla de las tres. Hazla durante dos o tres minutos.' },
      { heading: 'Por qué ayuda alargar la exhalación', paragraphs: [
        'Al inhalar, el corazón va un poco más rápido; al exhalar, un poco más lento. Si la exhalación dura más, gana la parte lenta y el cuerpo se va calmando.',
        'Esto no «apaga» la ansiedad, ni hace falta. El objetivo es más modesto: bajar la tensión lo suficiente para volver a pensar y actuar.',
      ] },
      { heading: 'Los tres ejercicios', cards: [
        { icon: '🌊', title: 'Respiración abdominal, 4-0-6-2', desc: 'Sin pausa al inhalar. La mejor opción ante el pánico y para empezar.' },
        { icon: '⬜', title: 'Respiración cuadrada, 4-4-4-4', desc: 'El ritmo regular ayuda a centrarse antes de una reunión o un examen.' },
        { icon: '🌙', title: 'Respiración 4-7-8', desc: 'La exhalación larga va bien por la noche. De día puede darte sueño.' },
      ] },
      { heading: 'Cuál elegir', cards: [
        { icon: '⚡', title: 'Ataque de pánico', desc: 'Respiración abdominal. No retengas el aire, solo alarga la exhalación.' },
        { icon: '🎤', title: 'Antes de hablar en público', desc: 'Cinco ciclos de respiración cuadrada unos minutos antes de salir.' },
        { icon: '✈️', title: 'Miedo a volar', desc: 'Respiración abdominal o 4-7-8 con los ojos cerrados, en tu asiento.' },
        { icon: '🌃', title: 'Ansiedad por la noche', desc: 'Tres o cuatro rondas de 4-7-8 en la cama.' },
      ] },
      { heading: 'Cuando respirar no basta', paragraphs: [
        'Si la ansiedad te complica la vida desde hace más de dos semanas, si los ataques de pánico se repiten o si evitas cosas cotidianas, busca ayuda médica o psicológica. Los trastornos de ansiedad tienen buen tratamiento, y la respiración puede acompañarlo.',
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: '¿Cuánto tarda en hacer efecto?', a: 'Muchas personas notan algo en uno o dos minutos. Si no lo notas enseguida, sigue un poco más sin juzgar cada respiración.' },
      { q: '¿Cómo respirar durante un ataque de pánico?', a: 'Sin retener el aire: inhala con calma por la nariz y exhala largo, como si soplaras por una pajita. Apoya los pies en el suelo y nombra varias cosas que veas. Un ataque de pánico es muy desagradable, pero pasa.' },
      { q: '¿Por qué a veces me siento peor al respirar así?', a: 'Puede ocurrir si respiras demasiado hondo o te vigilas mucho. Hazlo más suave o cambia de foco: los sonidos, los pies en el suelo, caminar.' },
      { q: '¿Con qué frecuencia conviene practicar?', a: 'Mejor un poco cada día, aunque sean cinco minutos. Así te saldrá solo cuando lo necesites.' },
      { q: '¿Sustituye a la medicación o a la terapia?', a: 'No. No cambies un tratamiento sin hablar con tu médico.' },
    ],
    related: [BEL, BOX, FSE, SLP, MED, FAQ],
  },

  '/breathing/belly-breathing': {
    eyebrow: 'La base de todas las técnicas',
    titleTop: 'Respiración diafragmática',
    titleAccent: 'o respiración abdominal',
    intro: 'Muchos adultos respiran con el pecho: corto, rápido y con los hombros arriba. La respiración abdominal devuelve el trabajo al diafragma. Es la técnica más sencilla de esta web y un buen punto de partida.',
    seo: {
      title: 'Respiración diafragmática: cómo respirar con el abdomen',
      description: 'Aprende la respiración diafragmática o abdominal paso a paso: cómo comprobar si respiras con el pecho, errores comunes y guía visual gratis, sin registro.',
      canonical: '/breathing/belly-breathing',
    },
    ctaLabel: 'Practicar la respiración abdominal',
    preset: { inhale: 4, hold: 0, exhale: 6, pause: 2 },
    presetName: 'Respiración abdominal',
    sections: [
      { heading: 'Cómo se hace', steps: [
        { n: '1', label: 'Túmbate o siéntate con la espalda recta. Una mano en el pecho y otra en el abdomen' },
        { n: '2', label: 'Inhala por la nariz, la mano del abdomen sube', note: '4 s' },
        { n: '3', label: 'Exhala despacio, el abdomen baja', note: '6 s' },
        { n: '4', label: 'Espera un momento y vuelve a inhalar', note: '2 s' },
      ], footnote: 'Lo más fácil es aprender boca arriba con las rodillas dobladas, porque así se nota bien el movimiento. Después pruébalo sentado y de pie.' },
      { heading: 'Comprueba cómo respiras ahora', paragraphs: [
        'Pon una mano en el pecho y otra en el abdomen y respira como siempre. Si se mueve más la de arriba, respiras sobre todo con el pecho. Si se mueve más la de abajo, el diafragma ya trabaja bien.',
        'El pecho no tiene que quedarse inmóvil. En una inhalación profunda también sube un poco, y es normal.',
      ] },
      { heading: 'Qué ocurre en el cuerpo', paragraphs: [
        'El diafragma es un músculo con forma de cúpula situado bajo los pulmones. Al inhalar desciende y desplaza con suavidad los órganos del abdomen, por eso la barriga sale hacia fuera. El aire va a los pulmones, no al abdomen.',
        'Respirar así suele ser más lento y regular, y la respiración lenta con una exhalación larga ayuda a muchas personas a calmarse. Hay estudios, pero en general son pequeños, así que guíate por cómo te sientes.',
      ] },
      { heading: 'Cuándo usarla', cards: [
        { icon: '😌', title: 'En un día tenso', desc: 'Dos o tres minutos para bajar el ritmo. No hay que retener el aire, así que es una técnica suave.' },
        { icon: '💻', title: 'Después de horas en el escritorio', desc: 'De paso notarás si tienes los hombros levantados y podrás bajarlos.' },
        { icon: '🌙', title: 'Antes de dormir', desc: 'Al estar tumbado el abdomen se relaja solo y resulta más fácil.' },
        { icon: '🧱', title: 'Antes de otras técnicas', desc: 'La cuadrada y la 4-7-8 salen mejor cuando ya sabes respirar con el abdomen.' },
      ] },
      { heading: 'Errores comunes', cards: [
        { icon: '✕', title: 'Empujar la barriga con los músculos', desc: 'El abdomen sube por el aire que entra, no por la fuerza. Déjalo relajado.' },
        { icon: '✕', title: 'Inhalar todo lo que puedas', desc: 'Puedes marearte. La inhalación debe ser tranquila, parecida a la de siempre.' },
        { icon: '✕', title: 'Levantar los hombros', desc: 'Los hombros y el cuello no participan. Bájalos antes de empezar.' },
        { icon: '✕', title: 'Dejarlo a los dos días', desc: 'Al principio resulta raro a casi todo el mundo. Con el tiempo se hace más fácil.' },
      ] },
      { heading: 'Cómo convertirla en un hábito', paragraphs: [
        'Practica cinco minutos una o dos veces al día, por ejemplo por la mañana y antes de dormir. En unas semanas notarás antes cómo respiras y te costará menos volver a un ritmo tranquilo.',
        'No hace falta vigilar cada respiración durante todo el día.',
      ] },
    ],
    disclaimer: 'Esta página ofrece información general, no consejo médico. Si te mareas, para y respira con normalidad. Si tienes asma, EPOC u otra enfermedad respiratoria, consulta antes con tu médico: en algunos casos esta forma de respirar no conviene a todo el mundo.',
    faqs: [
      { q: '¿Es lo mismo la respiración abdominal que la diafragmática?', a: 'Sí, son dos nombres de la misma técnica. El músculo que trabaja es el diafragma y lo que se ve moverse es el abdomen.' },
      { q: '¿Cuántos minutos hay que practicar?', a: 'Empieza con dos o tres. Cuando te resulte cómodo, sube a cinco o diez.' },
      { q: '¿Hay que respirar siempre con el abdomen?', a: 'No. Al correr o hacer un esfuerzo grande el pecho también trabaja, y así debe ser. La respiración abdominal es útil en reposo y cuando quieres calmarte.' },
      { q: '¿Por qué no se me mueve el abdomen?', a: 'Lo más habitual es tener la barriga en tensión o la ropa ajustada. Túmbate boca arriba, dobla las rodillas, pon un libro ligero sobre el abdomen e intenta levantarlo suavemente al inhalar.' },
      { q: '¿Sirve para adelgazar o reducir barriga?', a: 'No hay pruebas sólidas de ello. Sirve para respirar con más calma, no para perder peso.' },
      { q: '¿Quién debe tener cuidado?', a: 'Las personas con enfermedades de pulmón o de corazón y quienes se hayan operado del abdomen o del tórax. En esos casos, pregunta antes a tu médico.' },
    ],
    related: [SLP, ANX, BOX, FSE, FAQ],
  },

  '/breathing/focus': {
    eyebrow: 'Trabajo y estudio',
    titleTop: 'Respiración para concentrarse',
    titleAccent: 'tres minutos antes de empezar',
    intro: 'Te sientas a trabajar y tu cabeza sigue en seis pestañas. Unos minutos de respiración regular no te darán energía, pero ayudan a reunir la atención y empezar.',
    seo: {
      title: 'Ejercicios de respiración para concentrarse y estudiar',
      description: 'Respiración para la concentración antes de trabajar, estudiar o hacer un examen: rutina de tres minutos con respiración cuadrada y qué técnica elegir. Gratis y online.',
      canonical: '/breathing/focus',
    },
    ctaLabel: 'Concentrarme en un par de minutos',
    preset: { inhale: 4, hold: 4, exhale: 4, pause: 4 },
    presetName: 'Respiración cuadrada',
    sections: [
      { heading: 'La rutina de tres minutos', steps: [
        { n: '1', label: 'Aleja el móvil y cierra las pestañas que sobran', note: '30 s' },
        { n: '2', label: 'Haz unos ocho ciclos de respiración cuadrada 4-4-4-4', note: '2 min' },
        { n: '3', label: 'Decide cuál va a ser la primera acción', note: '20 s' },
        { n: '4', label: 'Empieza por ella enseguida, sin mirar el correo' },
      ], footnote: 'El tercer paso importa más de lo que parece. Respirar calma, pero si no sabes por dónde empezar, volverás a las pestañas.' },
      { heading: 'Por qué ayuda', paragraphs: [
        'Cuando estás acelerado, la atención salta: el cerebro busca a qué más reaccionar. Respirar de forma lenta y regular ayuda a bajar esa tensión, y así cuesta menos seguir con una sola cosa.',
        'Hay otra razón muy sencilla. Mientras cuentas la respiración, practicas tener una sola cosa en mente y volver a ella cuando te distraes. Para trabajar hace falta justo eso.',
      ] },
      { heading: 'Qué técnica elegir', cards: [
        { icon: '⬜', title: 'Antes de una tarea difícil: cuadrada 4-4-4-4', desc: 'Calma sin quitarte las ganas de trabajar. Es una buena opción por defecto.' },
        { icon: '🌊', title: 'Antes de estudiar un buen rato: 5 y 5', desc: 'Cinco segundos al inhalar y cinco al exhalar, sin pausas. Es fácil mantenerla diez minutos.' },
        { icon: '😰', title: 'La tarea te agobia: exhalación larga', desc: 'Si la estás aplazando por ansiedad, inhala en cuatro y exhala en seis.' },
        { icon: '😴', title: 'Tienes sueño: mejor camina', desc: 'Respirar no sustituye al descanso. Levántate, busca luz y bebe agua.' },
      ] },
      { heading: 'Cuándo usarla', cards: [
        { icon: '📚', title: 'Antes de un examen', desc: 'Unos ciclos en la puerta del aula para calmar los nervios.' },
        { icon: '🔁', title: 'Entre dos tareas', desc: 'Un minuto ayuda a cerrar una cosa en la cabeza y pasar a la siguiente.' },
        { icon: '📞', title: 'Después de una llamada difícil', desc: 'Primero respira y luego vuelve al trabajo.' },
        { icon: '☕', title: 'Después de comer', desc: 'Hazla sin pausas y con la espalda recta para no quedarte dormido.' },
      ] },
      { heading: 'Errores comunes', cards: [
        { icon: '✕', title: 'Contar mientras trabajas', desc: 'Distrae. Respira antes de empezar y luego olvídate de la respiración.' },
        { icon: '✕', title: 'Elegir la 4-7-8', desc: 'Puede darte sueño. Déjala para la noche.' },
        { icon: '✕', title: 'Usar la rutina para aplazar', desc: 'Con tres minutos basta. Después es mejor empezar, aunque no te sientas del todo listo.' },
        { icon: '✕', title: 'Esperar una inyección de energía', desc: 'Respirar reúne la atención, pero no reemplaza el sueño.' },
      ] },
    ],
    disclaimer: 'Esta página ofrece información general, no consejo médico. Los ejercicios de respiración no tratan el TDAH ni otros trastornos de la atención. Si la falta de concentración afecta a tus estudios, tu trabajo o tus relaciones, háblalo con un profesional. Si te mareas, para y respira con normalidad.',
    faqs: [
      { q: '¿Qué respiración es mejor para concentrarse?', a: 'La más habitual es la cuadrada: inhalar, mantener, exhalar y esperar, cuatro segundos cada fase. Calma y no suele dar sueño. Si las pausas te incomodan, inhala en cinco segundos y exhala en otros cinco.' },
      { q: '¿Cuánto tarda en notarse?', a: 'A muchas personas les bastan dos o tres minutos. Si no funciona, quizá necesites un descanso, comer algo o dormir.' },
      { q: '¿Se hace antes de trabajar o durante?', a: 'Antes. Contar respiraciones y resolver algo difícil a la vez cuesta mucho. Puedes repetirla en una pausa.' },
      { q: '¿Ayuda con el TDAH?', a: 'A algunas personas les sirve para prepararse antes de una tarea, pero no es un tratamiento. El diagnóstico y la terapia se hablan con un profesional.' },
      { q: '¿Puedo hacerla en la oficina?', a: 'Sí. Respira por la nariz y mira la pantalla: nadie lo notará.' },
    ],
    related: [BOX, BEL, ANX, MED, FAQ],
  },

  '/sleep/breathwork-for-deep-sleep': {
    eyebrow: 'Sueño',
    titleTop: 'Ejercicios de respiración para dormir:',
    titleAccent: 'rutina para la noche',
    intro: 'Nadie se duerme a la fuerza, pero sí puedes ayudar al cuerpo a calmarse. Aquí tienes tres técnicas tranquilas y una rutina corta que puedes hacer en la cama.',
    seo: {
      title: 'Ejercicios de respiración para dormir mejor y relajarse',
      description: 'Tres técnicas de respiración para dormir y una rutina nocturna corta: abdominal, 4-7-8 y cuadrada. Qué hacer si no consigues dormir. Guía visual gratis.',
      canonical: '/sleep/breathwork-for-deep-sleep',
    },
    ctaLabel: 'Respirar antes de dormir',
    preset: { inhale: 4, hold: 0, exhale: 6, pause: 2 },
    presetName: 'Respiración abdominal',
    sections: [
      { heading: 'Rutina para la noche', steps: [
        { n: '1', label: 'Atenúa la luz, baja el brillo de la pantalla y túmbate boca arriba', note: '1 min' },
        { n: '2', label: 'Respira con el abdomen: inhala en cuatro, exhala en seis', note: '3 min' },
        { n: '3', label: 'Haz cuatro rondas de 4-7-8 si te resulta cómodo retener el aire', note: '1-2 min' },
        { n: '4', label: 'Deja el móvil y respira como te salga' },
      ], footnote: 'El botón de arriba inicia la respiración abdominal. Para hacerla no necesitas la pantalla: un par de minutos con la esfera y luego puedes seguir con los ojos cerrados.' },
      { heading: 'Por qué respirar ayuda a dormir', paragraphs: [
        'Por la noche el cuerpo a menudo sigue en modo día: pulso rápido, músculos tensos y una lista de tareas en la cabeza. Respirar despacio, con la exhalación larga, ayuda a bajar el ritmo.',
        'Además, da a la atención algo sencillo que hacer. Mientras sigues la exhalación, a las preocupaciones les cuesta más arrastrarte.',
        'No es un somnífero. Respirar no te obliga a dormir, pero crea un estado en el que el sueño llega con más facilidad.',
      ] },
      { heading: 'Las tres técnicas', cards: [
        { icon: '🌊', title: 'Respiración abdominal, 4-0-6-2', desc: 'Sin retener el aire al inhalar, es la más suave. Empieza por ella, sobre todo si nunca has hecho ejercicios de respiración.' },
        { icon: '🌙', title: 'Respiración 4-7-8', desc: 'Pausa larga y exhalación larga. Con tres o cuatro rondas basta.' },
        { icon: '⬜', title: 'Respiración cuadrada, 4-4-4-4', desc: 'Mejor sentado, unos diez minutos antes de ir a la cama, si sigues pensando en el trabajo.' },
      ] },
      { heading: 'Si no consigues dormir', cards: [
        { icon: '💭', title: 'No paras de darle vueltas a todo', desc: 'Escríbelo en un papel y después vuelve a la respiración.' },
        { icon: '⏰', title: 'Te despiertas de madrugada', desc: 'No mires la hora. Respira con el abdomen sin encender la luz.' },
        { icon: '🛋️', title: 'Llevas unos veinte minutos despierto', desc: 'Levántate y haz algo tranquilo con poca luz. Vuelve a la cama cuando tengas sueño.' },
        { icon: '😟', title: 'Te enfadas por no dormir', desc: 'No compruebes si ha funcionado. Descansar tumbado también ayuda.' },
      ] },
      { heading: 'Qué más ayuda a dormir', paragraphs: [
        '<strong>Un horario estable.</strong> Levántate más o menos a la misma hora, también el fin de semana.',
        '<strong>Menos café por la tarde.</strong> La cafeína dura varias horas y puede molestarte por la noche.',
        '<strong>Cuidado con el alcohol.</strong> Ayuda a adormecerse, pero el sueño se vuelve más inquieto.',
        '<strong>Fresco y oscuridad.</strong> En una habitación fresca y oscura se suele dormir mejor.',
      ] },
      { heading: 'Cuándo ir al médico', paragraphs: [
        'Consulta si duermes mal varias noches por semana desde hace más de tres meses, o antes si la falta de sueño te complica la vida. En el insomnio crónico se suele empezar por la terapia cognitivo-conductual, y la respiración puede acompañarla.',
        'Los ronquidos fuertes, las pausas al respirar mientras duermes y mucho sueño durante el día pueden ser señales de apnea. Los ejercicios de respiración no la tratan: hace falta un estudio médico.',
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: '¿Qué respiración es mejor para dormir?', a: 'La que te resulte agradable. Lo más fácil es empezar por la abdominal: inhala en cuatro y exhala en seis. Si te gusta retener el aire, prueba la 4-7-8.' },
      { q: '¿Cómo dormirse rápido con la respiración?', a: 'Nadie puede prometerte un tiempo exacto. Respira despacio entre cinco y siete minutos y no vigiles el resultado: cuanto más te esfuerzas por dormir, más cuesta.' },
      { q: '¿Por la nariz o por la boca?', a: 'Inhala por la nariz si no la tienes congestionada. Puedes exhalar por la nariz o por la boca. En la 4-7-8 se exhala por la boca.' },
      { q: '¿Cuánto antes de dormir hay que empezar?', a: 'Entre diez y veinte minutos antes, o ya en la cama. Quedarse dormido durante el ejercicio es completamente normal.' },
      { q: '¿Sirve para el insomnio?', a: 'Si no duermes por el estrés, puede ayudarte a relajarte. En el insomnio crónico no suele bastar y conviene pedir ayuda médica.' },
      { q: '¿Se puede hacer todos los días?', a: 'Sí. Cuanto más habitual sea la rutina, mejor te preparará para dormir.' },
    ],
    related: [FSE, BEL, ANX, MED, FAQ],
  },

  '/meditation': {
    eyebrow: 'Meditación online',
    titleTop: 'Meditación online',
    titleAccent: 'gratis y sin aplicación',
    intro: 'Pulsa el botón y sigue la esfera de luz: crece cuando inhalas y se encoge cuando exhalas. Es la forma más sencilla de empezar a meditar, sin cuenta ni suscripción.',
    seo: {
      title: 'Meditación online gratis y sin registro',
      description: 'Medita online desde el navegador: sigue tu respiración con una guía visual. Para principiantes, para dormir, para la ansiedad y para concentrarte. Gratis y sin descargar nada.',
      canonical: '/meditation',
    },
    ctaLabel: 'Empezar a meditar',
    preset: { inhale: 5, hold: 0, exhale: 5, pause: 1 },
    presetName: 'Respiración coherente',
    sections: [
      { heading: 'Cómo meditar online: los dos primeros minutos', steps: [
        { n: '1', label: 'Siéntate con comodidad, baja los hombros y afloja la mandíbula' },
        { n: '2', label: 'Inhala cuando la esfera crece y exhala cuando se encoge' },
        { n: '3', label: 'Observa la respiración. Te distraerás, es normal' },
        { n: '4', label: '¿Te has distraído? Vuelve con suavidad a la esfera' },
      ], footnote: 'Con dos minutos ya puedes probar. Una sesión completa dura entre cinco y diez.' },
      { heading: 'Qué tipo de meditación es', paragraphs: [
        'Aquí no hay una voz que te guíe por imágenes. El único apoyo de la atención es la respiración. Se llama meditación en la respiración y es el punto de partida de muchas tradiciones.',
        'La esfera marca el ritmo, así que no tienes que contar segundos ni mirar el reloj. Basta con respirar.',
      ] },
      { heading: 'Elige un ritmo según cómo estés', cards: [
        { icon: '🌊', title: 'Calmarte', desc: 'Respiración coherente: cinco segundos al inhalar y cinco al exhalar. Es la más fácil para empezar.' },
        { icon: '🌙', title: 'Dormir', desc: 'Respiración 4-7-8, en la cama y con poca luz.' },
        { icon: '🎯', title: 'Concentrarte', desc: 'Respiración cuadrada 4-4-4-4 antes de trabajar o estudiar.' },
        { icon: '😰', title: 'Aliviar la ansiedad', desc: 'Respiración abdominal con la exhalación larga.' },
      ] },
      { heading: 'Para principiantes: lo que conviene saber', paragraphs: [
        '<strong>No hace falta dejar la mente en blanco.</strong> Todo el mundo se distrae. Meditar es justo darse cuenta y volver.',
        '<strong>Importa más la constancia que la duración.</strong> Cinco minutos al día valen más que una hora al mes. Lo más fácil es unirlo a un hábito, como el café de la mañana.',
        '<strong>La postura no es lo importante.</strong> Sirve una silla, el sofá o la cama, siempre que respires con comodidad.',
      ] },
    ],
    disclaimer: 'Esta página ofrece información general, no consejo médico. A la mayoría de las personas centrarse en la respiración les calma. Si a ti te aumenta la ansiedad, usa otro apoyo, como los sonidos del entorno, y coméntalo con un profesional.',
    faqs: [
      { q: '¿De verdad es gratis?', a: 'Sí. Funciona en el navegador, sin registro, descargas ni suscripción. La cuenta gratuita solo hace falta si quieres guardar tu progreso.' },
      { q: '¿Cuántos minutos debe meditar un principiante?', a: 'Empieza con dos minutos. Cuando te acostumbres, sube a cinco o diez.' },
      { q: '¿Es mejor por la mañana o por la noche?', a: 'Cuando puedas repetirlo mañana. Por la mañana ayuda a centrarse y por la noche a soltar el día.' },
      { q: '¿Un ejercicio de respiración es lo mismo que meditar?', a: 'No siempre. Si mantienes la atención en la respiración y vuelves a ella cuando te distraes, es meditación.' },
      { q: '¿Funciona en el móvil?', a: 'Sí, en cualquier móvil con navegador. También puedes añadir la web a la pantalla de inicio y abrirla como una aplicación.' },
    ],
    related: [BOX, FSE, ANX, SLP, FOC, FAQ],
  },
};
