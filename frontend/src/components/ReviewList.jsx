export default function ReviewList({ reviews }) {
  if (!reviews.length) {
    return <p className="muted">Пока нет отзывов. Оставьте первый отзыв.</p>;
  }

  return (
    <div className="reviewList">
      {reviews.map((review) => (
        <article key={review.id} className="card reviewCard">
          <div className="reviewHeader">
            <strong>{review.userName}</strong>
            <span>{new Date(review.createdAt).toLocaleDateString("ru-RU")}</span>
          </div>
          <p>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
          <p>{review.text}</p>
        </article>
      ))}
    </div>
  );
}
