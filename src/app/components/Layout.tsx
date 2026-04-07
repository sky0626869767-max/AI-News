import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { MessageSquare, PenSquare, Settings, LogOut, ShieldAlert, Cpu, ArrowRight, Menu } from 'lucide-react';
import clsx from 'clsx';

export const Layout: React.FC = () => {
  const { currentUser, setCurrentUser, users, conversations, loadConversation, clearHistory } = useApp();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="flex h-screen bg-white text-[#1f1f1f] font-sans antialiased overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={clsx(
          "bg-[#f8f9fa] flex flex-col transition-all duration-300 flex-shrink-0",
          isSidebarOpen ? "w-[280px]" : "w-20"
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 flex-shrink-0 mt-2">
          <div className="flex items-center gap-3 overflow-hidden ml-2">
            <div className="flex-shrink-0 flex items-center justify-center">
              {/* Fake Google Sparkle/Star Icon */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="#1a73e8"/>
              </svg>
            </div>
            {isSidebarOpen && <span className="font-medium whitespace-nowrap text-xl text-[#444746]">AI News</span>}
          </div>
        </div>

        <div className="flex-1 py-4 flex flex-col overflow-y-auto mt-2">
          {/* New Chat Button */}
          <div className="px-3 mb-6">
            <button
              onClick={() => {
                clearHistory();
                setActiveConversationId(null);
                navigate('/');
              }}
              className={clsx(
                "w-full flex items-center gap-3 px-4 py-3.5 rounded-full transition-colors cursor-pointer",
                isSidebarOpen ? "bg-[#c2e7ff] text-[#001d35] hover:bg-[#b0d9f6]" : "bg-[#c2e7ff] text-[#001d35] hover:bg-[#b0d9f6] justify-center px-3"
              )}
              title={!isSidebarOpen ? "Create new prompt" : undefined}
            >
              <span className="text-xl leading-none font-light">+</span>
              {isSidebarOpen && <span className="text-[15px] font-medium">Create new chat</span>}
            </button>
          </div>

          {/* Navigation */}
          <nav className="px-3 mb-4 space-y-1">
            <NavLink
              to="/prompts"
              className={({ isActive }) => clsx(
                "flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors",
                isActive ? "bg-[#e8def8] text-[#1d192b] font-medium" : "text-[#444746] hover:bg-[#e3e3e3]"
              )}
              title={!isSidebarOpen ? "Prompt Library" : undefined}
            >
              <Cpu className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="text-[14px]">工作流設置</span>}
            </NavLink>
          </nav>

          <div className="px-7 pt-2 pb-1">
            {isSidebarOpen && <h3 className="text-xs font-medium text-[#444746] uppercase tracking-wider">Recent</h3>}
          </div>

          {/* Recent Conversations */}
          {conversations && conversations.length > 0 && isSidebarOpen && (
            <div className="flex-1 px-3 overflow-y-auto">
              <div className="flex flex-col gap-0.5">
                {conversations.slice(0, 8).map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => {
                      if (loadConversation) loadConversation(conv.id);
                      setActiveConversationId(conv.id);
                      navigate('/');
                    }}
                    className={clsx(
                      "px-4 py-2.5 rounded-full transition-colors text-left text-[14px] truncate cursor-pointer",
                      activeConversationId === conv.id 
                        ? "bg-[#c2e7ff] text-[#001d35] font-medium" 
                        : "text-[#444746] hover:bg-[#e3e3e3]"
                    )}
                  >
                    {conv.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* View All History Link */}
          {conversations && conversations.length > 0 && isSidebarOpen && (
            <div className="px-3 pt-2 pb-2">
              <button
                onClick={() => navigate('/history')}
                className="flex items-center gap-2 px-4 py-2.5 text-[14px] text-[#444746] hover:bg-[#e3e3e3] rounded-full transition-colors font-medium cursor-pointer w-full"
              >
                View all
              </button>
            </div>
          )}
        </div>

        <div className="p-4 mb-2">
          <button 
            onClick={() => {
              const nextUser = users.find(u => u.id !== currentUser.id) || users[0];
              setCurrentUser(nextUser);
              navigate('/');
            }}
            className={clsx(
              "flex items-center w-full text-left text-sm text-[#444746] hover:bg-[#e3e3e3] p-2 rounded-full transition-colors cursor-pointer",
              !isSidebarOpen && "justify-center px-0"
            )}
            title="Switch User"
          >
            <img src={currentUser.avatar} alt="Avatar" className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0 object-cover" />
            {isSidebarOpen && (
              <div className="flex flex-col min-w-0 ml-3">
                <span className="text-[14px] font-medium truncate">{currentUser.name}</span>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white">
        <header className="h-16 bg-white flex items-center px-4 shrink-0 z-10">
           <button
             onClick={() => setSidebarOpen(!isSidebarOpen)}
             className="p-2 rounded-full hover:bg-[#f0f4f9] mr-2 text-[#444746] cursor-pointer transition-colors"
           >
             <Menu className="w-6 h-6" />
           </button>
           <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#f0f4f9] transition-colors cursor-pointer text-[#1f1f1f]">
             <h1 className="text-[18px] font-normal tracking-normal">New Chat</h1>
           </div>
        </header>
        <div className="flex-1 overflow-hidden relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
