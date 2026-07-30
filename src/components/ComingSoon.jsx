export default function ComingSoon({ title }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-16 text-center">
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      <p className="text-sm text-gray-400">This page is being built in an upcoming step.</p>
    </div>
  );
}
