import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

export default function CartPage() {
  const { user } = useAuth();
  const { items, total, loadCart, updateItemQuantity, removeFromCart, checkout } =
    useCart();

  useEffect(() => {
    loadCart();
  }, [user]);

  if (!user) {
    return <main className="container page">Войдите в систему, чтобы управлять корзиной.</main>;
  }

  const placeOrder = async () => {
    const data = await checkout();
    alert(`Заказ #${data.orderId} успешно оформлен`);
  };

  return (
    <main className="container page">
      <h1>Корзина</h1>
      {!items.length ? (
        <p>Корзина пуста.</p>
      ) : (
        <div className="cartList">
          {items.map((item) => (
            <article key={item.itemId} className="card cartRow">
              <img src={item.imageUrl} alt={item.name} className="miniImage" />
              <div>
                <h3>{item.name}</h3>
                <p>{item.pricePerShift.toLocaleString("ru-RU")} руб/смена</p>
              </div>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  updateItemQuantity(item.itemId, Number(e.target.value || 1))
                }
              />
              <button className="btnSecondary" onClick={() => removeFromCart(item.itemId)}>
                Удалить
              </button>
            </article>
          ))}
          <div className="cartTotal">
            <h3>Итого: {total.toLocaleString("ru-RU")} руб</h3>
            <button className="btnPrimary" onClick={placeOrder}>
              Оформить заказ
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
