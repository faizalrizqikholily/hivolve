import { NextResponse } from "next/server";
import { z } from "zod";
import { faqs } from "../../../lib/content";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(600),
});

const hivTopicPattern = /\b(apa itu|apa arti|arti|bagaimana|bedanya|perbedaan|menular|penular|pencegah|pep|prep|arv|antiretroviral|tes hiv|tes|pemeriksaan|window period|gejala|status hiv|stigma|dukungan|u\s*=\s*u|virus hiv|hiv dan aids|about hiv|what is hiv|hiv basics|hiv transmission|hiv prevention|hiv testing|hiv treatment)\b/i;
const diagnosisPattern = /\b(apakah saya|aku|gue|saya).{0,35}\b(hiv|positif|terinfeksi|gejala)\b|\b(gejala|simptom).{0,35}\b(hiv|positif)\b|\b(do i have|am i hiv|could i have hiv|did i catch hiv)\b/i;
const urgentExposurePattern = /\b(terpapar|paparan|baru saja|barusan|72 jam|hubungan tanpa kondom|kondom bocor)\b/i;

const source = {
  label: "WHO — HIV and AIDS",
  url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids",
};

function chooseCuratedAnswer(message: string) {
  const text = message.toLowerCase();
  if (/\b(pep|paparan|terpapar|72 jam)\b/.test(text)) return "Jika kamu merasa mungkin baru terpapar HIV, segera hubungi layanan kesehatan untuk membahas PEP. PEP perlu dimulai sesegera mungkin dan tidak lebih dari 72 jam setelah kemungkinan paparan. Jangan menunda mencari pertolongan.";
  if (/\b(pelukan|berpelukan|memeluk|bersalaman|makanan|nyamuk|toilet)\b/.test(text)) return faqs[0].answer;
  if (/\b(aids|beda|perbedaan)\b/.test(text)) return faqs[1].answer;
  if (/\b(gejala|tes|test|window period|status)\b/.test(text)) return faqs[3].answer;
  if (/\b(arv|antiretroviral|pengobatan)\b/.test(text)) return faqs[4].answer;
  if (/\b(prep|pencegahan)\b/.test(text)) return "PrEP adalah salah satu pilihan pencegahan HIV yang dapat dibahas dengan tenaga kesehatan. Pilihan pencegahan lain termasuk kondom, tes, dan tidak berbagi alat suntik. Informasi ini bersifat umum; konsultasikan kebutuhanmu dengan tenaga kesehatan.";
  if (/\b(uu|u\s*=\s*u|undetectable)\b/.test(text)) return "U=U berarti undetectable = untransmittable. Orang dengan HIV yang menjalani pengobatan dan mempertahankan viral load tidak terdeteksi tidak menularkan HIV melalui hubungan seksual. Untuk memahami kondisi dan hasil pemeriksaan, bicarakan dengan tenaga kesehatan.";
  if (/\b(penular|menular|transmisi|sebar)\b/.test(text)) return "HIV dapat ditularkan melalui cairan tubuh tertentu, termasuk melalui hubungan seksual tanpa perlindungan atau berbagi alat suntik. HIV tidak menular melalui kontak sehari-hari seperti berpelukan, berbagi makanan, atau bersalaman.";
  return "HIV adalah virus yang menyerang sistem kekebalan tubuh. Informasi dari WHO menjelaskan cara penularan, pencegahan, tes, dan perawatan. Pilih pertanyaan yang lebih spesifik atau baca panduan lengkap kami.";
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
  if (urgentExposurePattern.test(message) && /\b(pep|hiv|terpapar|paparan)\b/i.test(message)) {
    return NextResponse.json({
      answer: "Jika kamu mungkin baru terpapar HIV, segera hubungi layanan kesehatan untuk membahas PEP. PEP perlu dimulai sesegera mungkin dan tidak lebih dari 72 jam setelah kemungkinan paparan. Jangan menunda mencari pertolongan untuk melanjutkan chat.",
      urgent: true,
      sources: [source],
      mode: "curated",
    });
  }
  if (diagnosisPattern.test(message)) {
    return NextResponse.json({
      answer: "Aku tidak dapat mendiagnosis HIV berdasarkan gejala atau detail pribadi. Tes dan konsultasi tenaga kesehatan adalah cara yang tepat untuk mengetahui status HIV. Kamu tidak perlu membagikan hasil tes atau informasi pribadi di sini.",
      sources: [source],
      mode: "curated",
    });
  }
  if (!hivTopicPattern.test(message)) {
    return NextResponse.json({
      answer: "Aku adalah HIVOLVE, asisten edukasi yang hanya membahas HIV, pencegahan, pemeriksaan, pengobatan secara umum, dan pengurangan stigma. Aku belum bisa membantu pertanyaan di luar topik tersebut. Ada hal tentang HIV yang ingin kamu pelajari?",
      refused: true,
      mode: "curated",
    });
  }

  return NextResponse.json({
    answer: chooseCuratedAnswer(message),
    sources: [source],
    mode: "curated",
  });
}
