import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import BreathingCapsule from './components/BreathingCapsule';
import SidePanel from './components/SidePanel';
import QuickInput from './components/QuickInput';
import SettingsPanel from './components/SettingsPanel';
import Toast from './components/Toast';
import { getTasks, toggleTask, addTask } from './utils/taskManager';
import { analyzeWindowTitle, analyzeNaturalInput } from './utils/aiService';

function App() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQuickInput, setShowQuickInput] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastWindowInfo, setLastWindowInfo] = useState(null);
  const [taskUpdateTrigger, setTaskUpdateTrigger] = useState(0); // 用于触发任务列表刷新
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // 启动窗口监控
    if (window.electronAPI) {
      window.electronAPI.startMonitoring();

      // 监听活跃窗口变化
      window.electronAPI.onActiveWindowChanged(async (windowInfo) => {
        setLastWindowInfo(windowInfo);
        console.log('Active window:', windowInfo);

        // 自动分析并匹配任务
        const tasks = getTasks();
        const result = await analyzeWindowTitle(windowInfo, tasks);

        if (result && result.taskId && result.confidence > 0.7) {
          console.log('Matched task:', result);
          // 这里可以添加自动更新任务进度的逻辑
        }
      });

      // 监听全局快捷键
      window.electronAPI.onGlobalShortcut(() => {
        setShowQuickInput(true);
      });
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.stopMonitoring();
      }
    };
  }, []);

  // 切换模式
  const toggleMode = () => {
    const newMode = !isExpanded;
    setIsExpanded(newMode);

    // 通知 Electron 主进程调整窗口
    if (window.electronAPI) {
      window.electronAPI.toggleMode(newMode ? 'expanded' : 'collapsed');
    }
  };

  // 处理自然语言输入
  const handleQuickInput = async (input) => {
    const tasks = getTasks();
    const result = await analyzeNaturalInput(input, tasks);

    if (result) {
      console.log('AI Analysis:', result);

      // 显示 AI 回复
      if (result.response) {
        setToastMessage(result.response);
        setShowToast(true);
      }

      if (result.action === 'create' && result.taskTitle) {
        // 创建新任务
        addTask(result.taskTitle);
        console.log('Created new task:', result.taskTitle);
        setTaskUpdateTrigger(prev => prev + 1); // 触发刷新

        // 自动展开面板显示新任务
        if (!isExpanded) {
          setIsExpanded(true);
          if (window.electronAPI) {
            window.electronAPI.toggleMode('expanded');
          }
        }
      } else if (result.taskId) {
        // 如果是完成任务，自动切换状态
        if (result.action === 'complete') {
          toggleTask(result.taskId);
          setTaskUpdateTrigger(prev => prev + 1); // 触发刷新
        }
      }
    } else {
      setToastMessage('抱歉，我没理解你的意思');
      setShowToast(true);
    }
  };

  return (
    <>
      {/* 主容器 */}
      <div className="w-full h-full relative">
        {/* 悬浮胶囊模式 - 只显示胶囊 */}
        {!isExpanded && (
          <div className="w-full h-full flex items-center justify-center">
            <BreathingCapsule
              onClick={toggleMode}
              onQuickInput={() => setShowQuickInput(true)}
            />
          </div>
        )}

        {/* 侧拉面板模式 - 占满整个窗口 */}
        <AnimatePresence>
          {isExpanded && (
            <div className="absolute inset-0">
              <SidePanel
                onClose={toggleMode}
                onOpenSettings={() => setShowSettings(true)}
                taskUpdateTrigger={taskUpdateTrigger}
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* 快速输入框 - 独立于主容器 */}
      {showQuickInput && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999 }}>
          <div style={{ pointerEvents: 'auto' }}>
            <QuickInput
              isVisible={showQuickInput}
              onClose={() => setShowQuickInput(false)}
              onSubmit={handleQuickInput}
            />
          </div>
        </div>
      )}

      {/* 设置面板 */}
      <SettingsPanel
        isVisible={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Toast 通知 */}
      <Toast
        message={toastMessage}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </>
  );
}

export default App;
