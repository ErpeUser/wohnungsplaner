import { TILE_SIZE_METRES } from '../domain/tile-dimensions.ts';
import { Arc, Circle, Group, Line, Rect, Text } from "react-konva";
import { useMemo } from "react";
import { OAK_PARQUET } from "../domain/oak-parquet.ts";
import { getOakParquetPlanCanvas } from "./oak-parquet-pattern.ts";

import type { PlanObjectDescriptor, PlanOpeningDescriptor, PlanScene } from "./plan-scene.ts";

const FLOOR_COLORS: Record<string, string> = {
  "floor-oak-herringbone": "#c99a69",
  "floor-oak": "#c99a69",
  "floor-tile-light": "#dedbd2",
  "floor-tile-grey": "#c9cac5",
  "floor-balcony": "#b9b6a9",
  [OAK_PARQUET.materialId]: OAK_PARQUET.planColor,
  "porcelain-light-taupe": "#c8c1b5",
  "balcony-floor-beige": "#c6b386",
};

export function ArchitectureLayer({ scene, selectionId, temporarilyHiddenIds, onToggleDoor, onSelect }: { scene: PlanScene; selectionId?: string | null; temporarilyHiddenIds?: ReadonlySet<string>; onToggleDoor?(openingId: string): void; onSelect?(id: string | null): void }) {
  // Konva accepts a canvas pattern source at runtime, although its config type names HTMLImageElement.
  const oakPattern = useMemo(() => scene.rooms.some(room => room.floorMaterialId === OAK_PARQUET.materialId) ? getOakParquetPlanCanvas() : undefined, [scene.rooms]);
  return (
    <Group listening>
      {scene.rooms.map((room) => (
        <Group key={room.id}>
          <Line
            points={flatten(room.points)}
            closed
            fill={FLOOR_COLORS[room.floorMaterialId] ?? "#d2b18d"}
            fillPriority={room.floorMaterialId === OAK_PARQUET.materialId && oakPattern ? "pattern" : "color"}
            fillPatternImage={room.floorMaterialId === OAK_PARQUET.materialId ? oakPattern as unknown as HTMLImageElement : undefined}
            fillPatternRepeat="repeat"
            fillPatternScaleX={OAK_PARQUET.atlasWidth / OAK_PARQUET.width}
            fillPatternScaleY={OAK_PARQUET.atlasDepth / OAK_PARQUET.height}
            stroke="#837b70"
            strokeWidth={0.02}
          />
          <Text
            x={centroid(room.points).x - 0.75}
            y={centroid(room.points).z - 0.12}
            width={1.5}
            align="center"
            text={`${room.name}\n${formatArea(room.area)}`}
            fontFamily="Arial"
            fontSize={0.13}
            lineHeight={1.25}
            fill="#344447"
            listening={false}
          />
        </Group>
      ))}
      {scene.walls.map((wall) => (
        <Line
          key={wall.id}
          points={[wall.start.x, wall.start.z, wall.end.x, wall.end.z]}
          stroke="#1f3033"
          strokeWidth={wall.thickness}
          lineCap="square"
          lineJoin="miter"
        />
      ))}
      {scene.openings.map((opening) => <OpeningShape key={opening.id} opening={opening} onToggleDoor={onToggleDoor} />)}
      {scene.builtIns.map((item) => {
        const box = polygonBounds(item.points);
        // Stacked kitchen elements share a 2D footprint. Label the selection;
        // full names and evidence remain available in the object list/inspector.
        const hidden = temporarilyHiddenIds?.has(item.id) ?? false;
        const selected = item.id === selectionId && !hidden;
        const wcPanel = ["wc-flush-plate", "wc-revision-panel", "wc-wall-ventilation", "bath-wall-ventilation"].includes(item.catalogId ?? "");
        const showLabel = selected && !item.catalogId?.startsWith("floor-zone-")
          && !item.catalogId?.startsWith("zimmer1-")
          && item.catalogId !== "wall-finish-taupe"
          && item.catalogId !== "wall-finish-vintage-fabric-wallpaper"
          && !item.catalogId?.includes("backsplash")
          && item.catalogId !== "appliance-washer"
          && item.catalogId !== "sanitary-washbasin"
          && (box.maxX - box.minX) * (box.maxZ - box.minZ) > 0.08;
        return (
          <Group key={item.id} opacity={hidden ? 0 : 1}>
            <Line
              points={flatten(item.points)}
              closed
              fill={planObjectColor(item.catalogId, item.kind)}
              stroke={selected ? "#176b61" : "#506366"}
              strokeWidth={item.catalogId === "bath-shower-rod" ? 0 : wcPanel ? (selected ? 0.02 : 0.005) : (selected ? 0.045 : 0.025)}
              hitStrokeWidth={0.12}
              dash={item.metadata?.confidence === "estimated" || item.metadata?.confidence === "legacy"
                ? [0.04, 0.03]
                : item.catalogId?.startsWith("floor-zone-") ? undefined : [0.08, 0.04]}
              onClick={(event) => { event.cancelBubble = true; onSelect?.(item.id); }}
              onTap={(event) => { event.cancelBubble = true; onSelect?.(item.id); }}
            />
            <BuiltInDetail item={item} />
            {showLabel ? <Text
              x={box.minX + 0.03}
              y={box.minZ + 0.03}
              width={Math.max(0.2, box.maxX - box.minX - 0.06)}
              height={Math.max(0.09, Math.min(0.22, box.maxZ - box.minZ - 0.06))}
              text={planObjectLabel(item)}
              ellipsis
              fontFamily="Arial"
              fontSize={0.08}
              fill="#405255"
              listening={false}
            /> : null}
            {selected && box.maxZ - box.minZ > 0.3 && item.metadata?.confidence === "estimated" ? (
              <Text
                x={box.minX + 0.03}
                y={box.maxZ - 0.14}
                width={Math.max(0.2, box.maxX - box.minX - 0.06)}
                text="Schätzung"
                fontFamily="Arial"
                fontSize={0.06}
                fill="#8a5b2f"
                listening={false}
              />
            ) : null}
          </Group>
        );
      })}
    </Group>
  );
}

