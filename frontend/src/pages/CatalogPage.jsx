import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
import Pagination from "../components/Pagination";
import { fetchItems } from "../services/itemService";

const types = [
  "",
  "экскаваторы",
  "погрузчики",
  "краны",
  "самосвалы",
  "бульдозеры",
  "вышки"
];

export default function CatalogPage() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async (nextPage = page, nextType = type) => {
    const { data } = await fetchItems({
      page: nextPage,
      limit: 6,
      ...(nextType ? { type: nextType } : {})
    });
    setItems(data.items || []);
    setTotalPages(data.pagination?.totalPages || 1);
    setPage(nextPage);
  };

  useEffect(() => {
    load(1, type);
  }, [type]);

  return (
    <main className="container page">
      <h1>Каталог спецтехники</h1>
      <div className="filters">
        {types.map((t) => (
          <button
            key={t || "all"}
            className={type === t ? "btnPrimary" : "btnSecondary"}
            onClick={() => setType(t)}
          >
            {t || "Все типы"}
          </button>
        ))}
      </div>

      <div className="grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={(p) => load(p, type)} />
    </main>
  );
}
