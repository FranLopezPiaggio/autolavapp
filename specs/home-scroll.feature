# language: es
Característica: Hero minimalista con persiana, efecto dron y plano de slots interactivo
  Como cliente que entra a la web
  Quiero ver primero la fachada del garage limpia y abrirla haciendo scroll
  Para explorar las 6 etapas iluminables y reservar sin distracciones

  Escenario: Hero limpio delante de la persiana cerrada
    Cuando el usuario abre "/" sin scrollear
    Entonces solo se ven el title principal, el botón "Reservar" y el navbar minimalista sin bordes rígidos
    Y el fondo muestra el primer frame del video de la persiana cerrada con el logo de Tibu's Prime

  Escenario: Transición de title y CTA al iniciar el scroll
    Cuando el usuario scrollea hasta el 30% del contenedor del hero
    Entonces el title se desvanece suavemente (--p 0.05→0.25)
    Y los frames del video avanzan con el scroll (--p 0→0.70, 240 frames WebP a 24fps con doble buffer)
    Y el CTA "Reservar" queda accesible en el navbar sin bloquear la vista

  Escenario: Fin del video y aparición del plano con slots apagados
    Cuando el usuario scrollea hasta el final de la secuencia (--p 0.70→1.00)
    Entonces el último frame se funde al plano cenital all-slot-off.webp
    Y el plano aterriza desde scale 1.28 a 1
    Y el plano deja de interceptar eventos del puntero hasta --p >= 0.85
    Y el plano cenital queda nítido con los 6 slots del seed

  Escenario: Encender un solo slot al hacer hover o tap
    Dado que el plano cenital interactivo está visible
    Cuando el usuario hace hover (desktop), toca un slot o usa un chip inferior (--p >= 0.85)
    Entonces únicamente la capa de imagen de ese slot pasa a opacity 1
    Y se muestra el cartel o bottom-sheet con el detalle del servicio y su botón "Reservar"
    Y al presionar Escape se cierra y se apaga la capa

  Escenario: Variantes de CTA y accesibilidad
    Dado un slot de servicio con precio, se muestra "Reservar este servicio" hacia /reservar?service=&bay=
    Dado un slot de chapa o pintura, se muestra "Pedir presupuesto"
    Dado un slot de check-in o checkout, se muestra información y "Reservar turno"
    Y todos los botones tienen al menos 44px de alto y no hay scroll horizontal en 390x844
