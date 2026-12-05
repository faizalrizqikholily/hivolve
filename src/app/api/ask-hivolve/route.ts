import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(600),
});

const transmissionPattern = /\b(nular(?:nya|an)?|ketular(?:an)?|tertular|tular(?:nya|an|kan)?|ditularkan|menular(?:kan|nya)?|penular(?:an)?|transmisi|sebar(?:an)?|penyebaran)\b/i;
const hivTopicPattern = /\b(hiv|aids|human immunodeficiency|prep|pep|arv|antiretroviral|tes hiv|tes|pemeriksaan|window period|gejala|status hiv|stigma|dukungan|undetectable|viral load|kehamilan|bayi|kondom|alat suntik|paparan|terpapar|pencegahan|pengobatan)\b|u\s*=\s*u/i;
const diagnosisPattern = /\b(apakah saya|apa saya|aku|gue|saya).{0,45}\b(hiv|positif|terinfeksi|gejala|ketularan|tertular)\b|\b(gejala|simptom).{0,35}\b(hiv|positif)\b|\b(do i have|am i hiv|could i have hiv|did i catch hiv)\b/i;
const recentExposurePattern = /\b(terpapar|paparan|barusan|baru saja|baru terjadi|dalam 72 jam|72 jam|kondom bocor|kondom lepas)\b/i;
const everydayContactPattern = /\b(pelukan|berpelukan|memeluk|bersalaman|salaman|berbagi makanan|makan bareng|toilet|nyamuk|gigitan nyamuk|batuk|bersin)\b/i;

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

function chooseCuratedAnswer(message: string) {
  const text = message.toLowerCase();

  if (recentExposurePattern.test(text) && /\b(hiv|pep|paparan|terpapar|kondom|alat suntik)\b/i.test(text)) {
    return answer(
      "Kalau kemungkinan paparan baru terjadi, segera hubungi layanan kesehatan untuk membahas PEP. PEP perlu dimulai sesegera mungkin dan tidak lebih dari 72 jam setelah kemungkinan paparan. Jangan menunggu balasan chat atau munculnya gejala.",
      relatedPages.prepPep,
      sources.pep,
      true,
    );
  }

  if (diagnosisPattern.test(message)) {
    return NextResponse.json({
      answer: "Aku tidak dapat mendiagnosis HIV berdasarkan gejala atau detail pribadi. Tes dan konsultasi tenaga kesehatan adalah cara yang tepat untuk mengetahui status HIV. Kamu tidak perlu membagikan hasil tes atau informasi pribadi di sini.",
      sources: [sources.who],
      related: relatedPages.testing,
      mode: "curated",
    });
  }

  if (everydayContactPattern.test(text)) {
    return answer(
      "Tidak. HIV tidak menular melalui pelukan, bersalaman, berbagi makanan atau toilet, batuk, bersin, maupun gigitan nyamuk. Kontak sehari-hari seperti ini tidak menularkan HIV.",
      relatedPages.transmission,
    );
  }

  if (transmissionPattern.test(text)) {
    return answer(
      "HIV dapat menular ketika cairan tubuh tertentu—seperti darah, semen, cairan vagina atau rektal, dan ASI—masuk ke tubuh orang lain. Jalur yang dapat menimbulkan risiko meliputi hubungan seksual tanpa metode pencegahan, berbagi alat suntik, serta penularan dari orang tua ke bayi selama kehamilan, persalinan, atau menyusui. HIV tidak menular lewat pelukan, berbagi makanan, atau gigitan nyamuk.",
      relatedPages.transmission,
    );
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
    "HIV adalah virus yang menyerang sistem kekebalan tubuh. Aku bisa menjelaskan cara penularan, pencegahan, tes, pengobatan, PrEP/PEP, U=U, atau dukungan tanpa stigma. Coba tanyakan satu topik itu dengan lebih spesifik.",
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
  if (!hivTopicPattern.test(message) && !transmissionPattern.test(message)) {
    return NextResponse.json({
      answer: "Aku adalah HIVOLVE, asisten edukasi yang hanya membahas HIV, pencegahan, pemeriksaan, pengobatan secara umum, dan pengurangan stigma. Aku belum bisa membantu pertanyaan di luar topik tersebut. Ada hal tentang HIV yang ingin kamu pelajari?",
      refused: true,
      mode: "curated",
    });
  }

  return chooseCuratedAnswer(message);
}
