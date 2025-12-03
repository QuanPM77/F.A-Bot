
import React from 'react';

interface HeaderProps {
  onClearChat: () => void;
}

const Header: React.FC<HeaderProps> = ({ onClearChat }) => {
  return (
    <header className="relative w-full max-w-4xl bg-white shadow-lg rounded-xl mb-6 flex-shrink-0">
      <button
        onClick={onClearChat}
        className="absolute top-3 right-3 p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
        aria-label="Xóa cuộc trò chuyện"
        title="Xóa cuộc trò chuyện"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
      <div className="text-center py-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-extrabold text-indigo-800 mb-2">🛡️ Forensic Advisor</h1>
        <p className="text-xl text-gray-600">Trợ lý phân tích sự cố an ninh mạng</p>
        <p className="text-sm text-gray-500 mt-2">CRE: SE192155 - SE172097</p>
      </div>
    </header>
  );
};

export default Header;
