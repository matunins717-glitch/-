import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="container page">
      <h1>Страница не найдена</h1>
      <Link className="btnPrimary" to="/">
        На главную
      </Link>
    </main>
  );
}
