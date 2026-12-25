"""Read a skinned GLB (as written by FBX2glTF) into plain numpy arrays, in world space: meters, Y up, facing +z."""
import json, struct, numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
class GLB:
    def __init__(s, path):
        b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; s.j = json.loads(b[20:20 + n]); s.b = b[20 + n + 8:]
        s.nodes = s.j['nodes']; s.parent = [-1] * len(s.nodes)
        for i, nd in enumerate(s.nodes):
            for c in nd.get('children', []): s.parent[c] = i
        s.name = [nd.get('name', '') for nd in s.nodes]; s.world = [None] * len(s.nodes)
        for i in range(len(s.nodes)): s.w(i)
    def acc(s, i):
        a = s.j['accessors'][i]; v = s.j['bufferViews'][a['bufferView']]; c = NC[a['type']]; dt = CT[a['componentType']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        st = v.get('byteStride', 0); sz = np.dtype(dt).itemsize * c
        if st and st != sz: return np.stack([np.frombuffer(s.b, dt, c, o + k * st) for k in range(a['count'])])
        return np.frombuffer(s.b, dt, a['count'] * c, o).reshape(a['count'], c)
    @staticmethod
    def trs(nd):
        if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
        M = np.eye(4); x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M[:3, :3] = quat2mat(np.array([x, y, z, w])) * np.array(nd.get('scale', [1, 1, 1])); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
    def w(s, i):
        if s.world[i] is None: M = s.trs(s.nodes[i]); s.world[i] = M if s.parent[i] < 0 else s.w(s.parent[i]) @ M
        return s.world[i]
def quat2mat(q):
    x, y, z, w = np.asarray(q, float) / np.linalg.norm(q)
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def mat2quat(R):
    R = np.asarray(R, float); t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; q = [(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4]
    else:
        i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s
    q = np.array(q); return q / np.linalg.norm(q)
def ortho(M):
    """the rotation part of a matrix with its scale taken out"""
    R = M[:3, :3].copy(); return R / np.linalg.norm(R, axis=0)
def qmul(a, b):
    ax, ay, az, aw = np.moveaxis(np.asarray(a, float), -1, 0); bx, by, bz, bw = np.moveaxis(np.asarray(b, float), -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
