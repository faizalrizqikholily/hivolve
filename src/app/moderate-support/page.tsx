import SupportModeration from "../../components/support-moderation";

export const metadata = { title: "Moderasi Wall of Support | HIVOLVE" };

export default function ModerateSupportPage() {
  return (
    <main className="container moderation-page">
      <p className="eyebrow">AREA MODERATOR</p>
      <h1>Moderasi Wall of Support</h1>
      <p>Hanya pesan yang disetujui akan muncul di halaman publik. Jangan bagikan token akses ini.</p>
      <SupportModeration />
    </main>
  );
}
