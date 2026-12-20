import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, estimateReadingTimeMinutes } from "../lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding খাতামুন নাবিঈন database...");

  // 1. Admin & Editor Users
  const adminPassword = await bcrypt.hash("Admin@123456", 10);
  const editorPassword = await bcrypt.hash("Editor@123456", 10);

  await prisma.user.upsert({
    where: { email: "admin@khatamunnabiyyin.com" },
    update: { name: "প্রধান সম্পাদক", passwordHash: adminPassword, role: "ADMIN" },
    create: {
      name: "প্রধান সম্পাদক",
      email: "admin@khatamunnabiyyin.com",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "editor@khatamunnabiyyin.com" },
    update: { name: "সহকারী সম্পাদক", passwordHash: editorPassword, role: "EDITOR" },
    create: {
      name: "সহকারী সম্পাদক",
      email: "editor@khatamunnabiyyin.com",
      passwordHash: editorPassword,
      role: "EDITOR",
    },
  });

  // 2. Categories (7 content sections)
  const categoryMap: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameBn: cat.nameBn,
        nameEn: cat.nameEn,
        description: cat.description,
        order: cat.order,
      },
      create: {
        nameBn: cat.nameBn,
        nameEn: cat.nameEn,
        slug: cat.slug,
        description: cat.description,
        order: cat.order,
      },
    });
    categoryMap[cat.slug] = saved.id;
  }

  // 3. Authors & Translators
  const shibli = await prisma.author.upsert({
    where: { slug: "allama-shibli-nomani" },
    update: {},
    create: {
      name: "আল্লামা শিবলি নোমানি (রহ.)",
      slug: "allama-shibli-nomani",
      era: "১৮৫৭–১৯১৪ খ্রি.",
      roleTitle: "ক্লাসিক্যাল সিরাতকার ও ঐতিহাসিক",
      bio: "উপমহাদেশের অন্যতম শ্রেষ্ঠ ইসলামি চিন্তাবিদ, ঐতিহাসিক ও 'সীরাতুন নবী' গ্রন্থের প্রণেতা। ঐতিহাসিক সমালোচনার আধুনিক পদ্ধতি ও ধ্রুপদী ইসলামি সূত্রের সমন্বয়ে তাঁর সিরাত-গবেষণা আজও অনন্য।",
    },
  });

  const nadwi = await prisma.author.upsert({
    where: { slug: "abul-hasan-ali-nadwi" },
    update: {},
    create: {
      name: "মাওলানা আবুল হাসান আলী নদভী (রহ.)",
      slug: "abul-hasan-ali-nadwi",
      era: "১৯১৪–১৯৯৯ খ্রি.",
      roleTitle: "মনীষী ও সিরাতবেত্তা",
      bio: "বিংশ শতাব্দীর প্রখ্যাত দাঈ, ঐতিহাসিক ও 'নবীয়ে রহমত' (আস-সীরাতুন নাবাবিয়্যাহ) গ্রন্থের রচয়িতা। মানবিক ইতিহাসের প্রেক্ষাপটে নবুয়তের তাৎপর্য ব্যাখ্যায় তিনি অনবদ্য অবদান রেখেছেন।",
    },
  });

  const ibrahim = await prisma.author.upsert({
    where: { slug: "dr-ibrahim-khalil" },
    update: {},
    create: {
      name: "ড. মুহাম্মদ ইব্রাহিম খলিল",
      slug: "dr-ibrahim-khalil",
      era: "সমকালীন",
      roleTitle: "সিরাত গবেষক ও প্রাবন্ধিক",
      bio: "ইসলামি ইতিহাস ও মদিনা যুগের রাষ্ট্রীয় ও সামাজিক কাঠামো নিয়ে নিয়মিত গবেষণা করেন। বিভিন্ন সাহিত্য ও গবেষণা পত্রিকায় তাঁর প্রবন্ধ প্রকাশিত হয়েছে।",
    },
  });

  const mahmud = await prisma.author.upsert({
    where: { slug: "maulana-mahmudul-hasan" },
    update: {},
    create: {
      name: "মাওলানা মাহমুদুল হাসান",
      slug: "maulana-mahmudul-hasan",
      era: "সমকালীন",
      roleTitle: "অনুবাদক ও সিরাত-সাহিত্যিক",
      bio: "আরবি ও উর্দু ধ্রুপদী সিরাতগ্রন্থ অনুবাদ এবং বাংলা সিরাত-সাহিত্য চর্চায় নিবেদিত লেখক ও অনুবাদক।",
    },
  });

  // 4. Tags
  const tagDefs = [
    { name: "মক্কী জীবন", slug: "makki-jibon" },
    { name: "মাদানি যুগ", slug: "madani-jug" },
    { name: "মদিনার সনদ", slug: "madinar-sonod" },
    { name: "দাওয়াত ও আখলাক", slug: "dawat-o-akhlaq" },
    { name: "সিরাত গবেষণা", slug: "seerah-research" },
    { name: "নাত ও কবিতা", slug: "naat-o-kobita" },
    { name: "সিরাতকার জীবনী", slug: "biographers" },
  ];
  const tagMap: Record<string, string> = {};
  for (const t of tagDefs) {
    const saved = await prisma.tag.upsert({
      where: { slug: t.slug },
      update: { name: t.name },
      create: t,
    });
    tagMap[t.slug] = saved.id;
  }

  // 5. Series (1 original essay series with 3 episodes, 1 translation series with 2 episodes)
  const seriesRachana = await prisma.series.upsert({
    where: { slug: "madinar-sonod-rashtrodorshon" },
    update: {},
    create: {
      title: "মদিনার সনদ ও নবীজির রাষ্ট্রদর্শন",
      slug: "madinar-sonod-rashtrodorshon",
      description:
        "হিজরতের পর মদিনায় বহুত্ববাদী সমাজের শান্তিপূর্ণ সহাবস্থান, ন্যায়বিচার ও নাগরিক অধিকারের ঐতিহাসিক দলিল 'সহিফায়ে মদিনা'-র বিশ্লেষণধর্মী ধারাবাহিক।",
      type: "RACHANA",
      status: "ONGOING",
    },
  });

  const seriesTarjama = await prisma.series.upsert({
    where: { slug: "seeratun-nabi-tarjama" },
    update: {},
    create: {
      title: "সীরাতুন নবী: ঐতিহাসিক পদ্ধতির পাঠ",
      slug: "seeratun-nabi-tarjama",
      description:
        "আল্লামা শিবলি নোমানি (রহ.)-এর কালজয়ী 'সীরাতুন নবী' গ্রন্থের ভূমিকা ও সিরাতশাস্ত্রের মৌলিক উৎসতত্ত্বের ধারাবাহিক বাংলা তরজমা।",
      type: "TARJAMA",
      status: "ONGOING",
    },
  });

  // 6. Articles (10 rich articles covering all 7 categories & multiple dates)
  const articlesData = [
    {
      title: "রাহমাতুল্লিল আলামিন: মানবতার ইতিহাসে নবুয়তের আলোকবর্তিকা",
      slug: "rahmatullil-alamin-nobuoter-alokbortika",
      subtitle: "জাহেলিয়াতের অন্ধকার থেকে নৈতিক ও আধ্যাত্মিক নবজাগরণের ঐতিহাসিক পাঠ",
      excerpt:
        "রাসুলুল্লাহ (সা.)-এর আগমন কেবল একটি গোত্র বা অঞ্চলের সংস্কার ছিল না; বরং তা ছিল সমগ্র মানবসভ্যতার বিবেককে জাগ্রত করার এক চিরন্তন অনুগ্রহ।",
      categoryId: categoryMap["prabandha"],
      authorId: ibrahim.id,
      coverImage: "/images/articles/makkah-desert-dawn.jpg",
      publishedAt: new Date("2026-12-12T09:00:00Z"),
      isCoverStory: true,
      isFeatured: true,
      tagSlugs: ["dawat-o-akhlaq", "seerah-research"],
      content: `
        <p>ষষ্ঠ শতাব্দীর আরব উপদ্বীপ ও তৎকালীন বিশ্বসভ্যতা যখন নৈতিক অবক্ষয়, গোত্রীয় হানাহানি ও কুসংস্কারের তিমিরে নিমজ্জিত, তখন হেরা গুহার নির্জনতা থেকে উচ্চারিত প্রথম ওহির বাণী মানবজাতির চিন্তাজগতে এক মহাবিপ্লবের সূচনা করে।</p>
        <figure>
          <img src="/images/articles/hera-jabal-noor.jpg" alt="জাবালে নূর ও হেরা গুহার প্রান্তর" />
          <figcaption>জাবালে নূরের চূড়া ও হেরা গুহার নির্জন পর্বতপ্রান্তর — যেখান থেকে মানবতার মুক্তির প্রথম ওহি অবতীর্ণ হয়েছিল।</figcaption>
        </figure>
        <blockquote dir="rtl" class="font-arabic">وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ</blockquote>
        <p>কোরআনুল কারিমের এই ঘোষণা (সূরা আম্বিয়া: ১০৭) সিরাত পাঠের মূল চাবিকাঠি। নবী করিম (সা.)-এর জীবনের প্রতিটি অধ্যায়—মক্কার নির্যাতিত দিনগুলো থেকে শুরু করে মদিনার রাষ্ট্রপরিচালনা পর্যন্ত—এই সর্বজনীন করুণা ও প্রজ্ঞারই জীবন্ত ভাষ্য।</p>
        <h2>নৈতিক চরিত্রের পূর্ণতা</h2>
        <p>নবুয়ত-পূর্ব চল্লিশ বছরেই মক্কাবাসীর কাছে তিনি 'আল-আমিন' ও 'আস-সাদিক' হিসেবে সুপ্রতিষ্ঠিত ছিলেন। তাঁর দাওয়াতের শক্তি কেবল বাগ্মিতায় নয়, বরং চারিত্রিক সততা ও মানুষের প্রতি অকৃত্রিম মমত্ববোধের মধ্যে নিহিত ছিল।</p>
        <h3>ক্ষমা ও সহনশীলতার অনুপম আদর্শ</h3>
        <p>তায়েফের ময়দানে রক্তাক্ত হয়েও তিনি ধ্বংসের বদদোয়া করেননি; বরং অনাগত প্রজন্মের হেদায়েতের জন্য প্রার্থনা করেছেন। মক্কা বিজয়ের দিনেও প্রতিশোধের পরিবর্তে উচ্চারিত হয়েছে সাধারণ ক্ষমার ঐতিহাসিক বাণী।</p>
      `,
    },
    {
      title: "নবুয়তের পূর্বে রাসুলুল্লাহ (সা.)-এর আধ্যাত্মিক প্রস্তুতি ও হেরা পর্বতের নির্জনতা",
      slug: "nobuoter-purbe-hera-porboter-nirjonota",
      subtitle: "সালাফ ও আকাবিরদের দৃষ্টিতে 'তাহান্নুস'-এর তাৎপর্য",
      excerpt:
        "নবুয়ত লাভের পূর্ববর্তী বছরগুলোতে জাবালে নূরের হেরা গুহায় রাসুলুল্লাহ (সা.)-এর ধ্যানমগ্নতা ও ইবাদতের স্বরূপ নিয়ে মাওলানা আবুল হাসান আলী নদভী (রহ.)-এর বিশ্লেষণের অনুবাদ।",
      categoryId: categoryMap["sabishesh"],
      authorId: nadwi.id,
      translatorId: mahmud.id,
      coverImage: "/images/articles/hera-jabal-noor.jpg",
      publishedAt: new Date("2026-12-05T10:00:00Z"),
      isFeatured: true,
      tagSlugs: ["makki-jibon", "dawat-o-akhlaq"],
      content: `
        <p>মক্কার কোলাহলপূর্ণ পরিবেশ ও মূর্তিপূজার অসারতা থেকে দূরে সরে গিয়ে নবী করিম (সা.) নবুয়তের কয়েক বছর আগে থেকেই হেরা গুহায় একান্ত সময় কাটানো শুরু করেন। সিরাতের প্রাচীন গ্রন্থগুলোতে এই অবস্থাকে 'তাহান্নুস' বলা হয়েছে।</p>
        <figure>
          <img src="/images/articles/hera-jabal-noor.jpg" alt="হেরা গুহা ও জাবালে নূর" />
          <figcaption>মক্কা উপত্যকার উত্তর-পূর্বে অবস্থিত জাবালে নূর ও হেরা গুহার পাথুরে চূড়া।</figcaption>
        </figure>
        <blockquote dir="rtl" class="font-arabic">حُبِّبَ إِلَيْهِ الْخَلَاءُ، وَكَانَ يَخْلُو بِغَارِ حِرَاءٍ فَيَتَحَنَّثُ فِيهِ اللَّيَالِيَ ذَوَاتِ الْعَدَدِ</blockquote>
        <p>ইমাম বুখারি (রহ.) উম্মুল মুমিনিন আয়েশা (রা.) থেকে বর্ণনা করেন যে, ওহির সূচনা হয়েছিল সত্য স্বপ্নের মাধ্যমে; এরপর তাঁর নিকট নির্জনতা প্রিয় হয়ে ওঠে।</p>
        <h2>নিভৃত সাধনার গভীরতা</h2>
        <p>এই নির্জনতা কোনো পলায়নপর বৈরাগ্য ছিল না; বরং এটি ছিল মহা-দায়িত্ব গ্রহণের পূর্বে আত্মিক স্বচ্ছতা ও তাওহিদী চেতনার গভীর প্রস্তুতি। বিশ্বজগতের স্রষ্টার সাথে নিবিড় সংযোগ স্থাপনের মাধ্যমেই তিনি অনাগত সংগ্রামের জন্য মানসিকভাবে প্রস্তুত হয়েছিলেন।</p>
      `,
    },
    {
      title: "মরুভাস্করের আবির্ভাব ও বাংলা সিরাত-সাহিত্যের প্রথম প্রভাত",
      slug: "morubhaskorer-abirbhav-bangla-seerah",
      subtitle: "বিংশ শতাব্দীর বাংলা গদ্যে সিরাতচর্চার পুনর্পাঠ",
      excerpt:
        "বাংলা ভাষায় রচিত ধ্রুপদী সিরাতগ্রন্থগুলোর ভাষাশৈলী, ঐতিহাসিক নিষ্ঠা ও সাহিত্যিক সৌন্দর্যের এক সংক্ষিপ্ত মূল্যায়ন ও পুনর্পাঠ।",
      categoryId: categoryMap["punarpath"],
      authorId: ibrahim.id,
      coverImage: "/images/articles/classical-seerah-manuscripts.jpg",
      publishedAt: new Date("2026-11-22T08:30:00Z"),
      isFeatured: true,
      tagSlugs: ["seerah-research", "makki-jibon"],
      content: `
        <p>উনিশ শতকের শেষার্ধ ও বিশ শতকের প্রারম্ভে বাংলা গদ্যে যখন ইসলামি ঐতিহ্য ও ইতিহাস রচনার নতুন ধারা প্রবাহিত হয়, তখন সিরাত-সাহিত্য ছিল সেই নবজাগরণের কেন্দ্রবিন্দুতে।</p>
        <figure>
          <img src="/images/articles/classical-seerah-manuscripts.jpg" alt="ধ্রুপদী ইসলামি গ্রন্থ ও পান্ডুলিপি" />
          <figcaption>বাংলা ও ইসলামি ঐতিহ্যের ধ্রুপদী সিরাত-সংকলন ও প্রাচীন গ্রন্থাবলি।</figcaption>
        </figure>
        <p>শেখ আবদুর রহিম, মুনশি মেহেরুল্লাহ, মাওলানা আকরম খাঁ এবং কবি গোলাম মোস্তফার 'বিশ্বনবী' বাংলাভাষী পাঠকের হৃদয়ে রাসুলপ্রেম ও ঐতিহাসিক সচেতনতার বীজ রোপণ করেছিল।</p>
        <h2>গদ্যের ঋজুতা ও তথ্যনিষ্ঠা</h2>
        <p>এই কালজয়ী রচনাগুলোর সবচেয়ে বড় বৈশিষ্ট্য ছিল সাধু ও চলিত বাংলার সাবলীল মেলবন্ধন এবং আরবি-ফারসি শব্দের পরিমিত ব্যবহার। আধুনিক পাঠকের জন্য এগুলোর পুনর্পাঠ আমাদের সাহিত্যিক শিকড়কে চেনার সুযোগ করে দেয়।</p>
      `,
    },
    {
      title: "মদিনার সনদ ও রাষ্ট্রদর্শন — পর্ব ১: হিজরত-উত্তর মদিনার সামাজিক মানচিত্র",
      slug: "madinar-sonod-episode-1",
      subtitle: "আউস, খাজরাজ, মুহাজির ও ইহুদি গোত্রসমূহের পারস্পরিক সম্পর্কের প্রেক্ষাপট",
      excerpt:
        "হিজরতের পর ইয়াসরিব যখন 'মদিনাতুন নবী'-তে রূপান্তরিত হলো, তখন নানা গোত্র ও ধর্মীয় সম্প্রদায়কে এক সূত্রে বাঁধার ঐতিহাসিক প্রেক্ষাপট।",
      categoryId: categoryMap["dharabahik-rachana"],
      authorId: ibrahim.id,
      seriesId: seriesRachana.id,
      episodeNumber: 1,
      coverImage: "/images/articles/madinah-masjid-nabawi.jpg",
      publishedAt: new Date("2026-10-15T09:00:00Z"),
      tagSlugs: ["madani-jug", "madinar-sonod"],
      content: `
        <p>৬২২ খ্রিষ্টাব্দে রাসুলুল্লাহ (সা.) যখন মদিনায় পদার্পণ করেন, তখন মদিনা ছিল দীর্ঘ গৃহযুদ্ধে ক্লান্ত একটি নগরী। আউস ও খাজরাজের মধ্যকার বুয়াস যুদ্ধের ক্ষত তখনো শুকায়নি।</p>
        <figure>
          <img src="/images/articles/madinah-masjid-nabawi.jpg" alt="মদিনা মুনাওয়ারার খেজুরবাগান ও মসজিদে নববীর খিলান" />
          <figcaption>খেজুরবীথি ঘেরা প্রশান্ত মদিনা মুনাওয়ারা ও মসজিদে নববীর স্থাপত্য-ঐতিহ্য।</figcaption>
        </figure>
        <h2>নতুন সমাজের ভিত্তিপ্রস্তর</h2>
        <p>মসজিদে নববী নির্মাণের পাশাপাশি নবী করিম (সা.) আনসার ও মুহাজিরদের মধ্যে 'মুআখাত' বা ভ্রাতৃত্ব বন্ধন প্রতিষ্ঠা করেন। এটি কেবল অর্থনৈতিক পুনর্বাসন ছিল না, বরং রক্তের সম্পর্কের ঊর্ধ্বে ঈমানি ও মানবিক সংহতির এক অভূতপূর্ব নজির।</p>
      `,
    },
    {
      title: "মদিনার সনদ ও রাষ্ট্রদর্শন — পর্ব ২: সহিফায়ে মদিনার সাংবিধানিক ধারা",
      slug: "madinar-sonod-episode-2",
      subtitle: "'উম্মাহ' ধারণা, ধর্মীয় স্বাধীনতা ও যৌথ প্রতিরক্ষার নীতিমালা",
      excerpt:
        "ইবনে ইসহাক ও আবু উবাইদ বর্ণিত সহিফায়ে মদিনার মূল ধারাগুলোর বিশ্লেষণ এবং নাগরিক নিরাপত্তা ও ধর্মীয় স্বাধীনতার সনদ।",
      categoryId: categoryMap["dharabahik-rachana"],
      authorId: ibrahim.id,
      seriesId: seriesRachana.id,
      episodeNumber: 2,
      coverImage: "/images/articles/madinah-charter-scroll.jpg",
      publishedAt: new Date("2026-11-01T09:00:00Z"),
      tagSlugs: ["madani-jug", "madinar-sonod"],
      content: `
        <p>মদিনার সনদ বা 'সহিফায়ে মদিনা' মানব ইতিহাসের প্রথম লিখিত সংবিধান হিসেবে গবেষকদের কাছে সমাদৃত। এই দলিলে মুসলিম ও অমুসলিম সকল নাগরিকের অধিকার ও দায়িত্ব সুস্পষ্টভাবে লিপিবদ্ধ ছিল।</p>
        <figure>
          <img src="/images/articles/madinah-charter-scroll.jpg" alt="ঐতিহাসিক দলিল, কালি ও কলম" />
          <figcaption>মদিনার সনদের ঐতিহাসিক লিখন-পরম্পরার প্রতীকী উপস্থাপনা — চর্মপত্র, দোয়াত ও খাগের কলম।</figcaption>
        </figure>
        <blockquote dir="rtl" class="font-arabic">لِلْيَهُودِ دِينُهُمْ وَلِلْمُسْلِمِينَ دِينُهُمْ</blockquote>
        <p>সনদের এই ধারাটি স্পষ্ট ঘোষণা করে যে, ইহুদিরা নিজ ধর্ম পালনের পূর্ণ স্বাধীনতা ভোগ করবে এবং মুসলিমরা নিজ ধর্ম পালন করবে। বহিরাগত আক্রমণ প্রতিরোধে উভয় পক্ষ সম্মিলিতভাবে মদিনাকে রক্ষা করবে।</p>
      `,
    },
    {
      title: "মদিনার সনদ ও রাষ্ট্রদর্শন — পর্ব ৩: আইনের শাসন ও নৈতিক সার্বভৌমত্ব",
      slug: "madinar-sonod-episode-3",
      subtitle: "গোত্রীয় প্রতিশোধের অবসান ও কেন্দ্রীয় বিচারব্যবস্থার সূচনা",
      excerpt:
        "ব্যক্তিগত ও গোত্রীয় প্রতিহিংসার বদলে কেন্দ্রীয় বিচারিক কর্তৃপক্ষের কাছে বিরোধ নিষ্পত্তির মাধ্যমে কীভাবে মদিনায় আইনের শাসন প্রতিষ্ঠিত হয়েছিল।",
      categoryId: categoryMap["dharabahik-rachana"],
      authorId: ibrahim.id,
      seriesId: seriesRachana.id,
      episodeNumber: 3,
      coverImage: "/images/articles/madinah-masjid-nabawi.jpg",
      publishedAt: new Date("2026-11-18T09:00:00Z"),
      isFeatured: true,
      tagSlugs: ["madani-jug", "madinar-sonod"],
      content: `
        <p>জাহেলি আরবে অপরাধের দায়ভার পুরো গোত্রের ওপর চাপানো হতো এবং প্রতিশোধের চক্র প্রজন্মের পর প্রজন্ম চলতে থাকত। মদিনার সনদ এই রক্তক্ষয়ী প্রথার মূলোৎপাটন করে।</p>
        <figure>
          <img src="/images/articles/madinah-masjid-nabawi.jpg" alt="মদিনা মুনাওয়ারার মসজিদে নববীর প্রাঙ্গণ" />
          <figcaption>মসজিদে নববী ছিল মদিনা রাষ্ট্রের বিচার, পরামর্শ ও সামাজিক সংহতির কেন্দ্র।</figcaption>
        </figure>
        <h2>বিচারিক চূড়ান্ত কর্তৃপক্ষ</h2>
        <p>সনদে স্পষ্ট বলা হয়, নাগরিকদের মধ্যে কোনো মতভেদ বা বিবাদের উদ্ভব হলে তা আল্লাহ ও তাঁর রাসুল (সা.)-এর কাছে পেশ করতে হবে। এর ফলে ব্যক্তিগত প্রতিশোধের বদলে প্রাতিষ্ঠানিক ন্যায়বিচার প্রতিষ্ঠিত হয়।</p>
      `,
    },
    {
      title: "সীরাতুন নবী: ঐতিহাসিক পদ্ধতির পাঠ — পর্ব ১: সিরাতশাস্ত্রের উৎস ও রিজাল",
      slug: "seeratun-nabi-tarjama-episode-1",
      subtitle: "আল্লামা শিবলি নোমানি (রহ.)-এর ভূমিকা থেকে অনূদিত",
      excerpt:
        "সিরাত রচনায় কোরআন, সহিহ হাদিস এবং প্রাথমিক মাগাযি গ্রন্থগুলোর নির্ভরযোগ্যতার স্তরবিন্যাস নিয়ে আল্লামা শিবলি নোমানির অসামান্য আলোচনা।",
      categoryId: categoryMap["dharabahik-tarjama"],
      authorId: shibli.id,
      translatorId: mahmud.id,
      seriesId: seriesTarjama.id,
      episodeNumber: 1,
      coverImage: "/images/articles/classical-seerah-manuscripts.jpg",
      publishedAt: new Date("2026-09-10T09:00:00Z"),
      tagSlugs: ["seerah-research"],
      content: `
        <p>কোনো মহাপুরুষের জীবনচরিত সংকলনে ঐতিহাসিক যাচাই-বাছাই যতটা অপরিহার্য, নবী করিম (সা.)-এর সিরাত রচনায় তা তার চেয়েও বহুগুণ বেশি জরুরি।</p>
        <figure>
          <img src="/images/articles/classical-seerah-manuscripts.jpg" alt="সিরাতশাস্ত্রের প্রাচীন পান্ডুলিপি" />
          <figcaption>ইসলামি ইতিহাস ও সিরাতশাস্ত্রের প্রাচীন সংকলিত গ্রন্থ ও পান্ডুলিপি।</figcaption>
        </figure>
        <h2>সর্বোচ্চ ও বিশুদ্ধতম উৎস: আল-কোরআন</h2>
        <p>আল্লামা শিবলি নোমানি (রহ.) উল্লেখ করেন যে, সিরাতের প্রাথমিক ও সর্বাধিক নির্ভরযোগ্য উৎস হলো খোদ কোরআনুল কারিম। বদর, ওহুদ, আহযাব ও হুদাইবিয়ার অনেক সূক্ষ্ম ঐতিহাসিক প্রেক্ষাপট কোরআনের আয়াতগুলোতে সংরক্ষিত রয়েছে।</p>
      `,
    },
    {
      title: "সীরাতুন নবী: ঐতিহাসিক পদ্ধতির পাঠ — পর্ব ২: হাদিস ও মাগাযি গ্রন্থের তুলনামূলক মান",
      slug: "seeratun-nabi-tarjama-episode-2",
      subtitle: "সনদ ও দিরায়াত যাচাইয়ের মূলনীতি",
      excerpt:
        "প্রাথমিক সিরাত ও মাগাযি বর্ণনাগুলোতে ফিকহি ও ঐতিহাসিক রেওয়ায়াত গ্রহণের মানদণ্ডে মুহাদ্দিস ও ঐতিহাসিকদের দৃষ্টিভঙ্গির পার্থক্য।",
      categoryId: categoryMap["dharabahik-tarjama"],
      authorId: shibli.id,
      translatorId: mahmud.id,
      seriesId: seriesTarjama.id,
      episodeNumber: 2,
      coverImage: "/images/articles/madinah-charter-scroll.jpg",
      publishedAt: new Date("2026-10-02T09:00:00Z"),
      tagSlugs: ["seerah-research"],
      content: `
        <p>ইসলামি জ্ঞানতত্ত্বে 'আসমাউর রিজাল' বা বর্ণনাকারীদের জীবনবৃত্তান্ত যাচাইয়ের যে সুবিশাল বিজ্ঞান গড়ে উঠেছে, পৃথিবীর অন্য কোনো জাতির ইতিহাসে তার তুলনা মেলে না।</p>
        <p>আল্লামা শিবলি দেখান, আকিদা ও আহকামের ক্ষেত্রে মুহাদ্দিসগণ যে কঠোর সনদ-বিচার অনুসরণ করেছেন, সিরাতের সাধারণ ঐতিহাসিক ঘটনায় অনেক সময় ইবনে ইসহাক ও ওয়াকিদিদের বর্ণনাও তুলনামূলক বিশ্লেষণের মাধ্যমে গ্রহণ করা হয়েছে।</p>
      `,
    },
    {
      title: "মদিনার বাতাস ও কাসিদায়ে বুরদার বিরহ-আবহ",
      slug: "madinar-batas-o-qasida-burda",
      subtitle: "সিরাত-সাহিত্যে নাত ও ভক্তির চিরন্তন ধারা",
      excerpt:
        "ইমাম বুসিরি (রহ.)-এর কাসিদায়ে বুরদা থেকে শুরু করে বাংলা নাত-সাহিত্যে মদিনাপ্রেম ও নবীপ্রেমের নান্দনিক প্রকাশ।",
      categoryId: categoryMap["seerah-sahitya"],
      authorId: mahmud.id,
      coverImage: "/images/articles/qasida-madinah-arches.jpg",
      publishedAt: new Date("2025-12-19T12:00:00Z"),
      tagSlugs: ["naat-o-kobita"],
      content: `
        <p>ইসলামি সাহিত্য কেবল ইতিহাসের শুষ্ক বিবরণ নয়; হৃদয়ের গভীরতম ভালোবাসা ও আকুতিকে ছন্দময় ভাষায় প্রকাশ করার এক উজ্জ্বল ঐতিহ্য রয়েছে নাত ও কাসিদার ভেতর।</p>
        <figure>
          <img src="/images/articles/qasida-madinah-arches.jpg" alt="মদিনার গোধূলি খিলান ও আলোকিত লণ্ঠন" />
          <figcaption>গোধূলিবেলায় মদিনার স্থাপত্য-খিলান ও লণ্ঠনের প্রশান্ত আলোকচ্ছটা।</figcaption>
        </figure>
        <blockquote dir="rtl" class="font-arabic">مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا عَلَى حَبِيبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ</blockquote>
        <p>কাসিদায়ে বুরদার এই চরণটি শতাব্দীর পর শতাব্দী ধরে প্রাচ্য ও পাশ্চাত্যের মুসলিম হৃদয়ে অনুরণিত হয়ে আসছে। বাংলা কাব্যে কাজী নজরুল ইসলাম ও ফররুখ আহমদের হাতেও এই প্রেমধারা অনন্য শিল্পরূপ লাভ করেছে।</p>
      `,
    },
    {
      title: "ইবনে হিশাম (রহ.): প্রাচীনতম পূর্ণাঙ্গ সিরাত-সংকলকের জীবন ও অবদান",
      slug: "ibn-hisham-jibon-o-obodan",
      subtitle: "ইবনে ইসহাকের গ্রন্থের সম্পাদনা ও প্রামাণিক সিরাত-পরম্পরার ভিত্তিস্থাপন",
      excerpt:
        "আবদুল মালিক ইবনে হিশাম (রহ.) কীভাবে বসরার জ্ঞানমণ্ডলী থেকে উঠে এসে বিশ্বব্যাপী সর্বাধিক পঠিত প্রামাণিক সিরাতগ্রন্থ সংকলন করেছিলেন।",
      categoryId: categoryMap["jibonkotha"],
      authorId: ibrahim.id,
      coverImage: "/images/articles/classical-seerah-manuscripts.jpg",
      publishedAt: new Date("2025-11-11T09:00:00Z"),
      tagSlugs: ["biographers", "seerah-research"],
      content: `
        <p>আবু মুহাম্মদ আবদুল মালিক ইবনে হিশাম (মৃত্যু: ২১৮ হিজরি / ৮৩৩ খ্রিষ্টাব্দ) ইসলামি ইতিহাস ও সিরাতশাস্ত্রের অন্যতম ভিত্তিস্থাপক মনীষী। বসরার সমৃদ্ধ ভাষা ও ব্যাকরণ চর্চার পরিমণ্ডলে তাঁর জ্ঞানার্জন শুরু হয় এবং পরবর্তীকালে মিসরে স্থায়ী হন।</p>
        <figure>
          <img src="/images/articles/classical-seerah-manuscripts.jpg" alt="সীরাতে ইবনে হিশাম ও ধ্রুপদী পান্ডুলিপি" />
          <figcaption>বসরা ও ফুস্তাতের জ্ঞানপরিমণ্ডলে সংকলিত প্রাচীন সিরাত-পান্ডুলিপির ঐতিহ্য।</figcaption>
        </figure>
        <h2>সম্পাদনার ঐতিহাসিক নিষ্ঠা</h2>
        <p>মুহাম্মদ ইবনে ইসহাকের বিশাল সিরাত-সংকলনকে তিনি ভাষাগত ও ঐতিহাসিক সম্পাদনার মাধ্যমে পরিশীলিত রূপ দেন। আজকের 'সীরাতে ইবনে হিশাম' তাঁরই সুদক্ষ সম্পাদনা ও নিষ্ঠার অমর কীর্তি।</p>
      `,
    },
  ];

  for (const item of articlesData) {
    const readingTime = estimateReadingTimeMinutes(item.content);
    const { tagSlugs, ...rest } = item;
    await prisma.article.upsert({
      where: { slug: item.slug },
      update: {
        ...rest,
        readingTime,
        status: "PUBLISHED",
      },
      create: {
        ...rest,
        readingTime,
        status: "PUBLISHED",
        tags: {
          connect: tagSlugs.map((slug) => ({ id: tagMap[slug] })),
        },
      },
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
