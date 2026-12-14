import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { SLOT_LABELS, UNIT } from '../../constants/readings';
import { RolePortrait } from '../scene/People';
import { SlotIcon } from '../scene/SlotIcon';

const STEPS: { title: string; text: string; picture: ReactNode }[] = [
  {
    title: 'Add a reading',
    text: 'One number when you wake up and one after each meal. Missed one? Leave it empty.',
    picture: (
      <div className="flex w-full max-w-72 items-center gap-3 rounded-lg bg-white p-3 md:max-lg:gap-2 text-on-light">
        <SlotIcon slot="after_breakfast" />
        <span className="grow text-sm leading-tight font-medium">
          {SLOT_LABELS.after_breakfast}
        </span>
        <span className="font-heading text-xl font-bold tabular-nums">142</span>
        <span className="text-sm md:max-lg:hidden">{UNIT}</span>
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#0f766e] text-white">
          <Check className="size-4" strokeWidth={3} />
        </span>
      </div>
    ),
  },
  {
    title: 'Look at your month',
    text: 'Pick any date. Your highest, lowest and average are already worked out.',
    picture: (
      <svg viewBox="0 0 280 88" className="h-22 w-full max-w-72" fill="none">
        <path
          d="M8 62L52 34L96 50L140 20L184 44L228 28L272 52"
          stroke="#0f172a"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g fill="#fff" stroke="#0f172a" strokeWidth="5">
          <circle cx="8" cy="62" r="5.5" />
          <circle cx="140" cy="20" r="5.5" />
          <circle cx="272" cy="52" r="5.5" />
        </g>
      </svg>
    ),
  },
  {
    title: 'Share with your doctor',
    text: 'Choose your doctor from the list. They see your reports but cannot change them.',
    picture: (
      <div className="flex w-full max-w-72 items-center">
        <RolePortrait role="patient" className="size-20 shrink-0 ring-4 ring-white" />
        <span className="h-1.5 grow bg-on-light" />
        <RolePortrait role="doctor" className="size-20 shrink-0 ring-4 ring-white" />
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
      {STEPS.map((step, index) => (
        <li key={step.title}>
          <div aria-hidden className="flex h-24 items-center">
            {step.picture}
          </div>
          <h3 className="mt-4 text-xl font-bold">
            {index + 1}. {step.title}
          </h3>
          <p className="mt-1.5 max-w-prose">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
