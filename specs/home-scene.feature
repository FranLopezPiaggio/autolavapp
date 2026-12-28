# language: es
Característica: Home nubes → plano cenital con focos por slot
  Como cliente que entra a la web del taller
  Quiero ver una intro de nubes que se abre al scrollear y luego explorar
    el plano cenital de las 5 etapas del recorrido
  Para entender el flujo, iluminar cada zona y pedir presupuesto o reservar

  Escenario: Intro de nubes y descenso de cámara al scrollear
    Dado que el usuario abre "/" en "390x844" o "1440x900"
    Entonces la sección sticky de 100svh muestra las capas SVG de nubes
      y el hero del CMS encima
    Cuando scrollea
    Entonces CloudIntro escribe --p de 0 a 1 con listener pasivo + rAF
    Y las nubes se separan, se difuminan y desaparecen
    Y el plano desciende de escala 1.25 a 1
    Y no existe scroll horizontal
    Y con prefers-reduced-motion la intro hace un fundido simple sin transform

  Escenario: Planta cenital con 5 slots en orden de flujo
    Dado que "scene_hotspots" contiene los 5 slots del seed idempotente
    Entonces FloorPlan dibuja la planta a ~50m con carril y línea de flujo
      recorriendo Ingreso/Check-in → Lavado → Detailing → Chapa → Pintura → Checkout
    Y cada slot muestra su indicador y botón accesible de al menos 44px

  Escenario: Encender los 4 focos al hacer hover en desktop
    Dado que el usuario está en "/" en viewport "1440x900"
    Cuando pasa el cursor sobre un slot (delay de 120 ms al cruzar)
    Entonces se encienden 4 conos desde las esquinas hacia el centro con
      lightColor, escalonados 40ms y mix-blend-mode: screen
    Y el resto del plano se atenúa
    Y se muestra el cartel flotante con el detalle correspondiente
    Y al presionar Escape se apagan los focos y se cierra el cartel

  Escenario: Activar slot y abrir bottom-sheet en móvil
    Dado que el usuario está en "/" en viewport "390x844"
    Cuando toca un slot o su botón en la barra SceneControlsBar
    Entonces se ilumina el slot seleccionado
    Y se abre un bottom-sheet con el detalle y botón de al menos 44px

  Escenario: Modal según tipo de slot
    Dado un slot de categoría "quick_wash" o "detailing" con servicio vinculado
    Entonces muestra duración, precio y botón "Reservar este servicio"
      hacia /reservar?service=<id>&bay=<workBayId>
    Dado un slot de categoría "bodywork" o "paint"
    Entonces muestra el botón "Pedir presupuesto" (no reserva online)
    Dado un slot de categoría "reception" o "checkout"
    Entonces muestra información y el botón genérico "Reservar turno"

  Escenario: Accesibilidad con teclado
    Cuando el usuario recorre los 5 slots con Tab y presiona Enter
    Entonces se enciende el slot y se abre su detalle
    Y al presionar Escape vuelve al estado base
