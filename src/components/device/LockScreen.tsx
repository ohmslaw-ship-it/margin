export const SCREEN_TEXT_SHADOW = "0 0 0.5px rgba(17,17,17,0.6)";

export function LockScreen() {
  return (
    <div className="relative flex h-full w-full flex-col items-center text-center text-[#161616]">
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
            textShadow: SCREEN_TEXT_SHADOW,
          }}
        >
          7:12
        </p>
        <p
          className="font-[family-name:var(--font-screen)] font-normal"
          style={{
            marginTop: "3cqw",
            fontSize: "5.2cqw",
            letterSpacing: "0.02em",
            opacity: 0.7,
            textShadow: SCREEN_TEXT_SHADOW,
          }}
        >
          Tuesday, 8 December
        </p>
      </div>

      <p
        className="absolute right-0 left-0 font-[family-name:var(--font-screen)] font-normal"
        style={{
          bottom: "8cqh",
          fontSize: "4.6cqw",
          opacity: 0.75,
          textShadow: SCREEN_TEXT_SHADOW,
        }}
      >
        2 messages · 1 call
      </p>
    </div>
  );
}