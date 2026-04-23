const STORAGE_KEY = 'vibetask_api_key';
const QWEN_API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

// 获取 API Key
export const getApiKey = () => {
  return localStorage.getItem(STORAGE_KEY) || '';
};

// 保存 API Key
export const saveApiKey = (key) => {
  localStorage.setItem(STORAGE_KEY, key);
};

// 调用 Qwen API
const callQwenAPI = async (prompt) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('No API key configured');
  }

  // 使用 Electron IPC 调用 API（避免浏览器 CORS 限制）
  if (window.electronAPI && window.electronAPI.callQwenAPI) {
    const result = await window.electronAPI.callQwenAPI(prompt, apiKey);
    if (result.success) {
      console.log('API Response:', result.data);
      return result.data;
    } else {
      throw new Error(result.error);
    }
  }

  // 降级方案：直接调用（可能受 CORS 限制）
  const response = await fetch(QWEN_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'qwen-plus',
      messages: [
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API Error:', errorText);
    throw new Error(`API request failed: ${response.statusText}`);
  }

  const data = await response.json();
  console.log('API Response:', data);
  return data.choices[0].message.content;
};

// 分析窗口标题，匹配任务
export const analyzeWindowTitle = async (windowInfo, tasks) => {
  try {
    const taskList = tasks.map(t => `- ${t.title} (ID: ${t.id})`).join('\n');
    const subtaskList = tasks.flatMap(t =>
      t.subtasks.map(st => `  - ${st.title} (ID: ${st.id}, 父任务: ${t.title})`)
    ).join('\n');

    const prompt = `你是一个任务识别助手。用户当前活跃窗口信息如下：
窗口标题: ${windowInfo.title}
应用程序: ${windowInfo.owner}

用户的任务列表：
${taskList}
${subtaskList}

请分析用户当前可能在执行哪个任务或子任务。如果能匹配到具体任务，返回任务ID；如果无法匹配，返回 null。

只返回 JSON 格式：
{
  "taskId": "task-xxx 或 subtask-xxx 或 null",
  "confidence": 0.0-1.0,
  "reason": "简短说明匹配原因"
}`;

    const responseText = await callQwenAPI(prompt);
    const result = JSON.parse(responseText);
    return result;
  } catch (error) {
    console.error('Failed to analyze window:', error);
    return null;
  }
};

// 分析自然语言输入
export const analyzeNaturalInput = async (input, tasks) => {
  try {
    const taskList = tasks.map(t => `- ${t.title} (ID: ${t.id})`).join('\n');
    const subtaskList = tasks.flatMap(t =>
      t.subtasks.map(st => `  - ${st.title} (ID: ${st.id}, 父任务: ${t.title})`)
    ).join('\n');

    const prompt = `你是一个任务管理助手。用户说：
"${input}"

用户的任务列表：
${taskList}
${subtaskList}

请分析用户的意图：
1. 如果是在汇报某个任务的进度（如"刚完成了数据预处理"），返回对应任务ID和进度更新
2. 如果是在说明当前正在做什么（如"正在训练模型"），返回对应任务ID
3. 如果是要创建新任务（如"我要复习线性代数"、"添加一个背单词任务"），返回 action: "create" 和任务标题
4. 如果无法匹配任务，返回 null

只返回 JSON 格式，不要有任何其他文字：
{
  "taskId": "task-xxx 或 subtask-xxx 或 null",
  "action": "complete" 或 "working" 或 "create" 或 null,
  "taskTitle": "新任务标题（仅当 action 为 create 时）",
  "response": "给用户的简短回复（一句话）"
}`;

    const responseText = await callQwenAPI(prompt);
    console.log('Raw AI response:', responseText);

    // 尝试提取 JSON（处理可能的 markdown 代码块）
    let jsonText = responseText.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```\n?$/g, '').trim();
    }

    const result = JSON.parse(jsonText);
    console.log('Parsed result:', result);
    return result;
  } catch (error) {
    console.error('Failed to analyze input:', error);
    return {
      taskId: null,
      action: null,
      response: `抱歉，分析失败：${error.message}`
    };
  }
};
