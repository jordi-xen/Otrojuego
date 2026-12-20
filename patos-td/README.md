# Patos en Guardia 🦆

Juego de defensa de torres: las plagas del estanque avanzan por el camino para robar los huevos del nido, y tú colocas patos que las frenan. Aguanta 40 rondas para ganar y luego sigue en modo libre.

Abre `index.html` en el navegador. No hace falta instalar nada.

## Patos

| Pato | Coste | Qué hace |
| --- | --- | --- |
| Patito Lanzapan | 200 | Lanza pan duro. Barato y fiable |
| Pato Ninja | 380 | Lanza plumas rápidas y ve a los camuflados |
| Pato Bombardero | 550 | Lanza huevos explosivos y rompe caparazones |
| Pato Escarcha | 450 | Congela a los enemigos cercanos |
| Pato Mago | 500 | Lanza orbes, rayos encadenados y bolas de fuego |
| Panadería Pato | 1000 | No ataca: genera monedas en cada ronda |
| Pato Tirachinas | 400 | Alcance infinito |
| Pato Capitán | 600 | Barco que solo se coloca en el agua |

Cada pato tiene **2 rutas de 3 mejoras**, pero solo una ruta puede pasar del nivel 1. Algunas mejoras finales dan una **habilidad activa**, que se lanza con el botón que aparece sobre el mapa.

## Plagas

Al golpearla, cada plaga se divide en otra más débil: gotita ← burbuja ← medusa ← mosquito. El lodo gordo se parte en dos burbujas. Los **caracoles acorazados** solo reciben daño de explosiones, magia o mejoras especiales. Las plagas **camufladas** solo las atacan los patos que detectan camuflaje. Hay dos jefes: el **Rey Sapo**, a partir de la ronda 20, y la **Gran Garza**, en la ronda 40.

## Controles

- **1-8**: elegir un pato. **Clic** para colocarlo (con Mayús pulsado colocas varios seguidos). **Clic derecho** o **Esc** para cancelar.
- **Clic sobre un pato** colocado: mejorarlo, cambiar a quién apunta o venderlo. **Z / X**: mejorar la ruta 1 / 2.
- **Espacio**: empezar ronda · **F**: velocidad 1×/2×/3× · **P**: pausa · **Auto**: encadenar rondas.

## Archivos

- `data.js`: enemigos, mapas, dificultades, patos y mejoras. Para equilibrar el juego, se edita aquí.
- `game.js`: motor y dibujo del juego.
- `menu.js`: fondo animado del menú (estanque y mini batalla).
- `ui.js`: pantallas, tienda, panel de mejoras, banners y controles.
- `style.css`: estilos. Todo se dibuja en un lienzo fijo de 1280×720 que se escala a la ventana, así que nunca hay scroll.

El botón verde redondo empieza la ronda y, mientras se juega, cambia la velocidad (1× → 2× → 3×). Los patos también se pueden arrastrar desde la tienda al mapa.