function OpeningShape({ opening, onToggleDoor }: { opening: PlanOpeningDescriptor; onToggleDoor?(openingId: string): void }) {
  const common = [opening.start.x, opening.start.z, opening.end.x, opening.end.z];
  const wallCut = [opening.cutStart.x, opening.cutStart.z, opening.cutEnd.x, opening.cutEnd.z];
  if (opening.kind === "window") {
    if (opening.glazing) return <ExplicitWindowShape opening={opening} />;
    const normal = segmentNormal(opening.start, opening.end, 0.038);
    return (
      <Group>
        {opening.sillFootprint ? <Line points={flatten(opening.sillFootprint)} closed fill="#f3f0e9" stroke="#928e85" strokeWidth={0.012} listening={false} /> : null}
        <Line points={wallCut} stroke="#f7f5ef" strokeWidth={opening.wallThickness + 0.006} />
        <Line points={common} stroke="#9fd0dc" strokeWidth={0.085} opacity={0.92} />
        <Line points={[opening.start.x + normal.x, opening.start.z + normal.z, opening.end.x + normal.x, opening.end.z + normal.z]} stroke="#f8faf8" strokeWidth={0.028} />
        <Line points={[opening.start.x - normal.x, opening.start.z - normal.z, opening.end.x - normal.x, opening.end.z - normal.z]} stroke="#f8faf8" strokeWidth={0.028} />
        <Circle x={opening.start.x} y={opening.start.z} radius={0.055} fill="#f8faf8" stroke="#5f858c" strokeWidth={0.014} />
        <Circle x={opening.end.x} y={opening.end.z} radius={0.055} fill="#f8faf8" stroke="#5f858c" strokeWidth={0.014} />
      </Group>
    );
  }
  if (opening.kind === "passage") {
    return <Line points={wallCut} stroke="#f7f5ef" strokeWidth={opening.wallThickness + 0.006} />;
  }

  const leafWidth = opening.leafWidth ?? opening.width;
  const jambInset = Math.max(0, (opening.width - leafWidth) / 2);
  const ratio = jambInset / opening.width;
  const delta = { x: opening.end.x - opening.start.x, z: opening.end.z - opening.start.z };
  const leafStart = { x: opening.start.x + delta.x * ratio, z: opening.start.z + delta.z * ratio };
  const leafFinish = { x: opening.end.x - delta.x * ratio, z: opening.end.z - delta.z * ratio };
  const cutLeafStart = { x: opening.cutStart.x + delta.x * ratio, z: opening.cutStart.z + delta.z * ratio };
  const cutLeafEnd = { x: opening.cutEnd.x - delta.x * ratio, z: opening.cutEnd.z - delta.z * ratio };
  const hinge = opening.hinge === "end" ? leafFinish : leafStart;
  const leafEnd = opening.hinge === "end" ? leafStart : leafFinish;
  const displayedLeafEnd = opening.state === "open"
    ? rotateAround(leafEnd, hinge, opening.swingDirection * opening.swingDegrees)
    : leafEnd;
  const baseAngle = Math.atan2(leafEnd.z - hinge.z, leafEnd.x - hinge.x) * 180 / Math.PI;
  const arcRotation = opening.swingDirection === 1 ? baseAngle : baseAngle - opening.swingDegrees;
  const handle = {
    x: hinge.x + (displayedLeafEnd.x - hinge.x) * 0.84,
    z: hinge.z + (displayedLeafEnd.z - hinge.z) * 0.84,
  };
  const glassDoor = opening.visualStyle === "glass-clear"
    || opening.visualStyle === "glass-frosted"
    || opening.id.includes("loggia")
    || opening.id.includes("balcony");
  return (
    <Group
      onClick={() => onToggleDoor?.(opening.id)}
      onTap={() => onToggleDoor?.(opening.id)}
    >
      <Line points={wallCut} stroke="#f7f5ef" strokeWidth={opening.wallThickness + 0.006} />
      {jambInset > 0 ? <>
        <Line points={[opening.cutStart.x, opening.cutStart.z, cutLeafStart.x, cutLeafStart.z]}
          stroke="#deded7" strokeWidth={opening.wallThickness + 0.006} />
        <Line points={[cutLeafEnd.x, cutLeafEnd.z, opening.cutEnd.x, opening.cutEnd.z]}
          stroke="#deded7" strokeWidth={opening.wallThickness + 0.006} />
      </> : null}
      <Line points={[hinge.x, hinge.z, displayedLeafEnd.x, displayedLeafEnd.z]} stroke={glassDoor ? "#8ac2cf" : "#26383b"} strokeWidth={glassDoor ? 0.085 : 0.055} />
      {glassDoor ? <Line points={[hinge.x, hinge.z, displayedLeafEnd.x, displayedLeafEnd.z]} stroke="#f8faf8" strokeWidth={0.025} /> : null}
      <Arc
        x={hinge.x}
        y={hinge.z}
        innerRadius={leafWidth - 0.012}
        outerRadius={leafWidth + 0.012}
        angle={opening.swingDegrees}
        rotation={arcRotation}
        fill="#8f6a4d"
        opacity={0.7}
        listening={false}
      />
      <Circle
        x={handle.x}
        y={handle.z}
        radius={0.07}
        fill="#d8aa62"
        stroke="#26383b"
        strokeWidth={0.018}
        hitStrokeWidth={0.16}
        aria-label={`Türgriff ${opening.label} ${opening.state === "open" ? "schließen" : "öffnen"}`}
      />
    </Group>
  );
}

