export default function TopBar({ name }) {
  return (
    <div className="bg-primary rounded-xl p-6 text-white">
      <h2 className="text-2xl font-semibold">
        Welcome back 👋
      </h2>
      <p className="opacity-90">
        Stay consistent, {name}
      </p>
    </div>
  );
}
