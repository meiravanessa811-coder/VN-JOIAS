import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product, Review } from '../types';
import { Star, Truck, CreditCard, ShieldCheck, ArrowLeft, Plus } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProductDetails({ addToCart }: { addToCart: (p: Product) => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [activeInfoTab, setActiveInfoTab] = useState<'description' | 'shipping' | 'payment'>('description');

  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
      }
      setLoading(false);
    };
    fetchProduct();

    const q = query(collection(db, 'reviews'), where('productId', '==', id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
    });
    return () => unsubscribe();
  }, [id]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !id) return;

    await addDoc(collection(db, 'reviews'), {
      productId: id,
      userId: auth.currentUser.uid,
      userName: auth.currentUser.displayName || 'Cliente',
      rating: newReview.rating,
      comment: newReview.comment,
      createdAt: serverTimestamp()
    });
    setNewReview({ rating: 5, comment: '' });
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-serif text-2xl animate-pulse">Carregando...</div>;
  if (!product) return <div className="h-screen flex items-center justify-center font-serif text-2xl">Produto não encontrado.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[10px] tracking-widest uppercase font-bold text-white/40 hover:text-gold mb-12 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
        {/* Image Gallery */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-[3/4] bg-white/5 overflow-hidden rounded-[20px] border border-white/10"
        >
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Info */}
        <div className="space-y-8 glass-panel p-12 border-white/10">
          <div>
            <span className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold mb-2 block">{product.category || 'Coleção Exclusiva'}</span>
            <h1 className="text-5xl font-serif mb-4 text-white">{product.name}</h1>
            <div className="flex items-center gap-4">
              <div className="flex text-gold">
                {[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < 4 ? 'fill-current' : ''}`} />)}
              </div>
              <span className="text-xs text-white/40">({reviews.length} avaliações)</span>
            </div>
          </div>

          <p className="text-3xl font-light tracking-tight text-gold">
            R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>

          <div className="pt-4">
            <div className="flex gap-8 border-b border-white/10 mb-6">
              {[
                { id: 'description', label: 'Descrição' },
                { id: 'shipping', label: 'Envio' },
                { id: 'payment', label: 'Pagamento' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveInfoTab(tab.id as any)}
                  className={`pb-3 text-[10px] tracking-widest uppercase font-bold transition-all border-b-2 ${
                    activeInfoTab === tab.id ? 'text-gold border-gold' : 'text-white/40 border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="min-h-[100px]">
              {activeInfoTab === 'description' && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-white/60 font-light leading-relaxed"
                >
                  {product.description}
                </motion.p>
              )}
              {activeInfoTab === 'shipping' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 text-white/60 font-light leading-relaxed"
                >
                  <Truck className="w-5 h-5 text-gold shrink-0" />
                  <p>{product.shippingInfo || 'Frete expresso para todo o Brasil. Prazo médio de 3 a 7 dias úteis.'}</p>
                </motion.div>
              )}
              {activeInfoTab === 'payment' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 text-white/60 font-light leading-relaxed"
                >
                  <CreditCard className="w-5 h-5 text-gold shrink-0" />
                  <p>{product.paymentInfo || 'Até 10x sem juros no cartão ou 5% de desconto no PIX.'}</p>
                </motion.div>
              )}
            </div>
          </div>

          <button 
            onClick={() => addToCart(product)}
            className="gold-button w-full py-5 text-sm"
          >
            Adicionar à Sacola
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t border-white/10 pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-1 glass-panel p-8 border-white/10 h-fit">
            <h2 className="text-3xl font-serif mb-6 text-white">Avaliações</h2>
            <p className="text-white/40 text-sm font-light mb-8">
              Compartilhe sua experiência com esta peça exclusiva.
            </p>
            {auth.currentUser ? (
              <form onSubmit={handleAddReview} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Sua Nota</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(num => (
                      <button 
                        key={num}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: num })}
                        className={`p-1 ${newReview.rating >= num ? 'text-gold' : 'text-white/10'}`}
                      >
                        <Star className="w-6 h-6 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Seu Comentário</label>
                  <textarea 
                    required
                    value={newReview.comment}
                    onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 p-4 text-sm text-white focus:border-gold outline-none rounded-lg"
                    rows={4}
                  />
                </div>
                <button type="submit" className="gold-button w-full">Enviar Avaliação</button>
              </form>
            ) : (
              <div className="bg-white/5 p-6 text-center rounded-xl border border-white/10">
                <p className="text-sm text-white/40 mb-4">Faça login para deixar uma avaliação.</p>
                <button onClick={() => auth.currentUser} className="text-xs tracking-widest uppercase font-bold text-gold hover:text-white transition-colors">Entrar</button>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-8">
            {reviews.length === 0 ? (
              <div className="text-center py-12 text-white/20 italic font-light glass-panel border-white/5">
                Ainda não há avaliações para este produto. Seja o primeiro a avaliar!
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="glass-card p-8 border-white/5">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gold text-black rounded-full flex items-center justify-center font-bold">
                        {review.userName[0]}
                      </div>
                      <div>
                        <h4 className="font-medium text-sm text-white">{review.userName}</h4>
                        <div className="flex text-gold">
                          {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : ''}`} />)}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-white/30 uppercase tracking-widest">
                      {review.createdAt?.toDate().toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-white/60 text-sm font-light leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
