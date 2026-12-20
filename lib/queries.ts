import { prisma } from "@/lib/prisma";

const articleCardInclude = {
  category: true,
  author: true,
  translator: true,
  series: true,
  tags: true,
} as const;

export async function getHomeData() {
  const [coverStory, featuredArticles, latestArticles, categories, ongoingSeries] =
    await Promise.all([
      prisma.article.findFirst({
        where: { status: "PUBLISHED", isCoverStory: true },
        orderBy: { publishedAt: "desc" },
        include: articleCardInclude,
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED", isFeatured: true, isCoverStory: false },
        orderBy: { publishedAt: "desc" },
        take: 3,
        include: articleCardInclude,
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 8,
        include: articleCardInclude,
      }),
      prisma.category.findMany({
        orderBy: { order: "asc" },
        include: {
          _count: {
            select: {
              articles: { where: { status: "PUBLISHED" } },
            },
          },
          articles: {
            where: { status: "PUBLISHED" },
            orderBy: { publishedAt: "desc" },
            take: 2,
            include: articleCardInclude,
          },
        },
      }),
      prisma.series.findMany({
        orderBy: { updatedAt: "desc" },
        include: {
          _count: {
            select: {
              articles: { where: { status: "PUBLISHED" } },
            },
          },
          articles: {
            where: { status: "PUBLISHED" },
            orderBy: { episodeNumber: "asc" },
            take: 3,
            select: {
              id: true,
              title: true,
              slug: true,
              episodeNumber: true,
            },
          },
        },
      }),
    ]);

  const effectiveCover =
    coverStory ?? latestArticles[0] ?? null;

  return {
    coverStory: effectiveCover,
    featuredArticles:
      featuredArticles.length > 0
        ? featuredArticles
        : latestArticles.filter((a) => a.id !== effectiveCover?.id).slice(0, 3),
    latestArticles,
    categories,
    ongoingSeries,
  };
}

export async function getCategoryPageData(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) return null;

  const articles = await prisma.article.findMany({
    where: { categoryId: category.id, status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { episodeNumber: "asc" }],
    include: articleCardInclude,
  });

  let relatedSeries: Awaited<ReturnType<typeof prisma.series.findMany>> = [];
  if (slug === "dharabahik-rachana" || slug === "dharabahik-tarjama") {
    const seriesType = slug === "dharabahik-rachana" ? "RACHANA" : "TARJAMA";
    relatedSeries = await prisma.series.findMany({
      where: { type: seriesType },
      orderBy: { updatedAt: "desc" },
    });
  }

  return { category, articles, relatedSeries };
}

export async function getArticleBySlug(slug: string) {
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      category: true,
      author: true,
      translator: true,
      tags: true,
      series: {
        include: {
          articles: {
            where: { status: "PUBLISHED" },
            orderBy: { episodeNumber: "asc" },
            select: {
              id: true,
              title: true,
              slug: true,
              episodeNumber: true,
              publishedAt: true,
            },
          },
        },
      },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    return null;
  }

  const otherWorks = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: article.id },
      OR: [{ authorId: article.authorId }, { translatorId: article.authorId }],
    },
    orderBy: { publishedAt: "desc" },
    take: 4,
    include: {
      category: true,
    },
  });

  return { article, otherWorks };
}

export async function getSeriesBySlug(slug: string) {
  return prisma.series.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: [{ episodeNumber: "asc" }, { publishedAt: "asc" }],
        include: articleCardInclude,
      },
    },
  });
}

export async function getAuthorBySlug(slug: string) {
  return prisma.author.findUnique({
    where: { slug },
    include: {
      articlesAuthored: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: articleCardInclude,
      },
      articlesTranslated: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: articleCardInclude,
      },
    },
  });
}

export interface ArchiveFilters {
  category?: string;
  tag?: string;
  year?: number;
  month?: number;
}

export async function getArchiveData(filters: ArchiveFilters) {
  const [categories, tags, allPublishedDates, allArticles] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { publishedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        ...(filters.category ? { category: { slug: filters.category } } : {}),
        ...(filters.tag ? { tags: { some: { slug: filters.tag } } } : {}),
        ...(filters.year
          ? {
              publishedAt: {
                gte: new Date(
                  Date.UTC(filters.year, filters.month ? filters.month - 1 : 0, 1)
                ),
                lt: new Date(
                  Date.UTC(
                    filters.month === 12
                      ? filters.year + 1
                      : filters.month
                        ? filters.year
                        : filters.year + 1,
                    filters.month ? (filters.month === 12 ? 0 : filters.month) : 0,
                    1
                  )
                ),
              },
            }
          : {}),
      },
      orderBy: { publishedAt: "desc" },
      include: articleCardInclude,
    }),
  ]);

  // If month is chosen without year, filter by month across all years
  const articles =
    !filters.year && filters.month
      ? allArticles.filter(
          (art) => new Date(art.publishedAt).getUTCMonth() + 1 === filters.month
        )
      : allArticles;

  // Build unique years and year-month counts
  const yearsSet = new Set<number>();
  const monthBuckets = new Map<string, { year: number; month: number; count: number }>();

  for (const row of allPublishedDates) {
    const dt = new Date(row.publishedAt);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    yearsSet.add(y);
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const existing = monthBuckets.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      monthBuckets.set(key, { year: y, month: m, count: 1 });
    }
  }

  return {
    articles,
    categories,
    tags,
    years: Array.from(yearsSet).sort((a, b) => b - a),
    monthlyArchive: Array.from(monthBuckets.values()),
  };
}

export async function searchPublishedArticles(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: articleCardInclude,
  });

  return articles.filter((art) => {
    const haystacks = [
      art.title,
      art.subtitle ?? "",
      art.excerpt,
      art.author.name,
      art.translator?.name ?? "",
      art.category.nameBn,
      art.series?.title ?? "",
    ];
    return haystacks.some((text) => text.toLowerCase().includes(q));
  });
}
