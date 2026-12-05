import Link from "next/link";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb?: { label: string; href: string }[];
};

export default function PageIntro({ eyebrow, title, description, breadcrumb }: PageIntroProps) {
  return (
    <section className="page-intro container">
      {breadcrumb && <nav className="breadcrumbs" aria-label="Breadcrumb">{breadcrumb.map((item, index) => <span key={item.href}>{index > 0 && <span className="breadcrumb-separator">/</span>}<Link href={item.href}>{item.label}</Link></span>)}</nav>}
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
