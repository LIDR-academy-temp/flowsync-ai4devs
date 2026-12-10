# Hallazgos
## 1. Las filas que cambian y la rama

0 filas. No hay migración ni cambio de esquema, así que no cae en ninguna rama.
-

## 2. Lo que la batería de pruebas no podía ver

La barra de progreso entera. El frontend no tiene runner de tests, así que ninguna prueba ve si el porcentaje es correcto ni el bg-blue-600 escrito a pelo.
-

## 3. Tu duda

Al momento de implementar la barra de progreso, esta cuando se marca una tarea por hecho, carga pero se queda en un loop, hay que darle un refresh a la página para que cargue correctamente.
-
