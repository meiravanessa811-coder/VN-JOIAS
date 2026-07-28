import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, FAQItem } from '../types';
import { Plus, Edit2, Trash2, X, Save, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingFaq, setEditingFaq] = useState<Partial<FAQItem> | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'faqs'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFaqs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FAQItem)));
    });
    return () => unsubscribe();
  }, []);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return;

    const productData = {
      ...editingProduct,
      price: Number(editingProduct.price),
      imageUrl: editingProduct.imageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1000',
      shippingInfo: editingProduct.shippingInfo || 'Frete grátis para todo o Brasil em compras acima de R$ 500,00.',
      paymentInfo: editingProduct.paymentInfo || 'Parcelamento em até 10x sem juros no cartão ou 5% de desconto no PIX.',
      stock: Number(editingProduct.stock || 0)
    };

    if (editingProduct.id) {
      await updateDoc(doc(db, 'products', editingProduct.id), productData);
    } else {
      await addDoc(collection(db, 'products'), productData);
    }
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq?.question || !editingFaq?.answer) return;

    if (editingFaq.id) {
      await updateDoc(doc(db, 'faqs', editingFaq.id), editingFaq);
    } else {
      await addDoc(collection(db, 'faqs'), editingFaq);
    }
    setIsFaqModalOpen(false);
    setEditingFaq(null);
  };

  const deleteProduct = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      await deleteDoc(doc(db, 'products', id));
    }
  };

  const deleteFaq = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta pergunta?')) {
      await deleteDoc(doc(db, 'faqs', id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
      <div className="flex justify-between items-center mb-12">
        <h1 className="text-4xl font-serif text-white">Painel Administrativo</h1>
        <div className="flex gap-4">
          <button 
            onClick={() => { setEditingProduct({}); setIsProductModalOpen(true); }}
            className="gold-button flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Novo Produto
          </button>
          <button 
            onClick={() => { setEditingFaq({}); setIsFaqModalOpen(true); }}
            className="px-6 py-3 border border-white/30 text-xs tracking-widest uppercase text-white hover:bg-white hover:text-black transition-all flex items-center gap-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Nova FAQ
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Products List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-serif border-b border-white/10 pb-4 text-white">Gerenciar Produtos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products.map(product => (
              <div key={product.id} className="glass-card p-4 flex gap-4 border-white/5">
                <img src={product.imageUrl} alt={product.name} className="w-20 h-20 object-cover rounded-lg" />
                <div className="flex-grow">
                  <h3 className="font-medium text-sm text-white">{product.name}</h3>
                  <p className="text-gold font-bold text-sm">R$ {product.price.toLocaleString('pt-BR')}</p>
                  <div className="flex gap-2 mt-2">
                    <button 
                      onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }}
                      className="p-1.5 text-gold hover:bg-white/5 rounded transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteProduct(product.id)}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ List */}
        <div className="space-y-6">
          <h2 className="text-xl font-serif border-b border-white/10 pb-4 text-white">Gerenciar FAQs</h2>
          <div className="space-y-4">
            {faqs.map(faq => (
              <div key={faq.id} className="glass-card p-4 border-white/5">
                <h3 className="font-medium text-sm mb-2 text-gold">{faq.question}</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setEditingFaq(faq); setIsFaqModalOpen(true); }}
                    className="text-xs text-white/40 hover:text-gold font-bold uppercase tracking-widest transition-colors"
                  >
                    Editar
                  </button>
                  <button 
                    onClick={() => deleteFaq(faq.id)}
                    className="text-xs text-red-400 hover:text-red-500 font-bold uppercase tracking-widest transition-colors"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-2xl p-8 border-white/20 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif text-white">{editingProduct?.id ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button onClick={() => setIsProductModalOpen(false)} className="text-white/40 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Nome do Produto</label>
                  <input 
                    type="text" 
                    required
                    value={editingProduct?.name || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Preço (R$)</label>
                  <input 
                    type="number" 
                    required
                    step="0.01"
                    value={editingProduct?.price || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Categoria</label>
                <input 
                  type="text" 
                  value={editingProduct?.category || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  placeholder="Ex: Anéis, Colares, Brincos"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">URL da Imagem</label>
                <input 
                  type="text" 
                  value={editingProduct?.imageUrl || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Descrição</label>
                <textarea 
                  rows={3}
                  value={editingProduct?.description || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Informações de Envio</label>
                  <input 
                    type="text" 
                    value={editingProduct?.shippingInfo || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, shippingInfo: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Formas de Pagamento</label>
                  <input 
                    type="text" 
                    value={editingProduct?.paymentInfo || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, paymentInfo: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                  />
                </div>
              </div>
              <button type="submit" className="gold-button w-full flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> Salvar Produto
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* FAQ Modal */}
      {isFaqModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-lg p-8 border-white/20"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif text-white">{editingFaq?.id ? 'Editar FAQ' : 'Nova FAQ'}</h2>
              <button onClick={() => setIsFaqModalOpen(false)} className="text-white/40 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSaveFaq} className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Pergunta</label>
                <input 
                  type="text" 
                  required
                  value={editingFaq?.question || ''}
                  onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-white/40 mb-2">Resposta</label>
                <textarea 
                  rows={4}
                  required
                  value={editingFaq?.answer || ''}
                  onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-3 text-sm text-white focus:border-gold outline-none rounded-lg"
                />
              </div>
              <button type="submit" className="gold-button w-full flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> Salvar FAQ
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
