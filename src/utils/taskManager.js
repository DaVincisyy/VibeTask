// 任务数据结构示例
// {
//   id: 'task-1',
//   title: '完成 CV 模型训练',
//   completed: false,
//   progress: 0.6,
//   subtasks: [
//     { id: 'subtask-1', title: '数据预处理', completed: true },
//     { id: 'subtask-2', title: '模型训练', completed: false }
//   ],
//   createdAt: '2026-04-24T00:00:00.000Z'
// }

const STORAGE_KEY = 'vibetask_data';

// 获取所有任务
export const getTasks = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : getDefaultTasks();
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return getDefaultTasks();
  }
};

// 保存任务
export const saveTasks = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Failed to save tasks:', error);
    return false;
  }
};

// 添加任务
export const addTask = (title, parentId = null) => {
  const tasks = getTasks();
  const newTask = {
    id: `task-${Date.now()}`,
    title,
    completed: false,
    progress: 0,
    subtasks: [],
    createdAt: new Date().toISOString()
  };

  if (parentId) {
    // 添加为子任务
    const parent = findTaskById(tasks, parentId);
    if (parent) {
      parent.subtasks.push(newTask);
      updateTaskProgress(parent);
    }
  } else {
    // 添加为顶层任务
    tasks.push(newTask);
  }

  saveTasks(tasks);
  return tasks;
};

// 切换任务完成状态
export const toggleTask = (taskId) => {
  const tasks = getTasks();
  const task = findTaskById(tasks, taskId);

  if (task) {
    task.completed = !task.completed;

    // 如果有子任务，同步更新所有子任务状态
    if (task.subtasks && task.subtasks.length > 0) {
      task.subtasks.forEach(subtask => {
        subtask.completed = task.completed;
      });
    }

    // 更新父任务进度
    updateParentProgress(tasks, taskId);

    saveTasks(tasks);
  }

  return tasks;
};

// 删除任务
export const deleteTask = (taskId) => {
  const tasks = getTasks();
  const filtered = removeTaskById(tasks, taskId);
  saveTasks(filtered);
  return filtered;
};

// 辅助函数：查找任务
const findTaskById = (tasks, id) => {
  for (const task of tasks) {
    if (task.id === id) return task;
    if (task.subtasks && task.subtasks.length > 0) {
      const found = findTaskById(task.subtasks, id);
      if (found) return found;
    }
  }
  return null;
};

// 辅助函数：删除任务
const removeTaskById = (tasks, id) => {
  return tasks.filter(task => {
    if (task.id === id) return false;
    if (task.subtasks && task.subtasks.length > 0) {
      task.subtasks = removeTaskById(task.subtasks, id);
    }
    return true;
  });
};

// 辅助函数：更新任务进度
const updateTaskProgress = (task) => {
  if (!task.subtasks || task.subtasks.length === 0) {
    task.progress = task.completed ? 1 : 0;
    return;
  }

  const completedCount = task.subtasks.filter(st => st.completed).length;
  task.progress = completedCount / task.subtasks.length;
  task.completed = task.progress === 1;
};

// 辅助函数：更新父任务进度
const updateParentProgress = (tasks, childId) => {
  for (const task of tasks) {
    if (task.subtasks && task.subtasks.some(st => st.id === childId)) {
      updateTaskProgress(task);
      return;
    }
    if (task.subtasks && task.subtasks.length > 0) {
      updateParentProgress(task.subtasks, childId);
    }
  }
};

// 默认任务数据
const getDefaultTasks = () => [
  {
    id: 'task-1',
    title: '完成 CV 模型训练',
    completed: false,
    progress: 0.33,
    subtasks: [
      { id: 'subtask-1-1', title: '数据预处理', completed: true, progress: 1, subtasks: [] },
      { id: 'subtask-1-2', title: '模型训练', completed: false, progress: 0, subtasks: [] },
      { id: 'subtask-1-3', title: '结果评估', completed: false, progress: 0, subtasks: [] }
    ],
    createdAt: '2026-04-24T00:00:00.000Z'
  },
  {
    id: 'task-2',
    title: '操作系统复习',
    completed: false,
    progress: 0.5,
    subtasks: [
      { id: 'subtask-2-1', title: '进程管理', completed: true, progress: 1, subtasks: [] },
      { id: 'subtask-2-2', title: '内存管理', completed: false, progress: 0, subtasks: [] }
    ],
    createdAt: '2026-04-24T00:10:00.000Z'
  },
  {
    id: 'task-3',
    title: '雅思口语练习',
    completed: false,
    progress: 0,
    subtasks: [],
    createdAt: '2026-04-24T00:20:00.000Z'
  }
];
