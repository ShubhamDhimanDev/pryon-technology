# Pryon Technologies — AI image prompts

Every prompt below is complete: copy the whole block and paste it. Export as **JPG (quality ~85)** and put each file in `public/images/` under the **exact filename** shown.

| # | File | On the site now | Size | Attach |
|---|---|---|---|---|
| 1 | `work-sessionora.jpg` | Generated photo + real screens | 4:3 · 1600×1200 | 2 screenshots |
| 2 | `work-ecommify.jpg` | Generated photo + real screen | 4:3 · 1600×1200 | 1 screenshot |
| 3 | `work-restaurant.jpg` | Generated photo + real screen (Il Mondo) | 4:3 · 1600×1200 | 1 screenshot |
| 4 | `why-team.jpg` | Generated photo | 4:3 · 1600×1200 | nothing |
| 5 | `why-detail.jpg` | Generated photo | 4:3 · 1600×1200 | nothing |
| 6 | `bento-ownership.jpg` | Generated photo | 4:3 · 1600×1200 | nothing |
| 7–9 | `flow-product-1…3.jpg` | Generated photos | 1:1 · 1200×1200 | nothing |

The flat screenshots in the stage under the main headline are separate files: `screen-sessionora.jpg`, `screen-ecommify.jpg`, `screen-il-mondo.jpg`.

Use a new chat for each image (ChatGPT image or Gemini image). Make 7–9 in **one** chat so the three match.

---

# Product mockups (Work section)

Attach the screenshots from `docs/prompts/reference/` **before** pasting, in the order listed.

