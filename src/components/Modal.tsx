import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { X } from "lucide-react";
export function Modal({
  title,
  onClose,
  children,
  fitViewport = false,
  wide = false,
  sheet = false,
  initialFocus,
  formAction,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  fitViewport?: boolean;
  wide?: boolean;
  sheet?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  formAction?: { id: string; label: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const anchorToViewport = fitViewport || sheet;
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const element = dialog.current;
    if (!anchorToViewport || !viewport || !element) return;

    const fit = () => {
      element.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
      element.style.setProperty("--visible-left", `${viewport.offsetLeft}px`);
      element.style.setProperty("--visible-height", `${viewport.height}px`);
      element.style.setProperty("--visible-width", `${viewport.width}px`);
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, [anchorToViewport]);
  useEffect(() => {
    const element = dialog.current;
    const before = document.activeElement as HTMLElement;
    element?.showModal();
    initialFocus?.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      element?.close();
      before?.focus({ preventScroll: true });
    };
  }, [initialFocus]);

  const content = (
    <>
      <div
        className={`modal-heading${formAction ? " modal-form-toolbar" : ""}`}
      >
        {formAction && (
          <button className="modal-cancel" type="button" onClick={onClose}>
            Cancel
          </button>
        )}
        <h2 id={titleId}>{title}</h2>
        {formAction ? (
          <button
            className="modal-submit"
            type="submit"
            form={formAction.id}
            aria-label={formAction.label}
          >
            Save
          </button>
        ) : (
          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        )}
      </div>
      {children}
    </>
  );

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className={`modal${wide ? " wide" : ""}${sheet ? " modal-sheet" : ""}${anchorToViewport ? " modal-fit-viewport" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) {
          const box = dialog.current.getBoundingClientRect();
          if (
            anchorToViewport ||
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            onClose();
        }
      }}
    >
      {anchorToViewport ? (
        <div className="modal-panel">{content}</div>
      ) : (
        content
      )}
    </dialog>
  );
}
