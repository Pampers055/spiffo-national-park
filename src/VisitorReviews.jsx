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
      .order('created_at', { ascending: false });

    if (error) {
      setError('Unable to load visitor reviews.');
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
      setError('Please fill in your nickname and review.');
      return;
    }

    if (cleanNickname.length > 24) {
      setError('Nickname must be 24 characters or less.');
      return;
    }

    if (cleanReview.length > 500) {
      setError('Review must be 500 characters or less.');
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
      });

    if (error) {
      console.error(error);
      setError('Could not submit your review. Please try again.');
    } else {
      setNickname('');
      setRating(5);
      setReview('');
      setSuccess(true);

      await loadReviews();
    }

    setSubmitting(false);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <section className="visitor-reviews" id="reviews">
      <div className="container">

        <div className="reviews-heading">
          <div>
            <div className="eyebrow">VISITOR GUESTBOOK</div>
            <h2>Words from our visitors.</h2>
            <p>
              Every visit leaves a story. Share yours with us.
            </p>
          </div>

          <div className="reviews-count">
            <strong>{reviews.length}</strong>
            <span>VISITOR NOTES</span>
          </div>
        </div>

        <div className="reviews-layout">

          {/* Reviews list */}
          <div className="reviews-list">

            {loading ? (
              <p className="reviews-status">
                Loading visitor notes...
              </p>
            ) : reviews.length === 0 ? (
              <div className="reviews-empty">
                <h3>Our guestbook is waiting.</h3>
                <p>
                  Be the first visitor to leave a note!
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
                      <span className="review-date">
                        {formatDate(item.created_at)}
                      </span>
                    </div>

                    <div
                      className="review-stars"
                      aria-label={`${item.rating} out of 5 stars`}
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

          {/* New review form */}
          <div className="review-form-card">
            <div className="review-form-heading">
              <span>YOUR EXPERIENCE MATTERS</span>
              <h3>Leave a review.</h3>
              <p>
                Tell us what you thought of your visit.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              <label htmlFor="review-nickname">
                YOUR NICKNAME
              </label>

              <input
                id="review-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Enter your nickname..."
                maxLength={24}
                required
              />

              <label>YOUR RATING</label>

              <div className="rating-selector">
                {[1, 2, 3, 4, 5].map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={number <= rating ? 'selected' : ''}
                    onClick={() => setRating(number)}
                    aria-label={`${number} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label htmlFor="review-text">
                YOUR MESSAGE
              </label>

              <textarea
                id="review-text"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Write something about your visit..."
                maxLength={500}
                rows={5}
                required
              />

              <div className="review-character-count">
                {review.length}/500
              </div>

              <div className="review-anonymous-note">
                <span>✦</span>
                Your avatar will be assigned randomly.
                No account required.
              </div>

              {error && (
                <p className="review-error">{error}</p>
              )}

              {success && (
                <p className="review-success">
                  Thank you! Your review has been added.
                </p>
              )}

              <button
                type="submit"
                className="review-submit"
                disabled={submitting}
              >
                {submitting ? 'SUBMITTING...' : 'SUBMIT REVIEW →'}
              </button>

            </form>
          </div>

        </div>

      </div>
    </section>
  );
}

export default VisitorReviews;
