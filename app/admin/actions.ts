"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { estimateReadingTimeMinutes, slugifyText } from "@/lib/constants";

async function requireEditor() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("অননুমোদিত প্রবেশ। অনুগ্রহ করে পুনরায় লগইন করুন।");
  }
  return session.user;
}

export async function loginAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/admin",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।" };
      }
      return { error: "লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।" };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function saveArticleAction(formData: FormData) {
  await requireEditor();

  const id = String(formData.get("id") ?? "").trim() || null;
  const title = String(formData.get("title") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const subtitle = String(formData.get("subtitle") ?? "").trim() || null;
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const coverImage = String(formData.get("coverImage") ?? "").trim() || null;
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const authorId = String(formData.get("authorId") ?? "").trim();
  const translatorId = String(formData.get("translatorId") ?? "").trim() || null;
  const seriesId = String(formData.get("seriesId") ?? "").trim() || null;
  const episodeNumberRaw = String(formData.get("episodeNumber") ?? "").trim();
  const episodeNumber =
    seriesId && episodeNumberRaw && Number.isFinite(Number(episodeNumberRaw))
      ? Number(episodeNumberRaw)
      : null;
  const tagsInput = String(formData.get("tags") ?? "").trim();
  const publishedAtRaw = String(formData.get("publishedAt") ?? "").trim();
  const status = formData.get("status") === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const isFeatured = formData.get("isFeatured") === "on";
  const isCoverStory = formData.get("isCoverStory") === "on";

  if (!title || !excerpt || !content || !categoryId || !authorId) {
    throw new Error("শিরোনাম, সারসংক্ষেপ, মূল লেখা, বিভাগ ও লেখক নির্বাচন করা আবশ্যক।");
  }

  let slug = rawSlug ? slugifyText(rawSlug) : slugifyText(title);
  if (!slug) {
    slug = `article-${Date.now()}`;
  }

  // Ensure slug uniqueness
  const existingSlug = await prisma.article.findUnique({ where: { slug } });
  if (existingSlug && existingSlug.id !== id) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const publishedAt = publishedAtRaw ? new Date(publishedAtRaw) : new Date();
  const readingTime = estimateReadingTimeMinutes(content);

  // Parse comma-separated tags
  const tagNames = tagsInput
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const tagIds: { id: string }[] = [];
  for (const name of tagNames) {
    const tagSlug = slugifyText(name);
    const savedTag = await prisma.tag.upsert({
      where: { slug: tagSlug },
      update: { name },
      create: { name, slug: tagSlug },
    });
    tagIds.push({ id: savedTag.id });
  }

  // If marked as cover story, unset previous cover stories
  if (isCoverStory && status === "PUBLISHED") {
    await prisma.article.updateMany({
      where: { isCoverStory: true, ...(id ? { id: { not: id } } : {}) },
      data: { isCoverStory: false },
    });
  }

  if (id) {
    await prisma.article.update({
      where: { id },
      data: {
        title,
        slug,
        subtitle,
        excerpt,
        content,
        coverImage,
        categoryId,
        authorId,
        translatorId,
        seriesId,
        episodeNumber,
        readingTime,
        publishedAt,
        status,
        isFeatured,
        isCoverStory,
        tags: {
          set: tagIds,
        },
      },
    });
  } else {
    await prisma.article.create({
      data: {
        title,
        slug,
        subtitle,
        excerpt,
        content,
        coverImage,
        categoryId,
        authorId,
        translatorId,
        seriesId,
        episodeNumber,
        readingTime,
        publishedAt,
        status,
        isFeatured,
        isCoverStory,
        tags: {
          connect: tagIds,
        },
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath("/search");
  revalidatePath("/admin");
  revalidatePath("/admin/articles");
  redirect("/admin/articles");
}

export async function deleteArticleAction(formData: FormData) {
  await requireEditor();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  await prisma.article.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath("/admin");
  revalidatePath("/admin/articles");
}

export async function createAuthorAction(formData: FormData) {
  await requireEditor();
  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const era = String(formData.get("era") ?? "").trim() || null;
  const roleTitle = String(formData.get("roleTitle") ?? "").trim() || null;
  const bio = String(formData.get("bio") ?? "").trim();

  if (!name || !bio) {
    throw new Error("লেখকের নাম এবং পরিচিতি আবশ্যক।");
  }

  let slug = rawSlug ? slugifyText(rawSlug) : slugifyText(name);
  const existing = await prisma.author.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  await prisma.author.create({
    data: { name, slug, era, roleTitle, bio },
  });

  revalidatePath("/admin/authors");
  revalidatePath("/admin/articles/new");
}

export async function createSeriesAction(formData: FormData) {
  await requireEditor();
  const title = String(formData.get("title") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const type = formData.get("type") === "TARJAMA" ? "TARJAMA" : "RACHANA";
  const status = formData.get("status") === "COMPLETED" ? "COMPLETED" : "ONGOING";

  if (!title || !description) {
    throw new Error("ধারাবাহিকের শিরোনাম ও বিবরণ আবশ্যক।");
  }

  let slug = rawSlug ? slugifyText(rawSlug) : slugifyText(title);
  const existing = await prisma.series.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  await prisma.series.create({
    data: { title, slug, description, type, status },
  });

  revalidatePath("/");
  revalidatePath("/admin/series");
  revalidatePath("/admin/articles/new");
}

export async function updateSeriesStatusAction(formData: FormData) {
  await requireEditor();
  const id = String(formData.get("id") ?? "").trim();
  const status = formData.get("status") === "COMPLETED" ? "COMPLETED" : "ONGOING";
  if (!id) return;

  await prisma.series.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/");
  revalidatePath("/admin/series");
}
