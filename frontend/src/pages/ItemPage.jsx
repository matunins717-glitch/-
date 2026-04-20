import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ReviewList from "../components/ReviewList";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { fetchItem } from "../services/itemService";
import { createReview, fetchReviews } from "../services/reviewService";

export default function ItemPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);

  const load = async () => {
    const [itemRes, reviewsRes] = await Promise.all([
      fetchItem(id),
      fetchReviews(id)
    ]);
    setItem(itemRes.data.item);
    setReviews(reviewsRes.data.reviews || []);
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    await createReview(id, { text, rating });
    setText("");
    setRating(5);
    await load();
  };

  if (!item) return <main className="container page">Загрузка...</main>;

  return (
    <main className="container page">
      <article className="card itemDetails">
        <img src={item.imageUrl} alt={item.name} className="cardImage large" />
        <div>
          <h1>{item.name}</h1>
          <p className="badge">{item.type}</p>
          <p>{item.fullDescription}</p>
          <h3>Характеристики</h3>
          <p>{item.specs}</p>
          <p className="price">{item.pricePerShift.toLocaleString("ru-RU")} руб/смена</p>
          <button className="btnPrimary" onClick={() => addToCart(item.id, 1)}>
            В корзину
          </button>
        </div>
      </article>

      <section className="section">
        <h2>Отзывы</h2>
        <ReviewList reviews={reviews} />
      </section>

      {user ? (
        <section className="section card">
          <h3>Оставить отзыв</h3>
          <form onSubmit={submitReview} className="form">
            <label>
              Оценка
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Текст
              <textarea value={text} onChange={(e) => setText(e.target.value)} required />
            </label>
            <button className="btnPrimary" type="submit">
              Сохранить отзыв
            </button>
          </form>
        </section>
      ) : (
        <p className="muted">Чтобы оставить отзыв, войдите в личный кабинет.</p>
      )}
    </main>
  );
}
