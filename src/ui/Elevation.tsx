import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { disciplines } from '../engine';
import './elevation.css';

/** Turn discipline scores into the wall's courses, foundation first. */
export function coursesFor(scores: { id: string; score: number }[]): Course[] {
  return scores.map((s) => {
    const d = disciplines.find((x) => x.id === s.id)!;
    return { id: s.id, index: d.index, name: d.name, score: s.score };
  });
}

export interface Course {
  id: string;
  index: string;
  name: string;
  score: number;
}

interface Props {
  courses: Course[]; // bottom course first
  lean: number; // degrees, for the readout label
  overall: number;
  title: string; // accessible description
  interactive?: boolean;
  build?: boolean; // animate the wall course by course on mount
}

// Drawing frame (SVG user units).
const W = 790;
const H = 720;
const ANCHOR = { x: 132, y: 64 };
const LENGTH = 520;
const GROUND = 648;
const COURSE_H = 52;
const WALL_X = 168;
const WALL_W = 214;
const BRICK = 53.5;
const MAX_DRIFT = 17; // px of horizontal drift a course gets at score 0

// Pendulum constants: period of roughly 2.2s, settling in a few seconds.
const G_OVER_L = 8.2;
const DAMPING = 1.05;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function hatchFor(score: number): string | null {
  if (score < 40) return 'dense';
  if (score < 60) return 'mid';
  if (score < 80) return 'light';
  return null;
}

