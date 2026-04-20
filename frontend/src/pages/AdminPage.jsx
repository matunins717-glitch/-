import { useEffect, useState } from "react";
import {
  adminCreateItem,
  adminDeleteItem,
  adminDeleteReview,
  adminFetchItems,
  adminFetchOrders,
  adminFetchReviews,
  adminFetchUsers,
  adminUpdateItem,
  adminUpdateOrder,
  adminUpdateUser
} from "../services/adminService";

const defaultItem = {
  name: "",
  type: "экскаваторы",
  pricePerShift: 0,
  shortDescription: "",
  fullDescription: "",
  specs: "",
  imageUrl: "https://placehold.co/600x400?text=SpecTech"
};

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [itemForm, setItemForm] = useState(defaultItem);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const [u, o, i, r] = await Promise.all([
      adminFetchUsers(),
      adminFetchOrders(),
      adminFetchItems(),
      adminFetchReviews()
    ]);
    setUsers(u.data.users || []);
    setOrders(o.data.orders || []);
    setItems(i.data.items || []);
    setReviews(r.data.reviews || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submitItem = async (e) => {
    e.preventDefault();
    if (editingId) {
      await adminUpdateItem(editingId, itemForm);
    } else {
      await adminCreateItem(itemForm);
    }
    setItemForm(defaultItem);
    setEditingId(null);
    await load();
  };

  return (
    <main className="container page">
      <h1>Админ-панель</h1>

      <section className="section">
        <h2>Управление товарами</h2>
        <form className="form card" onSubmit={submitItem}>
          <label>
            Название
            <input
              value={itemForm.name}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
              required
            />
          </label>
          <label>
            Тип
            <select
              value={itemForm.type}
              onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
            >
              {["экскаваторы", "погрузчики", "краны", "самосвалы", "бульдозеры", "вышки"].map(
                (t) => (
                  <option key={t}>{t}</option>
                )
              )}
            </select>
          </label>
          <label>
            Цена за смену
            <input
              type="number"
              value={itemForm.pricePerShift}
              onChange={(e) =>
                setItemForm({ ...itemForm, pricePerShift: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Краткое описание
            <input
              value={itemForm.shortDescription}
              onChange={(e) =>
                setItemForm({ ...itemForm, shortDescription: e.target.value })
              }
            />
          </label>
          <label>
            Полное описание
            <textarea
              value={itemForm.fullDescription}
              onChange={(e) =>
                setItemForm({ ...itemForm, fullDescription: e.target.value })
              }
            />
          </label>
          <label>
            Характеристики
            <input
              value={itemForm.specs}
              onChange={(e) => setItemForm({ ...itemForm, specs: e.target.value })}
            />
          </label>
          <label>
            URL изображения
            <input
              value={itemForm.imageUrl}
              onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
            />
          </label>
          <button className="btnPrimary" type="submit">
            {editingId ? "Обновить технику" : "Добавить технику"}
          </button>
        </form>
        <div className="grid">
          {items.map((item) => (
            <article key={item.id} className="card">
              <h3>{item.name}</h3>
              <p>{item.type}</p>
              <p>{item.pricePerShift.toLocaleString("ru-RU")} руб/смена</p>
              <div className="cardActions">
                <button
                  className="btnSecondary"
                  onClick={() => {
                    setEditingId(item.id);
                    setItemForm(item);
                  }}
                >
                  Редактировать
                </button>
                <button
                  className="btnSecondary"
                  onClick={async () => {
                    await adminDeleteItem(item.id);
                    await load();
                  }}
                >
                  Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Пользователи</h2>
        {users.map((u) => (
          <article key={u.id} className="card userRow">
            <p>
              {u.name} ({u.email}) - {u.role}
            </p>
            <div className="cardActions">
              <button
                className="btnSecondary"
                onClick={async () => {
                  await adminUpdateUser(u.id, {
                    role: u.role === "admin" ? "user" : "admin",
                    isBlocked: Boolean(u.isBlocked)
                  });
                  await load();
                }}
              >
                Сменить роль
              </button>
              <button
                className="btnSecondary"
                onClick={async () => {
                  await adminUpdateUser(u.id, {
                    role: u.role,
                    isBlocked: !u.isBlocked
                  });
                  await load();
                }}
              >
                {u.isBlocked ? "Разблокировать" : "Заблокировать"}
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="section">
        <h2>Заказы</h2>
        {orders.map((order) => (
          <article key={order.id} className="card">
            <p>
              Заказ #{order.id} | {order.name} | {order.totalAmount.toLocaleString("ru-RU")} руб
            </p>
            <p>Статус: {order.status}</p>
            <div className="cardActions">
              {["new", "in_progress", "done"].map((status) => (
                <button
                  key={status}
                  className="btnSecondary"
                  onClick={async () => {
                    await adminUpdateOrder(order.id, { status });
                    await load();
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="section">
        <h2>Модерация отзывов</h2>
        {reviews.map((review) => (
          <article key={review.id} className="card">
            <p>
              {review.userName} {"->"} {review.itemName}
            </p>
            <p>{review.text}</p>
            <button
              className="btnSecondary"
              onClick={async () => {
                await adminDeleteReview(review.id);
                await load();
              }}
            >
              Удалить отзыв
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
