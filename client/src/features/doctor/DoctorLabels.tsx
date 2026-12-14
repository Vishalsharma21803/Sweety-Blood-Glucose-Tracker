import type { Doctor } from '../../types';

/** Specialty, clinic, and how far the account can be trusted. */
export function DoctorDetails({ doctor }: { doctor: Doctor }) {
  return (
    <>
      <p className="text-muted wrap-anywhere">
        {[doctor.specialty, doctor.clinic].filter(Boolean).join(', ')}
      </p>
      <p className="mt-1.5 flex flex-wrap gap-2 text-sm font-medium">
        <span className="rounded border border-control px-1.5">Not verified</span>
        {doctor.isDemo && (
          <span className="rounded bg-dawn px-1.5 text-on-light">Demo account</span>
        )}
      </p>
    </>
  );
}