export function Elevation({ courses, lean, overall, title, interactive = true, build = true }: Props) {
  const uid = useId().replace(/:/g, '');
  const reduced = prefersReducedMotion();
  const [theta, setTheta] = useState(() => (interactive && !reduced ? -0.5 : 0));
  const [built, setBuilt] = useState(() => (build && !reduced ? 0 : courses.length));
  const state = useRef({ theta: interactive && !reduced ? -0.5 : 0, omega: 0, dragging: false, lastT: 0, lastTheta: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const raf = useRef<number | null>(null);

  // Course geometry: each course shifts right by its own drift; the wall leans as drift accumulates.
  const geometry = useMemo(() => {
    let offset = 0;
    return courses.map((c, i) => {
      const drift = ((100 - Math.max(0, Math.min(100, c.score))) / 100) * MAX_DRIFT;
      offset += drift;
      const y = GROUND - (i + 1) * COURSE_H;
      return { ...c, x: WALL_X + offset, y, drift, i };
    });
  }, [courses]);

  const topOffset = geometry.length ? geometry[geometry.length - 1]!.x - WALL_X : 0;

  // Stepped build: one course every 90ms.
  useEffect(() => {
    if (built >= courses.length) return;
    const t = window.setTimeout(() => setBuilt((b) => b + 1), built === 0 ? 260 : 90);
    return () => window.clearTimeout(t);
  }, [built, courses.length]);

  // Physics loop. Runs only while the bob is moving or held, then stops.
  const kick = () => {
    if (raf.current !== null || reduced) return;
    const s = state.current;
    s.lastT = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - s.lastT) / 1000);
      s.lastT = now;
      if (!s.dragging) {
        // Semi-implicit Euler is stable at this step size.
        s.omega += (-G_OVER_L * Math.sin(s.theta) - DAMPING * s.omega) * dt;
        s.theta += s.omega * dt;
      }
      setTheta(s.theta);
      if (!s.dragging && Math.abs(s.theta) < 0.0008 && Math.abs(s.omega) < 0.002) {
        s.theta = 0;
        s.omega = 0;
        setTheta(0);
        raf.current = null;
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (interactive && !reduced) {
      const t = window.setTimeout(kick, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    },
    [],
  );

  const toLocal = (e: React.PointerEvent): { x: number; y: number } => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const onDown = (e: React.PointerEvent<SVGGElement>) => {
    if (!interactive || reduced) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const s = state.current;
    s.dragging = true;
    s.omega = 0;
    s.lastTheta = s.theta;
    kick();
  };
  const onMove = (e: React.PointerEvent<SVGGElement>) => {
    const s = state.current;
    if (!s.dragging) return;
    const p = toLocal(e);
    const next = Math.max(-0.95, Math.min(0.95, Math.atan2(p.x - ANCHOR.x, Math.max(40, p.y - ANCHOR.y))));
    const now = performance.now();
    const dt = Math.max(0.008, (now - s.lastT) / 1000);
    s.omega = (next - s.lastTheta) / dt;
    s.lastTheta = next;
    s.theta = next;
  };
  const onUp = () => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.omega = Math.max(-6, Math.min(6, s.omega));
    kick();
  };
  const nudge = (dir: number) => {
    if (reduced) return;
    state.current.omega += dir * 1.4;
    kick();
  };

  const bob = { x: ANCHOR.x + LENGTH * Math.sin(theta), y: ANCHOR.y + LENGTH * Math.cos(theta) };
  const deg = (theta * 180) / Math.PI;
  const settled = Math.abs(deg) < 0.4;
  const topCourse = geometry[geometry.length - 1];

  return (
    <figure className="elevation">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${uid}-t`} className="elevation-svg">
        <title id={`${uid}-t`}>{title}</title>
        <defs>
          <pattern id={`${uid}-dense`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#15171a" strokeWidth="1.6" />
          </pattern>
          <pattern id={`${uid}-mid`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#15171a" strokeWidth="1" />
          </pattern>
          <pattern id={`${uid}-light`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="14" stroke="#15171a" strokeWidth="0.7" />
          </pattern>
          <pattern id={`${uid}-earth`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#15171a" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Datum beam the line hangs from */}
        <rect x={60} y={36} width={170} height={16} fill={`url(#${uid}-earth)`} stroke="#15171a" strokeWidth="1.2" />
        <line x1={40} y1={52} x2={260} y2={52} stroke="#15171a" strokeWidth="1.6" />
        <text x={60} y={26} className="ev-label">Datum</text>

        {/* True vertical reference */}
        <line x1={ANCHOR.x} y1={ANCHOR.y} x2={ANCHOR.x} y2={GROUND} stroke="#2340ff" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 6" />

        {/* Ground */}
        <rect x={40} y={GROUND} width={W - 80} height={22} fill={`url(#${uid}-earth)`} />
        <line x1={40} y1={GROUND} x2={W - 40} y2={GROUND} stroke="#15171a" strokeWidth="2" />

        {/* Wall, course by course */}
        {geometry.map((c) => {
          const visible = c.i < built;
          const hatch = hatchFor(c.score);
          const offset = c.i % 2 === 0 ? 0 : BRICK / 2;
          const joints: number[] = [];
          for (let x = offset + BRICK; x < WALL_W - 4; x += BRICK) joints.push(x);
          return (
            <g key={c.id} className="ev-course" style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(-10px)' }}>
              <rect x={c.x} y={c.y} width={WALL_W} height={COURSE_H} fill="#f6f6f3" stroke="#15171a" strokeWidth="1.4" />
              {hatch && <rect x={c.x} y={c.y} width={WALL_W} height={COURSE_H} fill={`url(#${uid}-${hatch})`} opacity="0.55" />}
              {joints.map((j) => (
                <line key={j} x1={c.x + j} y1={c.y} x2={c.x + j} y2={c.y + COURSE_H} stroke="#15171a" strokeWidth="1" />
              ))}
              {/* leader to the course label */}
              <line x1={c.x + WALL_W + 8} y1={c.y + COURSE_H / 2} x2={560} y2={c.y + COURSE_H / 2} stroke="#a9aca6" strokeWidth="1.4" strokeDasharray="1.5 4" strokeLinecap="round" />
              <text x={606} y={c.y + COURSE_H / 2 + 7} textAnchor="end" className="ev-score">
                {c.score}
              </text>
              <text x={618} y={c.y + COURSE_H / 2 + 5} className="ev-course-name">
                <tspan className="ev-idx">{c.index}</tspan> {c.name}
              </text>
            </g>
          );
        })}

        {/* Lean dimension at the top of the wall */}
        {topCourse && built >= courses.length && (
          <g className="ev-dim">
            <line x1={ANCHOR.x} y1={topCourse.y - 22} x2={topCourse.x} y2={topCourse.y - 22} stroke="#2340ff" strokeWidth="1.2" />
            <line x1={ANCHOR.x} y1={topCourse.y - 30} x2={ANCHOR.x} y2={topCourse.y - 14} stroke="#2340ff" strokeWidth="1.2" />
            <line x1={topCourse.x} y1={topCourse.y - 30} x2={topCourse.x} y2={topCourse.y - 2} stroke="#2340ff" strokeWidth="1.2" />
            <line x1={WALL_X} y1={GROUND} x2={topCourse.x} y2={topCourse.y} stroke="#2340ff" strokeWidth="1" strokeDasharray="5 4" />
            <text x={topCourse.x + 10} y={topCourse.y - 40} className="ev-lean">
              {lean.toFixed(1)}° off true
            </text>
            <text x={topCourse.x + 10} y={topCourse.y - 20} className="ev-label">
              {Math.round(topOffset)} units at the top · index {overall}
            </text>
          </g>
        )}

        {/* The plumb line and bob */}
        <line x1={ANCHOR.x} y1={ANCHOR.y} x2={bob.x} y2={bob.y - 30} stroke="#2340ff" strokeWidth="1.8" />
        <circle cx={ANCHOR.x} cy={ANCHOR.y} r={4.5} fill="#15171a" />
        <g
          className={interactive && !reduced ? 'ev-bob is-live' : 'ev-bob'}
          transform={`translate(${bob.x} ${bob.y}) rotate(${-deg})`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          tabIndex={interactive && !reduced ? 0 : -1}
          role={interactive && !reduced ? 'button' : undefined}
          aria-label={interactive && !reduced ? 'Plumb bob. Drag it or press the arrow keys to swing it; it settles on true vertical.' : undefined}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudge(-1);
            } else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              nudge(1);
            }
          }}
        >
          <rect x={-26} y={-42} width={52} height={62} fill="transparent" />
          <rect x={-5} y={-32} width={10} height={7} fill="#15171a" />
          <path d="M-13 -25 H13 L15 -4 L0 22 L-15 -4 Z" fill="#a8823a" stroke="#15171a" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M-13 -25 H-3 L-4 -4 L0 22 L-15 -4 Z" fill="#d2b06a" />
          <path d="M-13 -25 H13 L15 -4 L0 22 L-15 -4 Z" fill="none" stroke="#15171a" strokeWidth="1.3" strokeLinejoin="round" />
          <line x1={-15} y1={-4} x2={15} y2={-4} stroke="#15171a" strokeWidth="1" />
        </g>
        <text x={ANCHOR.x - 18} y={GROUND + 44} className="ev-label" textAnchor="start">
          {settled ? 'True vertical' : `Swing ${deg > 0 ? '+' : ''}${deg.toFixed(1)}°`}
        </text>
      </svg>
    </figure>
  );
}
