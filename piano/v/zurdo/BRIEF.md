# Vídeo 105 · zurdo — «Si eres zurdo y te atropella un tren bala… 🚄»
Formato F «súper simple» (ver «Más formatos» en PRODUCCION.md): un rasgo irrelevante + un atropello gigantesco + una estadística falsa dicha muy en serio.
El usuario lo quiere MUY simple: una situación, un golpe, un dato, un remate corto. Duración objetivo **12-15 s**. Aquí SÍ hay muerte: `lib/death.js` obligatorio y causa visible.

## Guion (definitivo; voz `harry`, `tts_multi.py`)
1. `[excited] ¿Sabías que si eres zurdo y te atropella un tren bala a trescientos veinte kilómetros por hora,`
2. `hay un noventa y siete por ciento de probabilidades de que te mueras?`
3. `[serious] El otro tres por ciento... iba dentro del tren.`
4. `Sígueme para más datos raros.`
Sin pausas muertas: hueco entre 1 y 2 ≤ 0,1 s.

## Historia en planos (8-10 planos; lugar reconocible: Japón, Shinkansen con el monte Fuji y cerezos)
- **Gancho (fotograma 0)**: contrapicado en la vía. El protagonista se hace un selfi con la mano IZQUIERDA, sonriente, de espaldas al tren; detrás, el morro blanco y azul del tren bala ya enorme, con líneas de velocidad; al fondo el Fuji nevado y cerezos en flor.
- Primer plano de la mano izquierda saludando: sello verde «✓ ZURDO». (Un detalle: reloj en la muñeca derecha, boli en la oreja izquierda.)
- Plano lateral de persecución del tren: `bigCounter` «**320** km/h»; pintado en el tren «16 vagones · 715 t».
- Primerísimo plano: él se gira, ojos como platos. El morro llena el cuadro.
- **Impacto** (palabra «atropella» o final de la línea 1, lo que mejor sincronice): el morro lo golpea DE LLENO (se ve el golpe), sale disparado girando hacia el Fuji; `makeDeath` (zoom, líneas cómic, onomatopeya «¡FIUUUM!» o «¡PAM!», alma con aureola… que saluda con la izquierda). El móvil cae girando.
- Estadística: contador gigante «**97 %**» «de probabilidades» (píldora), con el tren alejándose por el viaducto.
- Remate «El otro 3 %… iba dentro del tren»: interior del vagón, un pasajero zurdo come ramen con los palillos en la mano izquierda, mira por la ventanilla, se encoge de hombros. Píldora «3 %» + sello «IBA DENTRO».
- Cierre/bucle: `ctaBanner` «SÍGUEME PARA MÁS DATOS RAROS»; por la ventanilla del pasajero se ve la vía por delante… y OTRO zurdo haciéndose un selfi → mismo encuadre que el fotograma 0.

## Notas
- Imagen limpia y pastel (cielo azul, rosa de cerezos, Fuji azul y blanco), pocas cosas y grandes. El tren, modelado con cariño: morro largo aerodinámico, franja azul, ventanillas, pantógrafo.
- Vía sobre balasto con PBR sutil (`match`), hierba, postes de catenaria repetidos (InstancedMesh) para dar velocidad.
- Sonido a medida: zumbido de tren que se acerca, bocina de tren bala, golpe cómico, campanilla del alma, sorber fideos, jingle corto de estación japonesa; música ligera. Golpes sincronizados al fotograma.
