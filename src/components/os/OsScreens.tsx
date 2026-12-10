const HOME_ROWS = [
  "Phone",
  "Messages",
  "Maps",
  "Music",
  "Camera",
  "Notes",
  "Alarm",
] as const;

const screenText =
  "font-[family-name:var(--font-screen)] font-medium text-[#111] [text-shadow:0_0_0.5px_rgba(17,17,17,0.6)]";

function StatusBar() {
  return (
    <div
      className={`absolute top-0 right-0 left-0 ${screenText} px-[7cqw] pt-[5cqh] tabular-nums`}
      style={{ fontSize: "4.6cqw" }}
      aria-hidden
    >
      <div className="flex items-center justify-between">
        <span>7:12</span>
        <span className="flex items-center gap-[1.2cqw]">
          82%
          <svg
            className="inline-block h-[3cqw] w-[6cqw] shrink-0"
            viewBox="0 0 24 12"
            aria-hidden
          >
            <rect
              x="0.75"
              y="0.75"
              width="18"
              height="10.5"
              rx="2"
              fill="none"
              stroke="#111"
              strokeWidth="1.5"
            />
            <rect x="2" y="2" width="14.76" height="8" fill="#111" />
            <rect x="20" y="3.5" width="2.5" height="5" rx="0.5" fill="#111" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function HomeScreen() {
  const rowClass = `flex h-[11.5cqh] items-center ${screenText}`;
  const rowStyle = { fontSize: "9.5cqw", lineHeight: 1 };

  return (
    <div
      data-os-screen="home"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <StatusBar />
      <div className="absolute top-[15cqh] right-[7cqw] bottom-0 left-[7cqw]">
        <div className="relative">
          {HOME_ROWS.map((label) => (
            <div
              key={label}
              data-os="home-row"
              className={rowClass}
              style={rowStyle}
            >
              {label}
            </div>
          ))}
          <div
            data-os="home-bar"
            className="pointer-events-none absolute top-0 opacity-0"
            style={{
              left: "-3cqw",
              right: "-3cqw",
              height: "11.5cqh",
              borderRadius: "1.5cqw",
              backgroundColor: "#111",
              overflow: "hidden",
            }}
          >
            <div
              data-os="home-bar-inner"
              className="absolute top-0 right-[3cqw] left-[3cqw]"
            >
              {HOME_ROWS.map((label) => (
                <div
                  key={`inv-${label}`}
                  className={`${rowClass} text-[#f4f3ef] [text-shadow:none]`}
                  style={rowStyle}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessagesScreen() {
  const bubbles: { who: "them" | "me"; text: string }[] = [
    { who: "them", text: "Still on for 7?" },
    { who: "me", text: "Yes. Table by the window." },
    { who: "them", text: "Leaving my phone in my bag." },
    { who: "me", text: "Good. See you there." },
  ];

  return (
    <div
      data-os-screen="messages"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <StatusBar />
      <div className="absolute top-[15cqh] right-[7cqw] bottom-0 left-[7cqw] flex flex-col">
        <div
          className={`border-b border-[#111]/25 pb-[2.5cqh] ${screenText}`}
          style={{ fontSize: "7cqw" }}
        >
          Ana
        </div>
        <div className="mt-[3cqh] flex flex-col gap-[3cqh]">
          {bubbles.map((b) => (
            <div
              key={b.text}
              data-os="msg"
              className={`max-w-[78%] ${screenText} ${
                b.who === "them"
                  ? "self-start border-[1.5px] border-[#111] bg-transparent"
                  : "self-end bg-[#111] text-[#f4f3ef] [text-shadow:none]"
              }`}
              style={{
                fontSize: "5.6cqw",
                lineHeight: 1.3,
                padding: "2.6cqw 3.6cqw",
                borderRadius: "3.4cqw",
              }}
            >
              {b.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MapsScreen() {
  return (
    <div
      data-os-screen="maps"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <StatusBar />
      <div className="absolute top-[15cqh] right-[7cqw] bottom-0 left-[7cqw] flex flex-col">
        <div className="flex gap-[3cqw]">
          <svg
            className="h-[16cqw] w-[16cqw] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <path
              d="M15 6l-6 6 6 6"
              stroke="#111"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 12h10"
              stroke="#111"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className={`${screenText} tabular-nums`}>
              <span data-os="map-dist" style={{ fontSize: "13cqw" }}>
                400
              </span>
              <span style={{ fontSize: "7cqw" }}> m</span>
            </div>
            <p
              className={screenText}
              style={{ fontSize: "5.4cqw", marginTop: "1cqh" }}
            >
              Turn left onto FC Road
            </p>
          </div>
        </div>
        <div className="relative mt-[4cqh] min-h-0 flex-1 pb-[6cqh]">
          <svg
            className="h-full w-full"
            viewBox="0 0 100 120"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden
          >
            <g stroke="#111" strokeOpacity="0.22" strokeWidth="0.8">
              <line x1="0" y1="30" x2="100" y2="30" />
              <line x1="0" y1="60" x2="100" y2="60" />
              <line x1="0" y1="90" x2="100" y2="90" />
              <line x1="20" y1="0" x2="20" y2="120" />
              <line x1="50" y1="0" x2="50" y2="120" />
              <line x1="80" y1="0" x2="80" y2="120" />
              <line x1="0" y1="0" x2="100" y2="120" />
              <line x1="50" y1="60" x2="100" y2="30" />
            </g>
            <path
              data-os="map-route"
              d="M50 112 L50 60 L20 60 L20 28"
              fill="none"
              stroke="#111"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <circle data-os="map-dot" cx="50" cy="112" r="2.2" fill="#111" />
            <circle
              cx="20"
              cy="28"
              r="2.6"
              fill="none"
              stroke="#111"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

function MusicScreen() {
  return (
    <div
      data-os-screen="music"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <StatusBar />
      <div className="absolute top-[15cqh] right-[7cqw] bottom-0 left-[7cqw] flex flex-col">
        <p
          className={`${screenText} opacity-60`}
          style={{ fontSize: "4.6cqw" }}
        >
          Now playing
        </p>
        <h2
          className={`mt-[2cqh] ${screenText}`}
          style={{ fontSize: "9cqw", lineHeight: 1.05 }}
        >
          Clair de Lune
        </h2>
        <p className={`mt-[1.5cqh] ${screenText}`} style={{ fontSize: "5.6cqw" }}>
          Debussy
        </p>
        <div className="mt-[8cqh]">
          <div
            className="h-[1.5px] w-full bg-[#111]/30"
            role="presentation"
          >
            <div
              data-os="music-fill"
              className="h-[1.5cqw] w-full origin-left bg-[#111]"
              style={{ transform: "scaleX(0.24)" }}
            />
          </div>
          <div
            className={`mt-[2cqh] flex justify-between ${screenText} tabular-nums`}
            style={{ fontSize: "4.6cqw" }}
          >
            <span data-os="music-time">1:12</span>
            <span>5:04</span>
          </div>
        </div>
        <div
          className={`absolute right-0 bottom-[9cqh] left-0 flex justify-between ${screenText}`}
          style={{ fontSize: "5.6cqw" }}
        >
          <span>Prev</span>
          <span className="rounded-[2cqw] border-[1.5px] border-[#111] px-[4cqw] py-[1.5cqh]">
            Pause
          </span>
          <span>Next</span>
        </div>
      </div>
    </div>
  );
}

export function OsScreens() {
  return (
    <div className="relative h-full w-full">
      <HomeScreen />
      <MessagesScreen />
      <MapsScreen />
      <MusicScreen />
      <div
        data-os="flash-ink"
        className="pointer-events-none absolute inset-0 z-10 opacity-0"
        style={{ backgroundColor: "#161616" }}
        aria-hidden
      />
      <div
        data-os="flash-paper"
        className="pointer-events-none absolute inset-0 z-10 opacity-0"
        style={{ backgroundColor: "#e9e7e1" }}
        aria-hidden
      />
    </div>
  );
}