## Puntaje de un proceso candidato: mayor puntaje, mas arriba en la lista.
###f criterios ya calculados para este proceso:
 *   f.ef         efectividad personal ponderada (escalones; 0 si nunca se uso)
 *   f.usos       cuanto pesan las sesiones previas (0 = nunca se uso cerca de este nivel)
 *   f.tema       true si el proceso tiene una etiqueta que coincide con el tema escrito
 *   f.ancho      tamano del rango (max - min + 1): 6 = especifico, 22 = generico
 *   f.fallo      'mismo' si es el proceso que no ayudo la ultima vez en este tema,
 *                'mayor' si su numero es mayor que el de ese proceso, null si no aplica
