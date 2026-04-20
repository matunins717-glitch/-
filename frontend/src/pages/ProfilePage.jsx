import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { fetchMyOrders } from "../services/orderService";

export default function ProfilePage() {
  const { user, saveProfile, loadMyReviews, myReviews, removeMyReview } = useAuth();
  const [profile, setProfile] = useState({ name: "", phone: "" });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || "", phone: user.phone || "" });
      loadMyReviews();
      fetchMyOrders().then((res) => setOrders(res.data.orders || []));
    }
  }, [user]);

  const onSave = async (e) => {
    e.preventDefault();
    await saveProfile(profile);
    alert("Профиль обновлен");
  };

  return (
    <main className="container page">
      <h1>Личный кабинет</h1>
      <section className="card section">
        <h2>Профиль</h2>
        <p>Email: {user?.email}</p>
        <form onSubmit={onSave} className="form">
          <label>
            ФИО
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </label>
          <label>
            Телефон
            <input
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </label>
          <button className="btnPrimary" type="submit">
            Сохранить
          </button>
        </form>
      </section>

      <section className="section">
        <h2>История заказов</h2>
        {!orders.length ? (
          <p>Пока нет заказов.</p>
        ) : (
          orders.map((order) => (
            <article key={order.id} className="card">
              <h3>
                Заказ #{order.id} - {order.status}
              </h3>
              <p>Дата: {new Date(order.createdAt).toLocaleString("ru-RU")}</p>
              <p>Сумма: {order.totalAmount.toLocaleString("ru-RU")} руб</p>
              <ul>
                {order.items.map((item) => (
                  <li key={`${order.id}_${item.itemId}`}>
                    {item.name} x {item.quantity}
                  </li>
                ))}
              </ul>
            </article>
          ))
        )}
      </section>

      <section className="section">
        <h2>Мои отзывы</h2>
        {!myReviews.length ? (
          <p>Вы еще не оставляли отзывы.</p>
        ) : (
          myReviews.map((review) => (
            <article key={review.id} className="card reviewCard">
              <h3>{review.itemName}</h3>
              <p>{review.text}</p>
              <p>
                Рейтинг: {review.rating} |{" "}
                {new Date(review.createdAt).toLocaleDateString("ru-RU")}
              </p>
              <button
                className="btnSecondary"
                onClick={() => removeMyReview(review.id)}
              >
                Удалить отзыв
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
