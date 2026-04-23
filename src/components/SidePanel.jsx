import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TaskItem from './TaskItem';
import { getTasks, toggleTask, deleteTask, addTask } from '../utils/taskManager';

function SidePanel({ onClose, onOpenSettings, taskUpdateTrigger }) {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    setTasks(getTasks());
  }, [taskUpdateTrigger]); // 监听 taskUpdateTrigger 变化

  const handleToggle = (taskId) => {
    const updatedTasks = toggleTask(taskId);
    setTasks(updatedTasks);
  };

  const handleDelete = (taskId) => {
    const updatedTasks = deleteTask(taskId);
    setTasks(updatedTasks);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      const updatedTasks = addTask(newTaskTitle.trim());
      setTasks(updatedTasks);
      setNewTaskTitle('');
    }
  };

  const handleAddSubtask = (title, parentId) => {
    const updatedTasks = addTask(title, parentId);
    setTasks(updatedTasks);
  };

  return (
    <motion.div
      className="w-full h-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
        mass: 0.8
      }}
    >
      {/* 液态玻璃面板 */}
      <div className="relative h-full rounded-l-3xl overflow-hidden shadow-2xl">
        {/* 背景层 */}
        <div
          className="absolute inset-0 backdrop-blur-3xl bg-white/10"
          style={{
            backdropFilter: 'blur(60px) saturate(180%)',
            WebkitBackdropFilter: 'blur(60px) saturate(180%)'
          }}
        ></div>

        {/* 高光边框 */}
        <div
          className="absolute inset-0 rounded-l-3xl border-l border-t border-b border-white/20"
          style={{
            boxShadow: 'inset 1px 0 1px rgba(255,255,255,0.3), inset 0 1px 1px rgba(255,255,255,0.2)'
          }}
        ></div>

        {/* 内容区 */}
        <div className="relative z-10 h-full flex flex-col p-6">
          {/* 头部 */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white text-2xl font-bold drop-shadow-lg">VibeTask</h2>
            <div className="flex items-center gap-2">
              {/* 设置按钮 */}
              <motion.button
                onClick={onOpenSettings}
                className="no-drag w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="设置"
              >
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </motion.button>
              {/* 关闭按钮 */}
              <motion.button
                onClick={onClose}
                className="no-drag w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <span className="text-white text-xl">×</span>
              </motion.button>
            </div>
          </div>

          {/* 添加任务输入框 */}
          <form onSubmit={handleAddTask} className="mb-6">
            <div className="relative">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="添加新任务..."
                className="no-drag w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-all backdrop-blur-xl"
              />
              <motion.button
                type="submit"
                className="no-drag absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="text-white text-xl font-bold">+</span>
              </motion.button>
            </div>
          </form>

          {/* 任务列表 */}
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence>
              {tasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onAddSubtask={handleAddSubtask}
                />
              ))}
            </AnimatePresence>

            {tasks.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="text-6xl mb-4">✨</div>
                  <p className="text-white/60 text-sm">还没有任务，添加一个开始吧</p>
                </div>
              </div>
            )}
          </div>

          {/* 底部装饰 */}
          <div className="mt-6">
            <div className="h-1 w-full rounded-full bg-gradient-to-r from-pink-400/30 via-rose-500/30 to-pink-400/30"></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default SidePanel;
