"use client";

import { memo, useId, useRef, useState, type ReactNode } from "react";
import { X } from "@/components/dashboard/pika-icons";
import { LazyMotion, domAnimation, useAnimationControls, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/hangry-ui/components/button";
import { Card } from "@/components/hangry-ui/components/card";

interface SheetProps {
  side?: "top" | "right" | "bottom" | "left";
  triggerLabel?: ReactNode;
  triggerClassName?: string;
  title?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export const Sheet = memo(function Sheet({
  side = "bottom",
  triggerLabel = "Open sheet",
  triggerClassName,
  title = "Make yourself at home",
  description = "A little space for your next action. Press Escape or close to return.",
  children,
  className = "",
}: SheetProps = {}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const animation = useAnimationControls();
  const textAnimation = useAnimationControls();
  const reducedMotion = useReducedMotion();
  const closing = useRef(false);
  const ready = useRef(false);
  const resizeStart = useRef<{ x: number; width: number } | null>(null);
  const dragged = useRef(false);
  const savedWidth = useRef<number | null>(null);
  const [sizeMessage, setSizeMessage] = useState("");

  const resizeSheet = (width: number) => {
    if (!ready.current || closing.current) return;
    const maximum = Math.max(0, window.innerWidth - 32);
    const next = Math.min(maximum, Math.max(Math.min(360, maximum), width));
    savedWidth.current = next;
    animation.set({ width: next });
    setSizeMessage(next > 640 ? "Sheet expanded" : "Sheet compact");
  };

  const horizontal = side === "left" || side === "right";
  const translate = (value: string | number) =>
    horizontal ? { x: value, y: 0 } : { x: 0, y: value };
  const offset =
    side === "left" || side === "top"
      ? "calc(-100% - var(--spacing) * 4)"
      : "calc(100% + var(--spacing) * 4)";
  const placement = {
    bottom: "inset-x-0 bottom-4 top-auto mx-auto max-h-[85dvh] w-full sm:max-w-xl",
    top: "inset-x-0 top-4 bottom-auto mx-auto max-h-[85dvh] w-full sm:max-w-xl",
    left: "top-1/2 bottom-auto left-4 right-auto -translate-y-1/2 max-h-[calc(100dvh-var(--spacing)*8)] w-[calc(100%-var(--spacing)*8)] sm:max-w-md",
    right:
      "top-1/2 bottom-auto right-4 left-auto -translate-y-1/2 max-h-[calc(100dvh-var(--spacing)*8)] w-[calc(100%-var(--spacing)*8)] sm:max-w-2xl",
  }[side];
  const expandedWidth = horizontal ? `min(${side === "left" ? 448 : 576}px, calc(100% - var(--spacing) * 8))` : "100%";
  const expandedHeight = horizontal ? "calc(100dvh - var(--spacing) * 8)" : "auto";

  const textVariants = {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : "calc(var(--spacing) * 3)",
      transition: { duration: reducedMotion ? 0 : 0.12 },
    },
    visible: { opacity: 1, y: 0 },
  };

  const openSheet = async () => {
    const sheet = dialog.current;
    if (!sheet || sheet.open) return;
    ready.current = false;
    textAnimation.set("hidden");
    animation.set({ x: 0, y: 0, opacity: 0, width: expandedWidth, height: expandedHeight });
    // Motion renders on the next frame; measure the natural size immediately on reopen.
    sheet.style.width = expandedWidth;
    sheet.style.height = expandedHeight;
    sheet.showModal();
    const { width, height } = sheet.getBoundingClientRect();
    const handle = sheet.querySelector<HTMLElement>("[data-slot=sheet-handle]")!;
    const spacing = parseFloat(getComputedStyle(handle)[horizontal ? "width" : "height"]);
    sheet.style.overflow = "hidden";
    animation.set({
      width: reducedMotion ? width : Math.min(spacing * 36, width),
      height: reducedMotion ? height : Math.min(spacing * 16, height),
      ...translate(reducedMotion ? 0 : offset),
      opacity: 0,
    });
    await animation.start({
      ...translate(0),
      opacity: 1,
      transition: reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 30 },
    });
    if (!sheet.open || closing.current) return;
    await animation.start({
      width,
      height,
      transition: { duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] },
    });
    if (!sheet.open || closing.current) return;
    animation.set({ width: expandedWidth, height: expandedHeight });
    sheet.style.overflow = "";
    await textAnimation.start("visible");
    if (sheet.open && !closing.current) ready.current = true;
  };

  const closeSheet = async () => {
    const sheet = dialog.current;
    if (!sheet?.open || closing.current) return;
    closing.current = true;
    ready.current = false;
    animation.stop();
    textAnimation.stop();
    sheet.style.overflow = "hidden";
    const { width, height } = sheet.getBoundingClientRect();
    const handle = sheet.querySelector<HTMLElement>("[data-slot=sheet-handle]")!;
    const spacing = parseFloat(getComputedStyle(handle)[horizontal ? "width" : "height"]);
    animation.set({ width, height });
    await textAnimation.start("hidden");
    await animation.start({
      width: reducedMotion ? width : Math.min(spacing * 36, width),
      height: reducedMotion ? height : Math.min(spacing * 16, height),
      transition: { duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] },
    });
    await animation.start({
      ...translate(reducedMotion ? 0 : offset),
      opacity: 0,
      transition: { duration: reducedMotion ? 0 : 0.2, ease: "easeIn" },
    });
    sheet.close();
    sheet.style.overflow = "";
    closing.current = false;
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={className}>
        <Button type="button" variant={triggerClassName ? "ghost" : "primary"} className={triggerClassName} aria-haspopup="dialog" onClick={() => void openSheet()}>
          {triggerLabel}
        </Button>
        <m.dialog
          ref={(node) => {
            dialog.current = node;
            node?.setAttribute("closedby", "any");
          }}
          initial={{ ...translate(offset), opacity: 0 }}
          animate={animation}
          onCancel={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void closeSheet();
          }}
          onClose={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
          aria-labelledby={`${id}-title`}
          aria-describedby={description ? `${id}-description` : undefined}
          data-side={side}
          className={`fixed my-0 max-w-none overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-contain backdrop:overflow-hidden backdrop:overscroll-contain rounded-lg surface-raised p-0 text-card-foreground ring-1 ring-ctp-mauve/35 shadow-2xl backdrop:bg-black/60 ${placement} ${horizontal ? (side === "right" ? "max-w-2xl!" : "max-w-[calc(100%-2rem)]!") : ""}`}
        >
          {horizontal && (
            <button
              type="button"
              aria-label="Resize sheet. Drag or use left and right arrow keys. Click to toggle size."
              title="Drag to resize · Arrow keys to adjust · Click to toggle size"
              onPointerDown={(event) => {
                if (event.button !== 0 || !ready.current || closing.current) return;
                dragged.current = false;
                resizeStart.current = { x: event.clientX, width: dialog.current!.getBoundingClientRect().width };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const start = resizeStart.current;
                if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const delta = event.clientX - start.x;
                if (Math.abs(delta) > 4) dragged.current = true;
                if (dragged.current) resizeSheet(start.width + (side === "right" ? -delta : delta));
              }}
              onPointerUp={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
              }}
              onLostPointerCapture={() => { resizeStart.current = null; }}
              onPointerCancel={() => { resizeStart.current = null; dragged.current = false; }}
              onClick={() => {
                if (!dragged.current) resizeSheet((dialog.current?.getBoundingClientRect().width ?? 576) > 640 ? 576 : 880);
                dragged.current = false;
              }}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const delta = (event.key === "ArrowRight" ? 32 : -32) * (side === "right" ? -1 : 1);
                resizeSheet((dialog.current?.getBoundingClientRect().width ?? 576) + delta);
              }}
              className={`absolute top-1/2 z-20 flex h-16 w-6 -translate-y-1/2 touch-none select-none [-webkit-user-select:none] cursor-ew-resize items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-ctp-mauve ${side === "left" ? "right-0" : "left-0"}`}
            >
              <span aria-hidden="true" data-slot="sheet-handle" className="h-10 w-1 rounded-full bg-muted-foreground/40" />
            </button>
          )}
          <span className="sr-only" role="status">{sizeMessage}</span>
          <Card
            title=""
            description=""
            className={`relative max-w-none! border-0! ${horizontal ? "min-h-full" : ""}`}
          >
            <m.div
              className="absolute right-3 top-3 z-10"
              initial="hidden"
              animate={textAnimation}
              variants={{
                hidden: { opacity: 0, visibility: "hidden" },
                visible: { opacity: 1, visibility: "visible" },
              }}
              transition={{ duration: reducedMotion ? 0 : 0.15 }}
            >
              <Button
                type="button"
                variant="ghost"
                aria-label="Close sheet"
                onClick={() => void closeSheet()}
                className="size-11 p-0!"
              >
                <X aria-hidden="true" size={24} />
              </Button>
            </m.div>
            {!horizontal && (
              <div
                aria-hidden="true"
                data-slot="sheet-handle"
                className="mx-auto mb-6 h-1 w-10 bg-muted-foreground/40"
              />
            )}
            <m.div
              className="flex flex-1 flex-col"
              initial="hidden"
              animate={textAnimation}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: reducedMotion ? 0 : 0.18 } },
              }}
            >
              <m.div
                className="flex items-start justify-between gap-4 pr-12"
                variants={textVariants}
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
              >
                <h1 id={`${id}-title`} className={"typography-section-title"}>
                  {title}
                </h1>
              </m.div>
              {description && <m.p
                variants={textVariants}
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
                id={`${id}-description`}
                className={`mt-3 typography-body`}
              >
                {description}
              </m.p>}
              {children && (
                <m.div
                  className="mt-3 flex flex-1 flex-col"
                  variants={textVariants}
                  transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
                >
                  {children}
                </m.div>
              )}
            </m.div>
          </Card>
        </m.dialog>
      </div>
    </LazyMotion>
  );
});
