import { ARCH } from "@/lib/world/palette";
import { Ball, Box, Cone, Cyl } from "../core/primitives";
import { Bench } from "../props/Props";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";

/** Octagonal reading pavilion with bookshelves (THE LIBRARY). */
const R = 1.75;
const BASE = 0.3;
const COL_H = 1.85;
const BOOK_COLORS = ["#c98a76", "#86b3a9", "#e8c785", "#8597ab", "#d9a5b5", "#a7c48a", "#f2ede2"];

function Shelf({ angle }: { angle: number }) {
  const r = R - 0.42;
  const books: { x: number; y: number; h: number; c: string }[] = [];
  let k = Math.round(angle * 1000);
  for (const y of [0.16, 0.56]) {
    let x = -0.42;
    while (x < 0.42) {
      k = (k * 9301 + 49297) % 233280;
      const r1 = k / 233280;
      const w = 0.06 + r1 * 0.04;
      books.push({ x: x + w / 2, y, h: 0.28 + r1 * 0.1, c: BOOK_COLORS[Math.floor(r1 * 97) % BOOK_COLORS.length] });
      x += w + 0.01;
    }
  }
  return (
    <group rotation={[0, angle, 0]}>
      <group position={[0, BASE, -r]}>
        <Box size={[1.0, 0.98, 0.32]} position={[0, 0.49, -0.04]} color={ARCH.wood} />
        {books.map((b, i) => (
          <Box key={i} size={[0.07, b.h, 0.24]} position={[b.x, b.y + b.h / 2 + 0.02, 0.04]} color={b.c} cast={false} />
        ))}
        {[0.15, 0.55, 0.96].map((y) => (
          <Box key={y} size={[0.98, 0.04, 0.32]} position={[0, y, 0]} color={ARCH.woodDeep} cast={false} />
        ))}
      </group>
    </group>
  );
}

export function ReadingPavilion() {
  const cols = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * Math.PI * 2);
  return (
    <group>
      <Cyl rt={R + 0.25} rb={R + 0.35} h={BASE} seg={8} position={[0, BASE / 2, 0]} rotation={[0, Math.PI / 8, 0]} color={ARCH.plinth} />
      <Box size={[1.1, 0.15, 0.5]} position={[0, 0.075, R + 0.45]} color={ARCH.plinthDark} />
      {cols.map((a) => (
        <group key={a} position={[Math.sin(a) * R, BASE, Math.cos(a) * R]}>
          <Cyl rt={0.08} rb={0.1} h={COL_H} seg={6} position={[0, COL_H / 2, 0]} color={ARCH.cream} />
          <Box size={[0.22, 0.1, 0.22]} position={[0, 0.05, 0]} color={ARCH.white} />
          <Box size={[0.22, 0.1, 0.22]} position={[0, COL_H - 0.05, 0]} color={ARCH.white} />
        </group>
      ))}
      <Cyl rt={R + 0.18} h={0.2} seg={8} position={[0, BASE + COL_H + 0.1, 0]} rotation={[0, Math.PI / 8, 0]} color={ARCH.white} />
      <Cone r={R + 0.55} h={1.35} seg={8} position={[0, BASE + COL_H + 0.87, 0]} rotation={[0, Math.PI / 8, 0]} color={ARCH.roofSlate} />
      <Cone r={R + 0.5} h={1.33} seg={8} position={[0, BASE + COL_H + 0.93, 0]} rotation={[0, Math.PI / 8, 0]} material={SEASONAL_MATS.snow} cast={false} />
      <Cyl rt={0.12} rb={0.18} h={0.25} seg={8} position={[0, BASE + COL_H + 1.6, 0]} color={ARCH.white} />
      <Ball r={0.1} ws={6} hs={4} position={[0, BASE + COL_H + 1.8, 0]} color={ARCH.lantern} />

      {/* shelves around the back half, table + chairs in the middle */}
      {[Math.PI, Math.PI * 0.72, Math.PI * 1.28].map((a) => (
        <Shelf key={a} angle={a} />
      ))}
      <group position={[0, BASE, 0.1]}>
        <Cyl rt={0.42} h={0.05} seg={10} position={[0, 0.62, 0]} color={ARCH.wood} />
        <Cyl rt={0.05} h={0.6} seg={6} position={[0, 0.3, 0]} color={ARCH.woodDark} />
        <Box size={[0.22, 0.06, 0.16]} position={[0.1, 0.68, 0.05]} rotation={[0, 0.4, 0]} color="#d9a5b5" />
        <Box size={[0.2, 0.05, 0.15]} position={[0.1, 0.73, 0.05]} rotation={[0, 0.1, 0]} color="#86b3a9" />
        {[-0.62, 0.62].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Box size={[0.34, 0.06, 0.34]} position={[0, 0.4, 0]} color={ARCH.sage} />
            <Box size={[0.34, 0.4, 0.06]} position={[x > 0 ? 0 : 0, 0.6, -0.15]} rotation={[0, 0, 0]} color={ARCH.sage} />
            <Box size={[0.3, 0.4, 0.3]} position={[0, 0.2, 0]} color={ARCH.woodDark} />
          </group>
        ))}
      </group>
      <Bench position={[1.4, 0, 2.35]} rotation={0.45} />
    </group>
  );
}
