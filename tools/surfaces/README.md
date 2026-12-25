# The park's surfaces, clouds and trees

Built offline into `pool/tex/`.

- `surf.py` and `surf2.py` make the concrete, plaster, tile, coping and asphalt from filtered noise. Run them from this folder.
- `clouds.py` makes the small block of cloud the sky is drawn from (needs `numba`).
- `ezbake.py` grows the trees with ez-tree (https://github.com/dgreenheck/ez-tree, MIT) in a headless browser and packs them small.
- `texprep.py` shrinks library textures.

The bark photo is from Poly Haven (https://polyhaven.com), CC0. License notes are in `pool/tex/LICENSE.txt`.
