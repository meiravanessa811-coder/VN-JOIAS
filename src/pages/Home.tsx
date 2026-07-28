import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, FAQItem } from '../types';
import { motion } from 'motion/react';
import { ChevronRight, Star, Plus, Minus, Send, Bot } from 'lucide-react';
import { getBotResponse } from '../services/geminiService';

export default function Home({ addToCart }: { addToCart: (p: Product) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [botOpen, setBotOpen] = useState(false);
  const [userQuestion, setUserQuestion] = useState('');
  const [botMessages, setBotMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [isTyping, setIsTyping] = useState(false);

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

  useEffect(() => {
    const q = query(collection(db, 'faqs'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFaqs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FAQItem)));
    });
    return () => unsubscribe();
  }, []);

  const handleAskBot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestion.trim()) return;

    const question = userQuestion;
    setUserQuestion('');
    setBotMessages(prev => [...prev, { role: 'user', text: question }]);
    setIsTyping(true);

    const context = faqs.map(f => `P: ${f.question} R: ${f.answer}`).join('\n');
    const response = await getBotResponse(question, context);
    
    setIsTyping(false);
    setBotMessages(prev => [...prev, { role: 'bot', text: response }]);
  };

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=2000" 
            alt="Joias de Luxo" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="max-w-2xl glass-panel p-12 border-white/10"
          >
            <span className="text-gold text-xs tracking-[0.4em] uppercase font-bold mb-4 block">Exclusividade & Brilho</span>
            <h1 className="text-6xl sm:text-7xl font-serif leading-tight mb-8 text-white">
              A Essência da <br /> <span className="italic text-gold">Elegância</span>
            </h1>
            <p className="text-white/70 text-lg mb-10 font-light tracking-wide leading-relaxed">
              Descubra nossa nova coleção de peças artesanais, desenhadas para capturar a luz e a admiração em cada momento.
            </p>
            <div className="flex space-x-6">
              <Link to="/catalogo" className="gold-button">Ver Catálogo</Link>
              <a href="#colecoes" className="px-6 py-3 border border-white/30 text-xs tracking-widest uppercase text-white hover:bg-white hover:text-black transition-all rounded-lg">Nossa História</a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="colecoes" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div>
            <span className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold mb-2 block">Catálogo</span>
            <h2 className="text-4xl font-serif text-white">Nossas Peças</h2>
          </div>
          <div className="flex flex-wrap gap-4 text-[10px] tracking-widest uppercase font-bold">
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat as string)}
                className={`pb-1 transition-all border-b-2 ${activeCategory === cat ? 'text-gold border-gold' : 'text-white/40 border-transparent hover:text-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product, idx) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group glass-card p-4"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-white/5 mb-6">
                <img 
                  src={product.imageUrl} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                  <button 
                    onClick={() => addToCart(product)}
                    className="gold-button transform translate-y-4 group-hover:translate-y-0"
                  >
                    Adicionar
                  </button>
                </div>
              </div>
              <h3 className="font-serif text-xl mb-2 text-white">{product.name}</h3>
              <p className="text-white/50 text-xs mb-4 line-clamp-2 font-light">{product.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-gold font-bold">R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <div className="flex text-gold/50">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current text-gold" />)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ & AI Bot Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            <div className="glass-panel p-12 border-white/5">
              <span className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold mb-2 block">Dúvidas</span>
              <h2 className="text-4xl font-serif mb-12 text-white">Perguntas Frequentes</h2>
              <div className="space-y-6">
                {faqs.map((faq) => (
                  <div key={faq.id} className="border-b border-white/10 pb-6">
                    <h4 className="font-serif text-lg mb-2 text-gold">{faq.question}</h4>
                    <p className="text-white/60 text-sm font-light leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-8 border-white/10 flex flex-col h-[600px]">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/10">
                <div className="bg-gold p-2 rounded-full">
                  <Bot className="w-6 h-6 text-black" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-white">Assistente VN</h3>
                  <span className="text-[10px] text-green-400 uppercase tracking-widest font-bold">Online agora</span>
                </div>
              </div>

              <div className="flex-grow overflow-y-auto space-y-4 mb-6 pr-2 scrollbar-thin scrollbar-thumb-white/10">
                {botMessages.length === 0 && (
                  <div className="text-center text-white/40 text-sm py-12 px-6 italic">
                    Olá! Sou o assistente da VN Joias. Como posso ajudar você hoje? Pergunte sobre nossas peças, entregas ou formas de pagamento.
                  </div>
                )}
                {botMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 text-sm ${
                      msg.role === 'user' 
                        ? 'bg-gold text-black rounded-l-xl rounded-tr-xl font-medium' 
                        : 'bg-white/10 text-white rounded-r-xl rounded-tl-xl border border-white/5'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 p-4 rounded-r-xl rounded-tl-xl flex gap-1 border border-white/5">
                      <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleAskBot} className="relative">
                <input 
                  type="text" 
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  placeholder="Digite sua dúvida..."
                  className="w-full bg-white/5 border border-white/10 p-4 pr-12 text-sm text-white focus:outline-none focus:border-gold transition-colors rounded-lg"
                />
                <button 
                  type="submit"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gold hover:text-white transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold mb-2 block">Depoimentos</span>
          <h2 className="text-4xl font-serif text-white">O que dizem nossos clientes</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: "Mariana Silva", text: "As joias são impecáveis. O brilho é indescritível e a embalagem é um luxo à parte.", rating: 5 },
            { name: "Ricardo Oliveira", text: "Comprei um anel de noivado e foi a melhor escolha. Atendimento excelente.", rating: 5 },
            { name: "Beatriz Costa", text: "Peças exclusivas que chamam atenção por onde passo. Recomendo muito!", rating: 5 }
          ].map((review, i) => (
            <div key={i} className="glass-card p-8 text-center border-white/5">
              <div className="flex justify-center text-gold mb-4">
                {[...Array(review.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-white/60 italic text-sm mb-6 leading-relaxed">"{review.text}"</p>
              <span className="text-xs tracking-widest uppercase font-bold text-gold">{review.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
