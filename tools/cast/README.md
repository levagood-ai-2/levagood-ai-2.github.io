# How the park's cast is made

The people and the dogs in the 3D park (`pool/cast/`) are built offline by the scripts in this folder and loaded by `pool/park-cast.js`.

The bodies, faces, face shapes and motion clips come from the Microsoft Rocketbox library
(https://github.com/microsoft/Microsoft-Rocketbox), released under the MIT license. The license text is in `pool/cast/LICENSE.txt`
and has to stay with the files. Everything painted on them, and the long hair on Em, Mel, Yenny and Grandma, is made here.

What each script does:

- `people.py` reads the library, puts heads on bodies, fits the collar, sizes the whole person, hangs the hair on its own bones.
- `comb.py` combs hair: a part down the middle, every lock laid on the head and let fall over the shoulders, plus the strand textures.
- `recipes.py` and `paint.py` repaint skin, eyes, brows and clothes.
- `build.py` is the cast list. Who wears what, how long the hair is, what color the eyes are: it is all in there, one block per person.
- `suits_build.py` dresses everybody for the pool: plain bodies in a neutral suit, plus the two rangers. The styles, patterns and colors are drawn in the game by `pool/park-suits.js`.
- `leva_parts.py` adds leva's belt, tape and name patch.
- `clips.py` turns the library's motion capture into the park's small set of clips.
- `pack.py` and `lod.mjs` make the light far-away copies and write the files the site loads.

To rebuild: `pip install numpy scipy pillow opencv-python`, `npm install meshoptimizer fbx2gltf` in this folder, clone Rocketbox, then

    export ROCKETBOX=/path/to/Microsoft-Rocketbox/Assets PARK_WORK=~/park-work
    python3 build.py && python3 suits_build.py && python3 leva_parts.py && python3 clips.py && python3 pack.py
    cp $PARK_WORK/out/* ../../pool/cast/

To change one person, name them: `python3 build.py mel`, then `pack.py` and the copy. (If you rebuild `leva`, run `leva_parts.py` after.)
