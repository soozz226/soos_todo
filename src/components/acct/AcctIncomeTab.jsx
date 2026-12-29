// 가계부 '예산' 탭 — 모든 가계부의 월별 수익(수입 - 지출)
import EmptyState from "../EmptyState";
import { useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import { fetchAcctProfitByYear } from "../../api/acctApi";
import Loading from "../Loading";
import DateNav from "../DateNav";
import { YearMonthPickerModal } from "../CalendarPicker";
import { useSwipe } from "../../hooks/useSwipe";

const won = (n) => `${n > 0 ? "+" : ""}${n.toLocaleString()}원`;
const tone = (n) => (n < 0 ? " neg" : "");
const sum = (list) => list.reduce((s, e) => s + e.acct_amnt, 0);

function AcctIncomeTab({ books = [], initialYear }) {
  const [year, setYear] = useState(initialYear);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const goPrevYear = () => setYear((y) => y - 1);
  const goNextYear = () => setYear((y) => y + 1);
  const swipe = useSwipe(goPrevYear, goNextYear);
  const isThisYear = year === new Date().getFullYear();
  const { data: rows, loading } = useFetch(() => fetchAcctProfitByYear(year), [year], "acct-profit");

  // 가계부별 합계 (내역이 있는 가계부만)
  const byBook = (list) =>
    books
      .map((b) => ({ ...b, list: list.filter((e) => e.acct_book === b.code_cdid) }))
      .filter((b) => b.list.length > 0)
      .map((b) => ({ ...b, total: sum(b.list) }));

  // 지금 있는 가계부의 내역만 합산
  const valid = rows.filter((e) => books.some((b) => b.code_cdid === e.acct_book));

  // 12월부터, 내역이 있는 달만
  const months = Array.from({ length: 12 }, (_, i) => 12 - i)
    .map((m) => ({ m, list: valid.filter((e) => Number(e.acct_date.slice(5, 7)) === m) }))
    .filter((x) => x.list.length > 0);

  const bookRows = (list) =>
    byBook(list).map((b) => (
      <div key={b.code_cdid} className="acct-inc-row">
        <span className="acct-inc-dot" style={{ background: b.code_color || "#d8dce5" }} />
        <span className="acct-inc-name">{b.code_cdnm}</span>
        <span className={`acct-inc-amt${tone(b.total)}`}>{won(b.total)}</span>
      </div>
    ));

  return (
    <>
    {/* 연도 이동 (좌우로 밀어도 이동) */}
    <DateNav
      label={`${year}년`}
      sub={
        <span style={{ display: "inline-block", background: "#eef3ff", color: isThisYear ? "#4a8ef5" : "#6b7280", fontSize: 10, fontWeight: 600, padding: "2px 10px", borderRadius: 100 }}>
          01.01 ~ 12.31
        </span>
      }
      highlight={isThisYear}
      onPrev={goPrevYear}
      onNext={goNextYear}
      onPick={() => setIsPickerOpen(true)}
      {...swipe}
    />
    <div className="acct-inc" {...swipe} style={{ flex: 1, touchAction: "pan-y" }}>
      {loading ? (
        <Loading />
      ) : months.length === 0 ? (
        <EmptyState icon="📊" title="이 해에는 내역이 없어요" />
      ) : (
        <>
          <div className="acct-inc-card">
            <div className="acct-inc-head">
              <span>연간 수익</span>
              <span className={`acct-inc-total${tone(sum(valid))}`}>{won(sum(valid))}</span>
            </div>
            {bookRows(valid)}
          </div>

          {months.map(({ m, list }) => (
            <div key={m} className="acct-inc-card">
              <div className="acct-inc-head">
                <span>{m}월</span>
                <span className={`acct-inc-total${tone(sum(list))}`}>{won(sum(list))}</span>
              </div>
              {bookRows(list)}
            </div>
          ))}
        </>
      )}
    </div>

    {isPickerOpen && (
      <YearMonthPickerModal
        yearOnly
        initialYear={year}
        initialMonth={0}
        onClose={() => setIsPickerOpen(false)}
        onConfirm={(y) => setYear(y)}
      />
    )}
    </>
  );
}

export default AcctIncomeTab;