/** Plan-symbol arcs describe operable sashes; fixed glazing has no arc or handle. */
function ExplicitWindowShape({ opening }: { opening: PlanOpeningDescriptor }) {
  const fields = opening.glazing!;
  const side = opening.interiorSide ?? 1;
  const angle = Math.atan2(opening.end.z - opening.start.z, opening.end.x - opening.start.x) * 180 / Math.PI;
  let offset = 0;
  const spans = fields.map(field => {
    const start = offset * opening.width;
    offset += field.fraction;
    return { ...field, start, end: offset * opening.width };
  });
  return <Group listening={false}>
    {opening.sillFootprint ? <Line points={flatten(opening.sillFootprint)} closed fill="#f3f0e9" stroke="#928e85" strokeWidth={0.012} /> : null}
    <Line points={[opening.cutStart.x, opening.cutStart.z, opening.cutEnd.x, opening.cutEnd.z]}
      stroke="#f7f5ef" strokeWidth={opening.wallThickness + 0.006} />
    <Group x={opening.start.x} y={opening.start.z} rotation={angle}>
      <Line points={[0, 0, opening.width, 0]} stroke="#9fd0dc" strokeWidth={0.085} opacity={0.92} />
      {[-0.038, 0.038].map(y => <Line key={y} points={[0, y, opening.width, y]} stroke="#f8faf8" strokeWidth={0.028} />)}
      {[0, ...spans.map(field => field.end)].map((x, index) => <Line key={index}
        points={[x, -0.065, x, 0.065]} stroke="#526f75" strokeWidth={0.024} />)}
      {spans.map((field, index) => {
        if (field.hinge === "fixed") return null;
        const hinge = field.hinge === "start" ? field.start + 0.035 : field.end - 0.035;
        const leafLength = field.end - field.start - 0.07;
        if (leafLength <= 0) return null;
        const baseAngle = field.hinge === "start" ? 0 : Math.PI;
        const sweep = side * (field.hinge === "start" ? 1 : -1) * Math.PI / 2;
        const arc = Array.from({ length: 19 }, (_, step) => {
          const radians = baseAngle + sweep * step / 18;
          return [hinge + Math.cos(radians) * leafLength, Math.sin(radians) * leafLength];
        }).flat();
        const handleX = field.hinge === "start" ? field.end - 0.075 : field.start + 0.075;
        return <Group key={index}>
          <Line points={arc} stroke="#788f94" strokeWidth={0.01} dash={[0.045, 0.035]} />
          <Line points={[hinge, 0, hinge, side * leafLength]} stroke="#788f94" strokeWidth={0.015} dash={[0.045, 0.035]} />
          <Circle x={hinge} y={side * 0.028} radius={0.018} fill="#526f75" />
          <Line points={[handleX, side * 0.045, handleX, side * 0.10]} stroke="#526f75" strokeWidth={0.018} />
        </Group>;
      })}
    </Group>
  </Group>;
}

