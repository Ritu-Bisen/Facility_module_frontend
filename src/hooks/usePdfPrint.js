import { useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

/**
 * Tracks in-flight PDF print/download requests by record ID so buttons can show
 * immediate loading feedback and ignore duplicate clicks.
 */
export function usePdfPrint(generatorFn) {
  const [printingIds, setPrintingIds] = useState(() => new Set());
  const inFlightRef = useRef(new Set());

  const handlePrint = useCallback(
    async (id, ...args) => {
      if (id === undefined || id === null || id === '') return;
      const key = String(id);
      if (inFlightRef.current.has(key)) return;

      inFlightRef.current.add(key);
      setPrintingIds((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });

      try {
        await generatorFn(id, ...args);
      } catch (err) {
        console.error('Failed to generate PDF:', err);
        toast.error(err?.response?.data?.error || 'Failed to generate PDF. Please try again.');
      } finally {
        inFlightRef.current.delete(key);
        setPrintingIds((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }
    },
    [generatorFn]
  );

  const isPrinting = useCallback(
    (id) => id !== undefined && id !== null && printingIds.has(String(id)),
    [printingIds]
  );

  return { isPrinting, handlePrint };
}
