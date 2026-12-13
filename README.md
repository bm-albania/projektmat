# Funksioni dhe grafiku i tij

Website edukativ interaktiv për matematikën. Faqja nuk ka vetëm teori: nxënësi sheh si lind grafiku, e lëviz me dorë dhe kontrollon vetë përgjigjet e ushtrimeve.

## Si hapet

Nuk ka nevojë për instalim. Hape skedarin `index.html` në çdo shfletues modern (Chrome, Edge, Firefox, Safari). Faqja punon edhe pa internet; me internet ngarkohen vetëm shkronjat (fonts).

Për ta publikuar online mjafton të ngarkohet i gjithë dosja në GitHub Pages, Netlify ose çdo hosting statik.

## Përmbajtja

| Kapitulli | Çfarë përmban |
|---|---|
| Kreu | Animacion ku grafiku vizatohet pikë pas pike për 6 funksione |
| 1. Teoria | Përkufizimi, D(f) dhe E(f), **makina e funksionit** (animacion), **diagrami me shigjeta** interaktiv (a është funksion?), mënyrat e dhënies, **testi i vijës vertikale**, rregullat për bashkësinë e përcaktimit |
| 2. Vetitë | Eksplorues: zerot, pikëprerja me Oy, shenja, monotonia, ekstremumet, çiftësia, të theksuara në grafik; animacion pasqyrimi ndaj Oy dhe O; pranon edhe funksionin e nxënësit |
| 3. Llojet | 9 familje funksionesh (lineare, kuadratike, fuqi, modul, rrënjë, hiperbolë, eksponenciale, logaritmike, sinusoidale) me rrëshqitës parametrash dhe butona “Animo” |
| 4. Transformimet | `g(x) = a·f(x − h) + k` dhe pasqyrime, me animacion hap pas hapi + 6 karta rregullash me grafikë |
| 5. Laboratori | Deri në 3 funksione njëkohësisht, zmadhim/lëvizje, leximi i koordinatave, pikëprerjet, tabela e vlerave |
| 6. Shembuj | 7 shembuj të zgjidhur hap pas hapi; grafiku plotësohet me çdo hap |
| 7. Ushtrime | 25 ushtrime në 3 nivele (lehtë, mesatar, vështirë) me kontroll, ndihmë dhe zgjidhje; progresi ruhet në shfletues; gjenerator ushtrimesh të rastësishme pa fund |
| Formulat | Përmbledhje e formulave dhe rregullave kryesore |

## Struktura e skedarëve

```
index.html        faqja dhe teksti teorik
css/style.css     dizajni (temë e çelët dhe e errët, i përshtatshëm për celular)
js/core.js        analizuesi i shprehjeve, analiza numerike, motori i grafikëve (canvas)
js/theory.js      kreu, makina, diagrami me shigjeta, testi i vijës vertikale
js/explore.js     vetitë, llojet, transformimet, laboratori
js/examples.js    shembujt hap pas hapi
js/exercises.js   ushtrimet, kontrolli i përgjigjeve dhe gjeneratori
```

Nuk përdoret asnjë librari e jashtme: grafikët vizatohen me HTML canvas dhe formulat e shkruara nga nxënësi (p.sh. `x^2 - 4x + 3`, `sqrt(x)`, `|x|`, `2^x`) analizohen nga një analizues i vogël në `js/core.js`.
