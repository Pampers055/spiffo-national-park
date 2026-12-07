
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import './VisitorReviews.css';


const AVATARS = [
  'avatar-01.png',
  'avatar-02.png',
  'avatar-03.png',
  'avatar-04.png',
  'avatar-05.png',
  'avatar-06.png',
];


function VisitorReviews() {
  const [reviews, setReviews] = useState([]);
  const [nickname, setNickname] = useState('');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');


  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);


  const loadReviews = async () => {
    const { data, error } = await supabase
      .from('visitor_reviews')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });


    if (error) {
      setError('Не удалось загрузить отзывы посетителей.');
      console.error(error);
    } else {
      setReviews(data || []);
    }


    setLoading(false);
  };


  useEffect(() => {
    loadReviews();
  }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();


    setError('');
    setSuccess(false);


    const cleanNickname = nickname.trim();
    const cleanReview = review.trim();


    if (!cleanNickname || !cleanReview) {
      setError('Пожалуйста, заполните имя и текст отзыва.');
      return;
    }


    if (cleanNickname.length > 24) {
      setError('Имя не должно превышать 24 символа.');
      return;
    }


    if (cleanReview.length > 500) {
      setError('Отзыв не должен превышать 500 символов.');
      return;
    }


    setSubmitting(true);


    const randomAvatar =
      AVATARS[Math.floor(Math.random() * AVATARS.length)];


    const { error } = await supabase
      .from('visitor_reviews')
      .insert({
        nickname: cleanNickname,
        rating,
        review: cleanReview,
        avatar: randomAvatar,
        status: 'pending',
      });


    if (error) {
      console.error(error);
      setError('Не удалось отправить отзыв. Попробуйте ещё раз.');
    } else {
      setNickname('');
      setRating(5);
      setReview('');
      setSuccess(true);


      await loadReviews();
    }


    setSubmitting(false);
  };


  return (
    <section className="visitor-reviews" id="reviews">
      <div className="container">


        <div className="reviews-heading">
          <div>
            <div className="eyebrow">КНИГА ОТЗЫВОВ</div>
            <h2>Что говорят наши посетители.</h2>
            <p>
              Каждое посещение оставляет свои воспоминания. Поделитесь ими с нами.
            </p>
          </div>


          <div className="reviews-count">
            <strong>{reviews.length}</strong>
            <span>ОТЗЫВОВ</span>
          </div>
        </div>


        <div className="reviews-layout">


          {/* Список отзывов */}
          <div className="reviews-list">


            {loading ? (
              <p className="reviews-status">
                Загружаем отзывы посетителей...
              </p>
            ) : reviews.length === 0 ? (
              <div className="reviews-empty">
                <h3>Наша книга отзывов пока пуста.</h3>
                <p>
                  Станьте первым, кто оставит здесь запись!
                </p>
              </div>
            ) : (
              reviews.map((item) => (
                <article className="visitor-review" key={item.id}>
                  <img
                    className="review-avatar"
                    src={`/images/avatars/${item.avatar}`}
                    alt=""
                  />


                  <div className="review-content">
                    <div className="review-topline">
                      <strong>{item.nickname}</strong>
                    </div>


                    <div
                      className="review-stars"
                      aria-label={`${item.rating} из 5 звёзд`}
                    >
                      {'★'.repeat(item.rating)}
                      <span>
                        {'☆'.repeat(5 - item.rating)}
                      </span>
                    </div>


                    <p>{item.review}</p>
                  </div>
                </article>
              ))
            )}


          </div>


          {/* Форма нового отзыва */}
          <div className="review-form-card">
            <div className="review-form-heading">
              <span>ВАШЕ МНЕНИЕ ВАЖНО ДЛЯ НАС</span>
              <h3>Оставить отзыв.</h3>
              <p>
                Расскажите, как прошло ваше посещение парка.
              </p>
            </div>


            <form onSubmit={handleSubmit}>


              <label htmlFor="review-nickname">
                ВАШЕ ИМЯ
              </label>


              <input
                id="review-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Введите своё имя..."
                maxLength={24}
                required
              />


              <label>ВАША ОЦЕНКА</label>


              <div className="rating-selector">
                {[1, 2, 3, 4, 5].map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={number <= rating ? 'selected' : ''}
                    onClick={() => setRating(number)}
                    aria-label={`${number} звёзд`}
                  >
                    ★
                  </button>
                ))}
              </div>


              <label htmlFor="review-text">
                ВАШ ОТЗЫВ
              </label>


              <textarea
                id="review-text"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Расскажите о своём посещении..."
                maxLength={500}
                rows={5}
                required
              />


              <div className="review-character-count">
                {review.length}/500
              </div>


              <div className="review-anonymous-note">
                <span>✦</span>
                Аватар будет выбран случайным образом.
                Регистрация не требуется.
              </div>


              {error && (
                <p className="review-error">{error}</p>
              )}


              {success && (
                <p className="review-success">
                  Спасибо! Отзыв отправлен на модерацию. Он появится после проверки.
                </p>
              )}


              <button
                type="submit"
                className="review-submit"
                disabled={submitting}
              >
                {submitting ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ ОТЗЫВ →'}
              </button>


            </form>
          </div>


        </div>


      </div>
    </section>
  );
}


export default VisitorReviews;

