import { useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import type { OfficeMember, OfficeRole, Vec3 } from "../../../../shared/office-hub";

const ROLE_COLOR: Record<OfficeRole, string> = {
  ceo: "#f59e0b",
  lead: "#8b5cf6",
  member: "#3b82f6",
};

const SPEED = 6; // units/sec
const SEND_INTERVAL_MS = 100;

/**
 * A simple free-roam meeting room (Pha 1.5). Each member is a capsule avatar
 * with a name tag; the local user walks with WASD and their position is synced
 * through the hub. Real rigged characters + animations come in the Art phase.
 */
export default function MeetingRoom3D({
  members,
  selfId,
  selfName,
  selfRole,
  onMove,
  onOpenBoard,
  boardLabel,
}: {
  members: OfficeMember[];
  selfId: string;
  selfName: string;
  selfRole: OfficeRole;
  onMove: (p: Vec3) => void;
  onOpenBoard?: () => void;
  boardLabel?: string;
}): React.JSX.Element {
  return (
    <Canvas camera={{ position: [0, 9, 12], fov: 50 }} shadows>
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 12, 6]} intensity={1.1} castShadow />
      <Floor />
      <Board onClick={onOpenBoard} label={boardLabel ?? "Board"} />
      {members
        .filter((m) => m.id !== selfId && m.online)
        .map((m) => (
          <Avatar
            key={m.id}
            position={m.position ?? spawnFor(m.id)}
            color={ROLE_COLOR[m.role]}
            name={m.displayName}
          />
        ))}
      <Player
        startAt={spawnFor(selfId)}
        color={ROLE_COLOR[selfRole]}
        name={selfName}
        onMove={onMove}
      />
      <OrbitControls
        enablePan={false}
        minDistance={6}
        maxDistance={28}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0.8, 0]}
      />
    </Canvas>
  );
}

function Board({
  onClick,
  label,
}: {
  onClick?: () => void;
  label: string;
}): React.JSX.Element {
  return (
    <group position={[0, 1.6, -11]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
        castShadow
      >
        <boxGeometry args={[7, 3.2, 0.2]} />
        <meshStandardMaterial color="#e8edf5" />
      </mesh>
      <Html position={[0, 0, 0.12]} center distanceFactor={16} occlude={false}>
        <div className="board3d-label">📋 {label}</div>
      </Html>
    </group>
  );
}

function Floor(): React.JSX.Element {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#1f2433" />
      <gridHelper
        args={[40, 40, "#39405a", "#2a3047"]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </mesh>
  );
}

function AvatarBody({ color }: { color: string }): React.JSX.Element {
  return (
    <mesh position={[0, 0.7, 0]} castShadow>
      <capsuleGeometry args={[0.3, 0.8, 6, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function NameTag({ name }: { name: string }): React.JSX.Element {
  return (
    <Html position={[0, 1.7, 0]} center distanceFactor={12} occlude={false}>
      <div className="meeting3d-tag">{name}</div>
    </Html>
  );
}

function Avatar({
  position,
  color,
  name,
}: {
  position: Vec3;
  color: string;
  name: string;
}): React.JSX.Element {
  return (
    <group position={[position.x, 0, position.z]}>
      <AvatarBody color={color} />
      <NameTag name={name} />
    </group>
  );
}

function Player({
  startAt,
  color,
  name,
  onMove,
}: {
  startAt: Vec3;
  color: string;
  name: string;
  onMove: (p: Vec3) => void;
}): React.JSX.Element {
  const group = useRef<{ position: { x: number; z: number; set: (x: number, y: number, z: number) => void } } | null>(null);
  const keys = useRef<Set<string>>(new Set());
  const lastSent = useRef(0);
  const pos = useRef({ x: startAt.x, z: startAt.z });

  useEffect(() => {
    const down = (e: KeyboardEvent): void => {
      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      keys.current.add(e.key.toLowerCase());
    };
    const up = (e: KeyboardEvent): void => {
      keys.current.delete(e.key.toLowerCase());
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((_state, delta) => {
    const k = keys.current;
    let dx = 0;
    let dz = 0;
    if (k.has("w") || k.has("arrowup")) dz -= 1;
    if (k.has("s") || k.has("arrowdown")) dz += 1;
    if (k.has("a") || k.has("arrowleft")) dx -= 1;
    if (k.has("d") || k.has("arrowright")) dx += 1;
    if (dx !== 0 || dz !== 0) {
      const len = Math.hypot(dx, dz);
      pos.current.x = clamp(pos.current.x + (dx / len) * SPEED * delta, -19, 19);
      pos.current.z = clamp(pos.current.z + (dz / len) * SPEED * delta, -19, 19);
      group.current?.position.set(pos.current.x, 0, pos.current.z);
      const now = performance.now();
      if (now - lastSent.current > SEND_INTERVAL_MS) {
        lastSent.current = now;
        onMove({ x: pos.current.x, y: 0, z: pos.current.z });
      }
    }
  });

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <group ref={group as any} position={[startAt.x, 0, startAt.z]}>
      <AvatarBody color={color} />
      <NameTag name={`${name} ✦`} />
    </group>
  );
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Deterministic, spread-out spawn point so avatars don't stack at the origin. */
function spawnFor(id: string): Vec3 {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const angle = ((h >>> 0) % 360) * (Math.PI / 180);
  const radius = 2 + ((h >>> 8) % 5);
  return { x: Math.cos(angle) * radius, y: 0, z: Math.sin(angle) * radius };
}
