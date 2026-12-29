import { CheckboxField } from '@/components/ui/Fields';
import { roleLabels } from '@/data';
import type { RoleName } from '@/types/api';
import styles from './Admin.module.scss';

interface RoleCheckboxesProps {
  selected: RoleName[];
  onChange: (roles: RoleName[]) => void;
}

export function RoleCheckboxes({ selected, onChange }: RoleCheckboxesProps) {
  return (
    <fieldset className={styles.roles}>
      <legend>Roles</legend>
      {(Object.keys(roleLabels) as RoleName[]).map((role) => (
        <CheckboxField
          key={role}
          label={roleLabels[role]}
          checked={selected.includes(role)}
          onChange={(event) =>
            onChange(event.target.checked ? [...selected, role] : selected.filter((current) => current !== role))
          }
        />
      ))}
    </fieldset>
  );
}
