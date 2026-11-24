import { memo, useEffect, useMemo, useRef } from "react";
import { props as availableProps, frames } from "../constant/propsAndFrames";
import type { FrameItem, PropItem as CatalogPropItem } from "../constant/propsAndFrames";
import { IoCheckmarkCircle } from "react-icons/io5";
import Sheet from "./Sheet";

function enableDragScroll(el: HTMLElement) {
  let pos = { top: 0, y: 0 };
  let isDragging = false;

  const mouseDown = (e: MouseEvent) => {
    isDragging = true;
    pos = { top: el.scrollTop, y: e.clientY };
    document.addEventListener("mousemove", mouseMove);
    document.addEventListener("mouseup", mouseUp);
  };

  const mouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const dy = e.clientY - pos.y;
    el.scrollTop = pos.top - dy;
  };

  const mouseUp = () => {
    isDragging = false;
    el.style.cursor = "none";
    document.removeEventListener("mousemove", mouseMove);
    document.removeEventListener("mouseup", mouseUp);
  };

  el.addEventListener("mousedown", mouseDown);
}

type PickerPropItemProps = {
  prop: CatalogPropItem;
  isSelected?: boolean;
  onToggleProp: (prop: CatalogPropItem) => void;
  index?: number;
};

const PropItem = memo(function PropItem({
  prop,
  isSelected,
  onToggleProp,
}: PickerPropItemProps) {
  return (
    <button
      key={prop.id}
      onClick={() => onToggleProp(prop)}
      className={`relative flex flex-col items-center p-3 rounded-xl  ${
        isSelected
          ? "bg-gradient-to-br from-[#FF5900]/10 to-[#ff8c4d]/10 border-2 border-[#FF5900] shadow-md"
          : "bg-white border-2 border-gray-200 hover:border-[#FF5900]/50 hover:shadow-md"
      }`}
    >
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-[#FF5900] to-[#ff8c4d] rounded-full flex items-center justify-center shadow-lg z-10">
          <IoCheckmarkCircle className="text-sm text-white" />
        </div>
      )}
      <img
        src={prop.urlSmall}
        alt={prop.name}
        className="object-contain mb-2 w-full h-20 md:h-24"
      />
      <span
        className={`text-xs text-center font-krylon ${
          isSelected ? "text-[#FF5900] font-semibold" : "text-gray-700"
        }`}
      >
        {prop.name}
      </span>
    </button>
  );
});

type FramePickerItemProps = {
  frame: FrameItem;
  isSelected?: boolean;
  onApplyFrame: (frame: FrameItem) => void;
  onRemoveFrame: () => void;
  index?: number;
};

const FrameItem = memo(function FrameItem({
  frame,
  isSelected,
  onApplyFrame,
  onRemoveFrame,
}: FramePickerItemProps) {
  return (
    <button
      key={frame.id}
      onClick={() => (isSelected ? onRemoveFrame() : onApplyFrame(frame))}
      className={`relative flex flex-col items-center p-2 rounded-xl  ${
        isSelected
          ? "bg-gradient-to-br from-[#FF5900]/10 to-[#ff8c4d]/10 border-2 border-[#FF5900] shadow-lg"
          : "bg-white border-2 border-gray-200 hover:border-[#FF5900]/50 hover:shadow-md"
      }`}
    >
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 md:w-7 md:h-7 bg-gradient-to-br from-[#FF5900] to-[#ff8c4d] rounded-full flex items-center justify-center shadow-lg z-10">
          <IoCheckmarkCircle className="text-xs text-white md:text-base" />
        </div>
      )}
      <img
        src={frame.urlSmall}
        alt={frame.name}
        className="object-contain mb-2 w-full h-24 rounded-lg md:h-32"
      />
      <span
        className={`text-xs md:text-sm text-center font-krylon ${
          isSelected ? "text-[#FF5900] font-semibold" : "text-gray-700"
        }`}
      >
        {frame.name}
      </span>
    </button>
  );
});

type PropsFramesBottomSheetProps = {
  isOpen?: boolean;
  capturedImage?: string | null;
  activeTab: string;
  selectedFrame?: FrameItem | null;
  onClose: () => void;
  onTabChange: (tab: string) => void;
  onToggleProp: (prop: CatalogPropItem) => void;
  onApplyFrame: (frame: FrameItem) => void;
  onRemoveFrame: () => void;
  isPropSelected: (prop: CatalogPropItem) => boolean;
};

const PropsFramesBottomSheet = memo(function PropsFramesBottomSheet({
  isOpen,
  capturedImage,
  activeTab,
  selectedFrame,
  onClose,
  onTabChange,
  onToggleProp,
  onApplyFrame,
  onRemoveFrame,
  isPropSelected,
}: PropsFramesBottomSheetProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) enableDragScroll(scrollRef.current);
  }, [activeTab]);

  const propsList = useMemo(
    () =>
      availableProps.map((prop, index) => (
        <PropItem
          key={prop.id}
          prop={prop}
          index={index}
          isSelected={isPropSelected(prop)}
          onToggleProp={onToggleProp}
        />
      )),
    [isPropSelected, onToggleProp],
  );

  const framesList = useMemo(
    () =>
      frames.map((frame, index) => (
        <FrameItem
          key={frame.id}
          frame={frame}
          index={index}
          isSelected={selectedFrame?.id === frame.id}
          onApplyFrame={onApplyFrame}
          onRemoveFrame={onRemoveFrame}
        />
      )),
    [selectedFrame, onApplyFrame, onRemoveFrame],
  );

  return (
    <Sheet
      side="top"
      isOpen={Boolean(isOpen && capturedImage)}
      onClose={onClose}
      activeTab={activeTab}
      onTabChange={onTabChange}
    >
      <div className="flex gap-2 p-1 mb-4 bg-gray-100 rounded-2xl">
        <button
          onClick={() => onTabChange("frames")}
          className={`flex-1 py-3 px-4 rounded-xl  ${
            activeTab === "frames" ? "bg-[#FF5900] text-white" : "bg-gray-200"
          }`}
        >
          Frames
        </button>
        <button
          onClick={() => onTabChange("props")}
          className={`flex-1 py-3 px-4 rounded-xl  ${
            activeTab === "props" ? "bg-[#FF5900] text-white" : "bg-gray-200"
          }`}
        >
          Props
        </button>
      </div>

      <div className="flex-1 px-2">
        {activeTab === "frames" && (
          <div className="grid grid-cols-3 gap-4 p-2">{framesList}</div>
        )}
        {activeTab === "props" && (
          <div
            ref={scrollRef}
            className="h-[720px] overflow-y-auto bg-white rounded-xl p-2 hide-scrollbar"
            style={{ cursor: "none", WebkitOverflowScrolling: "touch" }}
          >
            <div className="grid grid-cols-3 gap-10">{propsList}</div>
          </div>
        )}
      </div>
    </Sheet>
  );
});

export default PropsFramesBottomSheet;