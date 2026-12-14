import { Link } from 'react-router';
import { DOCTOR_SIGNUP, HOME_SECTIONS, REPOSITORY_URL, ROUTES } from '../../constants/routes';
import { DemoButton } from '../../features/auth/DemoButton';
import { useSession } from '../../features/auth/session';
import { Logo } from './Logo';

const LINK = 'inline-flex min-h-11 items-center underline-offset-4 hover:underline';

const MEDICAL_NOTE =
  'Sweety records and summarises your readings. It does not give medical advice. Talk to your doctor about your results.';

/** The full footer of the start page. */
export function SiteFooter() {
  const { data: session } = useSession();
  return (
    <footer data-tone="dark" className="bg-night text-on-dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-on-dark-muted">{MEDICAL_NOTE}</p>
        </div>
        <FooterList title="On this page">
          {HOME_SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <Link to={`${ROUTES.home}#${id}`} className={LINK}>
                {label}
              </Link>
            </li>
          ))}
        </FooterList>
        <FooterList title="Your account">
          <li>
            <Link to={ROUTES.signup} className={LINK}>
              Create an account
            </Link>
          </li>
          <li>
            <Link to={DOCTOR_SIGNUP} className={LINK}>
              Join as a doctor
            </Link>
          </li>
          <li>
            <Link to={ROUTES.login} className={LINK}>
              Log in
            </Link>
          </li>
          {!session && (
            <li>
              <DemoButton className={LINK}>Try the demo</DemoButton>
            </li>
          )}
        </FooterList>
        <FooterList title="Project">
          <li>
            <a href={REPOSITORY_URL} className={LINK}>
              Source code on GitHub
            </a>
          </li>
        </FooterList>
      </div>
    </footer>
  );
}

function FooterList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-2 text-lg">{title}</h2>
      <ul className="text-on-dark-muted">{children}</ul>
    </nav>
  );
}

/** One line under the pages of the app. */
export function AppFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-6 text-sm text-muted sm:px-6">
        <p className="max-w-prose">{MEDICAL_NOTE}</p>
        <Link
          to={`${ROUTES.home}#questions`}
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Questions
        </Link>
      </div>
    </footer>
  );
}
