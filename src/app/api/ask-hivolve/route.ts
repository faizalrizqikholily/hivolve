import { NextResponse } from "next/server";
import { z } from "zod";
import { faqs } from "../../../lib/content";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(600),
});

const hivTopicPattern = /\b(hiv|aids|human immunodeficiency|prep|pep|arv|antiretroviral|tes hiv|tes|pemeriksaan|window period|gejala|status hiv|stigma|dukungan|undetectable|viral load|kehamilan|bayi|kondom|alat suntik|paparan|terpapar|pencegahan|pengobatan|seks|seksual|sex|condom|positif hiv|menular|nular(?:in|nya)?|ketularan|tertular|penularan|transmisi|nyebar)\b|u\s*=\s*u/i;
const diagnosisPattern = /\b(apakah saya|apa saya|aku|gue|gw|saya).{0,80}\b(hiv|positif|terinfeksi|gejala|ketularan|tertular|kena|takut|cemas)\b|\b(gejala|simptom).{0,35}\b(hiv|positif)\b|\b(do i have|am i hiv|could i have hiv|did i catch hiv)\b/i;
const personalExposurePattern = /\b(aku|saya|gue|gw|kami|kita).{0,80}\b(kena|tertular|ketularan|terpapar|paparan|takut|cemas|khawatir)\b|\b(habis|baru|barusan|tadi|semalam).{0,60}\b(seks|sex|berhubungan|kondom|condom|alat suntik|darah|paparan)\b/i;
const recentExposurePattern = /\b(abis|habis|barusan|baru saja|baru terjadi|baru|tadi|semalam|kemarin|dalam 72 jam|72 jam|kondom (bocor|robek|lepas|jebol)|tanpa kondom|berbagi alat suntik|kemungkinan paparan)\b/i;
const exposureContextPattern = /\b(hiv|seks|seksual|sex|kondom|condom|alat suntik|darah|paparan|terpapar|pep|positif)\b/i;
const everydayContactPattern = /\b(pelukan|berpelukan|memeluk|bersalaman|salaman|berbagi makanan|makan bareng|toilet|nyamuk|gigitan nyamuk|batuk|bersin|berbagi alat makan)\b/i;

const sources = {
  who: {
    label: "WHO — HIV and AIDS",
    url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids",
  },
  pep: {
    label: "CDC — Preventing HIV with PEP",
    url: "https://www.cdc.gov/hiv/prevention/pep.html",
  },
  prep: {
    label: "CDC — Preventing HIV with PrEP",
    url: "https://www.cdc.gov/hiv/prevention/prep.html",
  },
  uu: {
    label: "CDC — HIV Treatment as Prevention",
    url: "https://www.cdc.gov/hiv/risk/art/index.html",
  },
};

const relatedPages = {
  transmission: { title: "Bagaimana HIV menular?", href: "/know-hiv/cara-penularan" },
  prevention: { title: "Pilihan untuk mencegah HIV", href: "/know-hiv/pencegahan" },
  prepPep: { title: "PrEP dan PEP", href: "/know-hiv/prep-dan-pep" },
  testing: { title: "Tentang tes HIV", href: "/know-hiv/tes-hiv" },
  treatment: { title: "Mengenal pengobatan ARV", href: "/know-hiv/pengobatan-arv" },
  uu: { title: "Apa arti U=U?", href: "/know-hiv/u-equals-u" },
  pregnancy: { title: "HIV, kehamilan, dan kesehatan bayi", href: "/know-hiv/hiv-dan-kehamilan" },
  support: { title: "Cara mendukung tanpa stigma", href: "/know-hiv/dukungan-tanpa-stigma" },
};

const relatedBySlug: Record<string, (typeof relatedPages)[keyof typeof relatedPages]> = {
  "cara-penularan": relatedPages.transmission,
  "hiv-dan-aids": relatedPages.treatment,
  "gejala-awal-hiv": relatedPages.testing,
  pencegahan: relatedPages.prevention,
  "prep-suntik": relatedPages.prepPep,
  "prep-dan-pep": relatedPages.prepPep,
  "tes-hiv": relatedPages.testing,
  "tes-mandiri-hiv": relatedPages.testing,
  "pengobatan-arv": relatedPages.treatment,
  "u-equals-u": relatedPages.uu,
  "hiv-dan-kehamilan": relatedPages.pregnancy,
  "dukungan-tanpa-stigma": relatedPages.support,
};

