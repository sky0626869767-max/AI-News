import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar: string;
}

export interface StepInfo {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  details: string;
  duration?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  steps?: StepInfo[];
}

export interface PromptConfig {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  messages: Message[];
  prompts: PromptConfig[];
  conversations?: any[];
}

interface AppContextType extends AppState {
  setCurrentUser: (user: User | null) => void;
  addUser: (user: User) => void;
  updateUserRole: (id: string, role: Role) => void;
  deleteUser: (id: string) => void;
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  updatePrompt: (index: number, prompt: Partial<PromptConfig>) => void;
  loadConversation?: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultUsers: User[] = [
  { id: '1', name: 'Admin Wang', role: 'admin', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150' },
  { id: '2', name: 'User Li', role: 'user', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&q=80&w=150' },
];

export const defaultWorkflowPrompts: Omit<PromptConfig, 'isActive'>[] = [
  { id: 'step-1', title: '1. configure', content: 'You are an AI assistant responsible for configuring the initial parameters of the user request. Analyze the user goals and output a JSON configuration.' },
  { id: 'step-2', title: '2. research', content: 'You are a research agent. Given the configuration, perform comprehensive research on the topic and output detailed findings.' },
  { id: 'step-3', title: '3. analyze', content: 'You are an analytical engine. Process the research findings, identify key themes, contradictions, and structured insights.' },
  { id: 'step-4', title: '4. outline_human', content: 'Create a detailed outline based on the analysis. Ensure it is well-structured and easy for a human to review and modify.' },
  { id: 'step-5', title: '5. write', content: 'You are an expert writer. Draft the full content following the approved outline and incorporating all necessary research.' },
  { id: 'step-6', title: '6. fact_check', content: 'You are a strict fact-checker. Review the drafted content against the original research and highlight any inaccuracies or claims lacking evidence.' },
  { id: 'step-7', title: '7. revise', content: 'You are an editor. Revise the content to address fact-check issues, improve flow, tone, and readability.' },
  { id: 'step-8', title: '8. revise_human', content: 'Prepare the final document for human review. Ensure all formatting is correct and add review notes for any unresolved ambiguities.' },
];

export const defaultPrompts: PromptConfig[] = defaultWorkflowPrompts.map((p, i) => ({ ...p, isActive: i === 0 }));


export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('app_currentUser');
    return saved ? JSON.parse(saved) : defaultUsers[0];
  });
  
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('app_users');
    return saved ? JSON.parse(saved) : defaultUsers;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    // Clear previously forced local storage so homepage remains empty
    return [];
  });

  const [conversations, setConversations] = useState<any[]>(() => {
    return [
      {
        id: 'conv-1',
        title: '团队周会纪要总结',
        timestamp: Date.now() - 100000,
        messages: [
          {
            id: 'msg-1',
            role: 'user',
            content: '总结一下今天的团队周会纪要',
            timestamp: Date.now() - 100000,
          },
          {
            id: 'msg-2',
            role: 'assistant',
            content: '已为您生成团队周会纪要总结：\n\n1. **核心进展**：上周的任务已基本达成，本周计划重点推进重构工作。\n2. **阻碍因素**：部分数据接口联调出现延期。\n3. **关键行动项**：\n   - @李工：明天下午3点前完成API文档更新。\n   - @王产品：确认最终版的权限控制设计图。',
            timestamp: Date.now() - 95000,
            steps: [
              { id: 'step-2-1', title: '语音提取', status: 'success', details: 'Transcribed 45 minutes of meeting audio. Speaker diarization completed.', duration: 45000 },
              { id: 'step-2-2', title: '关键内容总结', status: 'success', details: 'Identified action items, key decisions, and blockers.', duration: 12000 },
              { id: 'step-2-3', title: '总结生成', status: 'success', details: 'Formatting extracted information into a structured summary document.', duration: 8000 },
            ]
          }
        ]
      },
      {
        id: 'conv-2',
        title: '数据集趋势分析',
        timestamp: Date.now() - 50000,
        messages: [
          {
            id: 'msg-3',
            role: 'user',
            content: '请帮我分析一下这个数据集里的主要趋势，特别是销售额和利润的季节性变化。',
            timestamp: Date.now() - 50000,
          },
          {
            id: 'msg-4',
            role: 'assistant',
            content: '我正在为您分析数据集中的销售额和利润趋势...',
            timestamp: Date.now(),
            steps: [
              { id: 'step-4-1', title: '数据预处理', status: 'success', details: "Loaded rows and cleaned missing values in 'Sales' and 'Profit' columns. Normalized date formats.", duration: 1200 },
              { id: 'step-4-2', title: '趋势分析', status: 'running', details: "Applying seasonal decomposition to 'Sales' and 'Profit' time series. Identifying peak months...", duration: 3500 },
              { id: 'step-4-3', title: '报告生成', status: 'pending', details: 'Waiting for trend analysis to complete...' },
            ]
          }
        ]
      },
      {
        id: 'conv-3',
        title: '企业级数据迁移方案',
        timestamp: Date.now() - 150000,
        messages: [
          {
            id: 'msg-5',
            role: 'user',
            content: '帮我制定一个从 MySQL 迁移到 PostgreSQL 的企业级数据迁移方案，数据量大约 500GB，需要考虑零停机时间。',
            timestamp: Date.now() - 150000,
          },
          {
            id: 'msg-6',
            role: 'assistant',
            content: '已为您生成完整的企业级数据迁移方案：\n\n**方案概要**：采用逐步迁移策略，通过双写机制实现零停机时间迁移。\n\n**核心步骤**：\n1. 环境准备与数据库架构映射分析\n2. 搭建双向数据同步管道（使用 Debezium CDC）\n3. 历史数据分批迁移（每批 50GB）\n4. 数据一致性校验与修复\n5. 应用层流量逐步切换（灰度发布）\n6. 监控与回滚机制验证\n\n**风险控制**：全程保留 MySQL 作为备份，发现问题可立即回滚。预计总耗时 72 小时，其中用户无感知。',
            timestamp: Date.now() - 145000,
            steps: [
              { id: 'step-6-1', title: '环境检查', status: 'success', details: 'Verified source MySQL version (8.0.32), target PostgreSQL version (15.2). Network latency: 2ms. Estimated migration window: 72 hours.', duration: 2500 },
              { id: 'step-6-2', title: 'Schema 映射分析', status: 'success', details: 'Analyzed 187 tables, 3,421 columns. Identified 12 MySQL-specific data types requiring conversion. Generated PostgreSQL DDL scripts.', duration: 15000 },
              { id: 'step-6-3', title: '数据同步管道搭建', status: 'success', details: 'Deployed Debezium connector for MySQL binlog streaming. Configured Kafka topics for change data capture. Throughput: 50k events/sec.', duration: 8000 },
              { id: 'step-6-4', title: '初始数据快照迁移', status: 'success', details: 'Migrated 500GB historical data in 10 batches. Used parallel workers (16 threads). Compression enabled. Average speed: 120 MB/sec.', duration: 125000 },
              { id: 'step-6-5', title: '数据一致性校验', status: 'success', details: 'Row count verification: 45.2M rows matched. Checksum validation on 1000 random samples. Data integrity: 100%.', duration: 22000 },
              { id: 'step-6-6', title: '索引与约束重建', status: 'success', details: 'Created 234 indexes, 89 foreign key constraints. Optimized index strategies for PostgreSQL query planner. Index build time: 45 minutes.', duration: 45000 },
              { id: 'step-6-7', title: '应用层切换测试', status: 'success', details: 'Simulated traffic routing with 10% user base. Query performance improved by 18%. No application errors detected.', duration: 18000 },
              { id: 'step-6-8', title: '监控仪表板配置', status: 'success', details: 'Set up Grafana dashboards for replication lag, query latency, error rates. Configured alerts for lag > 5 seconds. All metrics green.', duration: 6000 },
            ]
          }
        ]
      }
    ];
  });

  const [prompts, setPrompts] = useState<PromptConfig[]>(() => {
    const saved = localStorage.getItem('app_prompts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 8 && parsed[0]?.id === 'step-1') return parsed;
      } catch (e) {
        // Fallback to default
      }
    }
    return defaultPrompts;
  });

  // Persist state
  useEffect(() => { localStorage.setItem('app_currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('app_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('app_messages', JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem('app_prompts', JSON.stringify(prompts)); }, [prompts]);
  useEffect(() => { localStorage.setItem('app_conversations', JSON.stringify(conversations)); }, [conversations]);

  const addUser = useCallback((user: User) => {
    setUsers(prev => [...prev, user]);
  }, []);

  const updateUserRole = useCallback((id: string, role: Role) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    if (currentUser?.id === id) {
      setCurrentUser(prev => prev ? { ...prev, role } : null);
    }
  }, [currentUser]);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);

  const addMessage = useCallback((msg: Omit<Message, 'id' | 'timestamp'>) => {
    setMessages(prev => [...prev, {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    }]);
  }, []);

  const clearHistory = useCallback(() => {
    setMessages([]);
  }, []);

  const loadConversation = useCallback((id: string) => {
    const conv = conversations.find(c => c.id === id);
    if (conv) {
      setMessages(conv.messages || []);
    }
  }, [conversations]);

  const updatePrompt = useCallback((index: number, promptUpdate: Partial<PromptConfig>) => {
    setPrompts(prev => {
      const newPrompts = [...prev];
      newPrompts[index] = { ...newPrompts[index], ...promptUpdate };
      
      // If setting this to active, deactivate others
      if (promptUpdate.isActive) {
        return newPrompts.map((p, i) => i === index ? p : { ...p, isActive: false });
      }
      return newPrompts;
    });
  }, []);

  const value = useMemo(() => ({
    currentUser, users, messages, prompts, conversations,
    setCurrentUser, addUser, updateUserRole, deleteUser,
    addMessage, clearHistory, updatePrompt, loadConversation
  }), [currentUser, users, messages, prompts, conversations, addUser, updateUserRole, deleteUser, addMessage, clearHistory, updatePrompt, loadConversation]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
