import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MessageSquare, Search, MoreVertical, Edit2, Share2, Copy, Trash2 } from 'lucide-react';
import clsx from 'clsx';

export const HistoryPage: React.FC = () => {
  const { conversations, loadConversation } = useApp();
  const navigate = useNavigate();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openMenuId]);

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);

    if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
    if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    return 'Today';
  };

  const handleConversationClick = (id: string) => {
    if (loadConversation) {
      loadConversation(id);
      navigate('/');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-normal text-gray-900">My history</h1>
          <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors cursor-pointer">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            Open in Drive
          </button>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search"
              className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-8 py-4">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Name</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Description</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Updated</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {conversations && conversations.map((conv) => (
              <tr
                key={conv.id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors group"
              >
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleConversationClick(conv.id)}
                    className="flex items-center gap-3 text-left hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <span className="text-sm text-gray-900 font-medium">{conv.title}</span>
                  </button>
                </td>
                <td className="py-4 px-4 text-sm text-gray-500"></td>
                <td className="py-4 px-4 text-sm text-gray-600">Chat prompt</td>
                <td className="py-4 px-4 text-sm text-gray-500">{formatTimeAgo(conv.timestamp)}</td>
                <td className="py-4 px-4 relative">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === conv.id ? null : conv.id)}
                    className="p-1.5 hover:bg-gray-200 rounded-md transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-600" />
                  </button>

                  {openMenuId === conv.id && (
                    <div ref={menuRef} className="absolute right-8 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                      <button className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
                        <Edit2 className="w-4 h-4" />
                        Rename
                      </button>
                      <button className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
                        <Share2 className="w-4 h-4" />
                        Share
                      </button>
                      <button className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
                        <Copy className="w-4 h-4" />
                        Make a copy
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
