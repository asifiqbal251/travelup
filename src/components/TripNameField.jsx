import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";

/**
 * A saved trip's name, renamed in place. Only the name changes — the rest of the
 * snapshot is untouched. An empty name is allowed: it reverts to the automatic
 * suggestion rather than leaving the trip nameless.
 */
export default function TripNameField({ name, onRename }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  const startEditing = () => {
    setDraft(name);
    setEditing(true);
  };

  const save = (e) => {
    e.preventDefault();
    onRename(draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <form onSubmit={save} className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[12rem] space-y-1.5">
          <Label htmlFor="saved-trip-name" className="text-xs font-medium text-wn-text-2-l">
            Trip name
          </Label>
          <Input
            id="saved-trip-name"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={name}
            maxLength={80}
            autoFocus
            className="min-h-11 bg-wn-surface-l"
          />
        </div>
        <Button type="submit" className="min-h-11">Save name</Button>
        <Button type="button" variant="ghost" onClick={() => setEditing(false)} className="min-h-11">
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <h2 className="font-display text-xl font-bold text-wn-text-l">{name}</h2>
      <Button
        variant="ghost"
        size="sm"
        onClick={startEditing}
        aria-label={`Rename ${name}`}
        className="min-h-11"
      >
        <Pencil className="w-4 h-4 mr-1.5" /> Rename
      </Button>
    </div>
  );
}