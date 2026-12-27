# language: es
Característica: Escena interactiva del taller (Nivel 1: 2D → dron → 3D)
  El cliente explora las bahías desde un plano 2D con hotspots vinculados
  a servicios y reserva en un toque.

  Antecedentes:
    Dado un plano 2D del taller con 3 bahías y hotspots en scene_hotspots

  Regla: cada hotspot apunta a una bahía y un servicio reales
    Dado el hotspot "Box de detailing" en x=79%, y=56%, zoom=1.5
    Entonces se muestra la tarjeta con el nombre del servicio,
      duración, precio base y nombre de la bahía desde la base de datos
    Y existe un botón directo "Reservar este box" hacia /reservar?servicio=<id>

  Regla: zoom suave y acceso táctil
    Cuando toco un hotspot
    Entonces la escena hace zoom hasta zoom_scale del hotspot
    Y el hotspot activo resalta con contraste rojo/blanco
    Y todos los hotspots tienen botones de al menos 44px de alto
    Y con prefers-reduced-motion el zoom no anima

  Regla: validación de coordenadas
    Dado un hotspot con x_pct o y_pct fuera de 0..100
    Cuando se listan los hotspots
    Entonces obtengo un error de validación Zod

  Regla: evolución a 3D sin romper el contrato
    La capa SceneLayer2D puede reemplazarse por un render diferido 3D
    (React Three Fiber + .glb Draco) manteniendo los mismos hotspots
    y camera_3d_json como configuración de cámara, con Nivel 1 como fallback.
