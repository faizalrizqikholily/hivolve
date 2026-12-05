import AskHivolveChat from "../../components/ask-hivolve-chat";
import PageIntro from "../../components/page-intro";

export const metadata = { title: "Tanya HIVOLVE", description: "Asisten edukasi HIV dengan batas topik yang jelas dan sumber tepercaya." };

export default function AskHivolvePage() {
  return <main><PageIntro eyebrow="ASK HIVOLVE · EDUKASI TANPA MENGHAKIMI" title="Ruang aman untuk bertanya." description="Tanya tentang HIV, pencegahan, tes, perawatan umum, atau pengurangan stigma." /><section className="container chat-section"><div className="scope-notice"><span aria-hidden="true">i</span><p>HIVOLVE hanya menjawab pertanyaan edukasi terkait HIV. Bukan tenaga kesehatan, tidak mendiagnosis, dan tidak memberi saran obat personal. Jawaban pada prototipe ini menggunakan materi kurasi, bukan model AI generatif.</p></div><AskHivolveChat /><div className="urgent-note"><strong>Kemungkinan baru terpapar HIV?</strong><span>Segera hubungi layanan kesehatan. PEP perlu dimulai sesegera mungkin dan tidak lebih dari 72 jam setelah kemungkinan paparan.</span></div></section></main>;
}
