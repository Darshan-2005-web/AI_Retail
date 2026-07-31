import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment, useProgress, Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// 1. Loader Component
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center w-64 text-center">
        <div className="w-12 h-12 border-4 border-[#e6d5c3] border-t-[#8b5a2b] rounded-full animate-spin mb-4 mx-auto"></div>
        <p className="text-[#2c241b] font-serif font-medium text-lg">Initializing Smart Cart Experience...</p>
        <p className="text-[#6b5b4b] text-sm mt-2">Loading {progress.toFixed(0)}%</p>
      </div>
    </Html>
  );
}

// 2. Model Component
function ShoppingCartModel() {
  const { scene } = useGLTF('https://res.cloudinary.com/dbft8cejv/image/upload/v1774273115/shopping_cart_uw5zae.glb');
  
  return (
    <primitive 
      object={scene} 
      scale={1.8} 
      position={[0, -1.5, 0]} 
      rotation={[0, Math.PI / 4, 0]} 
    />
  );
}

// Preload the model
useGLTF.preload('https://res.cloudinary.com/dbft8cejv/image/upload/v1774273115/shopping_cart_uw5zae.glb');

// 3. UI Overlay Component
function UIOverlay() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const taglines = [
    "AI predicts your total spend",
    "AI suggests better alternatives",
    "AI optimizes your cart in real-time"
  ];
  const [taglineIndex, setTaglineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % taglines.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10 pt-20">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
        className="text-center px-6 max-w-2xl"
      >
        <h1 className="text-5xl lg:text-7xl font-serif font-medium leading-[1.1] text-[#2c241b] mb-6 drop-shadow-md">
          Your Cart, <br />
          <span className="italic text-[#8b5a2b]">Powered by AI</span>
        </h1>
        <p className="text-lg text-[#4a3b2c] mb-8 leading-relaxed font-medium drop-shadow-sm bg-white/40 backdrop-blur-md p-4 rounded-2xl inline-block border border-white/50">
          AI that analyzes every item, optimizes your cart, and helps you make smarter decisions instantly.
        </p>
        
        <div className="h-8 mb-8 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={taglineIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-[#8b5a2b] font-medium tracking-wide bg-white/60 backdrop-blur-sm px-4 py-1 rounded-full inline-block border border-white/50"
            >
              ✨ {taglines[taglineIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.button 
          onClick={() => navigate(currentUser ? '/admin' : '/login')}
          whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(139, 90, 43, 0.4)" }}
          whileTap={{ scale: 0.95 }}
          className="pointer-events-auto bg-[#2c241b] text-[#fcfbf9] px-8 py-4 rounded-full text-sm font-medium tracking-wider uppercase flex items-center gap-3 hover:bg-[#4a3b2c] transition-all shadow-xl shadow-[#2c241b]/20 mx-auto"
        >
          Explore AI Features
          <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  );
}

// Main Hero Component
export default function SmartCartHero() {
  return (
    <section className="relative w-full h-[100vh] min-h-[600px] bg-gradient-to-b from-[#fcfbf9] to-[#f4ebe1] overflow-hidden">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 2, 8], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
          <Environment preset="city" />
          
          <Suspense fallback={<Loader />}>
            <ShoppingCartModel />
          </Suspense>
          
          <OrbitControls 
            enableZoom={false} 
            enablePan={false}
            autoRotate 
            autoRotateSpeed={1.0}
            dampingFactor={0.05}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <UIOverlay />
    </section>
  );
}
