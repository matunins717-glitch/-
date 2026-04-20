import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";

export default function ItemCard({ item }) {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const onAdd = async () => {
    if (!user) {
      alert("Для добавления в корзину необходимо войти в систему");
      return;
    }
    await addToCart(item.id, 1);
    alert("Техника добавлена в корзину");
  };

  return (
    <div className="card itemCard">
      <img src={item.imageUrl} alt={item.name} className="cardImage" />
      <h3>{item.name}</h3>
      <p className="muted">{item.shortDescription}</p>
      <p className="price">{item.pricePerShift.toLocaleString("ru-RU")} руб/смена</p>
      <div className="cardActions">
        <Link to={`/catalog/${item.id}`} className="btnSecondary">
          Подробнее
        </Link>
        <button className="btnPrimary" onClick={onAdd}>
          В корзину
        </button>
      </div>
    </div>
  );
}
