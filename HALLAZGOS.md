# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: una parte del hook a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras, y **sin el dato dentro**: si tu línea
repite el correo o el secreto, eso es otra copia del dato (y también es un hallazgo, de los buenos).

## 1. La regla que saltó

Qué regla saltó en tu prueba, y la línea literal que dejó el registro.

- Saltó la regla 2 (correo): - 2026-11-30T05:30:34Z · BLOQUEADO · regla 2 (correo) · docs/capabilities/tasks/README.md

## 2. Lo que el hook no puede cazar

Un dato personal o un secreto de este proyecto que el hook NO puede cazar, y por qué.

- Los tokens de acceso de FlowSync con prefijo oat_ pueden pasar inadvertidos porque ese formato de credencial no figura entre los patrones de la regla 1.

## 3. Tu duda

De qué dudaste, o qué no pudiste comprobar.

- Comprobé que git add conserva el contenido como un blob incluso después de bloquear el commit y restaurar el archivo; no verifiqué cuándo se eliminarán esos objetos de la base compartida entre worktrees.
