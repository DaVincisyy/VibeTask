import React from 'react';
import { motion } from 'framer-motion';

function TaskItem({ task, onToggle, onDelete, onAddSubtask, level = 0 }) {
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [isAddingSubtask, setIsAddingSubtask] = React.useState(false);
  const [subtaskTitle, setSubtaskTitle] = React.useState('');

  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const progressPercent = Math.round(task.progress * 100);

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (subtaskTitle.trim()) {
      onAddSubtask(subtaskTitle.trim(), task.id);
      setSubtaskTitle('');
      setIsAddingSubtask(false);
      setIsExpanded(true);
    }
  };

  return (
    <div className={`${level > 0 ? 'ml-6' : ''}`}>
      {/* 主任务 */}
      <motion.div
        className="group relative mb-2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        {/* 任务卡片 */}
        <div
          className={`relative rounded-2xl p-4 backdrop-blur-xl transition-all duration-300 ${
            task.completed
              ? 'bg-white/5 border border-white/10'
              : 'bg-white/10 border border-white/20 hover:bg-white/15'
          }`}
        >
          <div className="flex items-start gap-3">
            {/* 完成按钮 */}
            <motion.button
              className={`no-drag flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                task.completed
                  ? 'bg-gradient-to-br from-pink-400 to-rose-500 border-transparent'
                  : 'border-white/40 hover:border-white/60'
              }`}
              onClick={() => onToggle(task.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {task.completed && (
                <motion.svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15 }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </motion.svg>
              )}
            </motion.button>

            {/* 任务内容 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {/* 展开/折叠按钮 */}
                {hasSubtasks && (
                  <motion.button
                    className="no-drag text-white/60 hover:text-white/90 transition-colors"
                    onClick={() => setIsExpanded(!isExpanded)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <motion.svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      animate={{ rotate: isExpanded ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </motion.svg>
                  </motion.button>
                )}

                {/* 标题 */}
                <h3
                  className={`text-white font-medium transition-all ${
                    task.completed ? 'line-through opacity-50' : ''
                  }`}
                >
                  {task.title}
                </h3>
              </div>

              {/* 进度条 */}
              {hasSubtasks && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ type: "spring", stiffness: 100, damping: 15 }}
                    />
                  </div>
                  <span className="text-xs text-white/60 font-medium">{progressPercent}%</span>
                </div>
              )}
            </div>

            {/* 操作按钮组 */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* 添加子任务按钮 */}
              <motion.button
                className="no-drag text-white/40 hover:text-pink-400 transition-all"
                onClick={() => setIsAddingSubtask(!isAddingSubtask)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="添加子任务"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </motion.button>

              {/* 删除按钮 */}
              <motion.button
                className="no-drag text-white/40 hover:text-red-400 transition-all"
                onClick={() => onDelete(task.id)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="删除任务"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </motion.button>
            </div>
          </div>

          {/* 添加子任务输入框 */}
          {isAddingSubtask && (
            <motion.form
              onSubmit={handleAddSubtask}
              className="mt-3 pl-9"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="relative">
                <input
                  type="text"
                  value={subtaskTitle}
                  onChange={(e) => setSubtaskTitle(e.target.value)}
                  placeholder="子任务名称..."
                  autoFocus
                  className="no-drag w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-all"
                />
                <div className="flex gap-2 mt-2">
                  <motion.button
                    type="submit"
                    className="no-drag px-3 py-1 text-xs rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 text-white font-medium"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    添加
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => {
                      setIsAddingSubtask(false);
                      setSubtaskTitle('');
                    }}
                    className="no-drag px-3 py-1 text-xs rounded-lg bg-white/10 text-white/60 hover:text-white font-medium"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    取消
                  </motion.button>
                </div>
              </div>
            </motion.form>
          )}
        </div>
      </motion.div>

      {/* 子任务 */}
      {hasSubtasks && isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          {task.subtasks.map(subtask => (
            <TaskItem
              key={subtask.id}
              task={subtask}
              onToggle={onToggle}
              onDelete={onDelete}
              onAddSubtask={onAddSubtask}
              level={level + 1}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default TaskItem;
