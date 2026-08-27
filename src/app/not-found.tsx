import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section">
      <div className="container">
        <h1>Sayfa bulunamadı</h1>
        <p>Aradığınız sayfa taşınmış veya kaldırılmış olabilir.</p>
        <Link className="btn btn-primary" href="/tr">
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
