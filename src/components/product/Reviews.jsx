import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getReviewsApi, saveReviewApi, deleteReviewApi } from "../../services/api";
import Stars, { StarInput } from "../common/Stars";
import Button from "../common/Button";
import ConfirmDialog from "../common/ConfirmDialog";

export default function Reviews({ productId }) {
  const { user } = useSelector((s) => s.auth);
  const [data, setData] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    getReviewsApi(productId)
      .then((r) => setData(r.data))
      .catch(() => setData({ reviews: [], summary: { count: 0, avg: 0, breakdown: {} } }));
  }, [productId]);

  useEffect(() => {
    setData(null);
    load();
  }, [load]);

  const mine = user && data ? data.reviews.find((r) => r.user?._id === user._id) : null;

  // fill the form with the buyer's own review so they can edit it
  useEffect(() => {
    setRating(mine?.rating || 0);
    setComment(mine?.comment || "");
  }, [mine?._id, mine?.rating, mine?.comment]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Please choose a star rating");
    setSaving(true);
    try {
      await saveReviewApi(productId, { rating, comment });
      toast.success(mine ? "Review updated" : "Thanks for your review!");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save review");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteReviewApi(toDelete._id);
      toast.success("Review deleted");
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    } finally {
      setDeleting(false);
    }
  };

  if (!data) return <div className="mt-10 h-40 animate-pulse rounded-xl bg-primary-soft" />;

  const { summary, reviews } = data;

  return (
    <section className="mt-10 border-t border-sky-100 pt-8">
      <h2 className="mb-4 text-xl font-bold text-gray-800">Ratings & reviews</h2>

      <div className="grid gap-6 md:grid-cols-3">
        {/* summary */}
        <div className="card h-fit p-5">
          {summary.count ? (
            <>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-extrabold text-gray-800">{summary.avg.toFixed(1)}</span>
                <div className="pb-1">
                  <Stars value={summary.avg} size="text-lg" />
                  <p className="text-xs text-gray-400">{summary.count} review{summary.count > 1 ? "s" : ""}</p>
                </div>
              </div>
              <div className="mt-4 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const n = summary.breakdown[star] || 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="w-4 text-right">{star}</span>
                      <span className="text-amber-400">★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${(n / summary.count) * 100}%` }} />
                      </div>
                      <span className="w-6">{n}</span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-500">No reviews yet. Be the first to review this product.</p>
          )}
        </div>

        <div className="space-y-5 md:col-span-2">
          {/* write a review */}
          {!user ? (
            <div className="card p-5 text-sm text-gray-600">
              <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link> as a buyer to write a review.
            </div>
          ) : user.role === "buyer" ? (
            <form onSubmit={submit} className="card space-y-3 p-5">
              <h3 className="font-semibold text-gray-800">{mine ? "Your review" : "Write a review"}</h3>
              <StarInput value={rating} onChange={setRating} />
              <textarea
                className="input"
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others what you think (optional)"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : mine ? "Update review" : "Post review"}
                </Button>
                <span className="text-xs text-gray-400">{comment.length}/1000</span>
              </div>
            </form>
          ) : null}

          {/* list */}
          {reviews.map((r) => {
            const canDelete = user && (user.role === "admin" || r.user?._id === user._id);
            return (
              <article key={r._id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-dark">
                      {(r.user?.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {r.user?.name || "Customer"}
                        {r.user?._id === user?._id && <span className="ml-1 text-xs text-primary">(you)</span>}
                      </p>
                      <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Stars value={r.rating} />
                </div>
                {r.comment && <p className="mt-2 whitespace-pre-line break-words text-sm text-gray-700">{r.comment}</p>}
                {canDelete && (
                  <button onClick={() => setToDelete(r)} className="mt-2 text-xs text-red-500 hover:underline">
                    Delete
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {toDelete && (
        <ConfirmDialog
          isOpen
          title="Delete this review?"
          icon="🗑️"
          message="This review will be permanently removed."
          confirmText="Delete"
          loading={deleting}
          onConfirm={remove}
          onCancel={() => !deleting && setToDelete(null)}
        />
      )}
    </section>
  );
}