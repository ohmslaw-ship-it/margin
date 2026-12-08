export function ScreenPlaceholder() {
  return (
    <div className="relative flex h-full w-full flex-col items-center text-center">
      <div
        className="w-full"
        style={{
          paddingTop: "10cqh",
        }}
      >
        <p
          className="font-[family-name:var(--font-screen)] font-normal"
          style={{
            fontSize: "26cqw",
            lineHeight: 1,
          }}
        >
          7:12
        </p>
        <p
          className="font-[family-name:var(--font-screen)]"
          style={{
            marginTop: "3cqw",
            fontSize: "5.2cqw",
            letterSpacing: "0.02em",
            opacity: 0.7,
          }}
        >
          Tuesday, 8 December
        </p>
      </div>

      <p
        className="absolute left-0 right-0 font-[family-name:var(--font-screen)]"
        style={{
          bottom: "8cqh",
          fontSize: "4.6cqw",
          opacity: 0.75,
        }}
      >
        2 messages · 1 call
      </p>
    </div>
  );
}