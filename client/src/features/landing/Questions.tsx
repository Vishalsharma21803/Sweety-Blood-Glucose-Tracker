import { ChevronDown } from 'lucide-react';
import { MAX_GLUCOSE, MIN_GLUCOSE, UNIT } from '../../constants/readings';

const QUESTIONS = [
  {
    question: 'Who can see my readings?',
    answer:
      'Only you, until you choose a doctor. That one doctor can then see your readings and reports. When you stop sharing, their access ends at once.',
  },
  {
    question: 'Can my doctor change anything?',
    answer: 'No. Doctors can only look. Adding, editing and deleting readings is up to you.',
  },
  {
    question: 'Does Sweety tell me if a reading is good or bad?',
    answer:
      'No, that would be medical advice. You can enter the target range you agreed with your doctor, and Sweety draws it on your chart.',
  },
  {
    question: 'What if I type a wrong number?',
    answer: `Sweety accepts whole numbers from ${MIN_GLUCOSE} to ${MAX_GLUCOSE} ${UNIT}. You can edit or delete any reading later, and your reports follow.`,
  },
  {
    question: 'Does Sweety check that doctors are real?',
    answer:
      'No. Anyone can open a doctor account, so every doctor is marked as not verified. Only share with a doctor you know.',
  },
];

export function Questions() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {QUESTIONS.map(({ question, answer }) => (
        <details key={question} name="questions" className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading text-lg font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
            {question}
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-muted transition-transform duration-200 ease-arrive group-open:rotate-180"
            />
          </summary>
          <p className="max-w-prose animate-[fade-in_220ms_ease-out] pb-5 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
