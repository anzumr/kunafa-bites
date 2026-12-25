# Food photos

The pictures in `src/assets/food/` are cut out of the truck's own photos and menu artwork, so they can sit on the painted colours the way they do on the truck's board. The originals are not in this repository.

To add one, crop it to `WORK/crop/name.png`, then:

1. `python enlarge.py WORK MODELS name`, only if it is smaller than about 500 pixels. Uses `ncnn` and the `realesrgan-x4plus` model (unzip the `realesrgan-ncnn-py` package to get `MODELS`).
2. `node cut.mjs WORK name`. Uses `@imgly/background-removal-node`.
3. Add the name to `ON_WHITE` or `ON_PURPLE` in `finish.py` and run `python finish.py WORK` (needs `opencv-python-headless`, `numpy`, `pillow`). If lettering overlaps the food, draw an outline in `OUTLINE`.

Then use the name as `pic` in `src/config/menu.ts`. The enlarger sharpens what is there and can invent fine texture, so prefer a bigger original when the owner has one. Enlarged: everything from the menu artwork (kunafa roll, baklava, swiss roll, tres leches, Fantastic Four, Pistachio Lovers, the three platters), the size chart, the rice pudding and the sweets from the six-photo sheet.
