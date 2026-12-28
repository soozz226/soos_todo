// 좌우로 밀어서 이전/다음 이동 — 가계부 달력(월), 정산(연도) 공용
import { useRef } from "react";

export function useSwipe(onPrev, onNext) {
  const touchRef = useRef(null);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    touchRef.current = null;

    // 가로로 충분히 움직였고, 세로 스크롤이 아닐 때만
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    if (dx > 0) onPrev();   // 오른쪽으로 스와이프 → 이전
    else onNext();          // 왼쪽으로 스와이프 → 다음
  };

  return { onTouchStart, onTouchEnd };
}