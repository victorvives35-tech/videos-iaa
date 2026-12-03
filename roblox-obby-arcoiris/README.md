# 🌈 Obby Arcoíris: ¡escapa de la lava!

Un juego de obstáculos (obby) para Roblox que **se construye solo** con un único script.

## Cómo jugarlo en 4 pasos

1. Abre **Roblox Studio** y crea un juego nuevo con la plantilla **Baseplate**.
2. En el **Explorador**, haz clic derecho en **ServerScriptService** → **Insert Object** → **Script**.
3. Borra el texto que trae y pega **todo** el contenido de `ObbyArcoiris.server.lua`.
4. Pulsa **Play** ▶️

> Para que se guarde el progreso (monedas, victorias y etapa): publica el juego y activa
> **Game Settings → Security → Enable Studio Access to API Services**.

## Qué incluye

| Etapa | Obstáculo |
|------|-----------|
| 1 | Saltos sencillos entre plataformas |
| 2 | Zigzag de plataformas pequeñas que suben |
| 3 | Pasillo de **láseres** que se encienden y se apagan |
| 4 | **Plataformas móviles** que van de lado a lado |
| 5 | Disco con **barras giratorias** que hay que saltar |
| 6 | Plataformas de cristal que **desaparecen** al pisarlas |
| 7 | **Trampolines** que te lanzan hacia la cima |
| 🏆 | Meta con confeti: +1 victoria y +25 monedas |

- **Lava** debajo de todo el recorrido: si caes, vuelves a tu último checkpoint.
- **Checkpoints** de colores en cada etapa.
- **Monedas** repartidas por el camino (reaparecen a los 10 s).
- **Tienda** en la zona de inicio: *Velocidad* y *Súper salto* (20 monedas cada uno, duran hasta que mueres).
- **Marcador** con Etapa, Monedas y Victorias.

## Personalizarlo

Al principio del script está la tabla `AJUSTES`: puedes cambiar precios, premio por
victoria, altura del recorrido, etc. Cada etapa está en su propio bloque
(`-- ETAPA 1`, `-- ETAPA 2`…), así que es fácil copiar una para hacer más.
