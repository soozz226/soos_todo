// src/pages/AcctSettings.jsx
// 가계부 설정 — 왼쪽 세로탭(번호 + 밑줄) + 오른쪽 내용. 새 설정은 TABS 에 한 줄 추가하면 됨
import { useState } from "react";
import AcctBookSettings from "./AcctBookSettings";
import AcctTypeSettings from "./AcctTypeSettings";
import AcctPhraseSettings from "./AcctPhraseSettings";
import TodoCodeSettings from "../todo/TodoCodeSettings";
import SvgIcon from "../../components/SvgIcon";

function AcctSettings({ book, initialTab = "tags", onBack }) {
    const TABS = [
    { id: "books", label: "가계부", panel: <AcctBookSettings /> },
    { id: "types", label: "상세 항목", panel: <AcctTypeSettings book={book} /> },
    { id: "phrases", label: "문구", panel: <AcctPhraseSettings book={book} /> },
    ];
    const CARD_TABS = [
        { id: "tags", label: "대분류", flag: "T" },
        { id: "subs", label: "소분류", flag: "S" },
    ];
    const GROUPS = [{ title: "카드", tabs: CARD_TABS }, { title: "가계부", tabs: TABS }];
    const [tab, setTab] = useState(initialTab);
    const cardTab = CARD_TABS.find((t) => t.id === tab);

    return (
    <div className="board-screen acct-set">
        <div className="acct-d-hdr">
            <div
                className="acct-d-ttl"
                style={{ paddingLeft: 4, display: "flex", alignItems: "center", gap: 8 }}
            >
                <SvgIcon.Settings />
                <span>설정</span>
            </div>
            <div className="hdr-btn" onClick={onBack} aria-label="닫기">
                <SvgIcon.Close />
            </div>
        </div>

        <div className="acct-set-layout">
            <div className="acct-set-tabs">
                {GROUPS.map((g) => (
                <div key={g.title}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#4a8ef5", padding: "10px 2px 0", borderTop: "1px solid #eef0f4" }}>{g.title}</div>
                    {g.tabs.map((t, i) => (
                    <div key={t.id} className={`acct-set-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
                        <span className="acct-set-tab-no">{String(i + 1).padStart(2, "0")}</span>
                        <span className="acct-set-tab-lbl">{t.label}</span>
                    </div>
                    ))}
                </div>
                ))}
            </div>

            {/* 모든 탭을 그려 두고 숨김 처리 → 탭을 바꿔도 다시 불러오지 않음 */}
            <div className="acct-set-main">
                <div className="acct-set-panel" style={{ display: cardTab ? "block" : "none" }}>
                    <TodoCodeSettings flag={cardTab?.flag ?? "T"} />
                </div>
                {TABS.map((t) => (
                <div key={t.id} className="acct-set-panel" style={{ display: tab === t.id ? "block" : "none" }}>
                    {t.panel}
                </div>
                ))}
            </div>
        </div>
    </div>
    );
}

export default AcctSettings;