import axios from "axios";
import type { Item, ItemInput } from "./types";

const API_BASE = "http://localhost:8000";

export async function getItems(): Promise<Item[]> {
  const res = await axios.get<Item[]>(`${API_BASE}/items`);
  return res.data;
}

export async function createItem(input: ItemInput): Promise<Item> {
  const res = await axios.post<Item>(`${API_BASE}/items`, input);
  return res.data;
}

export async function updateItem(id: number, input: ItemInput): Promise<Item> {
  const res = await axios.put<Item>(`${API_BASE}/items/${id}`, input);
  return res.data;
}

export async function deleteItem(id: number): Promise<void> {
  await axios.delete(`${API_BASE}/items/${id}`);
}
