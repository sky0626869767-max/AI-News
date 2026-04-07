import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { Send, Bot, Paperclip, Loader2, Cpu, Check, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MessageCard } from './MessageCard';

const PROMPTS = [
  {
    id: 'ai-fax',
    title: '新聞寫作智能體',
    summary: '白話文整理：將長篇大論整理成摘要重點，快速掌握核心資訊。',
    theme: { bg: 'bg-blue-50', text: 'text-blue-600', hoverBg: 'group-hover:bg-blue-100', borderHover: 'hover:border-blue-200', activeRing: 'ring-blue-500/20 border-blue-400' },
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>,
    fullPrompt: '你好晚主理的男国行科提集事實查校到風格校對的八自勒化新\n给我写一篇有关web3的报道\n\n（註：請將上方內容替換為您實際需要的長篇文本）'
  }
];

export const ChatPage: React.FC = () => {
  const { messages, addMessage, currentUser, prompts } = useApp();
  const [input, setInput] = useState('');
  
  // Switch activeFeature to activeMode: 'chat' | 'ai-fax'
  const [activeMode, setActiveMode] = useState<string>('chat');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const promptMenuRef = useRef<HTMLDivElement>(null);
  
  // Form state for AI-Fax
  const [faxEmail, setFaxEmail] = useState('');
  const [faxContent, setFaxContent] = useState('');
  
  // Auto-scroll to bottom on new messages
  useEffect(() => {
    virtuosoRef.current?.scrollToIndex({
      index: messages.length - 1,
      align: 'end',
      behavior: 'smooth'
    });
  }, [messages.length]);

  // Close prompt menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (promptMenuRef.current && !promptMenuRef.current.contains(event.target as Node)) {
        setIsPromptMenuOpen(false);
      }
    };

    if (isPromptMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isPromptMenuOpen]);

  const handlePromptSelect = (promptContent: string) => {
    setInput(promptContent);
    setIsPromptMenuOpen(false);
  };

  const submitMessage = async (content: string) => {
    if (!content.trim() || !currentUser) return;
    
    // Add User Message
    addMessage({
      role: 'user',
      content: content
    });
    
    setIsGenerating(true);
    
    // Mock Backend processing with steps
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: 'I have processed your request. Here are the intermediate steps from our data processing pipeline. As an enterprise AI, I executed 3 main parallel jobs.',
        steps: [
          { id: Math.random().toString(), title: 'Query Database (Mock)', status: 'success', details: `SELECT * FROM enterprise_data\nWHERE query LIKE '%${content.slice(0, 10).replace(/'/g, "''")}%'`, duration: 142 },
          { id: Math.random().toString(), title: 'Vector Search', status: 'success', details: 'Searching nearest neighbors in PGVector... found 4 matches.', duration: 320 },
          { id: Math.random().toString(), title: 'Generate Response', status: 'success', details: 'Compiling prompt template and invoking LLM.', duration: 1845 }
        ]
      });
      setIsGenerating(false);
    }, 1500);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !currentUser) return;
    
    const msg = input;
    setInput('');
    submitMessage(msg);
  };

  const handleFaxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faxEmail.trim() || !faxContent.trim() || !currentUser) return;
    
    const messageContent = `【AI傳真機】\n收件人：${faxEmail}\n內容：\n${faxContent}`;
    setActiveMode('chat');
    submitMessage(messageContent);
    
    // Reset form
    setFaxEmail('');
    setFaxContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderItem = useCallback((index: number, message: any) => {
    return <MessageCard message={message} avatar={currentUser?.avatar || ''} />;
  }, [currentUser?.avatar]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Messages Area (Virtualized) */}
      <div className="flex-1 bg-white overflow-hidden relative flex flex-col">
        {messages.length === 0 ? (
          <div className="absolute inset-0 flex flex-col overflow-y-auto">
            <div className="w-full bg-[#f0f4f9] py-2.5 px-4 flex items-center justify-center text-[#444746] text-sm font-medium gap-2 flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              LLM 對話功能暫時停用
            </div>
            <div className="flex-1 flex flex-col items-center p-4 pt-16 pb-8 min-h-min">
              <div className="w-full max-w-[800px] flex-shrink-0">
                <div className="mb-6 text-center">
                  <p className="text-[16px] text-[#444746] leading-relaxed">
                    您可以直接輸入問題開始對話，或選擇下方的專業智能體來協助您完成特定任務
                  </p>
                </div>
                {PROMPTS.map(p => (
                  <div key={p.id}>
                    {activeMode === p.id ? (
                      <div className="bg-[#f0f4f9] rounded-[24px] p-8 relative">
                        <button 
                          onClick={() => setActiveMode('chat')}
                          className="absolute top-6 right-6 p-2 hover:bg-[#e1e5ea] rounded-full transition-colors text-[#444746] hover:text-[#1f1f1f] cursor-pointer"
                          title="關閉模版"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                        
                        <div className="mb-6 pb-6 pr-12">
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-8 h-8 rounded-full bg-white text-[#1a73e8] flex items-center justify-center shadow-sm`}>
                              {p.icon}
                            </div>
                            <h3 className="text-xl font-normal text-[#1f1f1f]">設定審閱</h3>
                          </div>
                          <div className="bg-white rounded-[16px] p-4 text-[14px] text-[#444746] leading-relaxed shadow-sm">
                            <p className="mb-2"><span className="font-medium text-[#1f1f1f]">圖節點configure_human:</span> 在自動設定完成後、研究或貼稿開始前確認設定。</p>
                            <p className="mb-2"><span className="font-medium text-[#1f1f1f]">可選編輯模式:</span> 確認後會暫停於草稿審閱，貼上完整稿後直接事實查核(略過研究、大綱、撰稿)。</p>
                            <p>撰寫模式下之後會暫停於大綱確認;若圖會修訂草稿，定稿前另有修訂審閱。</p>
                          </div>
                        </div>

                        <form onSubmit={(e) => {
                          e.preventDefault();
                          setActiveMode('chat');
                          submitMessage(`【AI傳真機】工作流已啟動。`);
                        }} className="flex flex-col gap-6">
                          {/* 工作流程模式 */}
                          <div>
                            <label className="block text-[14px] font-medium text-[#1f1f1f] mb-3">
                              工作流程模式 <span className="text-[#444746] font-normal">(請確認後再繼續)</span> <span className="text-[#d96570]">*</span>
                            </label>
                            <div className="flex flex-col gap-3">
                              <label className="flex items-start gap-3 p-3 bg-white border border-[#e3e3e3] rounded-[16px] cursor-pointer hover:bg-[#f8f9fa] transition-colors">
                                <input type="radio" name="workflowMode" value="write" defaultChecked className="mt-1 w-4 h-4 text-[#1a73e8] border-gray-300 focus:ring-[#1a73e8]" />
                                <div>
                                  <span className="block font-medium text-[#1f1f1f] text-[15px]">撰寫</span>
                                  <span className="block text-sm text-[#444746] mt-0.5">從研究、大綱到撰稿 (預設)</span>
                                </div>
                              </label>
                              <label className="flex items-start gap-3 p-3 bg-white border border-[#e3e3e3] rounded-[16px] cursor-pointer hover:bg-[#f8f9fa] transition-colors">
                                <input type="radio" name="workflowMode" value="edit" className="mt-1 w-4 h-4 text-[#1a73e8] border-gray-300 focus:ring-[#1a73e8]" />
                                <div>
                                  <span className="block font-medium text-[#1f1f1f] text-[15px]">編輯</span>
                                  <span className="block text-sm text-[#444746] mt-0.5">我已有完整草稿一略過研究/大綱/撰稿，僅事實查核。</span>
                                </div>
                              </label>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">主題 <span className="text-[#d96570]">*</span></label>
                              <input type="text" className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors" />
                            </div>
                            
                            <div>
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">文章類型 <span className="text-[#d96570]">*</span></label>
                              <select className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors appearance-none cursor-pointer">
                                <option value="">請選擇類型</option>
                                <option value="report">報導</option>
                                <option value="summary">摘要</option>
                                <option value="analysis">分析</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">目標字數 <span className="text-[#d96570]">*</span></label>
                              <input type="number" className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors" />
                            </div>

                            <div>
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">LLM供應商 <span className="text-[#d96570]">*</span></label>
                              <select className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors appearance-none cursor-pointer">
                                <option value="openai">OpenAI</option>
                                <option value="anthropic">Anthropic</option>
                                <option value="google">Google</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">LLM模型 <span className="text-[#444746] font-normal">(選填;留空則用供應商預設)</span></label>
                              <input type="text" className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors" />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-[14px] font-medium text-[#1f1f1f] mb-2">搜尋查詢 <span className="text-[#444746] font-normal">(選填;留空則由研究階段自動產生查詢)</span></label>
                              <input type="text" className="w-full px-4 py-3 bg-white border border-[#e3e3e3] rounded-[16px] text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-colors" />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-3 pt-6 mt-2">
                            <button type="button" onClick={() => setActiveMode('chat')} className="px-5 py-2.5 text-[#0b57d0] hover:bg-[#e1e5ea] rounded-full transition-colors text-[14px] font-medium cursor-pointer">
                              捨棄暫停
                            </button>
                            <button type="button" onClick={() => setActiveMode('chat')} className="px-5 py-2.5 bg-[#f0f4f9] text-[#1f1f1f] rounded-full hover:bg-[#e1e5ea] transition-colors text-[14px] font-medium cursor-pointer border border-[#e3e3e3]">
                              照現有內容接受(不修改)
                            </button>
                            <button type="submit" disabled={isGenerating} className="px-5 py-2.5 bg-[#0b57d0] text-white rounded-full hover:bg-[#1a73e8] transition-colors text-[14px] font-medium disabled:opacity-50 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed border border-transparent">
                              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                              使用以上設定繼續
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <button
                        onClick={() => setActiveMode(p.id)}
                        className="w-full flex items-center gap-5 p-5 bg-[#f0f4f9] border border-transparent rounded-[24px] hover:bg-[#e1e5ea] transition-all text-left group cursor-pointer"
                      >
                        <div className={`w-12 h-12 flex-shrink-0 rounded-full bg-white text-[#1a73e8] shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}>
                          {p.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-normal text-[#1f1f1f]">{p.title}</h3>
                          <p className="text-[14px] text-[#444746] mt-1">{p.summary}</p>
                        </div>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Virtuoso
            ref={virtuosoRef}
            data={messages}
            itemContent={renderItem}
            className="h-full w-full custom-scrollbar"
            initialTopMostItemIndex={messages.length - 1}
            followOutput="smooth"
          />
        )}
      </div>

      {/* Input Area */}
      <div className="px-4 py-4 md:px-8 bg-white z-10">
          <div className="max-w-[800px] mx-auto">
            <form
              onSubmit={handleSend}
              className="flex items-end gap-2 bg-[#f0f4f9] rounded-[28px] focus-within:bg-[#e1e5ea] transition-all p-2 relative"
            >
              <button type="button" className="p-3 mb-0.5 text-[#444746] hover:bg-[#e1e5ea] rounded-full transition-colors flex-shrink-0 cursor-pointer">
                <Paperclip className="w-6 h-6" />
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type something here"
                className="flex-1 max-h-48 min-h-[52px] bg-transparent outline-none resize-none py-3.5 px-2 text-[#1f1f1f] text-[16px] placeholder:text-[#444746] leading-relaxed"
                rows={1}
              />

              {/* Prompt Selector Button */}
              <div className="relative mb-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPromptMenuOpen(!isPromptMenuOpen)}
                  className="px-3 py-2 text-[#444746] hover:bg-[#e1e5ea] rounded-full transition-colors flex-shrink-0 cursor-pointer flex items-center gap-2"
                  title="Select Model"
                >
                  <Cpu className="w-5 h-5" />
                  <span className="text-sm font-medium">Gemini 1.5 Pro</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70"><path d="m6 9 6 6 6-6"/></svg>
                </button>

                {/* Prompt Dropdown Menu */}
                {isPromptMenuOpen && (
                  <div
                    ref={promptMenuRef}
                    className="absolute bottom-full right-0 mb-3 w-64 bg-white rounded-2xl shadow-lg border border-[#e3e3e3] py-2 z-50 max-h-96 overflow-y-auto"
                  >
                    <div className="px-4 py-3 border-b border-[#e3e3e3]">
                      <h3 className="text-xs font-medium text-[#444746] uppercase tracking-wider">Select Model</h3>
                    </div>
                    <div className="py-1 flex flex-col">
                      <button
                        type="button"
                        onClick={() => {}}
                        className="w-full px-4 py-3 text-left hover:bg-[#f0f4f9] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[14px] font-medium text-[#1f1f1f]">Gemini 1.5 Pro</span>
                          <span className="text-xs text-[#444746]">Advanced reasoning and logic</span>
                        </div>
                        <Check className="w-4 h-4 text-[#1a73e8]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="w-full px-4 py-3 text-left hover:bg-[#f0f4f9] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[14px] font-medium text-[#1f1f1f]">Gemini 1.5 Flash</span>
                          <span className="text-xs text-[#444746]">Fast and lightweight</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="w-full px-4 py-3 text-left hover:bg-[#f0f4f9] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[14px] font-medium text-[#1f1f1f]">GPT-4o</span>
                          <span className="text-xs text-[#444746]">Multimodal flagship model</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="w-full px-4 py-3 text-left hover:bg-[#f0f4f9] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[14px] font-medium text-[#1f1f1f]">Claude 3.5 Sonnet</span>
                          <span className="text-xs text-[#444746]">Balanced speed and intelligence</span>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                className="p-3 mb-0.5 bg-transparent text-[#444746] hover:bg-[#e1e5ea] hover:text-[#1a73e8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 flex items-center justify-center cursor-pointer rounded-full"
              >
                {isGenerating ? <Loader2 className="w-6 h-6 animate-spin text-[#1a73e8]" /> : <Send className="w-6 h-6" />}
              </button>
            </form>
            <div className="text-center mt-4 text-[12px] text-[#444746]">
              Enterprise AI Sandbox. Responses may be simulated.
            </div>
          </div>
        </div>
    </div>
  );
};