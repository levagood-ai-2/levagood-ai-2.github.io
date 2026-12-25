"""Where things are on your machine. PARK_WORK is a scratch folder. ROCKETBOX is the Assets folder of a clone of github.com/microsoft/Microsoft-Rocketbox."""
import os, platform
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
WORK = os.path.join(os.environ.get('PARK_WORK', os.path.expanduser('~/park-work')), '')
RB = os.path.join(os.environ.get('ROCKETBOX', WORK + 'Microsoft-Rocketbox/Assets'), '')
F2G = HERE + 'node_modules/fbx2gltf/bin/' + {'Darwin': 'Darwin/FBX2glTF', 'Windows': 'Windows_NT/FBX2glTF.exe'}.get(platform.system(), 'Linux/FBX2glTF')
for d in ('', 'out', 'stage', 'conv', 'anim'): os.makedirs(WORK + d, exist_ok=True)
