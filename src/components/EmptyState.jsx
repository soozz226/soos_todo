// 보여줄 내용이 없을 때의 안내 (그림 + 제목 + 설명) — 화면 공통
function EmptyState({ icon, title, children }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
      <div style={{ fontSize: 40, marginBottom: 14 }}>{icon}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: "#6b7280", marginBottom: children ? 8 : 0 }}>{title}</div>
      {children && <div style={{ fontSize: 13, lineHeight: 1.6 }}>{children}</div>}
    </div>
  );
}

export default EmptyState;
