"""Create the atlas point set from two public, pinned HumanVector files. No dependencies."""
from argparse import ArgumentParser
import base64
import hashlib
import json
import math
from pathlib import Path
import random
import struct
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
REV = "5b47904a074d9a8b7e246163dbb3ee22e820cf2a"
SOURCE = "https://raw.githubusercontent.com/jim4226/jim4226.github.io/" + REV + "/"
MESH = "public/models/ct-whole-body.glb"
STATS = "app/data/ctBodyAssociations.json"
HASH = {MESH:"7d2256ca7e7fd0f14492e76c064312cd0da819258d53c0d9ec4a808dd32ccde9",
        STATS:"02f8dcc7d35fa13d4a0b9f75c9804a5b080717f20e8c11cd9551135297b114b7"}


def source(path, folder):
    if folder:
        binary = (folder / Path(path).name).read_bytes()
    else:
        with urlopen(SOURCE + path, timeout=40) as response:
            binary = response.read()
    if hashlib.sha256(binary).hexdigest() != HASH[path]:
        raise ValueError(f'Unexpected input at {path}')
    return binary


def triangles(data):
    """Decode the uncompressed triangle lists in this specific, checksummed glTF file."""
    header_size = struct.unpack_from('<I', data, 12)[0]
    meta = json.loads(data[20:20+header_size])
    raw = memoryview(data)[28+header_size:]
    if any('matrix' in n or 'scale' in n or 'rotation' in n or 'translation' in n for n in meta['nodes']):
        raise ValueError('Expected mesh vertices in world coordinates')

    def view(id_, form):
        attr = meta['accessors'][id_]
        block = meta['bufferViews'][attr['bufferView']]
        start = block.get('byteOffset',0) + attr.get('byteOffset',0)
        stop = start + attr['count']*struct.calcsize(form)
        return list(struct.iter_unpack(form,raw[start:stop]))

    for mesh in meta['meshes']:
        part, = mesh['primitives']
        vertices = view(part['attributes']['POSITION'],'<3f')
        ids = [x for x, in view(part['indices'],'<I')]
        tris = []
        for j in range(0,len(ids),3):
            a,b,c = [vertices[x] for x in ids[j:j+3]]
            x,y,z = [i-k for i,k in zip(b,a)]
            u,v,w = [i-k for i,k in zip(c,a)]
            area = math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2
            if area: tris.append((a,b,c,area))
        yield mesh['name'],tris


def render(folder):
    rng = random.Random(4226)
    stats=json.loads(source(STATS,folder))
    samples=bytearray()
    entries=[]
    for name,faces in triangles(source(MESH,folder)):
        record=stats['structures'][name]
        weights=[t[3] for t in faces]
        count=round(95+0.038*sum(weights))
        # The floor on point count preserves tiny structures. Dot density is not a statistic.
        for a,b,c,_ in rng.choices(faces,weights=weights,k=count):
            r,s=rng.random(),rng.random()
            if r+s>1:
                r,s=1-r,1-s
            x,y,z=[round((i+(j-i)*r+(k-i)*s)*4) for i,j,k in zip(a,b,c)]
            samples.extend(struct.pack('<3H',x,y,z))
        entries.append([name,record['group'],count])
    if len(entries)!=115 or len(stats['groups'])!=36:
        raise ValueError("Unexpected structure count")
    obj={'labels':entries, 'groups':{g['group']:[g['layer'],g['rho']] for g in stats['groups']},
         'points':base64.b64encode(samples).decode('ascii')}
    return '// HumanVector, CT s1045. CC BY 4.0. Attribution in research/atlas/README.md.\nwindow.ATLAS='+json.dumps(obj,separators=(',',':'))+';\n'


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,help='Optional folder with both original files')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    result=render(args.data)
    out=ROOT/'docs/atlas/scan.js'
    if args.check:
        if out.read_text(encoding='utf8')!=result:
            raise SystemExit("Generated scan differs")
    else:
        out.parent.mkdir(parents=True,exist_ok=True)
        out.write_bytes(result.encode('utf8'))
    print(f'Verified {len(result):,} characters of geometry and group statistics.')
