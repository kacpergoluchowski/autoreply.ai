import { Button } from "@/components/button";
import { ProfilePickerDialog } from "@/features/businesses/profile-picker-dialog";

export function ProfilePicker({ folder, title, action, label, fieldName, options, submitLabel, error, emptyMessage }: {
  folder: string;
  title: string;
  action: (data: FormData) => Promise<void>;
  label: string;
  fieldName: string;
  options: { id: string; name: string }[] | null;
  submitLabel: string;
  error?: string;
  emptyMessage?: string;
}) {
  return (
    <ProfilePickerDialog folder={folder} title={title}>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {options?.length ? (
        <form action={action} className="mt-4 grid gap-4">
          <label className="grid gap-2">
            {label}
            <select name={fieldName} className="min-h-12 w-full min-w-0 rounded-xl border border-[#dddfee] bg-white px-3">
              {options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <Button type="submit">{submitLabel}</Button>
        </form>
      ) : emptyMessage && <p className="mt-3 text-sm text-[#354364]">{emptyMessage}</p>}
    </ProfilePickerDialog>
  );
}
