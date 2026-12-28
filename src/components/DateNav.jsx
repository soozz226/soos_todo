// src/components/DateNav.jsx
// ‹ 날짜(월) › 이동 줄 — ToDo 리스트(일 단위), 가계부(월 단위) 공용
const btn = { width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 10, background: "#f0f2f7", fontSize: 20, color: "#1e2a3a" };

function DateNav({ label, sub, highlight, onPrev, onNext, onPick, onTouchStart, onTouchEnd }) {
  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", touchAction: "pan-y" }}
    >
      <div onClick={onPrev} style={btn}>‹</div>
      <div onClick={onPick} style={{ textAlign: "center", cursor: "pointer" }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#1e2a3a", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {label}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div style={{ fontSize: 11, marginTop: 3, color: highlight ? "#4a8ef5" : "#9ca3af", fontWeight: highlight ? 600 : 400 }}>{sub}</div>
      </div>
      <div onClick={onNext} style={btn}>›</div>
    </div>
  );
}

export default DateNav;