function BuiltInDetail({ item }: { item: PlanObjectDescriptor }) {
  const id = item.catalogId ?? "";
  const box = polygonBounds(item.points);
  const width = box.maxX - box.minX;
  const depth = box.maxZ - box.minZ;
  if (id === "floor-zone-kitchen") {
    const tileSize = TILE_SIZE_METRES;
    const verticalLines = Math.floor(width / tileSize);
    const horizontalLines = Math.floor(depth / tileSize);
    return (
      <Group listening={false} opacity={0.6}>
        {Array.from({ length: verticalLines }, (_, index) => {
          const x = box.minX + tileSize * (index + 1);
          return <Line key={`v-${index}`} points={[x, box.minZ, x, box.maxZ]} stroke="#c8c7c1" strokeWidth={0.008} />;
        })}
        {Array.from({ length: horizontalLines }, (_, index) => {
          const z = box.minZ + tileSize * (index + 1);
          return <Line key={`h-${index}`} points={[box.minX, z, box.maxX, z]} stroke="#c8c7c1" strokeWidth={0.008} />;
        })}
      </Group>
    );
  }
  if (id === "kitchen-base" || id === "kitchen-upper" || id === "kitchen-corner-base") {
    const longX = width >= depth;
    const length = longX ? width : depth;
    const count = Math.max(1, Math.round(length / 0.55));
    return (
      <Group listening={false}>
        {Array.from({ length: count - 1 }, (_, index) => {
          const ratio = (index + 1) / count;
          return longX
            ? <Line key={index} points={[box.minX + width * ratio, box.minZ, box.minX + width * ratio, box.maxZ]} stroke="#a9a39a" strokeWidth={0.018} />
            : <Line key={index} points={[box.minX, box.minZ + depth * ratio, box.maxX, box.minZ + depth * ratio]} stroke="#a9a39a" strokeWidth={0.018} />;
        })}
      </Group>
    );
  }
  if (id === "kitchen-hob") {
    return <Group listening={false}>{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], index) => <Circle key={index} x={(box.minX + box.maxX) / 2 + x * width} y={(box.minZ + box.maxZ) / 2 + z * depth} radius={Math.min(width, depth) * 0.12} stroke="#d4d8d5" strokeWidth={0.018} />)}</Group>;
  }
  if (id === "kitchen-sink") {
    return <Line points={[box.minX + width * 0.14, box.minZ + depth * 0.16, box.maxX - width * 0.14, box.minZ + depth * 0.16, box.maxX - width * 0.14, box.maxZ - depth * 0.16, box.minX + width * 0.14, box.maxZ - depth * 0.16]} closed stroke="#6f8588" strokeWidth={0.025} listening={false} />;
  }
  if (id === "kitchen-corner-upper") {
    return <Group listening={false}>{[0.25, 0.5, 0.75].map((ratio) => <Line key={ratio} points={[box.minX, box.minZ + depth * ratio, box.maxX, box.minZ + depth * ratio]} stroke="#745038" strokeWidth={0.022} />)}</Group>;
  }
  if (id === "living-tv") {
    return <Line points={[box.minX + width * 0.06, box.minZ + depth * 0.15, box.maxX - width * 0.06, box.maxZ - depth * 0.15]} stroke="#9fa9a9" strokeWidth={0.025} listening={false} />;
  }
  if (id === "appliance-washer") {
    const radius = Math.min(width, depth) * 0.32;
    return <Circle x={(box.minX + box.maxX) / 2} y={(box.minZ + box.maxZ) / 2} radius={radius} stroke="#75878a" strokeWidth={0.025} listening={false} />;
  }
  if (id === "bath-basin-cabinet-scout") {
    return <Group listening={false}><Line points={[(box.minX + box.maxX) / 2, box.minZ, (box.minX + box.maxX) / 2, box.maxZ]} stroke="#817568" strokeWidth={0.018} /><Line points={[box.minX + width * 0.18, box.minZ + depth * 0.18, box.maxX - width * 0.18, box.minZ + depth * 0.18]} stroke="#282c2d" strokeWidth={0.025} /></Group>;
  }
  if (id === "bath-washer-cabinet-scout") {
    return <Group listening={false}><Line points={[box.minX + width * 0.12, box.minZ, box.minX + width * 0.12, box.maxZ]} stroke="#817568" strokeWidth={0.025} /><Line points={[box.maxX - width * 0.12, box.minZ, box.maxX - width * 0.12, box.maxZ]} stroke="#817568" strokeWidth={0.025} /></Group>;
  }
  if (id === "sanitary-washbasin" && item.points.length >= 4) {
    const [a, b, d] = [item.points[0], item.points[1], item.points[3]];
    const w = Math.hypot(b.x - a.x, b.z - a.z);
    const l = Math.hypot(d.x - a.x, d.z - a.z);
    const rotation = Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI;
    const faucetZ = l * 0.105;
    const reach = Math.min(0.13, l * 0.32);
    return <Group x={a.x} y={a.z} rotation={rotation} listening={false}>
      <Rect width={w} height={l} cornerRadius={Math.min(0.026, w * 0.06)} fill="#f5f4ef" stroke="#a9adaa" strokeWidth={0.007} />
      <Rect x={w * 0.07} y={l * 0.24} width={w * 0.86} height={l * 0.65}
        cornerRadius={Math.min(0.065, w * 0.15)} fill="#e1e4e1" stroke="#b3bab7" strokeWidth={0.005} />
      <Rect x={w * 0.22} y={l * 0.42} width={w * 0.56} height={l * 0.36}
        cornerRadius={Math.min(0.045, w * 0.1)} fill="#f0f1ee" stroke="#cbd0cc" strokeWidth={0.004} />
      <Circle x={w / 2} y={l * 0.59} radius={0.0215} fill="#b9bfbc" stroke="#747b79" strokeWidth={0.004} />
      <Circle x={w / 2} y={faucetZ} radius={0.027} fill="#b9bfbc" stroke="#747b79" strokeWidth={0.004} />
      <Rect x={w / 2 - 0.0145} y={faucetZ} width={0.029} height={reach} cornerRadius={0.005} fill="#cdd1ce" stroke="#7f8783" strokeWidth={0.004} />
    </Group>;
  }
  if (id === "sanitary-bathtub" && item.points.length >= 4) {
    // Match the actual oriented footprint rather than a square axis-aligned icon.
    const [a, b, d] = [item.points[0], item.points[1], item.points[3]];
    const w = Math.hypot(b.x - a.x, b.z - a.z);
    const l = Math.hypot(d.x - a.x, d.z - a.z);
    const rotation = Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI;
    const edge = Math.min(0.055, w * 0.10, l * 0.10);
    return <Group x={a.x} y={a.z} rotation={rotation} listening={false}>
      <Rect width={w} height={l} cornerRadius={Math.min(0.035, w * 0.08)} fill="#f5f4ef" stroke="#a9adaa" strokeWidth={0.008} />
      <Rect x={edge} y={edge} width={w - 2 * edge} height={l - 2 * edge}
        cornerRadius={Math.min(0.14, w * 0.24)} fill="#e1e4e1" stroke="#a2aaa8" strokeWidth={0.008} />
      <Rect x={w * 0.20} y={l * 0.26} width={w * 0.60} height={l * 0.62}
        cornerRadius={Math.min(0.09, w * 0.18)} fill="#f0f1ee" stroke="#cbd0cc" strokeWidth={0.006} />
      <Circle x={w / 2} y={l * 0.77} radius={0.021} fill="#b4b8b5" stroke="#747b79" strokeWidth={0.005} />
    </Group>;
  }
  if (id === "bath-round-mirror") {
    // A wall-mounted mirror is seen edge-on in plan, not as its circular elevation.
    return <Line points={item.points.flatMap(point => [point.x, point.z])} closed
      fill="#dbe5e6" stroke="#cfdfe1" strokeWidth={0.008} listening={false} />;
  }
  if (id === "bath-mat" || id === "wc-mat") {
    const fringe = .025, x0 = box.minX + fringe, z0 = box.minZ + fringe, x1 = box.maxX - fringe, z1 = box.maxZ - fringe;
    const countX = Math.max(1, Math.round((x1-x0)/.02)), countZ = Math.max(1, Math.round((z1-z0)/.02));
    return <Group listening={false}>
      <Line points={[box.minX,box.minZ,box.maxX,box.minZ,box.maxX,box.maxZ,box.minX,box.maxZ]} closed fill="#e5cfaa" stroke="#c5ac86" strokeWidth={.003}/>
      <Line points={[x0,z0,x1,z0,x1,z1,x0,z1]} closed fill="#cbb18d" stroke="#dcc39e" strokeWidth={.005}/>
      {Array.from({length:countX-1},(_,i)=>{const x=x0+(i+1)*(x1-x0)/countX;return <Line key={"waffle-x-"+i} points={[x,z0,x,z1]} stroke="#ead4b1" strokeWidth={.004}/>;})}
      {Array.from({length:countZ-1},(_,i)=>{const z=z0+(i+1)*(z1-z0)/countZ;return <Line key={"waffle-z-"+i} points={[x0,z,x1,z]} stroke="#ead4b1" strokeWidth={.004}/>;})}
      {[box.minZ+.012,box.maxZ-.012].map((z,i)=><Line key={"fringe-z-"+i} points={[box.minX,z,box.maxX,z]} stroke="#f4e1bf" strokeWidth={.018} dash={[.002,.002]}/>)}
      {[box.minX+.012,box.maxX-.012].map((x,i)=><Line key={"fringe-x-"+i} points={[x,box.minZ,x,box.maxZ]} stroke="#f4e1bf" strokeWidth={.018} dash={[.002,.002]}/>)}
    </Group>;
  }
  if (id === "bath-towel-hooks-wood-black") {
    const centerX = (box.minX + box.maxX) / 2;
    const centerZ = (box.minZ + box.maxZ) / 2;
    return <Group listening={false}>
      {[-1, 1].flatMap((row) => [-1, 1].map((column) => {
        const x = centerX + column * width * 0.27;
        const z = centerZ + row * depth * 0.27;
        return <Group key={`oak-hook-${row}-${column}`}>
          <Circle x={x} y={z} radius={0.034} fill="#d8b587" stroke="#ab8157" strokeWidth={0.009} />
          <Circle x={x + 0.009} y={z + 0.004} radius={0.011} fill="#252320" />
        </Group>;
      }))}
    </Group>;
  }
  if (id === "bath-shower-rod" && item.points.length >= 4) {
    // Follow the actual mounting axis, including the stock -90-degree rotation.
    const [a, b, d] = [item.points[0], item.points[1], item.points[3]];
    const span = Math.hypot(b.x - a.x, b.z - a.z);
    const tubeDepth = Math.hypot(d.x - a.x, d.z - a.z);
    const rotation = Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI;
    const plateDiameter = 2.05 * 0.028;
    const plateLength = tubeDepth * 0.7;
    const outlineWidth = 0.003;
    return <Group x={a.x} y={a.z} rotation={rotation} listening={false}>
      <Line points={[plateLength, tubeDepth / 2, span - plateLength, tubeDepth / 2]}
        stroke="#d6d9d7" strokeWidth={tubeDepth} lineCap="butt" />
      <Line points={[plateLength, tubeDepth / 2, span - plateLength, tubeDepth / 2]}
        stroke="#717876" strokeWidth={0.018} lineCap="butt" opacity={0.8} />
      {[0, span - plateLength].map((x) => (
        <Rect key={x} x={x + outlineWidth / 2} y={(tubeDepth - plateDiameter + outlineWidth) / 2}
          width={plateLength - outlineWidth} height={plateDiameter - outlineWidth}
          fill="#dfe2df" stroke="#6f7774" strokeWidth={outlineWidth} />
      ))}
    </Group>;
  }
  if (id === "bath-shower-curtain") {
    const folds = 12;
    const foldSpacing = width / folds;
    return <Group listening={false}>
      <Line points={[box.minX, box.minZ, box.maxX, box.minZ, box.maxX, box.maxZ, box.minX, box.maxZ]} closed stroke="#c5b5a0" strokeWidth={0.025} fill="#e6dac9" opacity={0.82} />
      {Array.from({ length: folds - 1 }, (_, index) => {
        const x = box.minX + foldSpacing * (index + 1);
        return <Line key={`fold-${index}`} points={[x, box.minZ + 0.02, x, box.maxZ - 0.02]} stroke={index % 2 ? "#c8b8a4" : "#f5eee4"} strokeWidth={0.012} opacity={0.72} />;
      })}
      {Array.from({ length: folds }, (_, index) => {
        const x = box.minX + foldSpacing * (index + 0.5);
        return <Group key={`hook-${index}`}>
          <Circle x={x} y={box.minZ + 0.025} radius={0.028} stroke="#8f9691" strokeWidth={0.012} fill="#e9ece8" />
          <Circle x={x} y={box.maxZ - 0.01} radius={0.018} fill="#d7c1a5" />
        </Group>;
      })}
    </Group>;
  }
  if (id === "wc-artisan-wallboard-80" || id === "wc-boxxx-wallboard-90" || id === "wc-livetastic-wallboard-90") {
    const acacia = id === "wc-livetastic-wallboard-90";
    const boxxx = id === "wc-boxxx-wallboard-90";
    // Matches the source gallery: muted Artisan oak, pale BOXXX oak veneer,
    // or reddish acacia with a visibly bevelled, natural front edge.
    const fill = acacia ? "#bc6f3e" : boxxx ? "#d8c0a4" : "#aa956f";
    const grain = acacia ? "#91532f" : boxxx ? "#b99b78" : "#827055";
    return <Group listening={false}>
      <Line points={[box.minX, box.minZ, box.maxX, box.minZ, box.maxX, box.maxZ, box.minX, box.maxZ]}
        closed fill={fill} stroke={grain} strokeWidth={0.009} />
      {acacia ? <Line points={[
        box.minX, box.maxZ - 0.018,
        box.minX + width * 0.24, box.maxZ - 0.014,
        box.minX + width * 0.50, box.maxZ - 0.020,
        box.minX + width * 0.76, box.maxZ - 0.013,
        box.maxX, box.maxZ - 0.017,
      ]} stroke="#834527" strokeWidth={0.009} opacity={0.95} /> : null}
      <Line points={[box.minX + width * 0.08, box.minZ + depth * 0.22,
        box.maxX - width * 0.08, box.minZ + depth * 0.22]}
        stroke={grain} strokeWidth={0.006} opacity={0.62} />
      <Line points={[box.minX + width * 0.14, box.maxZ - depth * 0.16,
        box.maxX - width * 0.10, box.maxZ - depth * 0.16]}
        stroke={acacia ? "#dba36c" : "#e1c5a1"} strokeWidth={0.005} opacity={0.68} />
    </Group>;
  }
  if (id === "wc-paper-holder") {
    // Two displaced oak ledges and the exposed iron roll arm in the WC plan.
    return <Group listening={false}>
      <Line points={[box.minX + width * 0.02, box.minZ + depth * 0.08, box.minX + width * 0.52, box.minZ + depth * 0.08,
        box.minX + width * 0.52, box.maxZ - depth * 0.12, box.minX + width * 0.02, box.maxZ - depth * 0.12]}
        closed fill="#bd9268" stroke="#89603e" strokeWidth={0.016} />
      <Line points={[box.minX + width * 0.48, box.minZ + depth * 0.12, box.maxX - width * 0.02, box.minZ + depth * 0.12,
        box.maxX - width * 0.02, box.maxZ - depth * 0.08, box.minX + width * 0.48, box.maxZ - depth * 0.08]}
        closed fill="#bd9268" stroke="#89603e" strokeWidth={0.016} />
      <Line points={[box.minX + width * 0.45, box.minZ + depth * 0.5, box.maxX - width * 0.09, box.minZ + depth * 0.5]}
        stroke="#222220" strokeWidth={0.02} lineCap="round" />
      <Circle x={box.maxX - width * 0.17} y={box.minZ + depth * 0.51}
        radius={depth * 0.16} stroke="#faf8f3" strokeWidth={0.02} fill="#efeae1" />
    </Group>;
  }
  if (id === "sanitary-wall-wc") {
    return <Circle x={(box.minX + box.maxX) / 2} y={(box.minZ + box.maxZ) / 2} radius={Math.min(width, depth) * 0.3} stroke="#7f9699" strokeWidth={0.025} listening={false} />;
  }
  return null;
}

