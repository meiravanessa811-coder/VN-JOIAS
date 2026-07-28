import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, MessageSquare, ShieldCheck, LogOut } from 'lucide-react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile, CartItem } from './types';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import AdminPanel from './pages/AdminPanel';
import Cart from './components/Cart';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
        } else {
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: firebaseUser.email === 'meiravanessa811@gmail.com' ? 'admin' : 'customer',
            displayName: firebaseUser.displayName || 'Cliente',
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          setUser(newUser);
        }
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const logout = () => signOut(auth);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col relative">
        {/* Mesh Background Accents */}
        <div className="mesh-bg">
          <div className="accent-glow w-[600px] h-[600px] -top-[200px] -right-[100px]" />
          <div className="accent-glow w-[400px] h-[400px] bottom-[10%] -left-[100px] opacity-50" />
        </div>

        {/* Navbar */}
        <nav className="sticky top-0 z-50 bg-white/5 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center">
                <button 
                  onClick={() => setIsMenuOpen(true)}
                  className="p-2 sm:hidden text-white"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <Link to="/" className="text-2xl font-serif tracking-[0.2em] font-light ml-2 sm:ml-0 text-gold uppercase">
                  VN <span className="text-white font-medium">JOIAS</span>
                </Link>
              </div>

              <div className="hidden sm:flex space-x-8 text-xs tracking-widest uppercase font-medium text-white/70">
                <Link to="/" className="hover:text-gold transition-colors">Início</Link>
                <Link to="/catalogo" className="hover:text-gold transition-colors">Catálogo</Link>
                <Link to="/#colecoes" className="hover:text-gold transition-colors">Coleções</Link>
                <Link to="/#contato" className="hover:text-gold transition-colors">Contato</Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="text-gold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> Painel
                  </Link>
                )}
              </div>

              <div className="flex items-center space-x-4">
                {user ? (
                  <div className="flex items-center gap-4">
                    <span className="hidden sm:inline text-[10px] uppercase tracking-wider text-white/50">
                      Olá, {user.displayName.split(' ')[0]}
                    </span>
                    <button onClick={logout} className="p-2 text-white/70 hover:text-gold transition-colors">
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <button onClick={login} className="p-2 text-white/70 hover:text-gold transition-colors">
                    <User className="w-5 h-5" />
                  </button>
                )}
                <button 
                  onClick={() => setIsCartOpen(true)}
                  className="p-2 relative text-white/70 hover:text-gold transition-colors"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {cart.length > 0 && (
                    <span className="absolute top-0 right-0 bg-gold text-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {cart.reduce((acc, item) => acc + item.quantity, 0)}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
              />
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                className="fixed inset-y-0 left-0 w-64 bg-luxury-black/95 backdrop-blur-xl z-[70] p-6 border-r border-white/10"
              >
                <div className="flex justify-between items-center mb-8">
                  <span className="font-serif text-xl tracking-widest text-gold">MENU</span>
                  <button onClick={() => setIsMenuOpen(false)} className="text-white"><X className="w-6 h-6" /></button>
                </div>
                <div className="flex flex-col space-y-6 text-sm tracking-widest uppercase text-white/70">
                  <Link to="/" onClick={() => setIsMenuOpen(false)} className="hover:text-gold">Início</Link>
                  <Link to="/catalogo" onClick={() => setIsMenuOpen(false)} className="hover:text-gold">Catálogo</Link>
                  <Link to="/#colecoes" onClick={() => setIsMenuOpen(false)} className="hover:text-gold">Coleções</Link>
                  <Link to="/#contato" onClick={() => setIsMenuOpen(false)} className="hover:text-gold">Contato</Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-gold">Admin</Link>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-grow relative z-10">
          <Routes>
            <Route path="/" element={<Home addToCart={addToCart} />} />
            <Route path="/catalogo" element={<Catalog addToCart={addToCart} />} />
            <Route path="/product/:id" element={<ProductDetails addToCart={addToCart} />} />
            <Route path="/admin" element={user?.role === 'admin' ? <AdminPanel /> : <Home addToCart={addToCart} />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-black/40 backdrop-blur-xl border-t border-white/10 text-white py-16 px-4 relative z-10">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <h2 className="text-2xl font-serif tracking-[0.2em] mb-6 text-gold uppercase">VN JOIAS</h2>
              <p className="text-white/50 text-sm leading-relaxed max-w-md">
                Elegância atemporal e sofisticação em cada detalhe. Nossas joias são criadas para celebrar os momentos mais preciosos da vida.
              </p>
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase font-bold mb-6 text-gold">Links</h3>
              <ul className="space-y-4 text-sm text-white/40">
                <li><Link to="/" className="hover:text-gold transition-colors">Início</Link></li>
                <li><Link to="/#colecoes" className="hover:text-gold transition-colors">Coleções</Link></li>
                <li><Link to="/#contato" className="hover:text-gold transition-colors">Contato</Link></li>
              </ul>
            </div>
            <div id="contato">
              <h3 className="text-xs tracking-widest uppercase font-bold mb-6 text-gold">Contato</h3>
              <ul className="space-y-4 text-sm text-white/40">
                <li>contato@vnjoias.com.br</li>
                <li>+55 (11) 99999-9999</li>
                <li>São Paulo, SP</li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 text-center text-[10px] tracking-widest text-white/30 uppercase">
            © 2024 VN Joias. Todos os direitos reservados.
          </div>
        </footer>

        {/* Cart Sidebar */}
        <Cart 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          items={cart} 
          removeFromCart={removeFromCart}
          updateQuantity={updateQuantity}
        />

        {/* AI Bot Toggle */}
        <div className="fixed bottom-6 right-6 z-40">
          <button 
            onClick={() => setIsMenuOpen(false)} // Placeholder for bot
            className="bg-gold text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
          >
            <MessageSquare className="w-6 h-6" />
          </button>
        </div>
      </div>
    </Router>
  );
}
