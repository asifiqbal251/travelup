import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * The trip's name, editable in the save control before it is saved. It arrives
 * pre-filled with the suggested name, and an empty field simply falls back to
 * that suggestion — the name never blocks a save.
 */
export default function TripNameInput({ id, value, placeholder, onChange }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-wn-text-2-l">
        Trip name
      </Label>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        maxLength={80}
        className="min-h-11 bg-wn-surface-l"
      />
      <p className="text-[13px] text-wn-text-3-l">
        Optional — keep the suggestion or give it your own name.
      </p>
    </div>
  );
}