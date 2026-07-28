import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { motion } from 'motion/react';
import { Star, ShoppingBag, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Catalog({ addToCart }: { addToCart: (p: Product) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });
    return () => unsubscribe();
  }, []);

  const categories = ['Todos', ...new Set(products.map(p => p.category).filter(Boolean))];
  const filteredProducts = activeCategory === 'Todos' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
      <div className="mb-16">
        <span className="text-gold text-xs tracking-[0.4em] uppercase font-bold mb-4 block text-center">Coleção Completa</span>
        <h1 className="text-5xl font-serif text-white text-center mb-8">Catálogo de Joias</h1>
        
        <div className="flex flex-wrap justify-center gap-6 mt-12 bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat as string)}
              className={`px-6 py-2 rounded-full transition-all text-sm tracking-widest uppercase font-bold ${
                activeCategory === cat 
                  ? 'bg-gold text-black shadow-[0_0_20px_rgba(212,175,55,0.3)]' 
                  : 'text-white/40 hover:text-white border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
        {filteredProducts.map((product, idx) => (
          <motion.div 
            key={product.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="group relative glass-card p-4 h-full flex flex-col"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-luxury-black mb-6">
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
                <button 
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all border border-white/20"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => addToCart(product)}
                  className="gold-button px-6"
                >
                  Comprar
                </button>
              </div>
            </div>
            
            <div className="flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-serif text-xl text-white group-hover:text-gold transition-colors">{product.name}</h3>
                <span className="text-gold font-bold">R$ {product.price.toLocaleString('pt-BR')}</span>
              </div>
              <p className="text-white/40 text-xs font-light mb-4 line-clamp-2 italic">
                {product.category || 'Peça Exclusiva'}
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] tracking-widest uppercase text-white/30 font-bold">
              <span>Disponível</span>
              <div className="flex gap-0.5 text-gold">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-2.5 h-2.5 fill-current" />)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-24 glass-panel border-white/5">
          <p className="text-white/40 text-xl font-serif italic">Nenhuma peça encontrada nesta categoria no momento.</p>
        </div>
      )}
    </div>
  );
}
