# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuántas trazas aparecieron y qué tramo se llevó el tiempo en la más lenta

Aparecieron 18 trazas: cree 4 tareas. Actualicé 1 a "doing" y una a "done". Sumo el registro.

-

## 2. Qué cambiaste para que llegaran

Llegaron a la primera. No tuve que cambiar nada. Corrí el agente, luego cerré la aplicación y la volví a levantar (make start) para que tomara los cambios. Luego me registré, creé 4 tareas, modifiqué 2. Así se generaron las 18 trazas.

-

## 3. Cuánto presupuesto de error te salió, en peticiones

El 1%, pero considerando el supuesto de volumen de 100.000 peticiones cada 28 días. Sale de la escala de RNF-5 (10 personas a la vez): 10 personas × 500 peticiones por día laborable × 20 días laborables. Daría un presupuesto de 1000, que me parece aceptable si es que el tablero se usa continuamente. El problama que veo es que puede llegarse rápido si, por ejemplo, hay un problema en el login o en la base y todos acceden a la vez y de manera continua, por lo que se agotaría rápido ese 1%

-
