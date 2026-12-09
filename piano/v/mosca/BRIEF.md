# Vídeo 106 · mosca — «Para matar una mosca, NO uses esto 🪰💥»
Formato C del estilo de referencia (ver «Más formatos» en PRODUCCION.md): apertura imperativa «Para [tarea]…», SIN «¿Sabías que».
Es el dicho «matar moscas a cañonazos» tomado al pie de la letra. Duración objetivo **20-24 s**. No muere nadie (ni los vecinos, ni la mosca).

## Guion (definitivo; voz `harry`, `tts_multi.py`)
1. `[excited] Para matar una mosca, lo más recomendable es usar la zapatilla de tu madre...`
2. `y no un tanque de sesenta y dos toneladas,`
3. `porque no cabe por la puerta, su cañón de ciento veinte milímetros dispara a mil setecientos metros por segundo... [laughs] y la mosca se aparta.`
4. `Así que lo más probable es que te quedes sin pared, sin los tres pisos de al lado...`
5. `[whispers] y con mosca.`
6. `Sígueme para más datos raros.`
Coma antes de «porque» (sin silencio: hueco 2→3 ≤ 0,1 s).

## Historia en planos (mínimo 14 planos; un plano = una idea)
- **Gancho (fotograma 0)**: macro de la mosca (grande, simpática, ojos rojos enormes, alas vibrando) posada en la pantalla de una lámpara del salón; detrás, desenfocado pero evidente, el cañón de un tanque entrando por la pared rota y apuntándola. Sin intro.
- Lo normal: la madre (rulos, bata) con la zapatilla en alto, mirada asesina; ¡ZAS! falla por poco, la mosca hace un tirabuzón. Sello verde «✓ LA ZAPATILLA».
- El hijo, harto, silba/pulsa un mando: el suelo tiembla (tazas vibrando en la mesa).
- El tanque llega por la calle del barrio (coches aparcados botando): `bigCounter` «**62** t»; pintado en el casco un nombre genérico («MATAMOSCAS 3000»).
- «No cabe por la puerta»: intenta entrar por el portal, sello rojo «NO CABE», y se lleva la pared del salón por delante (ladrillos, polvo, el cuadro torcido).
- Dentro del salón: la torreta gira, el cañón apunta a la mosca posada en la lámpara; primerísimo plano de la boca del cañón con la mosca limpiándose las patas delante. Píldoras «**120** mm» y «**1.700** m/s».
- Disparo (¡BUUUM!, fogonazo, retroceso, la madre con los rulos hacia atrás): cámara lenta del proyectil… la mosca da un pasito a un lado («¡ups!»).
- El proyectil atraviesa los tres pisos de al lado en un plano lateral en corte (casa de muñecas): vecino 1 en el sofá, vecina 2 en la bañera, vecino 3 cocinando; cada uno se agacha a tiempo y queda un agujero redondo perfecto en cada pared. Contador «PISO 1 · 2 · 3».
- Resultado: plano general del edificio con el salón abierto a la calle y tres agujeros alineados por los que se ve el cielo; sellos «SIN PARED», «SIN 3 PISOS».
- Remate «y con mosca»: silencio, la mosca se posa en la punta del cañón humeante (o en la nariz del hijo). La madre le da al hijo con la zapatilla.
- Cierre/bucle: `ctaBanner` «SÍGUEME PARA MÁS DATOS RAROS»; la mosca despega hacia la cámara y se posa en el objetivo → mismo macro del fotograma 0.

## Notas
- Tanque genérico de dibujos (verde oliva, cadenas con ruedas visibles, torreta, cañón largo con freno de boca), sin banderas ni insignias reales. Se modela con cariño y es ENORME respecto al salón.
- Interior: papel pintado de patrón, sofá, mesa camilla, lámpara de pie, tele; exterior: calle de barrio con fachadas pastel. PBR sutil con `match`.
- Personajes: madre, hijo adolescente, tres vecinos (char2 con ropa distinta), la mosca (hecha a mano: cuerpo, ojos compuestos rojos, alas translúcidas, 6 patas). Nunca quietos; expresiones claras.
- Sonido a medida: zumbido de mosca (que entra y sale), zapatillazo, motor y cadenas de tanque, derrumbe de pared, giro de torreta, cañonazo, silbido del proyectil con tres «pop» de pared, sello, zumbido final burlón. Música: bed ligero de comedia.
