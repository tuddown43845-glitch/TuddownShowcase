import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Compass, Map } from 'lucide-react';
import {
  GALLERY_ZONES,
  TILE_SIZE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getBoothCenter,
  type ExhibitionBooth,
  type ZoneDefinition,
  type ZoneId,
} from '../data/galleryData';

interface MiniMapHudProps {
  booths: ExhibitionBooth[];
  playerPos: { x: number; y: number };
  visitedBoothIds: Set<string>;
  currentZoneId: ZoneId;
  onWarpToZone: (zone: ZoneDefinition) => void;
}

export function MiniMapHud({
  booths,
  playerPos,
  visitedBoothIds,
  currentZoneId,
  onWarpToZone,
}: MiniMapHudProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const validVisitedCount = booths.filter((b) => visitedBoothIds.has(b.id)).length;
  const totalCount = booths.length;
  const allComplete = totalCount > 0 && validVisitedCount === totalCount;

  const mapW = 196;
  const mapH = Math.round((WORLD_HEIGHT / WORLD_WIDTH) * mapW);
  const scaleX = mapW / WORLD_WIDTH;
  const scaleY = mapH / WORLD_HEIGHT;

  const atrium = GALLERY_ZONES[0];
  const wings = GALLERY_ZONES.slice(1);

  return (
    <div className="pointer-events-auto flex w-[184px] flex-col gap-2 rounded-2xl border border-[#EAB949]/30 bg-[#0A0F1E]/90 p-2.5 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.85)] backdrop-blur-md sm:w-[224px] sm:p-3">
      {/* Exploration progress counter + mobile expand toggle */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
          {allComplete ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : (
            <Map className="h-3.5 w-3.5 shrink-0 text-[#EAB949]" aria-hidden="true" />
          )}
          <span>สำรวจ</span>
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-semibold tabular-nums text-[#F7D774]">
            {validVisitedCount}/{totalCount}
          </span>
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:hidden"
            aria-label={mobileExpanded ? 'ซ่อนแผนที่และปุ่มวาร์ป' : 'เปิดแผนที่และปุ่มวาร์ป'}
            aria-expanded={mobileExpanded}
          >
            {mobileExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Slim progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            allComplete ? 'bg-emerald-400' : 'bg-[#EAB949]'
          }`}
          style={{ width: `${totalCount > 0 ? (validVisitedCount / totalCount) * 100 : 0}%` }}
        />
      </div>

      {/* Collapsible on narrow mobile, always visible on sm+ */}
      <div className={`${mobileExpanded ? 'flex' : 'hidden'} flex-col gap-2 sm:flex`}>
        {/* Live 5-Zone SVG Mini-map */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E1322]">
          <svg
            width={mapW}
            height={mapH}
            viewBox={`0 0 ${mapW} ${mapH}`}
            className="block h-auto w-full"
            role="img"
            aria-label="แผนที่ย่อหอศิลป์ 4 โซนและโถงกลาง"
          >
            {/* 4 Outer Wing Quadrants */}
            {wings.map((zone) => {
              const isCurrent = currentZoneId === zone.id;
              const x = zone.bounds.x1 * TILE_SIZE * scaleX;
              const y = zone.bounds.y1 * TILE_SIZE * scaleY;
              const w = (zone.bounds.x2 - zone.bounds.x1) * TILE_SIZE * scaleX;
              const h = (zone.bounds.y2 - zone.bounds.y1) * TILE_SIZE * scaleY;
              return (
                <g key={zone.id}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx="4"
                    fill={zone.bgTint}
                    stroke={isCurrent ? zone.accent : `${zone.accent}45`}
                    strokeWidth={isCurrent ? 1.5 : 0.8}
                  />
                  {/* Subtle wing aura tint when active */}
                  {isCurrent && (
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="4"
                      fill={zone.accent}
                      fillOpacity="0.12"
                    />
                  )}
                </g>
              );
            })}

            {/* Connecting grand corridors */}
            <rect
              x={19 * TILE_SIZE * scaleX}
              y={2.5 * TILE_SIZE * scaleY}
              width={4 * TILE_SIZE * scaleX}
              height={23.5 * TILE_SIZE * scaleY}
              fill="#1E2034"
            />
            <rect
              x={2 * TILE_SIZE * scaleX}
              y={13 * TILE_SIZE * scaleY}
              width={38 * TILE_SIZE * scaleX}
              height={2 * TILE_SIZE * scaleY}
              fill="#1E2034"
            />

            {/* Central Starlight Atrium Hub */}
            <rect
              x={atrium.bounds.x1 * TILE_SIZE * scaleX}
              y={atrium.bounds.y1 * TILE_SIZE * scaleY}
              width={(atrium.bounds.x2 - atrium.bounds.x1) * TILE_SIZE * scaleX}
              height={(atrium.bounds.y2 - atrium.bounds.y1) * TILE_SIZE * scaleY}
              rx="6"
              fill={atrium.bgTint}
              stroke={currentZoneId === 'atrium' ? '#EAB949' : 'rgba(234,185,73,0.45)'}
              strokeWidth={currentZoneId === 'atrium' ? 1.5 : 0.9}
            />
            {/* Crystal Fountain Center Marker */}
            <circle
              cx={21 * TILE_SIZE * scaleX}
              cy={14 * TILE_SIZE * scaleY}
              r="3.2"
              fill="#38BDF8"
              fillOpacity="0.45"
              stroke="#EAB949"
              strokeWidth="0.9"
            />

            {/* Active Exhibition Booth markers */}
            {booths.map((booth) => {
              const center = getBoothCenter(booth);
              const visited = visitedBoothIds.has(booth.id);
              return (
                <rect
                  key={booth.id}
                  x={center.x * scaleX - 4.5}
                  y={center.y * scaleY - 3}
                  width="9"
                  height="6"
                  rx="1.5"
                  fill={visited ? '#34D399' : '#EAB949'}
                  stroke="#070911"
                  strokeWidth="0.9"
                />
              );
            })}

            {/* Live Player marker */}
            <circle
              cx={playerPos.x * scaleX}
              cy={playerPos.y * scaleY}
              r="3.8"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
          </svg>
        </div>

        {/* 1-Click Zone Fast-Travel Controls */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[10px] font-medium text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Compass className="h-3 w-3 text-[#EAB949]" aria-hidden="true" />
              <span>วาร์ปไปโซน</span>
            </span>
            <button
              type="button"
              onClick={() => onWarpToZone(atrium)}
              className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                currentZoneId === 'atrium'
                  ? 'bg-[#EAB949]/20 text-[#F7D774]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {atrium.shortLabel}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {wings.map((zone) => {
              const isCurrent = currentZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onWarpToZone(zone)}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 overflow-hidden rounded-lg border px-2 py-1 text-left text-[11px] font-medium whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-[#EAB949] ${
                    isCurrent
                      ? 'border-white/30 bg-[#172039] text-white'
                      : 'border-white/10 bg-[#0F162A]/85 text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                  style={
                    isCurrent
                      ? {
                          borderColor: `${zone.accent}90`,
                          boxShadow: `0 0 14px -6px ${zone.accent}`,
                        }
                      : undefined
                  }
                  title={`วาร์ปไปยัง ${zone.nameTh}`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: zone.accent }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{zone.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
