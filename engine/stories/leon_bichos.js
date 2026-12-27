// leon_bichos.js: LOS ANIMALES de «leon». const { vacas, tigre, leon } = await crear(ctx) → C.vacas[0..2], C.tigre, C.leon (nacen ocultos, ya en la escena).
// Módulos: leon_bichos_kit.js (pelaje de dos capas, piel con músculos, boca) · leon_bichos_vaca.js · leon_bichos_felino.js, sobre genio_bichos_kit.js.
//
// USO        a.root.visible = true; a.root.position/rotation/scale; a.actua(t, o) UNA vez por fotograma (con bicho(c, P, yaw, o) de la historia basta: o llega entero).
//            Todos miran a +z; en metros. Respiran, parpadean y mueven orejas y cola solos (o.calma = 1 los deja quietos). a.foco(v) pone en v el centro de la cara (para la cámara).
//            Común a los cinco:  pose, pose2 + k (0-1: mezcla de una a otra) · expr, expr2 + ke (0-1) · mira [x, y] (-1..1, ojos; +x = SU izquierda = +x del mundo si mira a cámara)
//            · cabeza [cabeceo (+ baja), giro (+ a su izquierda), ladeo] en rad, se suma · boca 0-1 (abre la mandíbula: sirve para hablar) · viento 0-1.5 · orejas [der, izq] o un número para las dos
//            · parpadeo 0-1 · manoD / manoI [x, y, z, rx, ry, rz, cx, cy, cz] (destino de esa pata, en su espacio; en las vacas rx, ry, rz doblan la muñeca, 0 = la pezuña sigue al antebrazo, y cx, cy, cz son hacia dónde va el codo) · aire 0-1 (llena el pecho) · m { músculo: cuánto } (se suma a la expresión)
//
// VACAS      0 COQUETA (blanca, un parche negro en el ojo derecho, melenita rubia a un lado, flor en la oreja, pestañas, ojos verdes; caderona, patas finas) · 1 FILÓSOFA (anciana: negra, cuernos, flequillo y cejas canas, ojeras, lomo hundido, caderas y rodillas marcadas: casi siempre rumia) · 2 DESPISTADA (ternera castaña, pelo revuelto, una oreja caída, collar de cuero con hebilla y campanilla que se balancea sola)
//   expr     nada · escucha · emocion (llora toda la cara: cejas al centro, párpado de abajo arriba con su arruga, puchero de una sola línea y barbilla encogida; charquito y reguero de agua transparente que va pegado a la mejilla) · risa · disimula (mira a otro lado) · anima (asiente, boca entreabierta) · asombro
//   pose     butaca    sentada como una señora en el teatro: y = 0 es el ASIENTO (la bala de paja, 0,45 m sobre el suelo donde apoya las pezuñas); cada una tiene su actitud: una pezuña al corazón y otra en el muslo, la mejilla apoyada en la pezuña, manos en el regazo
//            mesa      tumbada, y = 0 el suelo: el lomo queda a 0,7 y sube y baja al respirar; desde arriba se ven cabeza, orejas y manchas
//                      para dejarle algo encima: v.enLomo(obj, { x: 0, z: -0.1, yaw: 0, h: 0.004, ancho: 0.1 }) DESPUÉS de actua (lo tumba según la curva del lomo; obj con la base en y 0) · v.altoLomo(x, z) da la altura en su espacio
//            valla     de pie, el cuello por encima de una valla de 1,0 como mucho, 0,85 por delante de su origen · pie  a cuatro patas (para el prado)
//            ventana   SOLO cabeza y cuello (no se dibuja el cuerpo: es la barata): y = 0 es el ALFÉIZAR
//   extra    si 0-1 (dice que sí con el cabeceo de la vaquita de juguete; ritmo = rad/s, 11) · no 0-1 · rumia 0-1 (masca = velocidad) · lagrima 0-1 (primero el charquito, luego el reguero) · m: { puchero: 0-1 } · soloCabeza (oculta el cuerpo en cualquier pose)
//            ola 0-1: orejas arriba y cuello estirado; la reacción en ola se hace dándole a cada una su k con 0,12 s de retraso: ola: pulso(t - 0.12 * i)
//            papel que se amolda al lomo (pose 'mesa'): v.cubreLomo(malla, { x: 0, z: -0.1, yaw: 0, h: 0.004 }) DESPUÉS de actua; malla = PlaneGeometry tumbado (rotateX(-PI / 2)) con divisiones (16 × 12), hija de la escena o de v.root
//            m (músculos, 0-1): pomulo (la mejilla empuja el ojo desde abajo) · puchero · risa · pena · alza · dentro · fuera · ceño …
//            Tamaño: a escala 1, sentada mide 1,54-1,65 sobre el asiento, 0,7-0,8 de ancho y las rodillas salen 0,6 hacia delante; a cuatro patas, 1,7-1,8 de alto y 1,65-1,85 de largo; en 'ventana', 0,75-0,86 sobre el alféizar y 0,65 de ancho.
//
// TIGRE      de zoo, pesado, SENTADO sobre los cuartos traseros (y = 0 es el tablero del taburete; huella 0,9 × 0,9; 1,75 de alto; la cara a 1,38). Nada al cuello, sin ropa, nunca a dos patas.
//   expr     tenor (digno; la de base) · aire (toma aire) · rugido · susto · satisfecho · nada     El rugido se aguanta: expr 'aire' → expr2 'rugido', ke 0→1 en 0,12 s, y quieto
//   pose     sentado · zarpa (levanta despacio la derecha pidiendo paso: pose 'sentado', pose2 'zarpa', k 0→1; en el plano de la cabina basta con encuadrar la zarpa)
//
// LEON       viejo, flaco, arena pálido, melena pajiza y rala, legañas, perilla. SENTADO (y = 0 el tablero; huella 0,7 × 0,85; 1,46 de alto; la cara a 1,06)
//   expr     cansado (base) · dormido · bostezo · rugido · susto · envidia (de reojo: gira la cabeza o la mirada hacia el tigre) · lee (por encima de las gafas) · nada
//            el bostezo que acaba en rugido: expr 'dormido' → 'bostezo' → 'rugido' con ke
//   pose     sentado · dormido (la cabeza cae) · coge (alarga la zarpa IZQUIERDA, +x) · pone (se la lleva a la cara)
//   gafas    leon.lleva(obj, 'zarpaI') · leon.lleva(obj, 'cara') · leon.lleva(null) las suelta. obj = unas gafas con el origen en el puente, cristales a +z y patillas a -z (las de C.cubo o utiles.gafas())
//            'cara': no se ve obj sino unas a su medida (aros apoyados en el hocico, patillas pegadas a la sien) que copian solas el color y la forma de los cristales de obj; { c color, al alto/ancho, n 2 redondas .. 3 cuadradas } manda; { propias: false } pone obj tal cual con { d, r, s }
//            'zarpaI' sin d ni r: los dedos se cierran solos sobre el aro (con d o r propios, pide el cierre en actua: agarra 0-1); con { d: [x, y, z], r: [..], s } se ajusta a mano. En 'coge' → 'pone', pasa de 'zarpaI' a 'cara' cuando k ≈ 0,7: la zarpa está en la sien, no tapa la cara
//   Los dos: m: { frunce: 0-1 } baja la ceja entera sobre el ojo (enfado, esfuerzo) · agarra 0-1 cierra los dedos de las dos manos · cola 0-1 (cuánto la mueve) · suelo (altura a la que cae la cola por debajo del asiento, -0,42 si está en un taburete)
//
// COSTE      crear: ~3 s los cinco con la máquina libre (vacas 1,8, felinos 1,2) · por fotograma a 1080x1920: ~0,25 s cada uno, la vaca en ventana 0,11 · vaca 263.000-290.000 triángulos (cabeza sola en 'ventana', menos de la mitad), tigre 347.000, león 350.000 · 35-50 dibujos cada uno. Oculto no cuesta nada: no llames a actua si no sale.
import * as THREE from 'three';
import { piel, tintas, pieza, tube, TAU } from './leon_bichos_kit.js';
import { vacas } from './leon_bichos_vaca.js';
import { Tigre, Leon } from './leon_bichos_felino.js';
// o.solo: ['vacas', 'tigre', 'leon'] hace solo esos
export async function crear(ctx, o = {}) { const quiere = (n) => !o.solo || o.solo.includes(n), R = {}, pon = (c) => { ctx.scene.add(c.root); c.root.visible = false; if (ctx.actor) ctx.actor(c.root); return c; };
  if (quiere('vacas')) R.vacas = vacas().map(pon); if (quiere('tigre')) R.tigre = pon(new Tigre()); if (quiere('leon')) R.leon = pon(new Leon()); return R; }
