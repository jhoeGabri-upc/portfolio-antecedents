# Portfolio d’aprenentatge · V6

Web estàtica multipàgina en català. HTML, CSS i JavaScript natiu. Sense PHP,
Node.js ni compilació. Inclou el renderitzador Markdown Marked en local (llicència
MIT a `js/vendor/marked-LICENSE.md`).

## Afegir una activitat

1. Copia `activitats/plantilla.md` a `activitats/nova-activitat.md` i edita el text.
2. Opcionalment, puja una imatge a `assets/`.
3. Afegeix una entrada a l'array de `data/activitats.json`, separada per una coma:

```json
{
    "id": "nova-activitat",
    "title": "Títol de l'activitat",
    "heading": "Títol complet (opcional)",
    "description": "Breu descripció per a les targetes.",
    "image": "assets/nova-activitat.webp",
    "icon": "school",
    "imageAlt": "Descripció accessible de la imatge",
    "imageCaption": "Peu de foto (indica si és generada amb IA)",
    "content": "activitats/nova-activitat.md"
}
```

`id` ha de ser únic (lletres minúscules, números i guions). L'ordre del JSON
estableix la numeració i la navegació. `heading`, `image`, `imageAlt` i
`imageCaption` són opcionals; elimina els camps d'imatge si no n'hi ha.
El menú, les targetes d'inici, el catàleg i els enllaços entre activitats
s'actualitzen automàticament. No cal modificar cap HTML, CSS ni JavaScript.

El títol principal surt del JSON; comença el Markdown amb `##`. S'admeten
paràgrafs, negreta, cursiva, llistes, taules, citacions, codi i imatges.
Les rutes de les imatges del Markdown són relatives a l'arrel del portfolio,
per exemple `![Descripció](assets/foto.webp)`. L'HTML incrustat no s'executa.

## Provar en local

Des de l'arrel del projecte:

```bash
python -m http.server 8000
```

Obre http://localhost:8000/ o utilitza Live Server de VS Code. No obris
`index.html` amb `file://`: el navegador pot bloquejar les peticions fetch.

## Arquitectura

- `components/`: capçalera i peu compartits.
- `data/activitats.json`: catàleg únic.
- `activitats/`: contingut Markdown.
- `activitat.html`: plantilla de detall reutilitzable.
- `js/main.js`: components, tema i navegació.
- `js/activitats.js`: catàleg i renderització.
- `css/style.css`: estils comuns.
- `assets/`: imatges; retrat personal i il·lustracions.
