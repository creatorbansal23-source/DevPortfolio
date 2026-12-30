import React, { useEffect, useRef, useState } from 'react';

// Counts the number inside a value like "+40%" or "10,000+" up from zero each time it scrolls into view.
export default function Count({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const [, before, digits, after] = value.match(/^(\D*)([\d,.]+)(.*)$/);
    const end = Number(digits.replace(/,/g, ''));
    const places = (digits.split('.')[1] || '').length;
    const format = (n) => before + n.toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places }) + after;
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) { setShown(format(0)); return; }
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(Math.max((now - start) / 1200, 0), 1);
        setShown(t < 1 ? format(end * (1 - (1 - t) ** 3)) : value);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    setShown(format(0));
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);

  return <><span ref={ref} aria-hidden="true">{shown}</span><span className="sr">{value}</span></>;
}
