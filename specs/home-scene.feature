# language: es
Característica: Home interactiva con vista cenital oscura e iluminación por bahía
  Como cliente que entra a la web del taller
  Quiero explorar visualmente las bahías de servicio sobre un plano oscuro iluminable
  Para entender rápido qué incluye cada servicio, cuánto cuesta y reservar con un clic

  Escenario: Render inicial oscuro y responsive
    Dado que existen bahías visibles en "scene_hotspots"
    Cuando el usuario abre "/" en desktop "1440x900" o móvil "390x844"
    Entonces se muestra la escena cenital en modo oscuro con los indicadores de cada bahía
    Y no existe scroll horizontal ni textos de servicios hardcodeados fuera del seed/DB

  Escenario: Encender luces y mostrar cartel al hacer hover en desktop
    Dado que el usuario está en "/" en viewport "1440x900"
    Cuando pasa el cursor sobre la bahía "Box 3 — Pulido & Corrección"
    Entonces esa bahía incrementa su iluminación con el color configurado
    Y se muestra un cartel flotante con el título, duración, precio y botón "Reservar"

  Escenario: Activar bahía y abrir modal táctil en móvil
    Dado que el usuario está en "/" en viewport "390x844"
    Cuando toca la bahía "Bahía 1 — Lavado Express" o su botón en la barra inferior
    Entonces se ilumina la bahía seleccionada
    Y se abre un modal/bottom-sheet con el detalle del servicio y el botón "Reservar" de al menos 44px de alto

  Escenario: Navegar a reserva con servicio preseleccionado
    Dado que el cartel de una bahía con servicio vinculado está visible
    Cuando el usuario presiona "Reservar"
    Entonces navega a "/reservar" con los parámetros "service" y "bay" correspondientes

  Escenario: Accesibilidad con teclado y cierre con Escape
    Cuando el usuario enfoca una bahía usando "Tab" y presiona "Enter"
    Entonces se muestra la información del servicio
    Y al presionar "Escape" el cartel se cierra y las luces vuelven al estado base

  Escenario: Pausar un servicio o bloquear una bahía apaga la escena
    Dado un servicio activo y una bahía activa vinculados a un hotspot
    Cuando se pausa el servicio o se bloquea la bahía desde "/admin"
    Entonces "getPublicSceneData" marca isActive en false para ese hotspot
