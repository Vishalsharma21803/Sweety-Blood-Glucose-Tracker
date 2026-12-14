import type { Role } from '../../types';
import { RolePortrait } from '../scene/People';

const ROLES: { role: Role; label: string }[] = [
  { role: 'patient', label: 'Patient' },
  { role: 'doctor', label: 'Doctor' },
];

interface RolePickerProps {
  value: Role;
  onChange: (role: Role) => void;
}

export function RolePicker({ value, onChange }: RolePickerProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-heading font-medium">I am a</legend>
      <div className="grid grid-cols-2 gap-3">
        {ROLES.map(({ role, label }) => (
          <label
            key={role}
            className="flex min-h-18 cursor-pointer items-center gap-3 rounded-lg border border-control px-3 py-2 font-heading font-semibold transition-colors duration-200 hover:bg-surface has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="role"
              value={role}
              checked={value === role}
              onChange={() => onChange(role)}
              className="sr-only"
            />
            <RolePortrait role={role} className="size-12 shrink-0" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
