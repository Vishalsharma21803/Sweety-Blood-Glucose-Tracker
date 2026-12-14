import { Link } from 'react-router';
import { Logo } from '../components/layout/Logo';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { buttonClass } from '../components/ui/Button';
import { MAX_READINGS_PER_DAY, SLOT_LABELS, SLOTS } from '../constants/readings';
import { ROUTES, START_PAGE } from '../constants/routes';
import { useSession } from '../features/auth/session';
import { Screenshot } from '../features/landing/Screenshot';
import { usePageTitle } from '../hooks/usePageTitle';

const REPORTS = [
  { name: 'Daily', range: '15 Oct 2026', detail: 'The day you select, with every reading listed.' },
  { name: 'Month to date', range: '1 Oct – 15 Oct 2026', detail: 'From the 1st to that day.' },
  { name: 'Monthly', range: '1 Sep – 30 Sep 2026', detail: 'The whole month before.' },
];

const SECTION = 'mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20';

export function LandingPage() {
  usePageTitle('Blood glucose tracker');
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <HeaderAction />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
          <h1 className="max-w-3xl text-4xl leading-tight font-bold sm:text-6xl sm:leading-[1.05]">
            Know your blood glucose, day by day.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Record up to {MAX_READINGS_PER_DAY} readings a day. Sweety works out your highest,
            lowest and average for the day and the month.
          </p>
          <MainActions />
          <div className="mt-12">
            <Screenshot
              name="reports"
              alt="Sweety's reports page: daily, month-to-date and monthly figures above a line chart of the month."
            />
          </div>
        </section>

        <section className="bg-surface">
          <div className={SECTION}>
            <h2 className="text-3xl">Four times a day, one reading each</h2>
            <p className="mt-3 max-w-prose text-muted">
              There is one place for each time of day. If you miss one, simply leave it empty.
            </p>
            <ol className="mt-8 grid border-t-2 border-primary sm:grid-cols-4">
              {SLOTS.map((slot) => (
                <li
                  key={slot}
                  className="border-b border-line py-4 sm:border-b-0 sm:border-l sm:px-5 sm:first:border-l-0 sm:first:pl-0"
                >
                  <h3 className="text-lg">{SLOT_LABELS[slot]}</h3>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-prose text-muted">
              Typed a wrong number? Sweety checks each value as you save it, and you can edit or
              delete any reading later.
            </p>
          </div>
        </section>

        <section className={SECTION}>
          <h2 className="text-3xl">Pick a date, get three reports</h2>
          <p className="mt-3 max-w-prose text-muted">
            Each one shows your highest, lowest and average reading, and how many there were. This
            is what you get for 15 October 2026:
          </p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {REPORTS.map((report) => (
              <div key={report.name} className="py-4 sm:grid sm:grid-cols-3 sm:gap-6">
                <dt className="font-heading text-lg font-semibold">{report.name}</dt>
                <dd className="font-medium">{report.range}</dd>
                <dd className="text-muted">{report.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-surface">
          <div className={`${SECTION} grid gap-10 lg:grid-cols-[2fr_3fr] lg:items-center`}>
            <div>
              <h2 className="text-3xl">Let your doctor see the same picture</h2>
              <p className="mt-3 text-muted">
                Enter your doctor's email to share your reports. They can read them but never change
                them. Stop sharing whenever you want, and their access ends at once.
              </p>
            </div>
            <Screenshot name="doctor" alt="A doctor's view of one patient's reports in Sweety." />
          </div>
        </section>

        <section className={SECTION}>
          <h2 className="text-3xl">Start with today's reading</h2>
          <MainActions />
        </section>
      </main>

      <footer className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
          Sweety records and summarises your readings. It does not give medical advice. Talk to your
          doctor about your results.
        </p>
      </footer>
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

function MainActions() {
  const { data: session } = useSession();
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      {session ? (
        <Link to={START_PAGE[session.user.role]} className={buttonClass()}>
          Open app
        </Link>
      ) : (
        <>
          <Link to={ROUTES.signup} className={buttonClass()}>
            Create an account
          </Link>
          <Link to={ROUTES.login} className={buttonClass('secondary')}>
            Try the demo
          </Link>
        </>
      )}
    </div>
  );
}
