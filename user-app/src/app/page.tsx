export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">
          Tailwind is Working ✅
        </h1>
        <p className="text-slate-300">
          Next.js + Tailwind v3 setup verified
        </p>
        <button className="px-6 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-500 transition">
          Continue Build
        </button>
      </div>
    </div>
  );
}
