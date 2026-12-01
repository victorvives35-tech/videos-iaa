"""Generate stylised 3D-render backgrounds locally on CPU (DreamShaper 8 LCM).

Usage: python -m engine.bggen            # generates every missing background in LOCATIONS
Output: build/bg/<name>.png (648x1152: 432x768 base + img2img detail pass)
"""
import os
import sys
import time

from PIL import Image

MODEL = "Lykon/dreamshaper-8-lcm"
OUT = "build/bg"
STYLE = ("stylized 3d cartoon render, blender, pixar style, smooth clean shapes, bright saturated colors, "
         "soft global illumination, game environment, detailed, empty, nobody")
NEG = ("people, person, man, woman, human, character, face, crowd, text, letters, words, watermark, logo, signature, "
       "photorealistic, realistic, blurry, lowres, deformed, ugly, noisy, jpeg artifacts, photo, realistic photo")

LOCATIONS = {
    # ---- 01 Agloe
    "office30s": "1930s cartographer office interior, wooden drafting tables covered with maps, globe, bookshelves, hanging lamps, large window with daylight, wooden floor in foreground",
    "mapdesk": "top-down view of a big vintage paper road map spread on a wooden desk, roads and rivers and forests drawn on the map, pencils, brass compass, magnifying glass",
    "printshop": "dim back room of a 1930s print shop, old printing press, stacks of paper and maps, single hanging lamp, dusty air, wooden floor in foreground",
    "crossroads": "empty dirt crossroads in the middle of rural countryside, green rolling hills, pine forest, old wooden fence, blue sky with fluffy clouds, dirt road in foreground, nothing around",
    "courtroom": "1930s american courtroom interior, wooden judge bench, flags, wood panelled walls, tall windows, warm light, wooden floor in foreground",
    "rivaloffice": "1930s corporate executive office, mahogany desk, big windows with city skyline, leather chairs, framed maps on walls, carpet floor in foreground",
    "storeext": "small wooden general store at a rural dirt crossroads, 1950s, front porch, old gas pump, countryside hills, sunny day, dirt ground in foreground",
    "storeint": "interior of a 1950s rural general store, wooden shelves full of jars and cans, wooden counter, old cash register, warm light, wooden floor in foreground",
    # ---- 02 Eiffel
    "parisstreet": "1920s Paris street with the Eiffel Tower in the background, haussmann buildings, cobblestone street, street lamps, golden sunset light, street in foreground",
    "eiffelbase": "view from the ground under the Eiffel Tower looking at the huge iron lattice structure, park, dramatic sky, paved ground in foreground",
    "cafe": "1920s parisian cafe interior, small round marble tables, bentwood chairs, big windows, brass details, warm light, tiled floor in foreground",
    "forgerdesk": "dark study room at night, desk covered with official documents, ink pots, rubber stamps, wax seals, candle light, wooden floor in foreground",
    "hotelsalon": "luxurious 1920s Paris grand hotel salon, huge crystal chandelier, gilded walls, red velvet curtains, marble floor in foreground",
    "hotelmeeting": "1920s luxury hotel meeting room, long polished table, chairs, chandeliers, tall windows, carpet floor in foreground",
    "scrapyard": "1920s scrap metal yard, piles of rusty iron beams and girders, old crane, smoke, overcast sky, dirt ground in foreground",
    "parishome": "1920s parisian bourgeois living room, patterned wallpaper, fireplace, armchairs, paintings, warm evening lamp light, wooden floor in foreground",
    "station": "1920s Paris train station platform, steam locomotive, iron and glass roof, morning light rays, platform floor in foreground",
    "traincomp": "1920s train compartment interior, red velvet seats, wood panels, window with countryside view, luggage rack, floor in foreground",
    # ---- 03 Ashtray
    "cabin": "modern airplane cabin interior, central aisle, rows of blue seats, overhead bins, oval windows, soft light, aisle floor in foreground",
    "galley": "airplane galley interior, stainless steel cabinets and trolleys, soft white light, grey floor in foreground",
    "lavatory": "tiny airplane lavatory interior, small stainless steel sink, mirror, grey plastic walls, soft light, floor in foreground",
    "skyplane": "white commercial airliner flying above fluffy clouds, blue sky, sunlight",
    "regoffice": "aviation authority office, desks with stacks of documents and binders, airplane models, posters on wall, carpet floor in foreground",
    "terminal": "airport terminal gate area, huge glass windows with airplanes outside, rows of seats, shiny floor in foreground",
    "cabin70s": "vintage 1970s airplane cabin interior, orange and brown seats, aisle, retro design, aisle floor in foreground",
    "hangar": "aircraft hangar with a big airliner under maintenance, scaffolding, toolboxes, bright lights, concrete floor in foreground",
    "engoffice": "aeronautical engineering design office, blueprints of airplanes pinned on walls, drafting tables, computers, floor in foreground",
}


def main(names=None):
    import torch
    from diffusers import StableDiffusionPipeline, LCMScheduler

    torch.set_num_threads(os.cpu_count())
    os.makedirs(OUT, exist_ok=True)
    todo = [n for n in (names or LOCATIONS) if not os.path.exists(os.path.join(OUT, n + ".png"))]
    if not todo:
        print("nothing to do")
        return
    pipe = StableDiffusionPipeline.from_pretrained(MODEL, torch_dtype=torch.float32, safety_checker=None,
                                                   requires_safety_checker=False)
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.set_progress_bar_config(disable=True)
    from diffusers import StableDiffusionImg2ImgPipeline
    i2i = StableDiffusionImg2ImgPipeline(**pipe.components)
    i2i.set_progress_bar_config(disable=True)
    for i, n in enumerate(todo):
        t0 = time.time()
        prompt = f"{STYLE}, {LOCATIONS[n]}"
        g = torch.Generator().manual_seed(1000 + i * 7)
        img = pipe(prompt=prompt, negative_prompt=NEG, width=432, height=768,
                   num_inference_steps=6, guidance_scale=2.0, generator=g).images[0]
        img = img.resize((648, 1152), Image.LANCZOS)
        img = i2i(prompt=prompt, negative_prompt=NEG, image=img, strength=0.5,
                  num_inference_steps=6, guidance_scale=2.0, generator=g).images[0]
        img.save(os.path.join(OUT, n + ".png"))
        print(f"{n} {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:] or None)
