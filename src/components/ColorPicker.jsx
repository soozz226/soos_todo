// src/components/ColorPicker.jsx
// 설정 화면의 색 선택 공용 조각 (가계부 / 태그 / 대분류)
//  - ColorButton : 입력창 왼쪽 버튼. 누르면 팔레트를 펼침
//  - ColorRow    : 팔레트 한 줄
//  - ColorNum    : 목록 왼쪽 번호. 색이 칠해지고, 누르면 색 변경

// 선택할 수 있는 파스텔 배경색 (가계부·태그·대분류) — 바꾸고 싶으면 여기만 고치면 됨
export const COLORS = ["#FCA5A5", "#FDBA74", "#FDE68A", "#BBF7D0", "#99F6E4", "#BAE6FD", "#C7D2FE", "#DDD6FE", "#FBCFE8"];
// 대분류용 글자색 — COLORS 와 같은 순서 (카드 목록의 분류 글자에도 쓰임)
export const TEXT_COLORS = ["#991B1B", "#9A3412", "#854D0E", "#166534", "#115E59", "#075985", "#3730A3", "#5B21B6", "#9D174D"];
const ON_COLOR = "#374151"; // 파스텔 배경 위에 올라가는 글자색

export function ColorButton({ color, textColor = ON_COLOR, onClick }) {
  return (
    <button
      type="button"
      className="acct-pm-iconbtn"
      onClick={onClick}
      title="배경색 선택"
      style={color ? { background: color, borderColor: color, color: textColor } : undefined}
    >
      {color ? "" : "＋"}
    </button>
  );
}

// noEmpty 면 "색 없음(✕)" 칸을 숨김
export function ColorRow({ value, onPick, noEmpty = false }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "8px 4px", flexBasis: "100%" }}>
      {!noEmpty && (
        <div
          onClick={() => onPick("")}
          title="색 없음"
          style={{
            width: 24, height: 24, borderRadius: 8, boxSizing: "border-box",
            border: `2px ${value ? "dashed" : "solid"} currentColor`,
            opacity: value ? 0.4 : 1, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
          }}
        >
          ✕
        </div>
      )}
      {COLORS.map((c) => (
        <div
          key={c}
          onClick={() => onPick(c)}
          style={{
            width: 24, height: 24, borderRadius: 8, boxSizing: "border-box", background: c, cursor: "pointer",
            border: value === c ? "2px solid currentColor" : "2px solid transparent",
          }}
        />
      ))}
    </div>
  );
}

export function ColorNum({ num, color, textColor = ON_COLOR, onClick }) {
  return (
    <span
      className="acct-pm-num"
      onClick={onClick}
      title="배경색 변경"
      style={{
        cursor: "pointer",
        ...(color && {
          background: color, color: textColor, borderRadius: 8,
          minWidth: 24, height: 24, display: "inline-flex", alignItems: "center", justifyContent: "center",
        }),
      }}
    >
      {num}
    </span>
  );
}