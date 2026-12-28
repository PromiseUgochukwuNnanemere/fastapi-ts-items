import { useState } from "react";
import type { Item, ItemInput } from "./types";

interface Props {
  item: Item;
  onUpdate: (id: number, input: ItemInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function ItemRow({ item, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description ?? "");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onUpdate(item.id, {
        name: name.trim(),
        description: description.trim() || null,
      });
      setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await onDelete(item.id);
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <li className="row">
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="description"
        />
        <button onClick={save} disabled={busy}>Save</button>
        <button onClick={() => setEditing(false)} disabled={busy}>Cancel</button>
      </li>
    );
  }

  return (
    <li className="row">
      <span>
        <strong>{item.name}</strong>
        {item.description ? ` — ${item.description}` : ""}
      </span>
      <button onClick={() => setEditing(true)} disabled={busy}>Edit</button>
      <button onClick={remove} disabled={busy}>Delete</button>
    </li>
  );
}
