'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';
import ContactForm from '@/components/contact/ContactForm';
import { OPEN_EVENT } from '@/lib/openEnquiry';

// everything a keyboard user can reach inside the popup
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Mounted once in the root layout. Opens when openEnquiry() is called from anywhere.
// The form itself is unchanged: after a successful submit it redirects to /thankyou,
// which replaces the page and closes the popup.
export default function EnquiryDialog() {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const opener = useRef(null);

  useLayoutEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement; // remember the button, to give focus back on close
      setOpen(true);
    };

    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useLayoutEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // the page behind does not scroll
    panel.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      // keep Tab inside the popup
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      opener.current?.focus?.();
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            key="enquiry-popup"
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 no-scrollbar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Send us an enquiry"
              tabIndex={-1}
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl outline-none no-scrollbar"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-slate-600 shadow transition hover:text-slate-900 dark:bg-[#12123a] dark:text-white/80 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <ContactForm />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
