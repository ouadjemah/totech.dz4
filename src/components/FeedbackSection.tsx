import React, { useState } from 'react';
import { CheckCircle2, Instagram, MessageSquarePlus, Send, Star } from 'lucide-react';
import type { Product, Review } from '../types';

interface FeedbackSectionProps {
  reviews: Review[];
  products: Product[];
  onSubmitReview: (payload: {
    author: string;
    wilaya: string;
    productName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  reviews,
  products,
  onSubmitReview,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [wilaya, setWilaya] = useState('');
  const [productName, setProductName] = useState(products[0]?.name || 'Casque Sans Fil Studio Max');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await onSubmitReview({ author, wilaya, productName, rating, comment });
      setAuthor('');
      setWilaya('');
      setComment('');
      setShowForm(false);
      setSuccessMsg('Merci ! Votre avis a été ajouté au mur Feed Back TOTECH.DZ.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="avis" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#800B20]">
              <Instagram className="w-4 h-4" /> Highlight “Feed Back” @totech.dz
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111317] mt-1">
              Retours de nos clients partout en Algérie
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              +1 037 abonnés nous font confiance sur Instagram &amp; Facebook Totech Dz.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-[#800B20]/40 text-[#111317] font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors self-start cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#800B20]" />
            Laisser un avis
          </button>
        </div>

        {successMsg && (
          <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {successMsg}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 bg-white rounded-3xl border border-zinc-200 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <h3 className="font-bold text-base text-[#111317]">Partagez votre expérience</h3>
            {errorMsg && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                {errorMsg}
              </div>
            )}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Votre prénom / pseudo</label>
                <input
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Ex: Sofiane D."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Wilaya / Université</label>
                <input
                  required
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  placeholder="Ex: Alger (USTHB) ou Oran (31)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Produit acheté</label>
                <select
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-600">Note :</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      n <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Votre commentaire</label>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Qualité du produit, rapidité de livraison..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 bg-[#800B20] hover:bg-[#650818] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Envoi...' : 'Publier mon avis'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl border border-zinc-200/80 p-5 flex flex-col justify-between shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Vérifié
                  </span>
                </div>
                <p className="text-sm text-zinc-700 leading-relaxed">“{rev.comment}”</p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-100">
                <div className="text-xs font-bold text-[#111317]">{rev.author}</div>
                <div className="text-[11px] text-[#800B20] font-medium">{rev.wilaya}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5 truncate">{rev.productName}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
