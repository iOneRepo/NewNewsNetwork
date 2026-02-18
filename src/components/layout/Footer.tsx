export function Footer() {
  return (
    <footer className="bg-[#0a0a1a] border-t border-gray-800 py-8 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-700 text-white font-black text-lg px-2 py-0.5">
            NNN
          </div>
          <span className="text-gray-500 text-sm">
            New News Network &copy; {new Date().getFullYear()}
          </span>
        </div>
        <p className="text-gray-600 text-xs text-center">
          A multi-conglomerate psyopnarrative news organization. The facts. Always.
        </p>
        <div className="text-gray-600 text-xs">
          Sources: pump.fun &bull; X/Twitter &bull; 4chan /biz/
        </div>
      </div>
    </footer>
  );
}
