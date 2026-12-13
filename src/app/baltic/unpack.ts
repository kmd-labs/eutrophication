// Decoders for the packed geometry files (ported from the prototype).
export function b64bytes(b: string): Uint8Array {
  const s = atob(b);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
export const u16 = (b?: string): Uint16Array => (b ? new Uint16Array(b64bytes(b).buffer) : new Uint16Array(0));
export function undelta(b: string): Uint16Array {
  const d = u16(b);
  for (let i = 2; i < d.length; i++) d[i] = (d[i] + d[i - 2]) & 0xffff;
  return d;
}
export function unpack(lens: number[][], buf: string, bbox: number[]): Float32Array[][] {
  const [L0, L1, A0, A1] = bbox;
  const xy = undelta(buf);
  let o = 0;
  return lens.map(rl =>
    rl.map(n => {
      const r = new Float32Array(n * 2);
      for (let k = 0; k < n; k++, o++) {
        r[k * 2] = L0 + ((L1 - L0) * xy[o * 2]) / 65535;
        r[k * 2 + 1] = A0 + ((A1 - A0) * xy[o * 2 + 1]) / 65535;
      }
      return r;
    })
  );
}
export function unpackTopo(P: any): any {
  const b = b64bytes(P.arcs64);
  let i = 0;
  const rd = () => {
    let n = 0, sh = 1, c: number;
    do { c = b[i++]; n += (c & 0x7f) * sh; sh *= 128; } while (c & 0x80);
    return n;
  };
  const unz = (n: number) => (n % 2 ? -(n + 1) / 2 : n / 2);
  const arcs: number[][][] = [];
  while (i < b.length) {
    const len = rd();
    const a = new Array(len);
    for (let k = 0; k < len; k++) { const x = unz(rd()), y = unz(rd()); a[k] = [x, y]; }
    arcs.push(a);
  }
  return { type: 'Topology', transform: P.transform, bbox: P.bbox, arcs, objects: P.objects };
}
