# language: es
Característica: CMS por bloques con revisiones
  El editor gestiona el contenido de la landing con bloques validados,
  publicaciones y rollback sin tocar código.

  Antecedentes:
    Dado una página "home" publicada con bloques "hero" y "pricing_cards"

  Regla: los datos de cada bloque se validan con Zod
    Dado un bloque de tipo "hero" sin título
    Cuando intento guardar la sección
    Entonces obtengo un error de validación
    Y la sección no se crea

  Regla: publicar genera una revisión snapshot
    Dado la página "home" con 3 secciones válidas
    Cuando publico la página
    Entonces se crea una revisión con el snapshot de las 3 secciones
    Y la revisión queda marcada como publicada
    Y se registra la acción "page.publish" en audit_log

  Regla: rollback restaura una revisión previa sin perder historia
    Dado la revisión publicada "v1" con 3 secciones
    Y una versión actual con 4 secciones
    Cuando hago rollback a "v1"
    Entonces la página vuelve a tener 3 secciones
    Y se crea una revisión nueva que refleja el estado restaurado
    Y se registra la acción "page.rollback" en audit_log

  Regla: el tema es data-driven
    Dado tokens de tema con colores hex válidos
    Cuando actualizo "site_theme"
    Entonces el tema queda persistido
    Y se registra la acción "theme.update" en audit_log
    Pero si un color no es hex válido, obtengo un error de validación
