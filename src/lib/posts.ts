import { getAllContent, getContentBySlug } from "@/lib/content";

export async function getAllPosts() {
  return getAllContent("posts");
}

export async function getPostBySlug(rawSlug: string) {
  return getContentBySlug("posts", rawSlug);
}
