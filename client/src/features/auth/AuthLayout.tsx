import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '../../components/layout/Logo';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { DURATION } from '../../constants/motion';
import { ROUTES } from '../../constants/routes';

interface AuthLayoutProps {
  title: string;
  /** The large line in the picture. A new one fades in. */
  pitch: string;
  picture: ReactNode;
  /** Colours of the picture side. */
  pictureClass: string;
  children: ReactNode;
}

/** A form with a picture beside it, or above it on small screens. */
export function AuthLayout({ title, pitch, picture, pictureClass, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-4 py-3 sm:px-6">
        <Link to={ROUTES.home} aria-label="Sweety home" className="rounded-md py-1.5">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="grid grow lg:grid-cols-[1.08fr_1fr]">
        <div
          aria-hidden
          className={`relative flex flex-col justify-between overflow-hidden transition-colors duration-400 ease-arrive ${pictureClass}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={pitch}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: DURATION.fast } }}
              transition={{ duration: DURATION.base }}
              className="relative px-4 pt-5 font-heading text-2xl leading-tight font-extrabold tracking-tight text-balance sm:px-6 lg:max-w-lg lg:p-13 lg:text-[2.75rem] lg:leading-[1.08]"
            >
              {pitch}
            </m.p>
          </AnimatePresence>
          {picture}
        </div>
        <div className="grid place-items-center px-4 py-8 sm:px-6 lg:py-12">
          <div className="w-full max-w-110">
            <h1 className="mb-6 text-3xl font-extrabold tracking-tight">{title}</h1>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
