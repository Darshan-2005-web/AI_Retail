import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingBag, Search, ChevronRight, Star, ArrowRight, LayoutDashboard, Package, Plus, TrendingUp, AlertTriangle, BrainCircuit } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import SmartCartHero from './SmartCartHero';

interface Product {
  id: string;
  name: string;
  category: string;
  current_stock: number;
  unit_price: number;
}

export default function Storefront() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      id: '1',
      title: 'Demand Forecasting',
      description: 'Predict future sales with high accuracy using our advanced machine learning models.',
      icon: TrendingUp,
    },
    {
      id: '2',
      title: 'Smart Inventory',
      description: 'Automated reorder alerts and stock optimization to prevent stockouts and overstocking.',
      icon: Package,
    },
    {
      id: '3',
      title: 'AI Assistant',
      description: 'Chat with your data. Get instant insights and recommendations from our AI.',
      icon: BrainCircuit,
    },
    {
      id: '4',
      title: 'Real-time Alerts',
      description: 'Stay ahead of the curve with instant notifications for critical inventory events.',
      icon: AlertTriangle,
    }
  ];

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-[#2c241b] font-sans overflow-x-hidden selection:bg-[#8b5a2b] selection:text-white">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-500 ${isScrolled ? 'glass-panel py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-serif font-bold tracking-tight text-[#4a3b2c] flex items-center gap-2"
          >
            <TrendingUp className="text-[#8b5a2b]" />
            RetailAI
          </motion.div>
          
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Solutions', 'About', 'Contact'].map((item, i) => (
              <motion.a 
                key={item}
                href="#"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-sm font-medium text-[#6b5b4b] hover:text-[#2c241b] transition-colors relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#8b5a2b] transition-all duration-300 group-hover:w-full"></span>
              </motion.a>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-6"
          >
            {currentUser ? (
              <Link to="/admin" className="text-[#6b5b4b] hover:text-[#2c241b] transition-colors flex items-center gap-2 font-medium">
                <LayoutDashboard size={20} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            ) : (
              <Link to="/login" className="bg-[#2c241b] text-[#fcfbf9] px-6 py-2.5 rounded-full text-sm font-medium hover:bg-[#4a3b2c] transition-colors shadow-lg shadow-[#2c241b]/10">
                Sign In
              </Link>
            )}
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <SmartCartHero />

      {/* Platform Features */}
      <section className="py-20 bg-[#f4ebe1] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row justify-between items-end mb-12"
          >
            <div>
              <h2 className="text-3xl lg:text-4xl font-serif text-[#2c241b] mb-4">Platform Features</h2>
              <p className="text-[#6b5b4b] font-light">Everything you need to manage your retail inventory intelligently.</p>
            </div>
          </motion.div>

          {/* 3D Shelf Layout for Features */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="wood-texture p-8 lg:p-12 rounded-3xl shelf-shadow relative"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
              <AnimatePresence mode="popLayout">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={feature.id}
                      layout
                      initial={{ opacity: 0, scale: 0.8, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 20 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      whileHover={{ y: -10, scale: 1.02, rotateY: 5 }}
                      className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-xl border border-white/50 group cursor-pointer transform-style-3d"
                    >
                      <div className="aspect-square bg-[#fcfbf9] rounded-lg mb-6 flex items-center justify-center relative overflow-hidden">
                        <Icon className="w-12 h-12 text-[#d4c5b5] group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg text-[#2c241b] mb-2">{feature.title}</h3>
                        <p className="text-sm text-[#6b5b4b] font-light leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            {/* Shelf Front Edge */}
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-[#c8b098] rounded-b-3xl transform translate-y-full"></div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="bg-[#2c241b] text-[#d4c5b5] py-20"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-serif text-white mb-6 flex items-center gap-2">
              <TrendingUp className="text-[#8b5a2b]" />
              RetailAI
            </h3>
            <p className="text-sm leading-relaxed max-w-sm font-light opacity-80">
              Elevating retail operations through predictive intelligence and automated inventory management.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-6 uppercase tracking-wider text-sm">Product</h4>
            <ul className="space-y-4 text-sm font-light">
              <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Case Studies</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-6 uppercase tracking-wider text-sm">Support</h4>
            <ul className="space-y-4 text-sm font-light">
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-20 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs font-light opacity-60">
          <p>&copy; 2026 RetailAI. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}
