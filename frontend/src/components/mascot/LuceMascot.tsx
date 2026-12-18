import { useState, useEffect } from 'react';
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

  // Reset lỗi ảnh khi đổi mood để luôn ưu tiên thử load PNG tương ứng nếu có
  useEffect(() => {
    setImageError(false);
  }, [mood]);

  // Kích thước chuẩn
  const sizeMap = {
    sm: { box: 'w-24 h-28', svg: 'w-24 h-28', text: 'text-xs' },
    md: { box: 'w-36 h-44', svg: 'w-36 h-44', text: 'text-sm' },
    lg: { box: 'w-52 h-64', svg: 'w-52 h-64', text: 'text-base' },
  };

  const currentSize = sizeMap[size];

  // Hoạt ảnh theo từng tâm trạng
  const bounceAnimation = {
    idle: {
      y: [0, -5, 0],
      rotate: [0, 1, 0, -1, 0],
      transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
    },
    happy: {
      y: [0, -11, 0],
      rotate: [-3, 3, -3],
      scale: [1, 1.04, 1],
      transition: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' as const },
    },
    encourage: {
      scale: [1, 1.04, 1],
      y: [0, -7, 0],
      transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const },
    },
    explain: {
      y: [0, -4, 0],
      rotate: [0, -1.5, 0],
      transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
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

      {/* Nhân vật Luce (Ưu tiên ảnh PNG nếu có, fallback SVG Chibi chuẩn mẫu) */}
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

// Họa tiết vỏ sò trắng đặc trưng trong mắt bé Luce
function ShellEye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      {/* Nền tròng trắng bên ngoài */}
      <ellipse cx={cx} cy={cy} rx="13.5" ry="16" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.8" />
      {/* Tròng xanh đậm */}
      <ellipse cx={cx} cy={cy} rx="11" ry="14" fill="#1E1B4B" />
      <ellipse cx={cx} cy={cy + 2} rx="9.5" ry="11.5" fill="#1D4ED8" fillOpacity="0.55" />
      {/* Đốm sáng tròn phía trên */}
      <circle cx={cx - 3.5} cy={cy - 6.5} r="3.6" fill="#FFFFFF" />
      {/* Vỏ sò trắng tỏa tia ở nửa dưới mắt */}
      <g transform={`translate(${cx}, ${cy + 8})`}>
        <path
          d="M0 3 L-7.5 -3.5 Q-4 -6.5 0 -6.5 Q4 -6.5 7.5 -3.5 Z"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
        <line x1="0" y1="3" x2="-5" y2="-4.5" stroke="#93C5FD" strokeWidth="1" />
        <line x1="0" y1="3" x2="-2" y2="-5.8" stroke="#93C5FD" strokeWidth="1" />
        <line x1="0" y1="3" x2="2" y2="-5.8" stroke="#93C5FD" strokeWidth="1" />
        <line x1="0" y1="3" x2="5" y2="-4.5" stroke="#93C5FD" strokeWidth="1" />
      </g>
    </g>
  );
}

