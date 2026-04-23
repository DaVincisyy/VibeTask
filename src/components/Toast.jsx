import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function Toast({ message, isVisible, onClose, duration = 3000 }) {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999
          }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <div className="relative rounded-2xl overflow-hidden shadow-2xl max-w-md">
            {/* 液态玻璃背景 */}
            <div
              className="absolute inset-0 backdrop-blur-3xl bg-white/10"
              style={{
                backdropFilter: 'blur(60px) saturate(180%)',
                WebkitBackdropFilter: 'blur(60px) saturate(180%)'
              }}
            />

            {/* 高光边框 */}
            <div
              className="absolute inset-0 rounded-2xl border border-white/20"
              style={{
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3)'
              }}
            />

            {/* 内容 */}
            <div className="relative z-10 px-6 py-4 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 animate-pulse" />
              <p className="text-white text-sm">{message}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Toast;
