import React from 'react';
import { motion } from 'framer-motion';

function BreathingCapsule({ onClick, onQuickInput }) {
  return (
    <motion.div
      className="relative"
      style={{ WebkitAppRegion: 'drag', transformOrigin: 'center' }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {/* 多重柔和阴影 - 营造悬浮感 */}
      <div className="absolute inset-0 rounded-full blur-2xl bg-gradient-to-br from-pink-300/30 to-rose-400/30 scale-110"></div>
      <div className="absolute inset-0 rounded-full blur-xl bg-gradient-to-br from-pink-200/20 to-rose-300/20 scale-105"></div>

      {/* 主体胶囊 */}
      <div className="relative px-4 py-2.5 rounded-full overflow-hidden">
        {/* 背景层 - 高细腻度模糊 */}
        <div
          className="absolute inset-0 backdrop-blur-3xl bg-white/10"
          style={{
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)'
          }}
        ></div>

        {/* 高光边框 - 模拟玻璃反射 */}
        <div
          className="absolute inset-0 rounded-full border border-white/20"
          style={{
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3), inset 0 -1px 1px rgba(255,255,255,0.1)'
          }}
        ></div>

        {/* 内容层 */}
        <div className="relative z-10 flex items-center gap-2">
          {/* 呼吸动画圆点 */}
          <div className="relative w-2 h-2">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 animate-pulse"></div>
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 animate-ping opacity-75"></div>
          </div>

          {/* 文字 - 可点击展开 */}
          <motion.span
            onClick={onClick}
            className="text-white font-medium text-xs tracking-wide drop-shadow-lg cursor-pointer no-drag"
            whileTap={{ scale: 0.95 }}
          >
            Vibe
          </motion.span>

          {/* 分隔线 */}
          <div className="w-px h-3 bg-white/20"></div>

          {/* AI 按钮 */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onQuickInput();
            }}
            className="no-drag flex items-center justify-center w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            title="AI 快速输入 (Alt+Space)"
          >
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default BreathingCapsule;