function segmentNormal(start: { x: number; z: number }, end: { x: number; z: number }, amount: number) {
  const length = Math.hypot(end.x - start.x, end.z - start.z) || 1;
  return { x: -(end.z - start.z) / length * amount, z: (end.x - start.x) / length * amount };
}

function rotateAround(point: { x: number; z: number }, origin: { x: number; z: number }, degrees: number) {
  const radians = degrees * Math.PI / 180;
  const x = point.x - origin.x;
  const z = point.z - origin.z;
  return {
    x: origin.x + x * Math.cos(radians) - z * Math.sin(radians),
    z: origin.z + x * Math.sin(radians) + z * Math.cos(radians),
  };
}

function flatten(points: Array<{ x: number; z: number }>) {
  return points.flatMap((point) => [point.x, point.z]);
}

function centroid(points: Array<{ x: number; z: number }>) {
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    z: points.reduce((sum, point) => sum + point.z, 0) / points.length,
  };
}

function polygonBounds(points: Array<{ x: number; z: number }>) {
  return {
    minX: Math.min(...points.map((point) => point.x)),
    minZ: Math.min(...points.map((point) => point.z)),
    maxX: Math.max(...points.map((point) => point.x)),
    maxZ: Math.max(...points.map((point) => point.z)),
  };
}

