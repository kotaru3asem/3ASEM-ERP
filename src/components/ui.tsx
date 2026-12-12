import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/* ---------------- 3D Tilt Card ---------------- */
export function TiltCard({ children, className = '', intensity = 10 }: {
  children: React.ReactNode; className?: string; intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');
  const [glow, setGlow] = useState({ x: 50, y: 50, on: false });

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * -intensity;
    const ry = (px - 0.5) * intensity;
    setTransform(`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(12px)`);
    setGlow({ x: px * 100, y: py * 100, on: true });
  };
  const onLeave = () => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg)');
    setGlow((g) => ({ ...g, on: false }));
  };

  return (
    <div
      ref={ref}
      className={`tilt-card relative overflow-hidden ${className}`}
      style={{ transform, transition: 'transform 0.15s ease-out' }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {glow.on && (
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(var(--accent),0.14), transparent 55%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className={`glass-strong relative z-10 w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-2xl p-6 max-h-[90vh] overflow-y-auto`}
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">{title}</h3>
              <button onClick={onClose} className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Skeleton ---------------- */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}

/* ---------------- Buttons ---------------- */
export function NeonButton({ children, onClick, className = '', variant = 'solid', disabled, type }: {
  children: React.ReactNode; onClick?: () => void; className?: string;
  variant?: 'solid' | 'ghost' | 'danger'; disabled?: boolean; type?: 'button' | 'submit';
}) {
  const base = 'relative inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed';
  const styles = variant === 'solid'
    ? 'gradient-accent text-white shadow-lg hover:shadow-[0_0_24px_rgba(var(--accent),0.45)]'
    : variant === 'danger'
      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500/25'
      : 'bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:border-[rgba(var(--accent),0.4)]';
  return (
    <button type={type ?? 'button'} onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}

/* ---------------- Stat chip / badge ---------------- */
export function Badge({ children, tone = 'neutral' }: {
  children: React.ReactNode; tone?: 'neutral' | 'success' | 'warn' | 'danger' | 'accent';
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-white/8 text-white/70 border-white/15',
    success: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/35',
    warn: 'bg-amber-500/12 text-amber-300 border-amber-500/35',
    danger: 'bg-rose-500/12 text-rose-300 border-rose-500/35',
    accent: 'accent-soft accent-text border-[rgba(var(--accent),0.4)]',
  };
  return <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold ${tones[tone]}`}>{children}</span>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-white/60">{label}</span>
      {children}
    </label>
  );
}
