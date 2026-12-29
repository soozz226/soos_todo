// 카드 대분류(T)·소분류(S) 관리 패널 — 설정 화면(AcctSettings)의 탭 안에 표시됨
import { confirmDialog } from "../../components/ConfirmDialog";
import { Fragment, useState, useEffect } from "react";
import { COLORS, TEXT_COLORS, ColorButton, ColorRow, ColorNum } from "../../components/ColorPicker";
import { fetchToDoTagCodes, fetchToDoSubCodes, insertToDoCode, updateToDoCode, deleteToDoCode, countToDosByCode } from "../../api/todoApi";

const fgOf = (bg) => TEXT_COLORS[COLORS.indexOf(bg)];

function TodoCodeSettings({ flag, syncKey, track }) {
    const [tags, setTags] = useState([]);
    const [subs, setSubs] = useState([]);
    const [picked, setRoot] = useState(null); // 소분류 탭에서 선택한 대분류
    const [text, setText] = useState("");
    const [color, setColor] = useState(0);
    const [busy, setBusy] = useState(false);
    const [palette, setPalette] = useState(null); // null | "new"(새 대분류) | 대분류 코드(색 변경 중)

    useEffect(() => {
        let alive = true;
        const request = Promise.all([fetchToDoTagCodes(), fetchToDoSubCodes()])
            .then(([t, s]) => {
                if (!alive) return;
                setTags(t);
                setSubs(s);
            })
            .catch((err) => console.error("분류 불러오기 실패:", err));
        track?.(request);
        return () => { alive = false; };
    }, [syncKey]);

    useEffect(() => { setText(""); setPalette(null); }, [flag]);

    const root = tags.some((t) => t.code_cdid === picked) ? picked : tags[0]?.code_cdid ?? null;
    const isTag = flag === "T";
    const setRows = isTag ? setTags : setSubs;
    const visible = isTag ? tags : subs.filter((s) => s.code_root === root);
    const canAdd = text.trim() && !busy && (isTag || root);

    const add = async () => {
        if (!canAdd) return;
        setBusy(true);
        try {
            const row = await insertToDoCode({
                code_flag: flag,
                code_cdnm: text.trim(),
                ...(isTag ? { code_root: "", code_bgcl: COLORS[color], code_fgcl: TEXT_COLORS[color] } : { code_root: root }),            });
            setRows((prev) => [...prev, row]);
            setText("");
        } catch (err) {
            console.error("분류 추가 실패:", err);
            window.alert(`추가에 실패했어요.\n${err.message}`);
        } finally {
            setBusy(false);
        }
    };

    const rename = async (item) => {
        const name = window.prompt("새 이름", item.code_cdnm)?.trim();
        if (!name || name === item.code_cdnm) return;
        try {
            const row = await updateToDoCode(flag, item.code_cdid, { code_cdnm: name });
            setRows((prev) => prev.map((r) => (r.code_cdid === item.code_cdid ? row : r)));
        } catch (err) {
            console.error("분류 수정 실패:", err);
            window.alert(`수정에 실패했어요.\n${err.message}`);
        }
    };

    // 기존 대분류의 색 변경
    const changeColor = async (item, bg) => {
        setPalette(null);
        try {
            const row = await updateToDoCode(flag, item.code_cdid, { code_bgcl: bg, code_fgcl: fgOf(bg) });
            setRows((prev) => prev.map((r) => (r.code_cdid === item.code_cdid ? row : r)));
        } catch (err) {
            console.error("색 변경 실패:", err);
            window.alert(`색 변경에 실패했어요.\n${err.message}`);
        }
    };

    const remove = async (item) => {
        if (isTag && subs.some((s) => s.code_root === item.code_cdid)) {
            window.alert("소분류가 있는 대분류는 삭제할 수 없어요. 소분류를 먼저 삭제해 주세요.");
            return;
        }
        try {
            const count = await countToDosByCode(flag, item.code_cdid);
            if (count > 0) {
                window.alert(`"${item.code_cdnm}"을(를) 쓰는 카드가 ${count}개 있어서 삭제할 수 없어요.`);
                return;
            }
            if (!(await confirmDialog(`"${item.code_cdnm}"을(를) 삭제할까요?`, { okText: "삭제", danger: true }))) return;
            await deleteToDoCode(flag, item.code_cdid);
            setRows((prev) => prev.filter((r) => r.code_cdid !== item.code_cdid));
        } catch (err) {
            console.error("분류 삭제 실패:", err);
            window.alert(`삭제에 실패했어요.\n${err.message}`);
        }
    };

    return (
        <>
                        {!isTag && (
                            <div className="acct-pm-books">
                                {tags.map((t) => (
                                    <div key={t.code_cdid} className={`acct-pm-book ${root === t.code_cdid ? "active" : ""}`} onClick={() => setRoot(t.code_cdid)}>
                                        {t.code_cdnm}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="acct-pm-add" style={{ flexWrap: "wrap" }}>
                            {isTag && (
                                <ColorButton color={COLORS[color]} textColor={TEXT_COLORS[color]} onClick={() => setPalette(palette === "new" ? null : "new")} />
                            )}
                            <input
                                className="acct-pm-input"
                                placeholder={isTag ? "추가할 대분류 이름" : "추가할 소분류 이름"}
                                maxLength={20}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") add(); }}
                            />
                            <button className="acct-pm-addbtn" disabled={!canAdd} onClick={add}>추가</button>
                            {isTag && palette === "new" && (
                                <ColorRow noEmpty value={COLORS[color]} onPick={(bg) => { setColor(COLORS.indexOf(bg)); setPalette(null); }} />
                            )}
                        </div>


                        <div className="acct-pm-list">
                            {visible.length === 0 && <div className="acct-pm-empty">등록된 분류가 없어요</div>}
                            {visible.map((item, i) => (
                                <Fragment key={item.code_cdid}>
                                    <div className="acct-pm-item">
                                        {isTag
                                            ? <ColorNum num={i + 1} color={item.code_bgcl} textColor={item.code_fgcl} onClick={() => setPalette(palette === item.code_cdid ? null : item.code_cdid)} />
                                            : <span className="acct-pm-num">{i + 1}</span>}
                                        <span className="acct-pm-text acct-pm-text-edit" onClick={() => rename(item)}>
                                            {isTag
                                                ? <span style={{ background: item.code_bgcl, color: item.code_fgcl, padding: "3px 10px", borderRadius: 100 }}>{item.code_cdnm}</span>
                                                : item.code_cdnm}
                                        </span>
                                        <span className="acct-pm-del" onClick={() => remove(item)}>삭제</span>
                                    </div>
                                    {isTag && palette === item.code_cdid && (
                                        <ColorRow noEmpty value={item.code_bgcl} onPick={(bg) => changeColor(item, bg)} />
                                    )}
                                </Fragment>
                            ))}
                        </div>
        </>
    );
}

export default TodoCodeSettings;