import { getAllContent, getContentBySlug } from "@/lib/content";

export async function getAllNotes() {
  return getAllContent("notes");
}

export async function getNoteBySlug(rawSlug: string) {
  return getContentBySlug("notes", rawSlug);
}
