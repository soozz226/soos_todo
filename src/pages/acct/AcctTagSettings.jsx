// 태그(code_flag E) 추가/수정/삭제 패널 — 가계부마다 따로 관리. AcctSettings 의 탭 안에 표시됨
import { confirmDialog } from "../../components/ConfirmDialog";
import { useState, useEffect } from "react";
import { fetchAcctCodes, fetchAcctBookCodes, insertAcctTag, updateAcctType, deleteAcctType, countAcctEntriesByTag } from "../../api/acctApi";
import { ColorRow } from "./AcctBookSettings";

const BOOK_KEY = "acct_selected_book";

function AcctTagSettings({ book, syncKey, track }) {
    const [rows, setRows] = useState([]);
    const [books, setBooks] = useState([]);
    const [sel, setSel] = useState(book || localStorage.getItem(BOOK_KEY) || null);
    const [text, setText] = useState("");
    const [color, setColor] = useState("");
    const [palette, setPalette] = useState(null); // 색을 바꾸는 중인 태그 코드
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let alive = true;
        const request = Promise.all([fetchAcctCodes(), fetchAcctBookCodes()])
            .then(([codes, bookRows]) => {
                if (!alive) return;
                setRows(codes.filter((c) => c.code_flag === "E"));
                setBooks(bookRows);
                setSel((prev) => (prev && bookRows.some((b) => b.code_cdid === prev) ? prev : bookRows[0]?.code_cdid ?? null));
            })
            .catch((err) => console.error("태그 불러오기 실패:", err));
        track?.(request);
        return () => { alive = false; };
    }, [syncKey]);

    const visible = rows.filter((t) => t.code_root?.includes(sel));

    const add = async () => {
        const name = text.trim();
        if (!name || !sel || busy) return;
        setBusy(true);
        try {
            const ordr = rows.reduce((mx, t) => Math.max(mx, Number(t.code_ordr) || 0), 0) + 1;
            const row = await insertAcctTag({ name, ordr, book: sel, color: color || null });
            setRows((prev) => [...prev, row]);
            setText("");
            setColor("");
        } catch (err) {
            console.error("태그 추가 실패:", err);
            window.alert(`태그 추가에 실패했어요.\n${err.message}`);
        } finally {
            setBusy(false);
        }
    };

    const patchRow = async (t, patch) => {
        try {
            const row = await updateAcctType("E", t.code_cdid, patch);
            setRows((prev) => prev.map((r) => (r.code_cdid === t.code_cdid ? row : r)));
        } catch (err) {
            console.error("태그 수정 실패:", err);
            window.alert("태그 수정에 실패했어요. 잠시 후 다시 시도해 주세요.");
        }
    };

    const rename = (t) => {
        const name = window.prompt("새 이름", t.code_cdnm)?.trim().slice(0, 20);
        if (name && name !== t.code_cdnm) patchRow(t, { code_cdnm: name });
    };

    const remove = async (t) => {
        try {
            const cnt = await countAcctEntriesByTag(t.code_cdid);
            if (cnt > 0) {
                window.alert(`"${t.code_cdnm}" 태그를 쓰는 내역이 ${cnt}건 있어서 삭제할 수 없어요.`);
                return;
            }
            if (!(await confirmDialog(`"${t.code_cdnm}" 태그를 삭제할까요?`, { okText: "삭제", danger: true }))) return;
            await deleteAcctType("E", t.code_cdid);
            setRows((prev) => prev.filter((r) => r.code_cdid !== t.code_cdid));
        } catch (err) {
            console.error("태그 삭제 실패:", err);
            window.alert("태그 삭제에 실패했어요. 잠시 후 다시 시도해 주세요.");
        }
    };

    return (
        <>
            <div className="acct-pm-books">
                {books.map((b) => (
                    <div key={b.code_cdid} className={`acct-pm-book ${sel === b.code_cdid ? "active" : ""}`} onClick={() => setSel(b.code_cdid)}>
                        {b.code_cdnm}
                    </div>
                ))}
            </div>

            <div className="acct-pm-add" style={{ flexWrap: "wrap" }}>
                <input
                    className="acct-pm-input"
                    placeholder="추가할 태그 이름"
                    maxLength={20}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") add(); }}
                />
                <button className="acct-pm-addbtn" disabled={!text.trim() || !sel || busy} onClick={add}>추가</button>
                <ColorRow value={color} onPick={setColor} />
            </div>

            <div className="acct-pm-list">
                {visible.length === 0 && <div className="acct-pm-empty">등록된 태그가 없어요</div>}
                {visible.map((t, i) => (
                    <div key={t.code_cdid}>
                        <div className="acct-pm-item">
                            <span className="acct-pm-num">{i + 1}</span>
                            {/* 색 동그라미: 색 변경 / 이름: 이름 수정 */}
                            <span
                                onClick={() => setPalette(palette === t.code_cdid ? null : t.code_cdid)}
                                title="색 변경"
                                style={{ width: 22, height: 22, flexShrink: 0, borderRadius: 8, cursor: "pointer", background: t.code_color || "#f0f2f7" }}
                            />
                            <span className="acct-pm-text acct-pm-text-edit" onClick={() => rename(t)}>{t.code_cdnm}</span>
                            <span className="acct-pm-del" onClick={() => remove(t)}>삭제</span>
                        </div>
                        {palette === t.code_cdid && (
                            <ColorRow value={t.code_color || ""} onPick={(c) => { setPalette(null); patchRow(t, { code_color: c || null }); }} />
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}

export default AcctTagSettings;