const stopWords = new Set([
  "apa", "apakah", "bagaimana", "gimana", "mengapa", "kenapa", "siapa", "kapan", "dimana",
  "aku", "saya", "gue", "gw", "kamu", "dia", "ini", "itu", "yang", "dan", "atau", "di",
  "ke", "dari", "untuk", "dengan", "pada", "dalam", "ada", "bisa", "kah", "ya", "tidak", "itu", "hiv", "aids",
  "enggak", "nggak", "gak", "ga", "dong", "sih", "nih", "deh", "kok", "lagi", "nya",
  "berapa", "lama", "minum", "bentuk", "saja",
  "do", "i", "have", "does", "can", "is", "the", "a", "an", "to", "of", "my", "me",
]);

const equivalentTerms = [
  ["menular", "nular", "nularin", "nularnya", "ketularan", "tertular", "penularan", "ditularkan", "transmisi", "nyebar"],
  ["tes", "test", "testing", "pemeriksaan", "cek", "check", "screening"],
  ["gejala", "simptom", "symptom", "tanda"],
  ["obat", "arv", "antiretroviral", "pengobatan", "terapi"],
  ["sembuh", "disembuhkan", "menyembuhkan"],
  ["hamil", "kehamilan", "mengandung"],
  ["kondom", "condom"],
  ["takut", "cemas", "khawatir", "worried", "scared"],
  ["pelukan", "berpelukan", "memeluk"],
  ["makanan", "makan"],
  ["pep", "peps"],
  ["prep", "preps"],
  ["bayi", "anak"],
];

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(gimana|gmn)\b/g, "bagaimana")
    .replace(/\b(enggak|nggak|gak|ga|gk)\b/g, "tidak")
    .replace(/\b(gw)\b/g, "gue")
    .replace(/[^\p{L}\p{N}=]+/gu, " ")
    .trim();
}

function editDistanceAtMostOne(left: string, right: string) {
  if (Math.abs(left.length - right.length) > 1) return false;
  let leftIndex = 0;
  let rightIndex = 0;
  let differences = 0;

  while (leftIndex < left.length && rightIndex < right.length) {
    if (left[leftIndex] === right[rightIndex]) {
      leftIndex += 1;
      rightIndex += 1;
      continue;
    }

    differences += 1;
    if (differences > 1) return false;
    if (left.length > right.length) leftIndex += 1;
    else if (right.length > left.length) rightIndex += 1;
    else {
      leftIndex += 1;
      rightIndex += 1;
    }
  }

  return differences + Number(leftIndex < left.length || rightIndex < right.length) <= 1;
}

function termsMatch(left: string, right: string) {
  if (left === right) return true;
  const leftGroup = equivalentTerms.find((group) => group.includes(left));
  if (leftGroup?.includes(right)) return true;
  return left.length >= 5 && right.length >= 5 && editDistanceAtMostOne(left, right);
}

function findFaqMatch(message: string) {
  const queryTerms = normalizeText(message).split(" ").filter((term) => term.length > 1 && !stopWords.has(term));
  if (queryTerms.length < 2) return undefined;

  let best: { faq: (typeof faqs)[number]; score: number } | undefined;
  for (const faq of faqs) {
    const faqTerms = normalizeText(`${faq.question} ${faq.category}`).split(" ").filter((term) => !stopWords.has(term));
    const matched = queryTerms.filter((term) => faqTerms.some((faqTerm) => termsMatch(term, faqTerm)));
    const score = matched.length / queryTerms.length;
    if (matched.length > 0 && (!best || score > best.score)) best = { faq, score };
  }

  return best && best.score >= 0.34 ? best.faq : undefined;
}

function answer(
  text: string,
  related: (typeof relatedPages)[keyof typeof relatedPages],
  source = sources.who,
  urgent = false,
) {
  return NextResponse.json({
    answer: text,
    urgent,
    sources: [source],
    related,
    mode: "curated",
  });
}

