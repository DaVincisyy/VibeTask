import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function QuickInput({ isVisible, onClose, onSubmit }) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isVisible && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isVisible]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      setIsProcessing(true);
      await onSubmit(input.trim());
      setInput('');
      setIsProcessing(false);
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          {/* 背景遮罩 */}
          <motion.div
            style={{ position: 'absolute', inset: 0 }}
            className="bg-black/20 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* 输入框 */}
          <motion.div
            className="relative w-[500px]"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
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
              <div className="relative z-10 p-6">
                <form onSubmit={handleSubmit}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 animate-pulse" />
                    <h3 className="text-white font-medium">告诉我你在做什么...</h3>
                  </div>

                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="例如：刚完成了数据预处理 / 正在训练模型"
                    disabled={isProcessing}
                    className="no-drag w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-all"
                  />

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs text-white/40">按 Esc 关闭</span>
                    <div className="flex gap-2">
                      <motion.button
                        type="button"
                        onClick={onClose}
                        className="no-drag px-4 py-2 text-sm rounded-lg bg-white/10 text-white/60 hover:text-white transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        取消
                      </motion.button>
                      <motion.button
                        type="submit"
                        disabled={!input.trim() || isProcessing}
                        className="no-drag px-4 py-2 text-sm rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={{ scale: input.trim() && !isProcessing ? 1.05 : 1 }}
                        whileTap={{ scale: input.trim() && !isProcessing ? 0.95 : 1 }}
                      >
                        {isProcessing ? '分析中...' : '提交'}
                      </motion.button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default QuickInput;
