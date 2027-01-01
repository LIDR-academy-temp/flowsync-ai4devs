# Hallazgos — M11 TDD

1. **Resultados:** Añadí 13 pruebas (7 funcionales y 6 unitarias): 4 fallaron y 9 pasaron; las 40 pruebas originales siguieron en verde. Suite completa: 49 PASS, 4 FAIL, 53 tests.
2. **Verdes y falsos positivos:** Pasaron los escenarios funcionales 2, 3, 4, 5 y 7, y los unitarios 1–4. El funcional 5 pudo pasar por un falso positivo: al recuperar una fecha desde PostgreSQL, `GET` devuelve `isOverdue=false` incluso para una tarea pendiente vencida; los unitarios mostraron que la regla sí ignora incorrectamente el estado `done`.
3. **Dudas y hallazgos:** Comprobé que `isOverdueOn()` no considera `status='done'` y que comparar un `Date` con `YYYY-MM-DD` produce resultados distintos a comparar dos cadenas; queda pendiente aclarar el contrato de serialización de fechas y verificar su comportamiento en otras zonas horarias.
