import { Circle, Group, Layer, Line, Rect, Text } from "react-konva";

import type { PlanFixtureDescriptor, PlanScene } from "./plan-scene.ts";

export function OverlayLayer({ scene }: { scene: PlanScene }) {
  return (
    <Layer listening={false}>
      {scene.fixtures.map((fixture) => (
        <Group key={fixture.id}>
          <FixtureSymbol kind={fixture.kind} position={fixture.position} />
          <Text
            x={fixture.position.x + 0.11}
            y={fixture.position.z - 0.05 + (fixture.kind === "floor-heating-panel" ? 0.095 : 0)}
            text={fixture.label}
            fontFamily="Arial"
            fontSize={0.075}
            fill="#725039"
          />
        </Group>
      ))}
      {scene.dimensions.map((dimension) => {
        const middle = {
          x: (dimension.start.x + dimension.end.x) / 2,
          z: (dimension.start.z + dimension.end.z) / 2,
        };
        return (
          <Group key={dimension.id}>
            <Line
              points={[dimension.wallStart.x, dimension.wallStart.z, dimension.start.x, dimension.start.z]}
              stroke="#305d62"
              strokeWidth={0.012}
            />
            <Line
              points={[dimension.wallEnd.x, dimension.wallEnd.z, dimension.end.x, dimension.end.z]}
              stroke="#305d62"
              strokeWidth={0.012}
            />
            <Line
              points={[dimension.start.x, dimension.start.z, dimension.end.x, dimension.end.z]}
              stroke="#244b50"
              strokeWidth={0.018}
            />
            <Group x={middle.x} y={middle.z} rotation={dimension.rotation}>
              <Line points={[0, -0.055, 0, 0.055]} stroke="#244b50" strokeWidth={0.018} x={-Math.hypot(dimension.end.x - dimension.start.x, dimension.end.z - dimension.start.z) / 2} />
              <Line points={[0, -0.055, 0, 0.055]} stroke="#244b50" strokeWidth={0.018} x={Math.hypot(dimension.end.x - dimension.start.x, dimension.end.z - dimension.start.z) / 2} />
              <Rect x={-0.285} y={-0.095} width={0.57} height={0.19} cornerRadius={0.045} fill="#fffdf8" stroke="#305d62" strokeWidth={0.01} opacity={0.96} />
              <Text
                x={-0.285}
                y={-0.057}
                width={0.57}
                align="center"
                text={dimension.label}
                fontFamily="Arial"
                fontStyle="bold"
                fontSize={0.09}
                fill="#183e43"
              />
            </Group>
          </Group>
        );
      })}
      {scene.guides.map((guide) => (
        <Line
          key={guide.id}
          points={guide.axis === "x"
            ? [guide.value, scene.bounds.minZ, guide.value, scene.bounds.maxZ]
            : [scene.bounds.minX, guide.value, scene.bounds.maxX, guide.value]}
          stroke="#2b7783"
          strokeWidth={0.018}
          dash={[0.06, 0.04]}
        />
      ))}
    </Layer>
  );
}

