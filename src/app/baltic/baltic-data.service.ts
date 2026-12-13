import { Injectable, inject, signal } from '@angular/core';
import { feature, merge } from 'topojson-client';
import { SplashService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { unpackTopo } from './unpack';

export type Nut = 'N' | 'P';
export type Comp = 'norm' | 'total' | 'water' | 'air';
export const INDS: Nut[] = ['N', 'P'];
export const COMPS: Comp[] = ['norm', 'total', 'water', 'air'];
export const BASIN_CODES = ['BOB', 'BOS', 'BAP', 'GUF', 'GUR', 'DS', 'KAT'];
export const REF = [1997, 2003];

const get = (u: string) =>
  fetch(u).then(r => {
    if (!r.ok) throw new Error(u);
    return r.json();
  });

/** Loads the static datasets and geometry, and exposes the derived input helpers. */
@Injectable({ providedIn: 'root' })
export class BalticDataService {
  private readonly splash = inject(SplashService);
  private readonly i18n = inject(I18nService);

  readonly ready = signal(false);
  // Everything below is assigned once by load(); typed loosely because it is raw JSON / GeoJSON.
  LAND: any; ATTR: any; INPUTS: any; UNIT_BASIN: Record<string, string> = {};
  GEO: any; BASINGEO: any; topo: any;
  YEARS: number[] = [];
  NY = 0;
  UNITS: Record<string, any[]> = {};
  BYID: Record<string, Map<string, any>> = {};
  OPEN_SEA = new Set<string>();

  async load(): Promise<void> {
    const t = this.i18n.t();
    this.splash.setProgress(0, t.loadingGeometry);
    const aux = Promise.all(['land', 'attr', 'inputs', 'unit-basin'].map(n => get(`assets/data/${n}.json`)));
    const P = await this.streamJson('assets/data/units.ov.pack.json', 320217);
    [this.LAND, this.ATTR, this.INPUTS, this.UNIT_BASIN] = await aux;
    this.topo = unpackTopo(P);
    this.GEO = feature(this.topo, this.topo.objects.units);
    this.BASINGEO = {
      type: 'FeatureCollection',
      features: BASIN_CODES.map(c => ({
        type: 'Feature', id: c,
        geometry: merge(this.topo, this.topo.objects.units.geometries.filter((g: any) => this.UNIT_BASIN[g.id] === c))
      }))
    };
    this.YEARS = this.INPUTS.years;
    this.NY = this.YEARS.length;
    INDS.forEach(k => {
      this.UNITS[k] = this.ATTR.units.map((u: any) => ({ id: u.id, c: u.c, b: u.b, n: u.n, os: u.os, ...u[k] }));
      this.BYID[k] = new Map(this.UNITS[k].map(u => [u.id, u]));
    });
    this.OPEN_SEA = new Set(this.ATTR.units.filter((u: any) => u.os).map((u: any) => u.id));
    this.ready.set(true);
  }

  /** Full-resolution topology, fetched after the map is up. */
  loadFull(): Promise<any> {
    return fetch('assets/data/units.pack.json').then(r => (r.ok ? r.json() : null)).then(F => (F ? unpackTopo(F) : null));
  }

  private async streamJson(url: string, fallbackSize: number): Promise<any> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url);
    const total = +(res.headers.get('Content-Length') || 0) || fallbackSize;
    const reader = res.body!.getReader();
    const chunks: Uint8Array[] = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      this.splash.setProgress(Math.min(95, (got / total) * 100));
    }
    return JSON.parse(new TextDecoder().decode(await new Blob(chunks as BlobPart[]).arrayBuffer()));
  }

  refMean(nut: string, comp: string, b: string): number {
    const s = this.INPUTS[nut][comp][b];
    let sum = 0, n = 0;
    this.YEARS.forEach((y, i) => { if (y >= REF[0] && y <= REF[1]) { sum += s[i]; n++; } });
    return sum / n;
  }
  val(nut: string, comp: string, b: string, i: number): number {
    return this.INPUTS[nut][comp][b][i];
  }
  pct(nut: string, comp: string, b: string, i: number): number {
    return (this.val(nut, comp, b, i) / this.refMean(nut, comp, b) - 1) * 100;
  }
}
