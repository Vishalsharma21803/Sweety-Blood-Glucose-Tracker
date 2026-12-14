import { Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { ROUTES } from './constants/routes';
import { GuestOnly, RequireRole } from './features/auth/guards';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyDoctorPage } from './pages/MyDoctorPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PatientPage } from './pages/PatientPage';
import { PatientsPage } from './pages/PatientsPage';
import { ReadingsPage } from './pages/ReadingsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SignupPage } from './pages/SignupPage';
import { TodayPage } from './pages/TodayPage';

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path={ROUTES.home} element={<LandingPage />} />

        <Route element={<GuestOnly />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.signup} element={<SignupPage />} />
        </Route>

        <Route element={<RequireRole role="patient" />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.today} element={<TodayPage />} />
            <Route path={ROUTES.readings} element={<ReadingsPage />} />
            <Route path={ROUTES.reports} element={<ReportsPage />} />
            <Route path={ROUTES.myDoctor} element={<MyDoctorPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="doctor" />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.patients} element={<PatientsPage />} />
            <Route path={`${ROUTES.patients}/:patientId`} element={<PatientPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
