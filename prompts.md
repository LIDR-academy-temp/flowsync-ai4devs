# Prompts

---

## Prompt 1

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Añade encima del listado de la pantalla de tareas una barra de progreso que muestre qué parte de las tareas que se están viendo está en done.

```

**Qué salió:** Ejecuto a la primera iteración la creación de la barra, identifiqué que al momento de marchar una tarea como "Hecho", se quedó cargando como en un ciclo infinito, después de darle refresh a la página, cargó correctamente con la tarea marcada en Done.

---

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
  Un hook que avise cuando se escriba un color a pelo en frontend/src/. Vive en .claude/hooks/, se registra en .claude/settings.json, y tienes un modelo ya escrito al lado: .claude/hooks/migracion-con-vuelta.sh, que hace exactamente esta forma de trabajo sobre otra cosa. Avisa, no bloquea, y frontend/src/index.css queda fuera, porque es la capa donde el valor literal sí se escribe.

  Una regla en el CLAUDE.md del repositorio que diga de dónde sale una pieza de interfaz nueva. Eso un script no lo puede comprobar, y por eso va escrito donde el agente lo lee en vez de en un guardarraíl.
```

**Qué salió:** Creo las dos piezas a la primera iteración.

---

## Prompt 3

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Cambia el color de tu barra por un azul escrito a pelo.
```

**Qué salió:** Cambio el color.
  El hook avisó y no bloqueó, como debía. Al guardar el cambio saltó colores-con-nombre.sh con el aviso «1 color(es) a pelo … bg-blue-600» y la edición se aplicó igual. El color a pelo está justificado porque lo has pedido expresamente.

  Dio un falso positivo. También cambié el comentario del componente, que decía «solo usa tokens», para que dijera la verdad, y el hook volvió a saltar. Esta vez el bg-blue-600 estaba dentro del comentario. El hook no distingue código de comentarios.

  El recuento pasa de 0 a 1 clase de paleta cruda en código propio.
  
---