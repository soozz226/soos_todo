// 체크리스트 전체 완료 시 완료 상태 전환 팝업 (CardDetail, ToDoList 공용)
function DoneConfirmModal({ cardName, onClose, onConfirm }) {
    const btn = { flex: 1, padding: "14px 0", borderRadius: 14, textAlign: "center", fontSize: 15, fontWeight: 700, cursor: "pointer" };

    return (
        <div className="modal-overlay" onClick={onClose} style={{ zIndex: 500 }}>
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ padding: "40px 24px 32px" }}>
                <div className="modal-close" onClick={onClose}>✕</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#1e2a3a", marginBottom: 6, textAlign: "center" }}>체크리스트를 모두 완료했어요</div>
                <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 24, textAlign: "center" }}>
                    {cardName ? `"${cardName}" 카드를` : "카드를"} 완료 상태로 바꿀까요?
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <div onClick={onClose} style={{ ...btn, background: "#f0f2f7", color: "#6b7280" }}>그대로 두기</div>
                    <div onClick={onConfirm} style={{ ...btn, background: "#4a8ef5", color: "#fff" }}>완료로 변경</div>
                </div>
            </div>
        </div>
    );
}

export default DoneConfirmModal;