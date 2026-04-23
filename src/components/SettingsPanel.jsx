import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getApiKey, saveApiKey } from '../utils/aiService';

const THEME_COLORS = [
  { name: '淡粉色', from: 'pink-400', to: 'rose-500', preview: 'from-pink-400 to-rose-500' },
  { name: '蓝紫色', from: 'blue-400', to: 'purple-500', preview: 'from-blue-400 to-purple-500' },
  { name: '青绿色', from: 'cyan-400', to: 'teal-500', preview: 'from-cyan-400 to-teal-500' },
  { name: '橙黄色', from: 'orange-400', to: 'amber-500', preview: 'from-orange-400 to-amber-500' },
  { name: '薰衣草', from: 'violet-400', to: 'purple-400', preview: 'from-violet-400 to-purple-400' }
];

function SettingsPanel({ isVisible, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [selectedTheme, setSelectedTheme] = useState(0);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setApiKey(getApiKey());
    }
  }, [isVisible]);

  const handleSaveApiKey = () => {
    saveApiKey(apiKey);
    alert('API Key 已保存！');
  };

  const handleClearData = () => {
    if (confirm('确定要清空所有任务数据吗？此操作不可恢复！')) {
      localStorage.removeItem('vibetask_data');
      alert('数据已清空，请刷新页面');
    }
  };

  const handleExportData = () => {
    const data = localStorage.getItem('vibetask_data');
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vibetask-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          {/* 背景遮罩 */}
          <motion.div
            style={{ position: 'absolute', inset: 0 }}
            className="bg-black/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* 设置面板 */}
          <motion.div
            className="relative w-[600px] max-h-[80vh] overflow-y-auto custom-scrollbar"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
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
                className="absolute inset-0 rounded-3xl border border-white/20"
                style={{
                  boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3)'
                }}
              />

              {/* 内容 */}
              <div className="relative z-10 p-8">
                {/* 头部 */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white text-2xl font-bold drop-shadow-lg">⚙️ 设置</h2>
                  <motion.button
                    onClick={onClose}
                    className="no-drag w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <span className="text-white text-xl">×</span>
                  </motion.button>
                </div>

                {/* AI 配置 */}
                <div className="mb-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span>🤖</span>
                    <span>AI 配置</span>
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-white/70 text-sm mb-2 block">通义千问 API Key</label>
                      <div className="flex gap-2">
                        <input
                          type={showApiKey ? "text" : "password"}
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="sk-..."
                          className="no-drag flex-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-all text-sm"
                        />
                        <motion.button
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="no-drag px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 hover:text-white transition-colors"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {showApiKey ? '👁️' : '👁️‍🗨️'}
                        </motion.button>
                      </div>
                      <p className="text-white/40 text-xs mt-2">
                        获取 API Key: <a href="https://dashscope.console.aliyun.com/apiKey" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline">阿里云 DashScope</a>
                      </p>
                    </div>
                    <motion.button
                      onClick={handleSaveApiKey}
                      className="no-drag w-full px-4 py-2 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white font-medium"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      保存 API Key
                    </motion.button>
                  </div>
                </div>

                {/* 主题颜色 */}
                <div className="mb-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span>🎨</span>
                    <span>主题颜色</span>
                  </h3>
                  <div className="grid grid-cols-5 gap-3">
                    {THEME_COLORS.map((theme, index) => (
                      <motion.button
                        key={index}
                        onClick={() => setSelectedTheme(index)}
                        className={`no-drag relative h-16 rounded-xl overflow-hidden ${
                          selectedTheme === index ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent' : ''
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className={`absolute inset-0 bg-gradient-to-br ${theme.preview}`} />
                        {selectedTheme === index && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-white text-2xl">✓</span>
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                  <p className="text-white/60 text-sm mt-2">当前: {THEME_COLORS[selectedTheme].name}</p>
                  <p className="text-white/40 text-xs mt-1">⚠️ 主题切换功能将在下个版本实现</p>
                </div>

                {/* 数据管理 */}
                <div className="mb-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span>💾</span>
                    <span>数据管理</span>
                  </h3>
                  <div className="space-y-2">
                    <motion.button
                      onClick={handleExportData}
                      className="no-drag w-full px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm transition-colors text-left"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      📤 导出任务数据
                    </motion.button>
                    <motion.button
                      onClick={handleClearData}
                      className="no-drag w-full px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm transition-colors text-left"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      🗑️ 清空所有数据
                    </motion.button>
                  </div>
                </div>

                {/* 关于 */}
                <div className="pt-4 border-t border-white/10">
                  <p className="text-white/60 text-sm text-center">
                    VibeTask v1.0.0 · 由 Claude 协助开发
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default SettingsPanel;
