import { useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import { fetchAllChckItems, updateChckItem, fetchToDoStatusCodes, updateTodo } from "../../api/todoApi";
import { refreshNotifications } from "../../utils/notify";
import { fmtDate as fmt, fmtDisplay } from "../../utils/dateUtils";
import { entryBadgeClassName, entryBadgeText, findDoneStatus } from "../../constants/entryTypes";
import { QuickNav } from "../../components/FloatingBtn";
import Loading from "../../components/Loading";
import Header from "../../components/Header";
import WinCheckModal from "../../components/todo/WinCheckModal";
import DoneConfirmModal from "../../components/todo/DoneConfirmModal";
import CalendarPicker from "../../components/CalendarPicker";

function Calendar({ selectedDate, onSelect, onClose, dateItemMap }) {
  return (
    <div className="acct-cal-overlay" onClick={onClose} style={{ zIndex: 200 }}>
      <div className="acct-cal-sheet" onClick={(e) => e.stopPropagation()}>
        <CalendarPicker
          initialDate={selectedDate}
          selected={fmt(selectedDate)}
          dotMap={dateItemMap}
          onSelect={(day) => { onSelect(day); onClose(); }}
        />
      </div>
    </div>
  );
}

/* ────────────────── Daily ToDo Screen ────────────────── */
function ToDoList({ onBack, onOpenCard, onNavigateOverdue, onUser, onQuickNav }) {
  const { data: cards, loading, reload: sync, } = useFetch(fetchAllChckItems, [], "todo-chck-all");
  const { data: status } = useFetch(fetchToDoStatusCodes, [], "todo-status");
  const doneStatus = findDoneStatus(status);
  const [doneTarget, setDoneTarget] = useState(null); // 완료 전환을 물어볼 카드
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await sync();
    } finally {
      setIsSyncing(false);
    }
  };

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [showCalendar, setShowCalendar] = useState(false);
  const [winCheckTarget, setWinCheckTarget] = useState(null);

  const dateStr = fmt(selectedDate);
  const isToday = fmt(today) === dateStr;

  const prevDay = () => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); };
  const nextDay = () => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); };

  const allCards = cards || [];

  // 날짜별 { total, done } 집계
  const dateItemMap = {};
  allCards.forEach((card) => {
    (card.todo_chck || []).forEach((group) => {
      (group.todo_chck_item || []).forEach((item) => {
        if (item.item_date) {
          if (!dateItemMap[item.item_date]) dateItemMap[item.item_date] = { total: 0, done: 0 };
          dateItemMap[item.item_date].total += 1;
          if (item.item_done) dateItemMap[item.item_date].done += 1;
        }
      });
    });
  });

  // 선택 날짜에 해당하는 체크리스트 항목 수집
  const dailyItems = [];
  allCards.forEach((card) => {
    (card.todo_chck || []).forEach((group) => {
      (group.todo_chck_item || []).forEach((item) => {
        if (item.item_date === dateStr) {
          dailyItems.push({
            cardId: card.todo_uuid,
            cardTitle: card.todo_name,
            cardSubType: card.todo_subnm,
            groupName: group.chck_name,
            item,
          });
        }
      });
    });
  });

  const doneCount = dailyItems.filter((d) => d.item.item_done).length;
  const progress = dailyItems.length ? Math.round((doneCount / dailyItems.length) * 100) : 0;

  const toggleItem = async (itemId, patch) => {
    try {
      await updateChckItem(itemId, patch);

      // 이번 체크로 카드의 모든 항목(다른 날짜 포함)이 완료되면 완료 전환 여부를 물어봄
      if (patch.item_done && doneStatus) {
        const itemsOf = (c) => (c.todo_chck || []).flatMap((g) => g.todo_chck_item || []);
        const card = allCards.find((c) => itemsOf(c).some((it) => it.item_uuid === itemId));
        if (card && card.todo_stat !== doneStatus.code_cdid &&
            itemsOf(card).every((it) => it.item_uuid === itemId || it.item_done)) {
          setDoneTarget(card);
        }
      }
      sync();
      refreshNotifications(); // 체크 결과를 알림에 바로 반영
    } catch (err) {
      console.error("항목 업데이트 실패:", err);
    }
  };

  const handleCheckboxClick = (item) => {
    if (!item.item_done && item.item_type && item.item_type !== "실패") {
        setWinCheckTarget(item);
        return;
    }
    toggleItem(item.item_uuid, { item_done: !item.item_done });
  };

  const grouped = dailyItems.reduce((acc, d) => {
    if (!acc[d.cardId]) acc[d.cardId] = { cardTitle: d.cardTitle, cardSubType: d.cardSubType, items: [] };
    acc[d.cardId].items.push(d);
    return acc;
  }, {});

  return (
    <div style={{ maxWidth: "var(--app-max-w, 100%)", margin: "0 auto", minHeight: "100vh", background: "#f0f2f7", display: "flex", flexDirection: "column", fontFamily: "inherit",}}>

      {showCalendar && (
        <Calendar selectedDate={selectedDate} onSelect={setSelectedDate} onClose={() => setShowCalendar(false)} dateItemMap={dateItemMap} />
      )}

      {winCheckTarget && (
        <WinCheckModal
          item={{ title: winCheckTarget.item_name, entryType: winCheckTarget.item_type }}
          onClose={() => setWinCheckTarget(null)}
          onConfirm={(won) => {
            const patch = won === null ? { item_done: true } : { item_done: true, item_rslt: won ? "O" : "X" };
            toggleItem(winCheckTarget.item_uuid, patch);
            setWinCheckTarget(null);
          }}
        />
      )}

      {doneTarget && (
        <DoneConfirmModal
          cardName={doneTarget.todo_name}
          onClose={() => setDoneTarget(null)}
          onConfirm={async () => {
            setDoneTarget(null);
            try {
              await updateTodo(doneTarget.todo_uuid, { todo_stat: doneStatus.code_cdid });
              sync();
            } catch (err) {
              console.error("완료 상태 변경 실패:", err);
              window.alert("상태 변경에 실패했어요. 잠시 후 다시 시도해 주세요.");
            }
          }}
        />
      )}

      {/* Header */}
      <Header title="ToDo List" user={onUser} onBack={onBack} isSyncing={isSyncing} onSync={handleSync} />

      {loading ? (
        <Loading />
      ) : (
        <>

      {/* 날짜 네비게이션 */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div onClick={prevDay} style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 10, background: "#f0f2f7", fontSize: 20, color: "#1e2a3a" }}>‹</div>

        <div onClick={() => setShowCalendar(true)} style={{ textAlign: "center", cursor: "pointer" }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: "#1e2a3a", display: "flex", alignItems: "center", gap: 6 }}>
            {fmtDisplay(selectedDate)}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          {isToday
            ? <div style={{ fontSize: 11, color: "#4a8ef5", fontWeight: 600, marginTop: 3 }}>오늘</div>
            : <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>탭하여 날짜 선택</div>}
        </div>

        <div onClick={nextDay} style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 10, background: "#f0f2f7", fontSize: 20, color: "#1e2a3a" }}>›</div>
      </div>

      {/* 진행률 */}
      {dailyItems.length > 0 && (
        <div style={{ padding: "14px 20px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: "#6b7280" }}>진행률</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: progress === 100 ? "#22c55e" : "#4a8ef5" }}>{doneCount}/{dailyItems.length} ({progress}%)</span>
          </div>
          <div style={{ height: 7, background: "#e5e7eb", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: progress === 100 ? "#22c55e" : "#4a8ef5", borderRadius: 4, transition: "width 0.3s ease" }} />
          </div>
        </div>
      )}

      {/* 항목 목록 */}
      <div style={{ padding: 16, flex: 1, overflowY: "auto" }}>
        {dailyItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
            <div style={{ fontSize: 40, marginBottom: 14 }}>📋</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#6b7280", marginBottom: 8 }}>이 날짜에 할 일이 없어요</div>
            <div style={{ fontSize: 13, lineHeight: 1.6 }}>카드 체크리스트에서<br />날짜를 지정하면 여기에 표시돼요</div>
          </div>
        ) : (
          Object.entries(grouped).map(([cardId, group]) => (
            <div key={cardId} style={{ background: "#fff", borderRadius: 14, marginBottom: 12, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div onClick={() => onOpenCard(cardId)} style={{ padding: "13px 16px", borderBottom: "1px solid #f0f2f7", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", background: "#fafbff" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a8ef5" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/>
                </svg>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#4a8ef5", flex: 1 }}>{group.cardSubType ? `[${group.cardSubType}] ` : ""}{group.cardTitle}</span>
                <span style={{ fontSize: 13, color: "#9ca3af" }}>›</span>
              </div>
              {group.items.map(({ item, groupName }) => (
                <div key={item.item_uuid} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", borderBottom: "1px solid #f9fafb" }}>
                  <div
                    onClick={() => handleCheckboxClick(item)}
                    style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, cursor: "pointer", border: item.item_done ? "none" : "2px solid #d1d5db", background: item.item_done ? "#22c55e" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
                  >
                    {item.item_done && <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>✓</span>}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
                      {item.item_type && (
                        <span className={entryBadgeClassName(item.item_type)} style={{ marginRight: 6 }}>
                          {entryBadgeText(item.item_type, item.item_rslt)}
                        </span>
                      )}
                      <span style={{ color: item.item_done ? "#9ca3af" : "#1e2a3a", textDecoration: item.item_done ? "line-through" : "none" }}>
                        {item.item_name || "(제목 없음)"}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{groupName}</div>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      <div
        onClick={onNavigateOverdue}
        style={{
          position: "sticky", bottom: 0, padding: "12px 16px", background: "#fff",
          borderTop: "1px solid #e5e7eb", display: "flex", alignItems: "center",
          justifyContent: "center", gap: 8, cursor: "pointer",
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 700, color: "#d9463f" }}>⚠ 미체크 항목</span>
      </div>
      </>
      )}
      <QuickNav current="todolist" onNavigate={onQuickNav} bottom={72} />
    </div>
  );
}

export default ToDoList;