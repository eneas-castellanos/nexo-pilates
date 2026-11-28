# -*- coding: utf-8 -*-
"""Mide el trapecio del letrero: eje principal, recorta la cola delgada
del marco y devuelve las cuatro esquinas en coordenadas de la imagen."""
from collections import deque
import math, sys

W, H, OY = 900, 650, 700


def medir(raw):
    d = open(raw, "rb").read()
    m = bytearray(W * H)
    for y in range(H):
        base = y * W * 3
        for x in range(W):
            i = base + x * 3
            r, g, b = d[i], d[i + 1], d[i + 2]
            if r < 150 and b > g + 6 and r > g and 40 < r < 150:
                m[y * W + x] = 1
    visto = bytearray(W * H); mejor = []
    for y0 in range(H):
        for x0 in range(W):
            p0 = y0 * W + x0
            if m[p0] and not visto[p0]:
                q = deque([p0]); visto[p0] = 1; comp = []
                while q:
                    p = q.popleft(); comp.append(p)
                    x, y = p % W, p // W
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < W and 0 <= ny < H:
                            q2 = ny * W + nx
                            if m[q2] and not visto[q2]:
                                visto[q2] = 1; q.append(q2)
                if len(comp) > len(mejor): mejor = comp
    pts = [(p % W, p // W) for p in mejor]
    n = len(pts)
    mx = sum(p[0] for p in pts) / n; my = sum(p[1] for p in pts) / n
    sxx = sum((p[0] - mx) ** 2 for p in pts) / n
    syy = sum((p[1] - my) ** 2 for p in pts) / n
    sxy = sum((p[0] - mx) * (p[1] - my) for p in pts) / n
    th = 0.5 * math.atan2(2 * sxy, sxx - syy)
    ux, uy = math.cos(th), math.sin(th)
    vx, vy = -uy, ux
    proj = [((p[0] - mx) * ux + (p[1] - my) * uy,
             (p[0] - mx) * vx + (p[1] - my) * vy) for p in pts]

    # perfil de grosor en 60 rebanadas; la cola delgada es el marco, no la cara
    a = min(p[0] for p in proj); b = max(p[0] for p in proj)
    nb = 60; paso = (b - a) / nb
    gr = []
    for k in range(nb):
        s0, s1 = a + k * paso, a + (k + 1) * paso
        sl = [p[1] for p in proj if s0 <= p[0] < s1]
        gr.append((max(sl) - min(sl)) if sl else 0)
    tope = max(gr); corte = tope * 0.45
    ini = next(k for k in range(nb) if gr[k] >= corte)
    fin = nb - 1 - next(k for k in range(nb) if gr[nb - 1 - k] >= corte)
    s0, s1 = a + ini * paso, a + (fin + 1) * paso

    def borde(x0, x1):
        sl = [p[1] for p in proj if x0 <= p[0] <= x1]
        return min(sl), max(sl)
    L = s1 - s0
    t0min, t0max = borde(s0, s0 + 0.12 * L)
    t1min, t1max = borde(s1 - 0.12 * L, s1)

    def atras(s, t):
        return (mx + s * ux + t * vx, my + s * uy + t * vy + OY)
    esq = dict(TL=atras(s0, t0min), TR=atras(s1, t1min),
               BR=atras(s1, t1max), BL=atras(s0, t0max))
    return th, esq


if __name__ == "__main__":
    th, e = medir(sys.argv[1])
    print("angulo %.2f" % math.degrees(th))
    for k in ("TL", "TR", "BR", "BL"):
        print(k, "(%d, %d)" % (round(e[k][0]), round(e[k][1])))