**Check the screen text before using a result.** The generator garbled small text in all three first attempts (including the restaurant's phone number), so the real screenshots were laid over the screens afterwards.

## 1. `work-sessionora.jpg`

**Attach:** `sessionora-desktop.jpg`, then `sessionora-mobile.jpg`

```text
Image 1 is the content of the laptop screen. Image 2 is the content of the phone screen.

Create a real photograph (not a 3D render, not an illustration): a premium product photo for a software company's portfolio. 4:3 landscape.

SCENE
A studio desk and seamless backdrop in deep navy, close to #0B1F3A, falling darker toward the edges. Matte desk surface with fine visible texture and a faint soft reflection under the devices.

SUBJECT
A modern space-grey laptop, open, turned about 15 degrees to the left. A slim smartphone stands in front of the laptop's right-hand corner, turned slightly toward it. Nothing else on the desk.

SCREENS
Show Image 1 on the laptop and Image 2 on the phone exactly as given: same layout, colours, words, logo and spelling, fitted to each screen in correct perspective. The screens are sharp and are the brightest things in the picture. Any glare is very faint and never covers text.

CAMERA AND LIGHT
70mm lens, f/5.6, camera slightly above screen height, both screens fully in focus. One large soft key light from the upper left, a thin cool rim light along the top of the laptop lid, a soft violet glow from the screens on the desk. Real materials: brushed aluminium grain, crisp glass edges, true contact shadows.

COMPOSITION
The laptop fills about 75% of the width. Both devices fully inside the frame with breathing room. Leave the bottom 10% as empty desk.

DO NOT
Redraw, translate, blur or invent any screen content. No text outside the screens, no watermark, no added logos, no hands, people, plants, mugs, notebooks or pens, no white office background, no floating UI cards, no neon.
```

## 2. `work-ecommify.jpg`

**Attach:** `ecommify-desktop.jpg`

```text
Image 1 is the content of the laptop screen.

Create a real photograph (not a 3D render, not an illustration): a premium product photo for a software company's portfolio. 4:3 landscape.

SCENE
A studio desk and seamless backdrop in deep navy, close to #0B1F3A, falling darker toward the edges. Matte desk surface with fine visible texture.

SUBJECT
A modern space-grey laptop, open, turned about 15 degrees to the right. Beside it, to suggest an online shop: one small closed kraft-paper parcel and one matte white ceramic mug, both plain with nothing printed on them.

SCREENS
Show Image 1 on the laptop exactly as given: same layout, colours, words, logo, numbers and spelling, in correct perspective. The screen is sharp and is the brightest thing in the picture. Any glare is very faint and never covers text.

CAMERA AND LIGHT
70mm lens, f/5.6, camera slightly above screen height, screen fully in focus, parcel and mug very slightly soft. One large soft key light from the upper left, a thin cool rim light on the lid, a soft violet glow from the screen on the desk. Real materials and true contact shadows.

COMPOSITION
The laptop fills about 70% of the width, left of centre. Parcel and mug on the right, smaller than the screen. Leave the bottom 10% as empty desk.

DO NOT
Redraw, translate, blur or invent any screen content. No text outside the screen, no watermark, no added logos or labels on the parcel or mug, no hands or people, no plants, no white office background, no neon.
```

## 3. `work-restaurant.jpg`

**Attach:** `il-mondo-tablet.jpg`

```text
Image 1 is the content of the tablet screen.

Create a real photograph (not a 3D render, not an illustration): an evening scene at a restaurant table showing the restaurant's website. 4:3 landscape.

SCENE
A dark wooden table in a small Italian restaurant at night. The room behind is deeply out of focus: warm lamp bokeh, dark walls, no readable signs.

SUBJECT
A tablet in landscape on a low stand, facing the camera with a slight angle. In the near foreground, partly out of frame and soft, the edge of a wood-fired pizza on a plate. A linen napkin and one glass of red wine set back to the side.

SCREENS
Show Image 1 on the tablet exactly as given: same layout, colours, words, logo and spelling (the text is German; do not translate it), in correct perspective. The screen is sharp and clearly lit, with at most a faint reflection that never covers text.

CAMERA AND LIGHT
50mm lens, f/4, camera slightly above the table. Warm candle and lamp light from the right, gentle shadows, true wood grain and glass reflections.

COMPOSITION
The tablet fills about 65% of the width and is fully inside the frame. Food and glass never overlap the screen. Keep the bottom 10% to table only.

DO NOT
Redraw, translate, blur or invent any screen content. No text outside the screen, no watermark, no added logos, no people or hands, no menu cards with writing.
```

## If a mockup needs fixing

Zoom in and compare every word with the screenshot. Ask for one change at a time:

```text
Change only this: [describe the one change]. Keep everything else, including the screen content, exactly as it is.
```

If the screen text still comes out garbled, send this, then place the screenshot on the blank screen yourself in Photopea (free) or Photoshop with Distort / perspective:

```text
Change only the screens: make every screen a flat, even light grey with no content, keeping its shape, angle and reflections. Keep everything else exactly as it is.
```

---

# Photos and objects (nothing to attach)

## 4. `why-team.jpg` — 4:3

Large "One team" tile in Why Pryon; white text sits on the lower third. A real photo of your team is far better than a generated one.

```text
Create a real photograph, 4:3 landscape, for a technology company's website.

SCENE
A bright, minimal modern office, softly blurred in the background: white walls, clean lines, daylight.

SUBJECT
Three professionals, a mix of men and women, South Asian and international, late 20s to 40s, in smart-casual navy and white clothing with small teal accents, working together around a standing desk with a laptop. One points, one takes notes, one smiles and listens. A candid working moment; nobody looks at the camera. The laptop screen faces away from the camera.

CAMERA AND LIGHT
85mm lens, f/2.8, eye level. Soft window light with a gentle rim light. Natural skin texture, real fabric and everyday detail, no heavy retouching.

COMPOSITION
The group sits in the upper two thirds. The lower third is darker and uncluttered, because white text will be placed over it. Cool-neutral colour grade with a hint of teal.

DO NOT
No text, letters, numbers, logos, brand names or watermarks. No handshake, lightbulb or robot-hand clichés, no posed stock smiles, no distorted hands or extra fingers, no warped devices, no neon.
```

## 5. `why-detail.jpg` — 4:3

"Plain-language communication" tile.

```text
Create a real photograph, 4:3 landscape, for a technology company's website.

SCENE
A light neutral desk in soft daylight.

SUBJECT
Close-up of two people's hands sketching a simple website layout of boxes and arrows on plain white paper, one pencil pointing at a box. One person wears a navy sleeve. The edge of a deep teal notebook is visible. The paper has drawn shapes only, with no writing.

CAMERA AND LIGHT
50mm lens, f/2.8, three-quarter angle from above. Soft window light, gentle shadows, real paper texture and natural skin.

COMPOSITION
Hands and paper centred, with clear space around them so the edges can be cropped.

DO NOT
No text, letters, numbers, logos or watermarks, no faces, no screens, no distorted hands or extra fingers, no glossy plastic look, no neon.
```

## 6. `bento-ownership.jpg` — 4:3

"You own what we build" tile. The background must match the tile colour.

```text
Create a real photograph, 4:3 landscape: a premium still life.

SCENE
A seamless, flat, very light neutral background, exactly #F4F7FA, running to all four edges.

SUBJECT
Four thick matte paper cards, neatly fanned and slightly overlapping, in deep navy #0B1F3A, royal blue #0757B8, deep teal #0799A5 and white. Plain surfaces with visible paper texture and nothing printed on them.

CAMERA AND LIGHT
85mm lens, f/4, 35 degrees downward. A single soft directional light, crisp but gentle shadows.

COMPOSITION
The cards are centred and fill about 55% of the frame, with generous empty background around them.

DO NOT
No text, letters, numbers, logos or watermarks, no other objects, no hands, no gradient or vignette on the background, no glossy plastic look.
```

## 7. `flow-product-1.jpg` — 1:1

The mug in the example online store ("Journey" section).

```text
Create a real studio product photograph, square 1:1, for an online shop.

SUBJECT
One matte ceramic mug in deep navy #0B1F3A, unbranded, with the handle to the right.

SCENE
A seamless very light neutral background, #F4F7FA.

CAMERA AND LIGHT
90mm lens, f/8, camera angled 10 degrees down. One large soft key light from the upper left and one gentle contact shadow. True-to-life ceramic texture.

COMPOSITION
The mug is exactly centred and fills no more than 60% of the frame, because the edges may be cropped.

DO NOT
No text, logos or watermarks, no props, no hands, no glossy plastic look.
```

## 8. `flow-product-2.jpg` — 1:1

The tote bag. Send it in the same chat as number 7.

```text
Now the second product in the same series. Keep the background, lighting, camera angle and scale exactly the same as the previous image.

SUBJECT
One natural canvas tote bag, unbranded, standing upright with both handles up. True-to-life woven fabric texture.

COMPOSITION
Square 1:1, exactly centred, filling no more than 60% of the frame.

DO NOT
No text, logos or watermarks, no props, no hands.
```

## 9. `flow-product-3.jpg` — 1:1

The planter. Send it in the same chat as numbers 7 and 8.

```text
Now the third product in the same series. Keep the background, lighting, camera angle and scale exactly the same as the first image.

SUBJECT
One small green succulent in a plain pale stone planter, unbranded. True-to-life leaf and stone texture.

COMPOSITION
Square 1:1, exactly centred, filling no more than 60% of the frame.

DO NOT
No text, logos or watermarks, no props, no hands.
```
