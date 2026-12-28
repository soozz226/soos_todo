// src/components/Header.jsx
// 모든 화면이 같이 쓰는 상단 헤더
//  - onBack : 왼쪽 뒤로가기 / onClose : 오른쪽 닫기(X)
//  - user : 제목 위 작은 글씨 / below : 제목 아래 내용
//  - children : 오른쪽 버튼들
import SvgIcon from "./SvgIcon";

function Header({ title, titleExtra, user, below, onBack, onClose, isSyncing, onSync, children }) {
  return (
    <div className="board-hdr">
      {onBack && (
        <div className="hdr-btn hdr-back" onClick={onBack} aria-label="뒤로가기">
          <SvgIcon.Back />
        </div>
      )}
      <div className="board-hdr-left">
        {user && <div className="board-sub">{user}</div>}
        <div className="board-ttl">
          {title}
          {titleExtra}
        </div>
        {below}
      </div>
      {onSync && (
        <div
          className={`hdr-btn${isSyncing ? " syncing" : ""}`}
          onClick={() => !isSyncing && onSync()}
          title="동기화"
        >
          <SvgIcon.Sync />
        </div>
      )}
      {children}
      {onClose && (
        <div className="hdr-btn" onClick={onClose} aria-label="닫기">
          <SvgIcon.Close />
        </div>
      )}
    </div>
  );
}

export default Header;