function formatArea(area: number) {
  return `${area.toLocaleString("de-AT", { maximumFractionDigits: 2 })} m²`;
}

function planObjectLabel(item: PlanObjectDescriptor) {
  if (item.catalogId === "bath-basin-cabinet-scout") return "Scout 60";
  if (item.catalogId === "bath-washer-cabinet-scout") return "Scout 63";
  return item.label;
}

function planObjectColor(catalogId: string | undefined, kind: string) {
  if (catalogId === "hall-tejo-bronze-pillow") return "#96734e";
  if (catalogId === "floor-zone-kitchen") return "#e8e7e2";
  if (catalogId === "living-slat-wall") return "#98613a";
  if (catalogId === "kitchen-backsplash-oak") return "#cead80";
  if (catalogId === "living-moss-panel") return "#9a8668";
  if (catalogId === "bath-basin-cabinet-scout" || catalogId === "bath-washer-cabinet-scout") return "#c8c0b6";
  if (catalogId === "zimmer1-desk-mirror") return "#cbdadd";
  if (catalogId === "wc-paper-holder") return "#bd9268";
  if (catalogId === "wc-artisan-wallboard-80") return "#aa956f";
  if (catalogId === "wc-boxxx-wallboard-90") return "#d8c0a4";
  if (catalogId === "wc-livetastic-wallboard-90") return "#bc6f3e";
  if (catalogId === "bath-tub-apron" || catalogId === "bath-tub-side-apron" || catalogId === "bath-tub-end-ledge") return "#f0ede7";
  if (catalogId === "wc-flush-plate") return "#f0ede8";
  if (catalogId === "wc-revision-panel") return "#eeebe4";
  if (catalogId === "wc-wall-ventilation" || catalogId === "bath-wall-ventilation") return "#f3f0e9";
  if (catalogId === "wc-shelf-styling") return "#9fa988";
  if (catalogId === "zimmer1-wall-art-pair") return "#c99d68";
  if (catalogId === "zimmer1-entry-slim-art") return "#c99d68";
  if (catalogId === "zimmer1-entry-gold-strips") return "#d8b45d";
  if (catalogId === "zimmer1-headboard-led") return "#f2bd78";
  if (catalogId === "zimmer1-headboard-sconces") return "#c89d62";
  if (catalogId === "zimmer1-layered-curtain") return "#c9b6a4";
  if (catalogId === "zimmer1-desk-shelf-main") return "#b17d4f";
  if (catalogId?.startsWith("zimmer1-desk-shelf-side-")) return "#d0a66b";
  if (catalogId === "zimmer1-entry-niche") return "#c99d68";
  if (catalogId === "zimmer1-wardrobe-top-decor") return "#c6ae8e";
  if (catalogId === "zimmer1-desk-accessories" || catalogId === "zimmer1-nightstand-decor") return "#d7c8b4";
  if (catalogId === "vorraum-wall-decor") return "#c6ae8e";
  if (catalogId === "wall-finish-taupe") return "#B4A495";
  if (catalogId === "wall-finish-vintage-fabric-wallpaper") return "#d8c7ae";
  if (catalogId === "bath-towel-hooks-wood-black") return "#d7b68c";
  if (catalogId === "living-tv" || catalogId === "living-floating-cabinet" || catalogId === "kitchen-worktop") return "#171919";
  if (kind === "kitchen") return "#ebe7de";
  if (kind === "sanitary") return "#e7efed";
  return "#d8e1df";
}
