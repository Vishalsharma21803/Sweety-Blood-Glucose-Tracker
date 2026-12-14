import { Link } from 'react-router';
import { Logo } from '../components/layout/Logo';
import { SiteFooter } from '../components/layout/SiteFooter';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { buttonClass, type ButtonVariant } from '../components/ui/Button';
import { DOCTOR_SIGNUP, HOME_SECTIONS, ROUTES, START_PAGE } from '../constants/routes';
import { DemoButton } from '../features/auth/DemoButton';
import { useSession } from '../features/auth/session';
import { DayDemo } from '../features/landing/DayDemo';
import { HowItWorks } from '../features/landing/HowItWorks';
import { Questions } from '../features/landing/Questions';
import { ReportPreview } from '../features/landing/ReportPreview';
import { SharingScene } from '../features/scene/People';
import { Stars } from '../features/scene/Sky';
import { StillLife } from '../features/scene/StillLife';
import { usePageTitle } from '../hooks/usePageTitle';

const SECTION = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24';
const HEADING = 'text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl';

export function LandingPage() {
  usePageTitle('Blood glucose tracker');
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden gap-1 lg:flex">
          {HOME_SECTIONS.map(({ id, label }) => (
            <Link key={id} to={`#${id}`} className={buttonClass('quiet', 'font-medium!')}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <HeaderAction />
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-5 px-4 pt-5 pb-8 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-14">
          <h1 className="text-[clamp(2.6rem,5.1vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-0.032em]">
            See your whole day in four readings.
          </h1>
          <div>
            <p className="max-w-prose text-lg text-muted">
              Add your blood glucose when you wake up and after each meal. Sweety works out the
              highest, lowest and average, for today and for the month.
            </p>
            <MainActions />
          </div>
        </section>

        <DayDemo />

        <section id="how-it-works" className="bg-dawn text-on-light">
          <div className={SECTION}>
            <h2 className={HEADING}>Write it down once, use it all month</h2>
            <HowItWorks />
          </div>
        </section>

        <section id="reports" className="bg-day text-on-light">
          <div
            className={`${SECTION} grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-14`}
          >
            <div>
              <h2 className={HEADING}>Pick a date, get three reports</h2>
              <p className="mt-4 max-w-prose text-lg">
                Every reading you save goes straight into your day, your month so far and the month
                before. Switch between them to see how 15 October looks.
              </p>
            </div>
            <ReportPreview />
          </div>
        </section>

        <section
          id="for-doctors"
          data-tone="dark"
          className="overflow-hidden bg-noon-deep text-on-dark"
        >
          <div className="mx-auto grid max-w-6xl gap-x-14 px-4 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-2">
            <div className="pb-10 lg:pb-24">
              <h2 className={HEADING}>You and your doctor, looking at the same chart</h2>
              <p className="mt-4 max-w-prose text-lg">
                Patients choose one doctor and can stop sharing at any time. Doctors see everyone
                who chose them in one list, with the last seven days and who has not added a reading
                today.
              </p>
              <Link to={DOCTOR_SIGNUP} className={buttonClass('onDark', 'mt-7')}>
                Create a doctor account
              </Link>
            </div>
            <SharingScene className="w-full self-end" />
          </div>
        </section>

        <section id="questions">
          <div className={`${SECTION} grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14`}>
            <h2 className={HEADING}>Questions people ask first</h2>
            <Questions />
          </div>
        </section>

        <section data-tone="dark" className="relative overflow-hidden bg-night text-on-dark">
          <div className="relative mx-auto grid max-w-6xl gap-x-14 px-4 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div className="pb-12 lg:pb-24">
              <h2 className={HEADING}>Tomorrow morning, start with one number.</h2>
              <MainActions onDark />
            </div>
            <div className="relative mx-auto w-72 pt-24 lg:w-96 lg:pt-0">
              <Stars className="absolute inset-x-0 bottom-0 h-72 w-full lg:h-105" />
              <StillLife slot="after_dinner" className="scene-active relative w-full" />
            </div>
          </div>
          <div className="relative h-2.5 bg-night-hill" />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function HeaderAction() {
  const { data: session } = useSession();
  if (session) return null;
  return (
    <Link to={ROUTES.login} className={buttonClass('quiet')}>
      Log in
    </Link>
  );
}

function MainActions({ onDark = false }: { onDark?: boolean }) {
  const { data: session } = useSession();
  const main: ButtonVariant = onDark ? 'onDark' : 'primary';

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {session ? (
        <Link to={START_PAGE[session.user.role]} className={buttonClass(main)}>
          Open app
        </Link>
      ) : (
        <>
          <Link to={ROUTES.signup} className={buttonClass(main)}>
            Create an account
          </Link>
          <DemoButton className={buttonClass(onDark ? 'outlineOnDark' : 'secondary')}>
            Try the demo
          </DemoButton>
        </>
      )}
    </div>
  );
}
