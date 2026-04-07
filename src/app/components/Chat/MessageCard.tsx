import React, { memo, useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, Clock, XCircle, Terminal } from 'lucide-react';
import clsx from 'clsx';
import { Message, StepInfo } from '../../context/AppContext';

interface MessageCardProps {
  message: Message;
  avatar: string;
}

const StepItem = memo(({ step }: { step: StepInfo }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getStatusIcon = () => {
    switch (step.status) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-[#1a73e8]" />;
      case 'running': return <Clock className="w-4 h-4 text-[#1a73e8] animate-pulse" />;
      case 'failed': return <XCircle className="w-4 h-4 text-[#d96570]" />;
      default: return <Clock className="w-4 h-4 text-[#444746]" />;
    }
  };

  return (
    <div className={clsx("border border-[#e3e3e3] rounded-[16px] bg-white overflow-hidden transition-all duration-200", 
      isOpen ? "w-full" : "w-auto min-w-[140px] max-w-fit flex-shrink-0"
    )}>
      <div 
        className="px-3 py-2 flex items-center gap-2 cursor-pointer hover:bg-[#f0f4f9] text-[14px] font-medium text-[#444746] select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        {getStatusIcon()}
        <span className="flex-1 text-[#1f1f1f]">{step.title}</span>
        {step.duration && <span className="text-[12px] text-[#8e918f] font-normal">{step.duration}ms</span>}
        {isOpen ? <ChevronDown className="w-4 h-4 text-[#444746] ml-1" /> : <ChevronRight className="w-4 h-4 text-[#444746] ml-1" />}
      </div>
      
      {isOpen && (
        <div className="px-3 py-2.5 bg-[#f8f9fa] border-t border-[#e3e3e3] text-[13px] text-[#444746] font-mono whitespace-pre-wrap flex gap-2 w-full">
          <Terminal className="w-4 h-4 text-[#8e918f] mt-0.5 flex-shrink-0" />
          <div className="flex-1 break-words">{step.details}</div>
        </div>
      )}
    </div>
  );
});

StepItem.displayName = 'StepItem';

export const MessageCard = memo(({ message, avatar }: MessageCardProps) => {
  const isAssistant = message.role === 'assistant' || message.role === 'system';
  const isWorkflowRunning = message.steps?.some(s => s.status === 'running' || s.status === 'pending');
  const [isWorkflowExpanded, setIsWorkflowExpanded] = useState(false);

  return (
    <div className={clsx("w-full py-5 px-4 md:px-8 hover:bg-[#f8f9fa] transition-colors bg-white")}>
      <div className="max-w-[800px] mx-auto flex gap-4 md:gap-5 items-start">
        <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1">
          {isAssistant ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="#1a73e8"/>
            </svg>
          ) : (
            <img src={avatar} alt="User" className="w-full h-full rounded-full object-cover border border-[#e3e3e3]" />
          )}
        </div>
        
        <div className="flex-1 min-w-0 flex flex-col pt-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-[16px] text-[#1f1f1f]">
              {isAssistant ? 'Model' : 'User'}
            </span>
            <span className="text-[12px] text-[#444746] hidden md:block">{new Date(message.timestamp).toLocaleTimeString()}</span>
          </div>
          
          {message.steps && message.steps.length > 0 && (
            <div className="mb-4 pl-3 border-l-2 border-[#1a73e8]/30">
              <div
                className="text-[12px] font-medium text-[#444746] mb-2 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:text-[#1f1f1f] transition-colors select-none"
                onClick={() => setIsWorkflowExpanded(!isWorkflowExpanded)}
              >
                 <div className={clsx("w-1.5 h-1.5 rounded-full", isWorkflowRunning ? "bg-[#1a73e8] animate-pulse" : "bg-[#1a73e8]")} />
                 Workflow Execution
                 <span className="text-[#8e918f] font-normal normal-case">· {message.steps.length} step{message.steps.length > 1 ? 's' : ''}</span>
                 {isWorkflowExpanded ? <ChevronDown className="w-3.5 h-3.5 ml-auto" /> : <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
              </div>
              {isWorkflowExpanded && (
                <div className="flex flex-wrap gap-2">
                  {message.steps.map(step => (
                    <StepItem key={step.id} step={step} />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="text-[#1f1f1f] text-[16px] leading-relaxed break-words whitespace-pre-wrap">
            {message.content}
          </div>
        </div>
      </div>
    </div>
  );
});

MessageCard.displayName = 'MessageCard';