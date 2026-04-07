import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { defaultWorkflowPrompts } from '../../context/AppContext';
import { Settings2, Save, CheckCircle, Trash2, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

export const PromptsPage: React.FC = () => {
  const { prompts, updatePrompt } = useApp();
  const [activeTab, setActiveTab] = useState(0);
  const [editContent, setEditContent] = useState(prompts[0]?.content || '');
  const [editTitle, setEditTitle] = useState(prompts[0]?.title || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleTabChange = (index: number) => {
    setActiveTab(index);
    setEditContent(prompts[index].content);
    setEditTitle(prompts[index].title);
    setIsSaved(false);
  };

  const handleSave = () => {
    updatePrompt(activeTab, { title: editTitle, content: editContent });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleRestore = () => {
    if (confirm('Restore default prompt for this step?')) {
      const defaultContent = defaultWorkflowPrompts[activeTab].content;
      setEditContent(defaultContent);
      updatePrompt(activeTab, { content: defaultContent });
    }
  };

  const handleClear = () => {
    if (confirm('Clear this prompt?')) {
      setEditContent('');
      updatePrompt(activeTab, { content: '' });
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-white overflow-hidden">
      {/* Sidebar for prompt slots */}
      <div className="w-full md:w-64 border-r border-gray-200 bg-gray-50 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <Settings2 className="w-4 h-4" /> Workflow Steps
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {prompts.map((prompt, index) => (
            <button
              key={prompt.id}
              onClick={() => handleTabChange(index)}
              className={clsx(
                "w-full text-left px-3 py-2.5 rounded-md text-sm transition-all border cursor-pointer",
                activeTab === index 
                  ? "bg-white border-blue-200 shadow-sm text-blue-700 font-medium" 
                  : "border-transparent text-gray-600 hover:bg-gray-100"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="truncate flex-1">{prompt.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between bg-white">
          <div className="flex-1 max-w-lg">
            <input 
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-2xl font-bold text-gray-900 border-none bg-transparent outline-none w-full focus:ring-0 placeholder-gray-300"
              placeholder="Prompt Title..."
            />
            <p className="text-sm text-gray-500 mt-1">
              Step {activeTab + 1} of 8. Customize the prompt for this workflow link.
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={handleRestore}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
              title="Restore to default prompt"
            >
              <RotateCcw className="w-4 h-4" /> Restore Default
            </button>
            
            <button 
              onClick={handleSave}
              className={clsx(
                "px-4 py-2 text-sm font-medium rounded-md text-white transition-all flex items-center gap-2 shadow-sm cursor-pointer",
                isSaved ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"
              )}
            >
              {isSaved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSaved ? 'Saved' : 'Save Step'}
            </button>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-hidden flex flex-col relative">
          <div className="absolute top-8 right-8 text-gray-300/50 pointer-events-none select-none font-mono text-xs">
             Enterprise JSON/XML Structure Supported
          </div>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full flex-1 p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 font-mono text-sm leading-relaxed outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none shadow-inner"
            placeholder="Enter system prompt instructions here. Support markdown, XML blocks, JSON schemas..."
          />
          <div className="mt-4 flex justify-between items-center text-sm">
            <span className="text-gray-400">
              {editContent.length} characters
            </span>
            <button 
              onClick={handleClear}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Clear Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};