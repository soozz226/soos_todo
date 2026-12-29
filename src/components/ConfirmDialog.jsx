// 앱 디자인의 공통 확인창 (window.confirm 대신 사용)
// 사용법: if (!(await confirmDialog("삭제할까요?", { okText: "삭제", danger: true }))) return;
// App.jsx 에 <ConfirmHost /> 가 한 번 있어야 함
import { useState, useEffect } from "react";

let show = null;    // ConfirmHost 가 등록하는 화면 갱신 함수
let pending = null; // 지금 떠 있는 확인창

function close(result) {
  if (!pending) return false;
  const { resolve } = pending;
  pending = null;
  show?.(null);
  resolve(result);
  return true;
}

export function confirmDialog(message, { okText = "확인", danger = false } = {}) {
  close(false);
  return new Promise((resolve) => {
    pending = { message, okText, danger, resolve };
    show?.(pending);
  });
}

// 뒤로가기를 눌렀을 때: 확인창이 떠 있으면 닫고 true
export const cancelConfirm = () => close(false);

export function ConfirmHost() {
  const [dialog, setDialog] = useState(null);
  useEffect(() => {
    show = setDialog;
    return () => { show = null; };
  }, []);

  if (!dialog) return null;
  const btn = { flex: 1, fontSize: 15 };

  return (
    <div className="modal-overlay" onClick={() => close(false)} style={{ zIndex: 600 }}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ padding: "40px 24px 32px" }}>
        <div className="modal-close" onClick={() => close(false)}>✕</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#1e2a3a", marginBottom: 24, textAlign: "center", lineHeight: 1.5, whiteSpace: "pre-line", wordBreak: "keep-all" }}>
          {dialog.message}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div className="btn-main" onClick={() => close(false)} style={{ ...btn, background: "#f0f2f7", color: "#6b7280" }}>취소</div>
          <div className="btn-main" onClick={() => close(true)} style={{ ...btn, background: dialog.danger ? "#d9463f" : "#4a8ef5" }}>{dialog.okText}</div>
        </div>
      </div>
    </div>
  );
}