// ================================================================ props
const { sin, cos, PI, abs } = Math;
const hacer = () => {
  const mat = piel({ shade: [0.58, 0.46, 0.5], spec: [0.95, 0.35] }), liso = piel({ shade: [0.6, 0.48, 0.5] }), ink = tintas('#8a8078', { k: 0.9 }), malla = (th, f) => { const g = new THREE.Group(); g.add(pieza(mat, ink, f)); return g; };
  return {
    // thin round glasses of a grown man: origin in the bridge, the glasses look to +z, the arms go to -z
    gafas: (c = '#3a3230') => { const G = new THREE.Group(), R = 0.05, X = 0.066; G.add(pieza(mat, ink, (b) => { for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; P.push([s * X + R * 1.06 * cos(a), -0.004 + R * 0.94 * sin(a), 0]); } b.add(tube(P, () => 0.0042, { n: 34, m: 7 }), c, { th: 0.004 }); b.add(tube([[s * (X + R * 1.04), 0.012, 0], [s * (X + R * 1.2), 0.014, -0.012], [s * (X + R * 1.3), 0.012, -0.09], [s * (X + R * 1.28), -0.004, -0.17]], (u) => 0.0038 - 0.0008 * u, { n: 14, m: 6, round: true }), c, { th: 0.004 }); } b.add(tube([[-0.0145, 0.006, 0], [-0.006, 0.016, 0.003], [0.006, 0.016, 0.003], [0.0145, 0.006, 0]], () => 0.004, { n: 10, m: 6 }), c, { th: 0.004 }); }));
      for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 28), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); v.scale.set(1.06, 0.94, 1); v.position.set(s * X, -0.004, 0); v.userData.noFocus = true; G.add(v); const br = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.062), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false })); br.position.set(s * X - 0.014, 0.006, 0.0008); br.rotation.z = -0.55; G.add(br); } return G; },
  };
};
let UT = null; export const utiles = { gafas: (c) => (UT ||= hacer()).gafas(c) };
