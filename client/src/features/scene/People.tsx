import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useId } from 'react';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import type { Role } from '../../types';

/** Head and neck. The neck ends at 0,0. */
function PatientHead() {
  return (
    <>
      <path
        d="M-46 -78C-52 -128 -18 -146 8 -142C44 -138 54 -108 48 -72C56 -44 52 -22 40 -12L-38 -12C-52 -28 -50 -52 -46 -78Z"
        fill="#2a1d2e"
      />
      <path d="M-15 -42H17V6Q1 20 -15 6Z" fill="#b5714a" />
      <path
        d="M-32 -86Q-34 -118 0 -118Q36 -118 36 -84V-64Q34 -30 4 -30Q-28 -30 -32 -64Z"
        fill="#cf8a5f"
      />
      <path
        d="M-36 -78C-36 -112 -14 -124 4 -122C30 -122 42 -104 40 -80C24 -84 8 -94 0 -106C-6 -92 -20 -82 -36 -78Z"
        fill="#2a1d2e"
      />
      <g stroke="#2a1d2e" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M-20 -70q6 5 12 0M12 -70q6 5 12 0" />
        <path d="M-8 -50q9 8 19 0" />
      </g>
    </>
  );
}

function DoctorHead() {
  return (
    <>
      <path d="M-15 -42H17V6Q1 20 -15 6Z" fill="#8a5437" />
      <path
        d="M-34 -86Q-34 -120 0 -120Q36 -120 36 -86V-64Q34 -28 2 -28Q-30 -28 -34 -64Z"
        fill="#a66a47"
      />
      <path
        d="M-38 -80C-44 -120 -22 -138 6 -138C34 -140 46 -116 39 -80L33 -92C26 -104 16 -108 2 -107C-14 -107 -28 -104 -32 -92Z"
        fill="#1c2336"
      />
      <g fill="none" stroke="#0f172a" strokeWidth="3">
        <circle cx="-14" cy="-74" r="11" />
        <circle cx="18" cy="-74" r="11" />
        <path d="M-3 -75q5 -4 10 0M-8 -48q10 8 20 0" strokeLinecap="round" />
      </g>
      <circle cx="-14" cy="-73" r="2.8" fill="#0f172a" />
      <circle cx="18" cy="-73" r="2.8" fill="#0f172a" />
    </>
  );
}

/** A round portrait for choosing between patient and doctor. */
export function RolePortrait({ role, className }: { role: Role; className: string }) {
  return (
    <svg aria-hidden viewBox="-60 -150 120 120" className={`rounded-full ${className}`}>
      <rect
        x="-60"
        y="-150"
        width="120"
        height="120"
        fill={role === 'doctor' ? '#bfe5de' : '#ffd78a'}
      />
      <g transform="translate(0 -18) scale(.82)">
        {role === 'doctor' ? <DoctorHead /> : <PatientHead />}
      </g>
    </svg>
  );
}

/** Stands a little back when the picture is about the other person. */
const STEP_BACK = { patient: 'translate(-34px, 46px)', doctor: 'translate(34px, 46px)' };

interface SharingSceneProps {
  /** Who the picture is about. Leave out to show both the same. */
  focus?: Role;
  className?: string;
}

/** A patient and a doctor looking at the same chart. Decoration only. */
export function SharingScene({ focus, className }: SharingSceneProps) {
  const clipId = useId();
  const reducedMotion = useReducedMotion();
  const styleOf = (role: Role) => ({
    transform: focus && focus !== role ? STEP_BACK[role] : 'none',
  });
  return (
    <svg
      aria-hidden
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMax meet"
      className={className}
    >
      <clipPath id={clipId}>
        <rect x="-200" width="1040" height="400" />
      </clipPath>
      <rect x="196" y="20" width="248" height="156" rx="12" fill="#fff" />
      <path d="M220 60H420M220 96H420M220 132H420" stroke="#e2e8f0" strokeWidth="2" />
      {/* A new key draws the line again, from the side of the person in focus. */}
      <m.path
        key={focus}
        d={focus === 'doctor' ? 'M414 58L348 106L284 78L226 128' : 'M226 128L284 78L348 106L414 58'}
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: DURATION.scene, ease: EASE_ARRIVE }}
        fill="none"
        stroke="#0f766e"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="#fff" stroke="#0f766e" strokeWidth="5">
        <circle cx="226" cy="128" r="8" />
        <circle cx="284" cy="78" r="8" />
        <circle cx="348" cy="106" r="8" />
        <circle cx="414" cy="58" r="8" />
      </g>
      <g clipPath={`url(#${clipId})`}>
        <g className="transition-transform duration-400 ease-arrive" style={styleOf('patient')}>
          <PatientBody />
        </g>
        <g className="transition-transform duration-400 ease-arrive" style={styleOf('doctor')}>
          <DoctorBody />
        </g>
      </g>
    </svg>
  );
}

function PatientBody() {
  return (
    <>
      <path d="M66 400Q60 268 128 246Q160 268 192 246Q262 264 258 400V480H66Z" fill="#9d174d" />
      <path d="M136 244Q160 274 186 244L192 248Q160 290 128 248Z" fill="#be2a67" />
      <g transform="translate(160 250)">
        <PatientHead />
      </g>
      <path
        d="M86 330Q100 396 190 372"
        stroke="#be2a67"
        strokeWidth="36"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="204" cy="364" r="18" fill="#cf8a5f" />
      <g transform="rotate(10 219 338)">
        <rect x="194" y="296" width="50" height="84" rx="9" fill="#0f172a" />
        <rect x="200" y="304" width="38" height="64" rx="4" fill="#d7f0eb" />
      </g>
      <path
        d="M206 344l10-14 9 8 10-16"
        stroke="#0f766e"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M196 372q10 6 22 0"
        stroke="#cf8a5f"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function DoctorBody() {
  return (
    <>
      <path d="M382 400Q378 268 446 246Q480 270 512 246Q582 264 576 400V480H382Z" fill="#fff" />
      <path d="M450 245L480 340L510 245Q480 264 450 245Z" fill="#1d4ed8" />
      <path d="M450 245L436 262L480 352L524 262L510 245L480 336Z" fill="#d5dee6" />
      <path
        d="M452 258Q440 318 464 326M508 258Q516 300 506 322"
        stroke="#0f172a"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="506" cy="332" r="11" fill="#64748b" stroke="#0f172a" strokeWidth="5" />
      <g transform="translate(480 250)">
        <DoctorHead />
      </g>
      <path
        d="M556 322Q552 390 462 382"
        stroke="#e8eef2"
        strokeWidth="36"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="448" cy="378" r="18" fill="#a66a47" />
      <g transform="rotate(-8 424 344)">
        <rect x="390" y="302" width="64" height="84" rx="6" fill="#8a4b1f" />
        <rect x="396" y="312" width="52" height="68" rx="2" fill="#fff" />
        <rect x="408" y="296" width="28" height="12" rx="4" fill="#0f172a" />
        <path
          d="M403 328h36M403 342h36M403 356h22"
          stroke="#64748b"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M440 372q10-4 14 6"
        stroke="#a66a47"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}
