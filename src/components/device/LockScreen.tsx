export const SCREEN_TEXT_SHADOW = "0 0 0.5px rgba(17,17,17,0.6)";

export function LockScreen() {
  return (
    <div className="relative h-full w-full text-[#161616]">
      <div
        className="flex items-center justify-between px-[6cqw] py-[5cqw] font-[family-name:var(--font-screen)] font-medium tabular-nums"
        style={{ fontSize: "3.6cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        <span>7:12</span>
        <span>82%</span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p
          className="font-[family-name:var(--font-screen)] font-normal leading-none"
          style={{ fontSize: "22cqw", textShadow: SCREEN_TEXT_SHADOW }}
        >
          7:12
        </p>
        <p
          className="mt-[2cqh] font-[family-name:var(--font-screen)] font-normal"
          style={{ fontSize: "4.6cqw", textShadow: SCREEN_TEXT_SHADOW }}
        >
          Thursday, 10 December
        </p>
      </div>

      <p
        className="absolute right-0 bottom-[8cqh] left-0 text-center font-[family-name:var(--font-screen)] font-normal opacity-70"
        style={{ fontSize: "4cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        Put it down.
      </p>
    </div>
  );
}