/** Schematic electrical functions at the measured plan positions. */
function FixtureSymbol({ kind, position }: Pick<PlanFixtureDescriptor, "kind" | "position">) {
  const stroke = "#91623f";
  const fill = "#fffdf9";
  let symbol;
  // A marker identifies the function/group; the label retains any known count.
  if (kind === "switch") {
    symbol = <>
      <Circle radius={0.045} fill={fill} stroke={stroke} strokeWidth={0.016} />
      <Line points={[-0.032, 0.032, -0.085, 0.085]} stroke={stroke} strokeWidth={0.016} />
    </>;
  } else if (kind === "outlet") {
    symbol = <>
      <Line points={[-0.065, -0.035, -0.055, 0.045, 0.055, 0.045, 0.065, -0.035]} bezier stroke={stroke} strokeWidth={0.016} />
      <Line points={[-0.07, 0.025, 0.07, 0.025]} stroke={stroke} strokeWidth={0.016} />
      <Line points={[0, 0.025, 0, 0.085]} stroke={stroke} strokeWidth={0.016} />
    </>;
  } else if (kind === "distribution-panel") {
    // The E/FBH units share an x/z axis. Stack only their glyphs around it.
    symbol = <>
      <Line points={[0, 0, 0, -0.03]} stroke={stroke} strokeWidth={0.012} />
      <Rect x={-0.09} y={-0.09} width={0.18} height={0.06} fill={fill} stroke={stroke} strokeWidth={0.012} />
      <Line points={[-0.07, -0.075, 0.07, -0.045]} stroke={stroke} strokeWidth={0.012} />
    </>;
  } else if (kind === "floor-heating-panel") {
    symbol = <>
      <Line points={[0, 0, 0, 0.03]} stroke={stroke} strokeWidth={0.012} />
      <Rect x={-0.09} y={0.03} width={0.18} height={0.06} fill={fill} stroke={stroke} strokeWidth={0.012} />
      <Line points={[-0.07, 0.045, -0.035, 0.075, 0, 0.045, 0.035, 0.075, 0.07, 0.045]} tension={0.4} stroke={stroke} strokeWidth={0.012} />
    </>;
  } else if (kind === "intercom") {
    symbol = <>
      <Rect x={-0.09} y={-0.085} width={0.18} height={0.17} fill={fill} stroke={stroke} strokeWidth={0.014} />
      <Rect x={-0.067} y={-0.055} width={0.09} height={0.11} stroke={stroke} strokeWidth={0.012} />
      <Line points={[0.044, -0.06, 0.062, -0.06, 0.062, 0.06, 0.044, 0.06]} stroke={stroke} strokeWidth={0.018} lineCap="round" lineJoin="round" />
    </>;
  } else if (kind === "cooker-connection") {
    symbol = <Rect x={-0.065} y={-0.065} width={0.13} height={0.13} fill={fill} stroke={stroke} strokeWidth={0.018} />;
  } else if (kind === "thermostat") {
    symbol = <>
      <Rect x={-0.09} y={-0.06} width={0.18} height={0.12} fill={fill} stroke={stroke} strokeWidth={0.015} />
      <Line points={[-0.065, -0.016, -0.008, -0.016]} stroke={stroke} strokeWidth={0.012} />
      <Line points={[-0.065, 0.016, -0.024, 0.016]} stroke={stroke} strokeWidth={0.012} />
      <Circle x={0.047} y={0.016} radius={0.025} stroke={stroke} strokeWidth={0.012} />
    </>;
  } else if (kind === "data-outlet") {
    symbol = <>
      <Line points={[-0.065, -0.055, -0.065, 0.005, 0.065, 0.005, 0.065, -0.055]} stroke={stroke} strokeWidth={0.018} />
      <Line points={[-0.022, -0.040, -0.022, 0.005, 0.022, 0.005, 0.022, -0.040]} stroke={stroke} strokeWidth={0.012} />
      <Line points={[0, 0.005, 0, 0.075]} stroke={stroke} strokeWidth={0.018} />
    </>;
  } else if (kind === "earth-connection") {
    symbol = <>
      <Circle radius={0.08} fill={fill} stroke={stroke} strokeWidth={0.015} />
      <Line points={[0, -0.05, 0, 0.015]} stroke={stroke} strokeWidth={0.012} />
      {[{ y: 0.015, width: 0.055 }, { y: 0.035, width: 0.035 }, { y: 0.055, width: 0.015 }].map(bar =>
        <Line key={bar.y} points={[-bar.width, bar.y, bar.width, bar.y]} stroke={stroke} strokeWidth={0.012} />)}
    </>;
  } else if (kind === "wall-light" || kind === "ceiling-light" || kind === "smoke-detector") {
    // Match the raster's crossed circles without reinterpreting mounting height.
    const radius = kind === "smoke-detector" ? 0.055 : 0.09;
    const diagonal = radius / Math.SQRT2;
    symbol = <>
      <Circle radius={radius} fill={fill} stroke={stroke} strokeWidth={0.014} />
      <Line points={[-diagonal, -diagonal, diagonal, diagonal]} stroke={stroke} strokeWidth={0.012} />
      <Line points={[-diagonal, diagonal, diagonal, -diagonal]} stroke={stroke} strokeWidth={0.012} />
    </>;
  } else {
    symbol = <>
      <Circle radius={0.09} fill={fill} stroke={stroke} strokeWidth={0.025} />
      <Line points={[-0.055, 0, 0.055, 0]} stroke={stroke} strokeWidth={0.02} />
    </>;
  }
  return <Group x={position.x} y={position.z}>{symbol}</Group>;
}
