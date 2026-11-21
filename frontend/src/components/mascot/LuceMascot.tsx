import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type LuceMood = 'idle' | 'happy' | 'encourage' | 'explain';

interface LuceMascotProps {
  mood?: LuceMood;
  speechText?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LuceMascot({
  mood = 'idle',
  speechText,
  size = 'md',
  className = '',
}: LuceMascotProps) {
  const [imageError, setImageError] = useState(false);

  // Kích thước chuẩn
  const sizeMap = {
    sm: { box: 'w-24 h-28', svg: 'w-24 h-28', text: 'text-xs' },
    md: { box: 'w-36 h-44', svg: 'w-36 h-44', text: 'text-sm' },
    lg: { box: 'w-52 h-64', svg: 'w-52 h-64', text: 'text-base' },
  };

  const currentSize = sizeMap[size];

  // Hoạt ảnh nhún nhẹ vui tươi
  const bounceAnimation = {
    idle: {
      y: [0, -6, 0],
      transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
    },
    happy: {
      y: [0, -12, 0],
      rotate: [-2, 2, -2],
      transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' as const },
    },
    encourage: {
      scale: [1, 1.05, 1],
      y: [0, -8, 0],
      transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const },
    },
    explain: {
      y: [0, -4, 0],
      transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
    },
  };

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      {/* Bong bóng lời thoại của Luce */}
      <AnimatePresence>
        {speechText && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', damping: 15 }}
            className="mb-2 relative max-w-xs md:max-w-sm bg-white/95 backdrop-blur-sm border-2 border-amber-300 text-slate-800 rounded-2xl px-4 py-2.5 shadow-xl shadow-amber-500/10 z-20 text-center"
          >
            <p className={`font-title font-semibold text-amber-950 leading-snug ${currentSize.text}`}>
              {speechText}
            </p>
            {/* Đuôi bóng thoại */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-2 border-b-2 border-amber-300 transform rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nhân vật Luce (Ảnh thực tế hoặc Fallback SVG Chibi) */}
      <motion.div
        animate={bounceAnimation[mood]}
        className={`relative ${currentSize.box} flex items-center justify-center cursor-pointer select-none`}
      >
        {!imageError ? (
          <img
            src={`/assets/mascots/luce-${mood}.png`}
            alt={`Linh vật Luce (${mood})`}
            className="w-full h-full object-contain filter drop-shadow-md"
            onError={() => setImageError(true)}
          />
        ) : (
          <LuceSvgChibi mood={mood} sizeClass={currentSize.svg} />
        )}
      </motion.div>
    </div>
  );
}

// Fallback SVG Chibi bé Luce - Linh vật Năm Thánh 2025
function LuceSvgChibi({ mood, sizeClass }: { mood: LuceMood; sizeClass: string }) {
  return (
    <svg
      viewBox="0 0 160 200"
      className={`${sizeClass} filter drop-shadow-lg`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Vầng hào quang nhẹ hy vọng */}
      <circle cx="80" cy="70" r="55" fill="#FEF08A" fillOpacity="0.45" />

      {/* Áo mưa Vàng (Mũ trùm đầu rộng & Áo mưa) */}
      <path
        d="M32 90 C32 40, 128 40, 128 90 C128 125, 115 155, 110 165 C100 170, 60 170, 50 165 C45 155, 32 125, 32 90 Z"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="3.5"
      />

      {/* Tóc xanh dương rực rỡ ló ra từ mũ trùm */}
      <path
        d="M48 70 C42 82, 45 96, 52 98 C58 90, 56 75, 48 70 Z"
        fill="#38BDF8"
      />
      <path
        d="M112 70 C118 82, 115 96, 108 98 C102 90, 104 75, 112 70 Z"
        fill="#38BDF8"
      />
      {/* Tóc mái bồng bềnh */}
      <path
        d="M52 62 C65 52, 95 52, 108 62 C100 70, 88 64, 80 68 C72 64, 60 70, 52 62 Z"
        fill="#0284C7"
      />

      {/* Khuôn mặt Chibi tròn xinh */}
      <ellipse cx="80" cy="88" rx="28" ry="24" fill="#FED7AA" />

      {/* Má hồng hào */}
      <ellipse cx="62" cy="94" rx="4.5" ry="3" fill="#FB7185" fillOpacity="0.6" />
      <ellipse cx="98" cy="94" rx="4.5" ry="3" fill="#FB7185" fillOpacity="0.6" />

      {/* Đôi mắt to tròn Chibi ánh sao đặc trưng của Luce */}
      {mood === 'happy' ? (
        // Mắt cười híp tít vui vẻ
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round">
          <path d="M63 88 Q68 82 73 88" />
          <path d="M87 88 Q92 82 97 88" />
        </g>
      ) : (
        // Đôi mắt tròn to long lanh với đốm sáng hình sao
        <g>
          {/* Mắt trái */}
          <ellipse cx="68" cy="88" rx="7" ry="9" fill="#0C4A6E" />
          <circle cx="66" cy="85" r="2.8" fill="#FFFFFF" />
          <circle cx="70" cy="91" r="1.4" fill="#38BDF8" />
          {/* Mắt phải */}
          <ellipse cx="92" cy="88" rx="7" ry="9" fill="#0C4A6E" />
          <circle cx="90" cy="85" r="2.8" fill="#FFFFFF" />
          <circle cx="94" cy="91" r="1.4" fill="#38BDF8" />
        </g>
      )}

      {/* Khuôn miệng Chibi */}
      {mood === 'happy' || mood === 'encourage' ? (
        <path d="M75 97 Q80 104 85 97 Z" fill="#E11D48" />
      ) : (
        <path d="M76 98 Q80 102 84 98" stroke="#BE123C" strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Tràng chuỗi hạt Mân Côi ngũ sắc đeo trước ngực (Năm Thánh) */}
      <circle cx="68" cy="120" r="3.2" fill="#EF4444" />
      <circle cx="74" cy="124" r="3.2" fill="#F59E0B" />
      <circle cx="80" cy="126" r="3.2" fill="#10B981" />
      <circle cx="86" cy="124" r="3.2" fill="#3B82F6" />
      <circle cx="92" cy="120" r="3.2" fill="#8B5CF6" />
      {/* Thánh giá nhỏ bằng vàng */}
      <path d="M80 130 V139 M77 133 H83" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />

      {/* Gậy hành hương người lữ hành cầm tay */}
      <path
        d="M112 85 C115 80, 122 80, 124 86 L118 178"
        stroke="#92400E"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Đôi tay áo mưa vàng */}
      <path d="M48 115 Q40 128 45 136 Q52 134 52 124 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
      <path d="M112 115 Q120 125 116 135 Q108 132 108 122 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />

      {/* Đôi ủng màu xanh lá cây đặc trưng của Luce (chống lầy lội trên đường hành hương) */}
      <g>
        {/* Ủng trái */}
        <path
          d="M60 162 L60 180 C60 185, 48 185, 48 185 L48 180 C48 175, 54 162, 60 162 Z"
          fill="#22C55E"
          stroke="#15803D"
          strokeWidth="2.5"
        />
        {/* Ủng phải */}
        <path
          d="M100 162 L100 180 C100 185, 112 185, 112 185 L112 180 C112 175, 106 162, 100 162 Z"
          fill="#22C55E"
          stroke="#15803D"
          strokeWidth="2.5"
        />
      </g>
    </svg>
  );
}
