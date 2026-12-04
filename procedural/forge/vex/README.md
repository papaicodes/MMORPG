# Solar do Vidraceiro

Receita original em `residence.vx.js`. O Forge carrega as cinco camadas PNG de 1560 × 1260 e oferece uma variante cerâmica. Os mestres SVG saem do mesmo build. Para gerar novamente no Windows, use Node 22.18+ e Vex no commit `4f9d9c7ad01c8d617cb58786e1ee2de55b544178`. Na pasta do Vex, execute `npm ci --omit=dev --ignore-scripts`. A partir da raiz do Forge, execute:

    node <vex>/bin/vex.js build forge/vex/residence.vx.js --out <saida> --scales 1,3

Copie as seis camadas `@3x.png` de `<saida>/sprites` para esta pasta. A exportação no visualizador rasteriza os SVGs mestres na densidade solicitada. Copie também os SVGs de cada camada. O composto 1× é usado no jogo.
