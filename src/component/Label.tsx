const Label = () => {
  return (
    <div className="h-[15%] w-full bg-gray-800 p-4 flex items-center justify-between text-white">
      <div className="flex-1 truncate">
        <h1 className="text-xs font-bold md:text-sm text-zinc-200">
          CODECOBBLE
        </h1>
      </div>

      <div className="ml-2 text-right">
        <p className="text-xs font-bold md:text-sm">Ai-PhotoBooth</p>
        <p className="text-xs font-light md:text-sm">Created by: CodeCobble</p>
      </div>
    </div>
  );
};

export default Label;