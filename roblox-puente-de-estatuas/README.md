# 🗿 Puente de Estatuas

**Cruza el abismo… sobre los cuerpos de piedra de tus amigos.**

Debajo del abismo hay una niebla morada petrificadora. Si caes en ella, te conviertes
en una **estatua con tu pose exacta, tus accesorios y tu nombre**, con una losa en la
cabeza que los demás usan como plataforma. Fallar no es perder: **cada caída construye el puente**.

## ⚠️ Antes de nada: Roblox Studio solo existe para ordenador

- **Windows o Mac** → descárgalo gratis en **create.roblox.com** (botón *Start Creating*).
  No está en la App Store, ni siquiera en Mac: se baja desde la web.
- **iPhone, iPad, Android y Chromebook** → no se puede. Pide prestado un ordenador
  (el de casa, el del cole, el de un amigo…).

## Cómo ponerlo en marcha

1. Abre Roblox Studio y crea un juego nuevo con la plantilla **Baseplate**.
2. En el **Explorador**: clic derecho en **ServerScriptService** → **Insert Object** → **Script**.
3. Borra el texto que trae y pega todo `PuenteDeEstatuas.server.lua`.
4. Pulsa **Play**. Para probarlo con varios jugadores: pestaña **Test** → **Clients and Servers** → 2 o 3 jugadores → **Start**.

## Qué incluye

- **Lobby** con cartel de instrucciones y ambiente de atardecer morado.
- **Abismo** de 150 studs con solo 3 rocas flotantes: los huecos son demasiado grandes para saltarlos, así que hacen falta estatuas.
- **Estatuas especiales al azar:**
  - 🗿 Piedra (lo normal)
  - 🧊 Hielo: la losa resbala
  - 🍮 Gelatina: te lanza por los aires
  - ✨ Oro: rarísima (4 %) y se anuncia a todo el servidor
- **Las estatuas se agrietan a los 100 s y se derrumban a los 120 s**, así que el puente cambia sin parar.
- **Límite anti-spam:** máximo 3 estatuas por jugador (la más vieja se rompe) y 60 en total.
- **Marcador:**
  - Cruces: veces que llegaste a la meta.
  - Pisado: cuántos jugadores usaron tus estatuas.
  - Estatuas: cuántas veces te sacrificaste.
- **Guardado del progreso** con DataStore. Hay que publicar el juego y activar *Game Settings → Security → Enable Studio Access to API Services*.

## Personalizarlo

Al principio del script está la tabla `AJUSTES`: largo del abismo, segundos que dura
cada estatua, límites, fuerza de la gelatina… y la tabla `TIPOS`, donde puedes
inventar tus propios materiales de estatua o cambiar sus probabilidades.

## Ideas para la versión 2

- Salón de la fama en el lobby con las estatuas de los más pisados.
- Poses de petrificación para elegir (dab, saludo, víctima dramática…).
- Nuevos mundos: volcán, espacio con gravedad baja, océano con estatuas que flotan.
- Tienda de materiales de estatua.
