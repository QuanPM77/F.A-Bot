import React from 'react';

interface FollowUpPromptsProps {
  prompts: string[];
  onPromptClick: (prompt: string) => void;
}

const FollowUpPrompts: React.FC<FollowUpPromptsProps> = ({ prompts, onPromptClick }) => {
  if (prompts.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mb-4 flex flex-wrap justify-end gap-2">
      {prompts.map((prompt, index) => (
        <button
          key={index}
          onClick={() => onPromptClick(prompt)}
          className="px-4 py-2 text-sm bg-white border border-indigo-300 text-indigo-800 font-semibold rounded-full hover:bg-indigo-100 transition-colors shadow-sm"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

export default FollowUpPrompts;
