// src/pages/AcctSettings.jsx
// 설정 — 위쪽 1단(카드/가계부) + 2단(밑줄 탭) + 내용. 새 설정은 TABS 또는 CARD_TABS 에 한 줄 추가하면 됨
import { useState } from "react";
import AcctBookSettings from "./AcctBookSettings";
import AcctTypeSettings from "./AcctTypeSettings";
import AcctPhraseSettings from "./AcctPhraseSettings";
import AcctTagSettings from "./AcctTagSettings";
import TodoCodeSettings from "../todo/TodoCodeSettings";
import SvgIcon from "../../components/SvgIcon";

function AcctSettings({ book, initialTab = "tags", onBack }) {
    const TABS = [
    { id: "books", label: "가계부 목록", panel: <AcctBookSettings /> },
    { id: "types", label: "상세 항목", panel: <AcctTypeSettings book={book} /> },
    { id: "phrases", label: "문구", panel: <AcctPhraseSettings book={book} /> },
    { id: "acctTags", label: "태그", panel: <AcctTagSettings book={book} /> },
    ];
    const CARD_TABS = [
        { id: "tags", label: "대분류", flag: "T" },
        { id: "subs", label: "소분류", flag: "S" },
    ];
    const GROUPS = [{ title: "카드", tabs: CARD_TABS }, { title: "가계부", tabs: TABS }];
    const [tab, setTab] = useState(initialTab);
    const cardTab = CARD_TABS.find((t) => t.id === tab);
    const group = GROUPS.find((g) => g.tabs.some((t) => t.id === tab)) ?? GROUPS[0]; // 지금 보고 있는 1단 메뉴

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
            {/* 1단: 카드 / 가계부 */}
            <div className="acct-set-groups">
                {GROUPS.map((g) => (
                <div
                    key={g.title}
                    className={`acct-set-group ${group.title === g.title ? "active" : ""}`}
                    onClick={() => { if (group.title !== g.title) setTab(g.tabs[0].id); }}
                >
                    {g.title}
                </div>
                ))}
            </div>

            {/* 2단: 선택한 메뉴의 세부 탭 */}
            <div className="acct-set-tabs">
                {group.tabs.map((t) => (
                <div key={t.id} className={`acct-set-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
                    {t.label}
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