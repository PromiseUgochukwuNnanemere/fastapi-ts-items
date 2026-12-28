import { useEffect, useState } from "react";
import { getItems, createItem, updateItem, deleteItem } from "./api";
import type { Item, ItemInput } from "./types";
import ItemRow from "./ItemRow";
import "./App.css";

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await getItems());
    } catch {
      setError("Failed to load items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      const created = await createItem({
        name: name.trim(),
        description: description.trim() || null,
      });
      setItems((prev) => [...prev, created]);
      setName("");
      setDescription("");
    } catch {
      setError("Failed to create item");
    }
  }

  async function handleUpdate(id: number, input: ItemInput) {
    setError(null);
    try {
      const updated = await updateItem(id, input);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } catch {
      setError("Failed to update item");
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch {
      setError("Failed to delete item");
    }
  }

  return (
    <main className="app">
      <h1>Items</h1>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleCreate} className="form">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="name" />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="description"
        />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <ul className="list">
          {items.map((it) => (
            <ItemRow key={it.id} item={it} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </main>
  );
}