function answerFromFaq(faq: (typeof faqs)[number]) {
  const related = relatedBySlug[faq.relatedSlug] ?? relatedPages.transmission;
  return NextResponse.json({
    answer: faq.answer,
    urgent: false,
    sources: faq.references,
    related,
    mode: "curated",
  });
}

function chooseCuratedAnswer(message: string, faqMatch?: (typeof faqs)[number]) {
  const text = normalizeText(message);

  if (recentExposurePattern.test(text) && exposureContextPattern.test(text)) {
    return answer(
      "Kalau ada kemungkinan paparan HIV yang baru terjadi, segera hubungi layanan kesehatan untuk membahas PEP. PEP perlu dimulai sesegera mungkin dan paling lambat 72 jam setelah kemungkinan paparan. Jangan menunggu balasan chat atau munculnya gejala.",
      relatedPages.prepPep,
      sources.pep,
      true,
    );
  }

  if (everydayContactPattern.test(text)) {
    return answer(
      "Tidak. HIV tidak menular melalui pelukan, bersalaman, berbagi makanan atau toilet, batuk, bersin, maupun gigitan nyamuk. Kontak sehari-hari seperti ini tidak menularkan HIV.",
      relatedPages.transmission,
    );
  }

  if (diagnosisPattern.test(message) || (personalExposurePattern.test(text) && exposureContextPattern.test(text))) {
    return NextResponse.json({
      answer: "Aku tidak dapat mendiagnosis HIV dari gejala atau detail pribadi. Tes dan konsultasi tenaga kesehatan adalah cara yang tepat untuk mengetahui status HIV. Kamu tidak perlu membagikan hasil tes atau informasi pribadi di sini.",
      sources: [sources.who],
      related: relatedPages.testing,
      mode: "curated",
    });
  }

  if (/\b(u\s*=\s*u|undetectable|viral load tidak terdeteksi)\b/i.test(text)) {
    return answer(
      "U=U berarti undetectable = untransmittable. Bukti ilmiah menunjukkan orang dengan HIV yang menjalani pengobatan dan mempertahankan viral load tidak terdeteksi tidak menularkan HIV melalui hubungan seksual. Viral load dipantau melalui layanan kesehatan.",
      relatedPages.uu,
      sources.uu,
    );
  }

  if (/\b(viral load|jumlah virus)\b/i.test(text)) {
    return answer(
      "Viral load adalah jumlah HIV di dalam darah yang diukur melalui pemeriksaan. Pengobatan ARV dapat menurunkan viral load; tenaga kesehatan memantau hasilnya dan menjelaskan maknanya untuk perawatanmu.",
      relatedPages.treatment,
      sources.uu,
    );
  }

  if (/\b(sembuh|disembuhkan|menyembuhkan|cure)\b/i.test(text)) {
    return answer(
      "Saat ini belum ada obat yang menyembuhkan HIV. Terapi ARV dapat mengendalikan HIV dan membantu orang dengan HIV menjaga kesehatannya; pengobatan dan pemantauan dibahas bersama tenaga kesehatan.",
      relatedPages.treatment,
    );
  }

  if (/\b(menular|nular|nularin|nularnya|ketularan|tertular|penularan|ditularkan|transmisi|nyebar)\b/i.test(text)) {
    return answer(
      "HIV dapat menular ketika cairan tubuh tertentu—seperti darah, semen, cairan vagina atau rektal, dan ASI—masuk ke tubuh orang lain. Jalur yang dapat menimbulkan risiko meliputi hubungan seksual tanpa metode pencegahan, berbagi alat suntik, serta penularan dari orang tua ke bayi selama kehamilan, persalinan, atau menyusui. HIV tidak menular lewat pelukan, berbagi makanan, atau gigitan nyamuk.",
      relatedPages.transmission,
    );
  }

  if (faqMatch) return answerFromFaq(faqMatch);

  if (/\b(prep|pep)\b/i.test(text)) {
    return answer(
      "PrEP adalah pilihan obat pencegahan sebelum kemungkinan paparan bagi orang yang dapat memperoleh manfaat darinya. PEP adalah obat darurat setelah kemungkinan paparan dan perlu dimulai sesegera mungkin, tidak lebih dari 72 jam. Tenaga kesehatan dapat menilai pilihan, penggunaan, dan tindak lanjut yang sesuai.",
      relatedPages.prepPep,
      /\bprep\b/i.test(text) && !/\bpep\b/i.test(text) ? sources.prep : sources.pep,
    );
  }

  if (/\b(kehamilan|hamil|bayi|menyusui|persalinan)\b/i.test(text)) {
    return answer(
      "HIV dapat ditularkan dari orang tua ke bayi selama kehamilan, persalinan, atau menyusui. Pemeriksaan, pengobatan, dan perawatan yang sesuai dapat sangat mengurangi risiko. Rencana perawatan perlu dibahas dengan tenaga kesehatan.",
      relatedPages.pregnancy,
    );
  }

  if (/\b(aids|beda|perbedaan)\b/i.test(text)) {
    return answer(
      "HIV adalah virus yang menyerang sistem kekebalan tubuh, sedangkan AIDS adalah tahap paling lanjut dari infeksi HIV yang tidak diobati. Diagnosis HIV tidak berarti seseorang pasti mengalami AIDS; pengobatan dapat membantu mencegah perkembangannya.",
      relatedPages.treatment,
    );
  }

  if (/\b(gejala|tes|test|window period|status|pemeriksaan)\b/i.test(text)) {
    return answer(
      "Gejala tidak dapat memastikan status HIV. Tes adalah cara untuk mengetahuinya, dan setiap jenis tes memiliki window period yang berbeda. Tenaga kesehatan dapat menjelaskan waktu tes atau tes ulang yang sesuai dengan situasimu.",
      relatedPages.testing,
    );
  }

  if (/\b(arv|antiretroviral|pengobatan|obat)\b/i.test(text)) {
    return answer(
      "Terapi antiretroviral (ARV) digunakan untuk mengendalikan HIV dan membantu menjaga kesehatan. Jenis obat, pemantauan, atau perubahan pengobatan harus dibahas dengan tenaga kesehatan; jangan mengubah obat berdasarkan informasi umum.",
      relatedPages.treatment,
    );
  }

  if (/\b(stigma|diskriminasi|mendukung|dukungan|privasi)\b/i.test(text)) {
    return answer(
      "Dukungan yang baik dimulai dengan mendengarkan dan menanyakan bantuan yang diinginkan. Hormati privasi—jangan membagikan status atau informasi kesehatan seseorang tanpa persetujuan—dan gunakan bahasa yang tidak menyalahkan.",
      relatedPages.support,
    );
  }

  if (/\b(pencegahan|mencegah|kondom|alat suntik)\b/i.test(text)) {
    return answer(
      "Pilihan pencegahan dapat mencakup kondom, PrEP, tidak berbagi alat suntik, tes HIV, dan konsultasi tenaga kesehatan. Pilihan yang sesuai bergantung pada kebutuhan tiap orang; tenaga kesehatan dapat membantu membahas manfaat dan tindak lanjut.",
      relatedPages.prevention,
    );
  }

  return answer(
    "Aku belum yakin menangkap maksud pertanyaanmu. Aku bisa membantu tentang penularan, pencegahan, tes dan window period, PrEP/PEP, ARV, U=U, kehamilan, atau dukungan tanpa stigma. Coba ceritakan ulang secara umum—tanpa nama atau detail pribadi.",
    relatedPages.transmission,
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Pesan wajib diisi dan maksimal 600 karakter." }, { status: 400 });
  }

  const message = parsed.data.message;
  const faqMatch = findFaqMatch(message);
  const hasContext = hivTopicPattern.test(message) || exposureContextPattern.test(message) || Boolean(faqMatch);

  if (!hasContext) {
    return NextResponse.json({
      answer: "Aku adalah HIVOLVE, asisten edukasi HIV dengan jawaban kurasi. Aku bisa membantu soal penularan, pencegahan, tes, pengobatan, PrEP/PEP, U=U, kehamilan, atau dukungan tanpa stigma. Kalau maksud pertanyaanmu berkaitan dengan salah satu topik itu, coba ceritakan ulang dengan bahasa sehari-hari.",
      refused: true,
      mode: "curated",
    });
  }

  return chooseCuratedAnswer(message, faqMatch);
}
