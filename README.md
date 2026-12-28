# Kofi Ghana Kloding

Website and 3D fitting room for Kofi Ghana Kloding, a clothing maker in Accra.

## What it does
- Shows Kofi's styles. "Try in 3D" opens one in the fitting room.
- The fitting room rebuilds the outfit from the customer's height, weight and tape measurements.
- "Take apart" separates the outfit into its pieces. "Sizes" shows the tape lines.
- There are four body models: man, woman, boy and girl.
- An adult customer can put their own face on the model. The scan asks for the front and both sides. The photos stay in their browser and are never uploaded. Children's faces are not scanned.
- The order goes to Kofi as a WhatsApp message. Sizes the customer did not type are marked "estimated".

## Files
| File | What it is |
| --- | --- |
| `docs/index.html` | The words and sections of the page |
| `docs/style.css` | The look. Brand colours are at the top |
| `docs/app.js` | Buttons, sizes, face and WhatsApp order. **Prices, styles and the phone number are at the top** |
| `src/studio.js` | The 3D garments |
| `docs/studio.js` | Built from `src/studio.js`. Do not edit by hand |
| `docs/images/` | Photos |

GitHub Pages publishes the `docs` folder of `main` at https://cyrusemma.github.io/kofi-ghana-kloding/

## Change something
Prices, styles and colours: edit the top of `docs/app.js`, save, push. No build needed.
3D garments: edit `src/studio.js`, then run `npm install` once and `npm run build`.

## Credits
3D drawing by [three.js](https://threejs.org) (MIT). Font: Jost (SIL Open Font License).
