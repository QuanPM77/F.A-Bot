
import React from 'react';
import { ATTACK_KINDS } from '../constants';

interface WelcomeScreenProps {
  onPresetClick: (attackName: string) => void;
}

const PRESET_ATTACKS = [
  ATTACK_KINDS.ddos,
  ATTACK_KINDS.phishing,
  ATTACK_KINDS.bruteforce
];

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onPresetClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
      <h2 className="text-2xl font-semibold text-indigo-700">Xin chào!</h2>
      <p className="mt-2">Hãy bắt đầu bằng cách mô tả tình huống an ninh mạng bạn đang gặp phải.</p>
      <p className="text-sm mt-1">Ví dụ: "Máy chủ của tôi bị quá tải bởi các yêu cầu từ nhiều địa chỉ IP khác nhau."</p>

      <div className="mt-8 border-t pt-6 w-full max-w-md">
        <h3 className="text-base font-semibold text-gray-600 mb-3">Hoặc chọn một kịch bản phổ biến:</h3>
        <div className="flex flex-wrap justify-center gap-3">
            {PRESET_ATTACKS.map(attack => (
                <button
                    key={attack.key}
                    onClick={() => onPresetClick(attack.displayName)}
                    className="px-4 py-2 bg-indigo-100 text-indigo-800 font-semibold rounded-full hover:bg-indigo-200 transition-colors"
                >
                    {attack.displayName}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