// Fallback SVG Chibi bé Luce bám sát ảnh mẫu Năm Thánh 2025
function LuceSvgChibi({ mood, sizeClass }: { mood: LuceMood; sizeClass: string }) {
  const outline = '#1C1917';

  return (
    <svg
      viewBox="0 0 210 265"
      className={`${sizeClass} filter drop-shadow-md`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Bóng đổ dưới chân */}
      <ellipse cx="100" cy="252" rx="48" ry="8" fill="#94A3B8" fillOpacity="0.25" />

      {/* 1. MŨ TRÙM ĐẦU ÁO MƯA VÀNG BO TRÒN CHÓP NHỌN NHẸ */}
      <path
        d="M100 12 C54 17, 24 62, 24 106 C24 134, 40 151, 56 156 L144 156 C160 151, 176 134, 176 106 C176 62, 146 17, 100 12 Z"
        fill="#FDE047"
        stroke={outline}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Viền tối bên trong mũ trùm ôm lấy đầu */}
      <circle cx="100" cy="97" r="56" fill={outline} />

      {/* 2. ĐÔI CHÂN & ĐÔI ỦNG XANH LÁ CÂY (CÓ ĐẾ NÂU ĐỎ & VỆT BÙN) */}
      <g>
        {/* Chân trái */}
        <rect x="65" y="200" width="16" height="18" fill="#FDE4C8" stroke={outline} strokeWidth="3.5" />
        {/* Ủng trái */}
        <path
          d="M57 215 H90 V234 C90 241, 86 246, 73 246 C55 246, 48 242, 48 234 C48 227, 54 223, 57 215 Z"
          fill="#65A33A"
          stroke={outline}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Viền cổ ủng trái */}
        <line x1="57" y1="221" x2="90" y2="221" stroke="#3F6212" strokeWidth="2.5" />
        {/* Đế ủng nâu đỏ */}
        <path
          d="M49 237 Q69 243 89 237 L88 243 Q69 249 50 243 Z"
          fill="#9A3412"
          stroke={outline}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Vệt bùn nhỏ */}
        <ellipse cx="62" cy="231" rx="4.5" ry="2.8" fill="#9A3412" fillOpacity="0.85" />
        <circle cx="71" cy="227" r="2.2" fill="#9A3412" fillOpacity="0.8" />

        {/* Chân phải */}
        <rect x="119" y="200" width="16" height="18" fill="#FDE4C8" stroke={outline} strokeWidth="3.5" />
        {/* Ủng phải */}
        <path
          d="M110 215 H143 C146 223, 152 227, 152 234 C152 242, 145 246, 127 246 C114 246, 110 241, 110 234 Z"
          fill="#65A33A"
          stroke={outline}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Viền cổ ủng phải */}
        <line x1="110" y1="221" x2="143" y2="221" stroke="#3F6212" strokeWidth="2.5" />
        {/* Đế ủng nâu đỏ */}
        <path
          d="M111 237 Q131 243 151 237 L150 243 Q131 249 112 243 Z"
          fill="#9A3412"
          stroke={outline}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Vệt bùn nhỏ */}
        <ellipse cx="136" cy="231" rx="4.2" ry="2.6" fill="#9A3412" fillOpacity="0.85" />
        <circle cx="127" cy="228" r="2.2" fill="#9A3412" fillOpacity="0.8" />
      </g>

      {/* 3. TAY PHẢI (BÊN TRÁI ẢNH) THEO TƯ THẾ MOOD */}
      {mood === 'happy' ? (
        <g>
          {/* Giơ tay ăn mừng */}
          <path
            d="M59 156 L30 132 C26 128, 32 120, 38 124 L66 144 Z"
            fill="#FDE047"
            stroke={outline}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="126" r="7.5" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />
        </g>
      ) : mood === 'encourage' ? (
        <g>
          {/* Giơ tay cổ vũ nhẹ nhàng */}
          <path
            d="M59 158 L32 138 C28 134, 33 125, 40 129 L66 146 Z"
            fill="#FDE047"
            stroke={outline}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="131" r="7.5" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />
          {/* Trái tim động viên */}
          <path
            d="M23 108 C20 103, 13 105, 15 111 C17 116, 23 120, 23 120 C23 120, 29 116, 31 111 C33 105, 26 103, 23 108 Z"
            fill="#FB7185"
            stroke={outline}
            strokeWidth="1.8"
          />
        </g>
      ) : mood === 'explain' ? (
        <g>
          {/* Chỉ tay giảng giải + Kinh Thánh nhỏ */}
          <path
            d="M59 158 L34 144 C29 141, 32 132, 39 135 L66 148 Z"
            fill="#FDE047"
            stroke={outline}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="138" r="7" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />
          <g transform="translate(10, 100)">
            <rect x="0" y="0" width="24" height="28" rx="3.5" fill="#0284C7" stroke={outline} strokeWidth="2.4" />
            <rect x="3.5" y="3" width="17" height="22" rx="1.5" fill="#FEF9C3" />
            <path d="M12 8 V19 M8 12 H16" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      ) : (
        <g>
          {/* Tay thả xuôi hiền lành giống ảnh mẫu */}
          <path
            d="M61 146 L40 176 L54 184 L66 164 Z"
            fill="#FDE047"
            stroke={outline}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="183" r="7.5" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />
        </g>
      )}

      {/* 4. THÂN ÁO MƯA VÀNG DÁNG CHỮ A & HAI TÚI ÁO */}
      <path
        d="M64 142 L136 142 L152 198 C153 203, 149 207, 143 207 L57 207 C51 207, 47 203, 48 198 Z"
        fill="#FDE047"
        stroke={outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Đường xẻ giữa thân áo mưa */}
      <line x1="100" y1="168" x2="100" y2="207" stroke={outline} strokeWidth="2.5" />

      {/* Hai túi áo bo tròn ở dưới */}
      <g>
        <path
          d="M54 180 H82 V197 C82 201, 79 204, 74 204 H62 C57 204, 54 201, 54 197 Z"
          fill="#FDE047"
          stroke={outline}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line x1="54" y1="186" x2="82" y2="186" stroke={outline} strokeWidth="2.4" />

        <path
          d="M118 180 H146 V197 C146 201, 143 204, 138 204 H126 C121 204, 118 201, 118 197 Z"
          fill="#FDE047"
          stroke={outline}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line x1="118" y1="186" x2="146" y2="186" stroke={outline} strokeWidth="2.4" />
      </g>

      {/* Biểu tượng nhỏ màu xanh lá hình con thuyền & thánh giá bên ngực trái (phía phải ảnh) */}
      <g transform="translate(116, 152)">
        <path d="M12 0 L12 12 M8 4 L16 4" stroke="#65A33A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M2 13 Q12 18 22 13 Q17 20 7 20 Z" fill="#65A33A" />
        <path d="M3 22 Q12 20 21 22" stroke="#65A33A" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* 5. TRÀNG HẠT MÂN CÔI NHIỀU MÀU & THÁNH GIÁ CAM/NÂU TRƯỚC NGỰC */}
      <g>
        <path d="M74 142 Q100 165 126 142" stroke={outline} strokeWidth="2" fill="none" />
        {/* Các hạt bên trái (xanh lá) */}
        <circle cx="75" cy="144" r="3.4" fill="#65A33A" stroke={outline} strokeWidth="1.5" />
        <circle cx="81" cy="149" r="3.4" fill="#65A33A" stroke={outline} strokeWidth="1.5" />
        <circle cx="88" cy="153" r="3.4" fill="#65A33A" stroke={outline} strokeWidth="1.5" />
        {/* Các hạt bên phải (trắng) */}
        <circle cx="125" cy="144" r="3.4" fill="#FFFFFF" stroke={outline} strokeWidth="1.5" />
        <circle cx="119" cy="149" r="3.4" fill="#FFFFFF" stroke={outline} strokeWidth="1.5" />
        <circle cx="112" cy="153" r="3.4" fill="#FFFFFF" stroke={outline} strokeWidth="1.5" />
        {/* Hạt nối giữa (xanh dương, đỏ, xanh lá) */}
        <circle cx="100" cy="156" r="3.8" fill="#3B82F6" stroke={outline} strokeWidth="1.5" />
        <circle cx="100" cy="164" r="3.4" fill="#EF4444" stroke={outline} strokeWidth="1.5" />
        <circle cx="100" cy="171" r="3.4" fill="#65A33A" stroke={outline} strokeWidth="1.5" />
        {/* Thánh giá cam/nâu đặc trưng */}
        <path
          d="M96 176 H104 V183 H111 V190 H104 V200 H96 V190 H89 V183 H96 Z"
          fill="#EA733B"
          stroke={outline}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </g>

      {/* 6. TAY TRÁI (BÊN PHẢI ẢNH) & CÂY GẬY LỮ HÀNH CHẺ NHÁNH CONG */}
      <g>
        <path
          d="M136 146 L160 176 L146 184 L134 164 Z"
          fill="#FDE047"
          stroke={outline}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Gậy lữ hành màu vàng gỗ có đầu chẻ nhánh cong đặc trưng */}
        <path
          d="M158 134 V246 M158 164 C158 164, 174 162, 174 146 L174 139"
          stroke={outline}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M158 134 V246 M158 164 C158 164, 174 162, 174 146 L174 139"
          stroke="#EAB308"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bàn tay nắm gậy */}
        <circle cx="155" cy="178" r="7.5" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />
        <line x1="150" y1="175" x2="158" y2="175" stroke={outline} strokeWidth="1.8" />
        <line x1="150" y1="179" x2="158" y2="179" stroke={outline} strokeWidth="1.8" />
      </g>

      {/* 7. KHUÔN MẶT & MÁI TÓC XANH DA TRỜI BÊN TRONG MŨ TRÙM */}
      <g>
        {/* Tóc xanh da trời ôm sát trong mũ */}
        <circle cx="100" cy="98" r="50" fill="#5DB7F5" stroke={outline} strokeWidth="3" />

        {/* Khuôn mặt tròn bầu bĩnh */}
        <ellipse cx="100" cy="107" rx="40" ry="34" fill="#FDE4C8" stroke={outline} strokeWidth="3.2" />

        {/* Tóc mái xanh da trời xõa ngang trán & hai bên má */}
        <path
          d="M57 98 C57 62, 143 62, 143 98 C134 86, 124 88, 118 76 C106 90, 92 88, 86 76 C78 88, 66 86, 57 98 Z"
          fill="#5DB7F5"
          stroke={outline}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Má ửng hồng nhẹ & mũi cam đào nhạt */}
        <ellipse cx="100" cy="113" rx="8.5" ry="4.5" fill="#FDBA74" fillOpacity="0.55" />
        <ellipse cx="68" cy="120" rx="6" ry="3.5" fill="#FDA4AF" fillOpacity="0.65" />
        <ellipse cx="132" cy="120" rx="6" ry="3.5" fill="#FDA4AF" fillOpacity="0.65" />

        {/* Đôi mắt & Lông mày theo 4 trạng thái */}
        {mood === 'happy' ? (
          <g>
            {/* Mắt cong cười rạng rỡ */}
            <path d="M68 106 Q78 93 88 106" stroke={outline} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M112 106 Q122 93 132 106" stroke={outline} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M68 89 Q78 84 87 89" stroke={outline} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M113 89 Q122 84 132 89" stroke={outline} strokeWidth="2.5" strokeLinecap="round" />
            {/* Sao lấp lánh */}
            <path d="M20 55 L23 62 L30 65 L23 68 L20 75 L17 68 L10 65 L17 62 Z" fill="#FACC15" />
            <path d="M184 48 L186 53 L191 55 L186 57 L184 62 L182 57 L177 55 L182 53 Z" fill="#38BDF8" />
          </g>
        ) : (
          <g>
            {/* Lông mày */}
            {mood === 'encourage' ? (
              <>
                <path d="M67 89 Q76 85 86 90" stroke={outline} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M114 90 Q124 85 133 89" stroke={outline} strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M67 87 Q76 83 85 87" stroke={outline} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M115 87 Q124 83 133 87" stroke={outline} strokeWidth="2.6" strokeLinecap="round" />
              </>
            )}

            {/* Đôi mắt to tròn có họa tiết vỏ sò trắng phía dưới */}
            <ShellEye cx={76} cy={104} />
            <ShellEye cx={124} cy={104} />
          </g>
        )}

        {/* Miệng nhỏ xinh theo mood */}
        {mood === 'happy' ? (
          <path
            d="M91 124 Q100 135 109 124 Z"
            fill="#FB7185"
            stroke={outline}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        ) : mood === 'explain' ? (
          <ellipse cx="100" cy="126" rx="5" ry="4" fill="#FB7185" stroke={outline} strokeWidth="2.4" />
        ) : mood === 'encourage' ? (
          <path d="M92 125 Q100 131 108 125" stroke={outline} strokeWidth="3.2" strokeLinecap="round" />
        ) : (
          <path d="M93 125 Q100 129 107 125" stroke={outline} strokeWidth="3.6" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
