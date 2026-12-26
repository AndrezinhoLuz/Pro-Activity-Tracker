import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity as ActivityIcon,
  Bug,
  CalendarDays,
  Check,
  ChevronDown,
  ImageOff,
  Sprout,
  CircleHelp,
  Clock3,
  Compass,
  Download,
  FileUp,
  FlaskConical,
  GripVertical,
  LayoutDashboard,
  Layers,
  MapPin,
  Minus,
  Newspaper,
  Pencil,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  Shovel,
  Sparkles,
  Undo2,
  X,
  Trash2,
} from "lucide-react";
import bossData from "./data/bossData.json";
import bossPokemonTiers from "./data/bossPokemonTiers.json";
import {
  bossStrategies,
  defaultBannetBossStrategy,
  defaultBossStrategy,
} from "./data/bossStrategies";
import {
  bugContestTiers,
  bugRewards,
  celadonQuantities,
  celadonRewards,
  diggingMembersOnly,
  drops,
  excavationItemPoints,
  excavationSites,
  newsRewards,
  pokestopItemQuantities,
  pokestopItems,
} from "./data/dropData";
import { activities, navigationDevicesWiki, wiki } from "./data/gameData";
import newPhotoAssets from "./data/newPhotoAssets.json";
import {
  celadonSpecies,
  newsCommonSpecies,
  newsRareSpecies,
} from "./data/speciesData";
import {
  normalizeSidebarDailies,
  setSidebarDailyVisibility,
} from "./data/sidebarVisibility";
import packageInfo from "../package.json";
import type {
  Activity,
  BossTier,
  Kind,
  Progress,
  Settings,
  XmasDailyProgress,
} from "./types";
type CustomGroup = NonNullable<Settings["customGroups"]>[number];
const kinds: Kind[] = [
  "digging",
  "excavation",
  "pokestops",
  "mushrooms",
  "bug",
  "celadon",
  "news",
  "loveisland",
  "boss",
];
const kindEntryKey = (kind: Kind) => `kind:${kind}`;
const groupEntryKey = (id: string) => `group:${id}`;
function normalizeCustomGroups(saved: unknown): CustomGroup[] {
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(
      (group: any) =>
        group &&
        typeof group.id === "string" &&
        typeof group.name === "string" &&
        Array.isArray(group.kinds),
    )
    .map((group: any) => ({
      ...group,
      kinds: [...new Set<Kind>(
        group.kinds.filter((kind: unknown): kind is Kind =>
          kinds.includes(kind as Kind),
        ),
      )],
    }));
}
function normalizeSidebarOrder(saved: unknown, groups: CustomGroup[]) {
  const keys = [
    ...kinds.map(kindEntryKey),
    "xmas",
    ...groups.map((group) => groupEntryKey(group.id)),
  ];
  const normalized = Array.isArray(saved)
    ? saved
        .map((key: unknown) =>
          typeof key === "string" && kinds.includes(key as Kind)
            ? kindEntryKey(key as Kind)
            : key,
        )
        .filter((key: unknown): key is string =>
          typeof key === "string" && keys.includes(key),
        )
    : [];
  return [...new Set(normalized), ...keys.filter((key) => !normalized.includes(key))];
}
const labels: Record<string, string> = {
  dashboard: "Dashboard",
  digging: "Digging",
  excavation: "Excavation",
  pokestops: "Pokéstops",
  mushrooms: "Mushrooms",
  bug: "Bug Contest",
  celadon: "Celadon Daily",
  news: "News Press",
  loveisland: "Love Island",
  boss: "Boss",
  xmas: "Xmas Daily",
  settings: "Settings",
};
const icons: Record<string, any> = {
  dashboard: LayoutDashboard,
  digging: Shovel,
  excavation: FlaskConical,
  pokestops: MapPin,
  mushrooms: Sprout,
  bug: Bug,
  celadon: CalendarDays,
  news: Newspaper,
  loveisland: Sparkles,
  boss: ActivityIcon,
  xmas: Sparkles,
  settings: SettingsIcon,
};
const bossTierNames: Record<BossTier, string[]> = {
  All: [
    "Urahara",
    "Guardian Entei",
    "Shary & Shaui",
    "Professor Oak",
    "Koichi",
    "George",
    "Shamac",
    "Lance",
    "BattleBot",
    "Terminator",
    "Gamers Pewdie And Diepy",
    "Bruno",
    "Tigerous",
    "Steven",
    "Professor Birch",
    "Medusa & Eldir",
    "Spectify",
    "Logan",
    "Saphirr",
    "Link",
    "Chuck",
    "Brock",
    "Officer Jenny",
    "Klohver",
    "Erika",
    "Jessie & James",
    "Naero",
    "Neroli",
    "Prof. Elm",
    "Guardian Suicune",
    "Misty",
    "Morty",
    "Lt. Surge",
    "Toothless",
    "Guardian Raikou",
    "Gingery Jones",
    "Naruto Fanboy",
    "Letrix",
    "Maribela",
    "Ash Westbrook",
    "Xylos",
    "The Pumpkin King",
    "Cie",
    "PreHax",
    "Lorelei",
    "Sage",
    "Bugsy",
    "Thor",
    "Professor Rowan",
  ],
  tier1: [
    "Urahara",
    "Guardian Entei",
    "Shary & Shaui",
    "Professor Oak",
    "Koichi",
    "George",
    "Shamac",
    "Lance",
    "BattleBot",
    "Terminator",
    "Gamers Pewdie And Diepy",
    "Bruno",
    "Tigerous",
    "Steven",
    "Professor Birch",
    "Medusa & Eldir",
    "Spectify",
    "Logan",
    "Saphirr",
    "Link",
  ],
  tier2: [
    "Chuck",
    "Brock",
    "Officer Jenny",
    "Klohver",
    "Erika",
    "Jessie & James",
    "Naero",
    "Neroli",
    "Prof. Elm",
    "Guardian Suicune",
    "Misty",
    "Morty",
    "Lt. Surge",
    "Toothless",
    "Guardian Raikou",
    "Gingery Jones",
    "Naruto Fanboy",
    "Letrix",
    "Maribela",
    "Ash Westbrook",
  ],
  tier3: [
    "Xylos",
    "The Pumpkin King",
    "Cie",
    "PreHax",
    "Lorelei",
    "Sage",
    "Bugsy",
    "Thor",
    "Professor Rowan",
  ],
};
const bossTierOptions = [
  { value: "All", label: "All bosses" },
  { value: "tier1", label: "Tier 1 · Best 20" },
  { value: "tier2", label: "Tier 2 · Next 20" },
  { value: "tier3", label: "Tier 3 · Remaining 9" },
];
type PhotoAssets = {
  items: Record<string, string>;
  pokemon: Record<string, string>;
  tmTypes: Record<string, string>;
  tmIcons: Record<string, string>;
  bosses: Record<string, string>;
  missingItems: string[];
  missingPokemon: string[];
  missingBosses: string[];
};
const photoAssets = newPhotoAssets as PhotoAssets;
const documentedBossPokemonTiers = bossPokemonTiers as Record<
  string,
  Record<string, number | string>
>;
const normalizePhotoName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const tmNumberByMove = new Map<string, string>([
  ["dragonclaw", "02"],
  ["shadowball", "30"],
  ["facade", "42"],
  ["thief", "46"],
  ["shadowclaw", "65"],
  ["psyshock", "03"],
]);
for (const name of [
  ...bossData.flatMap((boss) =>
    boss.difficulties.flatMap((difficulty) =>
      difficulty.items.map((item) => item.name),
    ),
  ),
  ...pokestopItems,
]) {
  const match = name.match(/^TM\s*(?:[-#:]\s*)?(\d+)\s*[-:]?\s*(.+)$/i);
  if (match)
    tmNumberByMove.set(
      normalizePhotoName(match[2].replace(/\s*\([^)]*\)\s*$/, "")),
      match[1],
    );
}
function formatTmName(name: string) {
  const numbered = name.match(/^TM\s*(?:[-#:]\s*)?(\d+)\s*[-:]?\s*(.+)$/i);
  if (numbered) return `TM${numbered[1]} - ${numbered[2]}`;
  const unnumbered = name.match(/^TM\s*:\s*(.+)$/i);
  if (!unnumbered) return name;
  const move = unnumbered[1].trim(),
    number = tmNumberByMove.get(
      normalizePhotoName(move.replace(/\s*\([^)]*\)\s*$/, "")),
    );
  return number ? `TM${number} - ${move}` : name;
}
const utcWeekKey = (time: number) => {
  const date = new Date(time);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
};
const defaults: Settings = {
  dailyReset: "00:00",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  clock24: false,
  theme: "dark",
  accent: "#63ddb0",
  notifications: {
    digging: true,
    excavation: true,
    pokestops: true,
    mushrooms: true,
    bug: true,
    celadon: true,
    news: true,
    loveisland: true,
    boss: true,
  },
  startWithWindows: false,
  showAvailabilityIndicator: true,
  xmasDailyVisible: true,
  sidebarDailies: {
    digging: true,
    excavation: true,
    pokestops: true,
    mushrooms: true,
    bug: true,
    celadon: true,
    news: true,
    loveisland: true,
    boss: true,
  },
  sidebarOrder: [...kinds.map(kindEntryKey), "xmas"],
  customGroups: [],
  shortcut: "",
  updateFeedUrl: "",
  backgroundImage: "",
  xmasSeasonStart: "12-01",
  xmasSeasonEnd: "01-31",
  mini: {
    width: 420,
    height: 460,
    x: 40,
    y: 40,
    selectedActivity: "",
    selectedRegion: "All regions",
    alwaysOnTop: true,
  },
};
const blankXmasDaily: XmasDailyProgress = {
  chrisWins: 0,
  chrisRewardStage: 1,
  undergroundAttempts: [],
  hunt: {
    found: [],
  },
  guardianKaguyaDefeated: false,
};
const blank: Progress = {
  records: {},
  excavationLog: [],
  bugLog: [],
  celadonTask: "",
  celadonStreak: 0,
  celadonDay: 1,
  newsTask: "",
  newsStreak: 0,
  newsDay: 1,
  weeklyBosses: { week: utcWeekKey(Date.now()), defeated: [] },
  xmasDaily: blankXmasDaily,
  settings: defaults,
};
const migratedRecordIds: Record<string, string> = {
  "dig-mt-moon-b2f": "dig-mt-moon-1f",
  "dig-rock-tunnel-b1f": "dig-rock-tunnel-1f",
  "dig-slowpoke-well-l1": "dig-slowpoke-well-1f",
  "stop-diglett-s-cave-entrance-2": "stop-diglett-s-cave-entrance-route-11",
};
const nextCycleDay = (day: number) => (day % 7) + 1;
const previousCycleDay = (day: number) => ((day + 5) % 7) + 1;
const xmasSpecies = ["Eevee", "Litwick", "Pikachu", "Riolu"] as const;
const xmasClues = [
  ["An Area with 3 Long Bridges", "Evergreen Valley"],
  ["An Area with a Bridge and a Hole with a Ladder", "Crystal Cave"],
  ["An Area that is cold with A Waterfall you can swim at", "Frozen Path"],
  ["An Area Around Houses and Shops", "Evergreen Village"],
  ["An Area with a Boat and People coming and going", "Evergreen Shore"],
] as const;
const xmasLocationDetails: Record<
  string,
  { description: string; image: string }[]
> = {
  "Evergreen Village": [
    { description: "Very top left corner of the village.", image: "village-01.png" },
    { description: "The one with Sealeo on a waterfall (above the Evergreen Island Crystal Cave entrance/Digway).", image: "village-02.png" },
    { description: "Near, right side, or east of Christmas Chris's house.", image: "village-03.png" },
    { description: "In front of the Evergreen Island Frozen Cave entrance.", image: "village-04.png" },
  ],
  "Crystal Cave": [
    { description: "Middle of the cave, near the left-side bridge.", image: "crystal-cave-01.png" },
    { description: "Near the Evergreen Island Underground entrance.", image: "crystal-cave-02.png" },
  ],
  "Frozen Cave": [
    { description: "In front of Gingery Jones.", image: "frozen-cave-01.png" },
    { description: "On the right path, by the giant icicle on the left.", image: "frozen-cave-02.png" },
    { description: "From the entrance, take the left path and go behind the giant icicle.", image: "frozen-cave-03.png" },
    { description: "Behind the waterfall, in front of the Frozen Cave excavation entrance (second entrance).", image: "frozen-cave-04.png" },
  ],
  "Frozen Path": [
    { description: "Behind the first giant icicle of Frozen Path.", image: "frozen-path-01.png" },
    { description: "By the last giant icicle of Frozen Path, behind the Evergreen Island Frozen Cave excavation entrance (second entrance).", image: "frozen-path-02.png" },
  ],
  "Evergreen Valley": [
    { description: "North/up, in the middle of the valley.", image: "valley-01.png" },
    { description: "In front of the Evergreen Island Frozen Path entrance.", image: "valley-02.png" },
    { description: "Below the bridge to the Evergreen Island Frozen Path entrance.", image: "valley-03.png" },
  ],
  "Evergreen Shore": [
    { description: "Behind either the first tree on the left or the tree on the right.", image: "shore-01.png" },
  ],
};
const xmasGuideRows = [
  ...xmasClues.map(([clue, area]) => ({
    clue,
    area,
    locations: xmasLocationDetails[area] ?? [],
  })),
  {
    clue: "Additional area",
    area: "Evergreen Island Frozen Cave",
    locations: xmasLocationDetails["Frozen Cave"],
  },
];
const christmasChrisRewards = [
  "Rare Candy x1-3",
  "Revival Herb x10",
  "Green Candycane x15",
  "Sitrus Berry x30",
  "Power Herb x10",
  "Mental Herb x10",
  "Lum Berry x30",
  "Red Candycane x15",
  "Pokeball x50",
  "PP Up x15",
  "Air Balloon x10",
  "Ultra Ball x30",
  "Passho Berry x20",
  "Super Repel x40",
  "Focus Sash x30",
  "Ice Stone x1",
  "Max Repel x30",
  "Mini MS Medalion x1",
  "Master Ball x1",
  "Shuca Berry x20",
  "Yache Berry x20",
  "Safari-Pass x1",
  "Nature Reroll Ticket x1",
  "Angel Halo Ring x1",
] as const;
const validMonthDay = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{2}-\d{2}$/.test(value)) return false;
  const [month, day] = value.split("-").map(Number);
  const maxDay = new Date(Date.UTC(2000, month, 0)).getUTCDate();
  return month >= 1 && month <= 12 && day >= 1 && day <= maxDay;
};
function isXmasSeason(now: number, start: string, end: string) {
  if (!validMonthDay(start) || !validMonthDay(end)) return false;
  const current = (new Date(now).getMonth() + 1) * 100 + new Date(now).getDate();
  const startValue = Number(start.replace("-", ""));
  const endValue = Number(end.replace("-", ""));
  return startValue <= endValue
    ? current >= startValue && current <= endValue
    : current >= startValue || current <= endValue;
}
function currentDailyResetStart(now: number, time: string) {
  if (!/^\d{2}:\d{2}$/.test(time)) return new Date(now).setHours(0, 0, 0, 0);
  const [hours, minutes] = time.split(":").map(Number);
  const start = new Date(now);
  start.setHours(hours, minutes, 0, 0);
  if (start.getTime() > now) start.setDate(start.getDate() - 1);
  return start.getTime();
}
function normalizeXmasDaily(saved: unknown): XmasDailyProgress {
  if (!saved || typeof saved !== "object")
    return {
      ...blankXmasDaily,
      undergroundAttempts: [],
      hunt: {
        ...blankXmasDaily.hunt,
        found: [],
      },
    };
  const value = saved as Partial<XmasDailyProgress>;
  const chrisWins =
    Number.isInteger(value.chrisWins) && Number(value.chrisWins) >= 0
      ? Number(value.chrisWins)
      : 0;
  const attempts = Array.isArray(value.undergroundAttempts)
    ? value.undergroundAttempts
        .filter(
          (attempt) =>
          !!attempt &&
          typeof attempt.id === "string" &&
          Number.isFinite(attempt.at) &&
          Number.isInteger(attempt.wins) &&
          attempt.wins >= 0 &&
          attempt.wins <= 10,
        )
        .map(({ id, at, wins }) => ({ id, at, wins }))
    : [];
  const hunt = value.hunt && typeof value.hunt === "object" ? value.hunt : blankXmasDaily.hunt;
  const chrisRewardStage =
    Number.isInteger(value.chrisRewardStage) &&
    Number(value.chrisRewardStage) >= 1 &&
    Number(value.chrisRewardStage) <= christmasChrisRewards.length + 1
      ? Number(value.chrisRewardStage)
      : Math.min(chrisWins + 1, christmasChrisRewards.length + 1);
  return {
    ...blankXmasDaily,
    chrisDoneAt: Number.isFinite(value.chrisDoneAt) ? value.chrisDoneAt : undefined,
    chrisWins,
    chrisRewardStage,
    chrisLastRewardStage:
      Number.isInteger(value.chrisLastRewardStage) &&
      Number(value.chrisLastRewardStage) >= 1 &&
      Number(value.chrisLastRewardStage) <= christmasChrisRewards.length + 1
        ? Number(value.chrisLastRewardStage)
        : undefined,
    undergroundAttempts: attempts,
    hunt: {
      challengeId: typeof hunt.challengeId === "string" ? hunt.challengeId : undefined,
      acceptedAt: Number.isFinite(hunt.acceptedAt) ? hunt.acceptedAt : undefined,
      found: Array.isArray(hunt.found)
        ? [...new Set(hunt.found.filter((name): name is string =>
            xmasSpecies.includes(name as (typeof xmasSpecies)[number]),
          ))]
        : [],
    },
    shieonDoneAt: Number.isFinite(value.shieonDoneAt) ? value.shieonDoneAt : undefined,
    guardianKaguyaDefeated: value.guardianKaguyaDefeated === true,
  };
}
function moveBeforeOrAfter<T>(
  items: T[],
  dragged: T,
  target: T,
  after: boolean,
) {
  const from = items.indexOf(dragged);
  if (from < 0 || dragged === target) return items;
  const next = items.filter((_, index) => index !== from);
  const targetIndex = next.indexOf(target);
  if (targetIndex < 0) return items;
  next.splice(targetIndex + Number(after), 0, dragged);
  return next;
}
function mergeProgress(p: any): Progress {
  const records = { ...(p.records || {}) };
  for (const [id, record] of Object.entries(records)) {
    if (record && typeof record === "object") {
      const cleanRecord = { ...(record as Record<string, unknown>) };
      delete cleanRecord.note;
      records[id] = cleanRecord;
    }
  }
  for (const [oldId, newId] of Object.entries(migratedRecordIds)) {
    const oldDoneAt = records[oldId]?.doneAt;
    if (oldDoneAt)
      records[newId] = {
        ...records[newId],
        doneAt: Math.max(records[newId]?.doneAt || 0, oldDoneAt),
      };
  }
  for (const [oldPrefix, groupId] of [
    ["loveisland-crystal-", "loveisland-crystals"],
    ["loveisland-stump-", "loveisland-berries"],
  ]) {
    const oldTimes = (
      Object.entries(records) as [string, { doneAt?: number }][]
    )
      .filter(
        ([id, record]) =>
          id.startsWith(oldPrefix) && Number.isFinite(record?.doneAt),
      )
      .map(([, record]) => record.doneAt as number);
    if (oldTimes.length) {
      records[groupId] = {
        ...records[groupId],
        doneAt: Math.max(records[groupId]?.doneAt || 0, ...oldTimes),
      };
    }
  }
  const celadonStreak = p.celadonStreak ?? blank.celadonStreak,
    newsStreak = p.newsStreak ?? blank.newsStreak;
  const validDay = (day: unknown, fallback: number) =>
    Number.isInteger(day) && Number(day) >= 1 && Number(day) <= 7
      ? Number(day)
      : fallback;
  const week = utcWeekKey(Date.now()),
    savedBosses =
      p.weeklyBosses?.week === week && Array.isArray(p.weeklyBosses.defeated)
        ? p.weeklyBosses.defeated.filter(
            (id: unknown): id is string =>
              typeof id === "string" &&
              activities.some((a) => a.id === id && a.kind === "boss"),
          )
        : [],
    selectedBossTier = Object.prototype.hasOwnProperty.call(
      bossTierNames,
      p.settings?.mini?.selectedBossTier,
    )
      ? (p.settings.mini.selectedBossTier as BossTier)
      : undefined;
  const customGroups = normalizeCustomGroups(p.settings?.customGroups);
  const sidebarOrder = normalizeSidebarOrder(
    p.settings?.sidebarOrder,
    customGroups,
  );
  return {
    ...blank,
    ...p,
    celadonStreak,
    celadonDay: validDay(p.celadonDay, (celadonStreak % 7) + 1),
    newsStreak,
    newsDay: validDay(p.newsDay, (newsStreak % 7) + 1),
    weeklyBosses: {
      week,
      defeated: [...new Set<string>(savedBosses)].slice(0, 20),
    },
    records,
    settings: {
      ...defaults,
      ...p.settings,
      sidebarDailies: normalizeSidebarDailies(
        kinds,
        p.settings?.sidebarDailies,
      ),
      sidebarOrder,
      customGroups,
      xmasSeasonStart: validMonthDay(p.settings?.xmasSeasonStart)
        ? p.settings.xmasSeasonStart
        : defaults.xmasSeasonStart,
      xmasSeasonEnd: validMonthDay(p.settings?.xmasSeasonEnd)
        ? p.settings.xmasSeasonEnd
        : defaults.xmasSeasonEnd,
      notifications: {
        ...defaults.notifications,
        ...p.settings?.notifications,
      },
      mini: { ...defaults.mini, ...p.settings?.mini, selectedBossTier },
    },
    xmasDaily: normalizeXmasDaily(p.xmasDaily),
  };
}
function countdown(ms: number) {
  if (ms <= 0) return "Available";
  let s = Math.floor(ms / 1000),
    d = Math.floor(s / 86400);
  s %= 86400;
  const h = Math.floor(s / 3600);
  s %= 3600;
  const m = Math.floor(s / 60);
  return d ? `${d}d ${h}h ${m}m` : h ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
}
function untilWeeklyBossReset(current: number) {
  const next = new Date(current);
  next.setUTCHours(0, 0, 0, 0);
  let days = (8 - next.getUTCDay()) % 7;
  if (days === 0) days = 7;
  next.setUTCDate(next.getUTCDate() + days);
  return next.getTime() - current;
}
function untilReset(time: string) {
  if (!/^\d\d:\d\d$/.test(time)) return null;
  const now = new Date(),
    [h, m] = time.split(":").map(Number),
    next = new Date(now);
  next.setHours(h, m, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
}
function untilUtcReset(current: number) {
  const next = new Date(current);
  next.setUTCHours(24, 0, 0, 0);
  return next.getTime() - current;
}

function Stat({ label, value, color, icon }: any) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${color}`}>
          {React.cloneElement(icon, { size: 16 })}
        </span>
      </div>
      <strong>{value}</strong>
      <small>across all activities</small>
    </div>
  );
}
function WeeklyBossTracker({
  count,
  now,
  compact = false,
}: {
  count: number;
  now: number;
  compact?: boolean;
}) {
  return (
    <section
      className={`weekly-boss-tracker${compact ? " compact" : ""}`}
      aria-label="Weekly boss progress"
    >
      <div className="weekly-boss-icon">
        <ActivityIcon size={18} />
      </div>
      <div className="weekly-boss-copy">
        <div>
          <span>WEEKLY BOSS LIMIT</span>
          <strong>{count}/20 Bosses</strong>
        </div>
        <div
          className="weekly-boss-meter"
          role="progressbar"
          aria-label="Bosses defeated this week"
          aria-valuemin={0}
          aria-valuemax={20}
          aria-valuenow={count}
        >
          <span style={{ width: `${Math.min(100, (count / 20) * 100)}%` }} />
        </div>
        <small>Resets in {countdown(untilWeeklyBossReset(now))}</small>
      </div>
    </section>
  );
}
function XmasTaskCard({
  title,
  portrait,
  region,
  location,
  reward,
  state,
  timerLabel,
  timer,
  sideNote,
  actionLabel,
  actionMarked = false,
  actionDisabled = false,
  onAction,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  portrait?: string;
  region: string;
  location: string;
  reward: React.ReactNode;
  state: "available" | "cooldown" | "unknown";
  timerLabel: string;
  timer: string;
  sideNote?: string;
  actionLabel?: string;
  actionMarked?: boolean;
  actionDisabled?: boolean;
  onAction?: () => void;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <article className={`card xmas-task-card${expanded ? " group-card-expanded" : ""}`}>
      <div className="card-main">
        <span className={`status-dot ${state}`} />
        <div className="card-text">
          <div className="card-title">
            {portrait && (
              <img
                className="boss-portrait xmas-chris-portrait"
                src={portrait}
                alt={title}
                loading="lazy"
              />
            )}
            <strong className="xmas-task-title">{title}</strong>
            {state !== "available" && (
              <span className={`pill ${state}`}>
                {state === "cooldown" ? "COOLDOWN" : "LOCKED"}
              </span>
            )}
            <button
              type="button"
              className="group-card-expand"
              aria-expanded={expanded}
              aria-label={expanded ? `Hide ${title} details` : `Show ${title} details`}
              title={expanded ? "Hide details" : "Show details"}
              onClick={onToggle}
            >
              {expanded ? "−" : "+"}
            </button>
          </div>
          <div className="location">
            <MapPin size={13} />
            {region}
            <span>·</span>
            {location}
          </div>
          <div className="reward">
            <span>REWARD</span>
            {reward}
          </div>
        </div>
        <div className="card-side">
          <div className="timer-label">{timerLabel}</div>
          <div className={`timer ${state}`}>{timer}</div>
          {sideNote && <small>{sideNote}</small>}
          {actionLabel && (
            <button
              type="button"
              className={`done-btn${actionMarked ? " undo-btn" : ""}`}
              disabled={actionDisabled}
              onClick={onAction}
            >
              {actionMarked ? <Undo2 size={15} /> : <Check size={15} />}
              {actionLabel}
            </button>
          )}
        </div>
      </div>
      {expanded && (
        <div className="group-card-expanded-details xmas-task-details">
          {children}
        </div>
      )}
    </article>
  );
}
function XmasDailyPanel({
  value,
  now,
  dailyReset,
  pageLayout = false,
  onChange,
}: {
  value: XmasDailyProgress;
  now: number;
  dailyReset: string;
  pageLayout?: boolean;
  onChange: (value: XmasDailyProgress) => void;
}) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [pageSearch, setPageSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [battleWins, setBattleWins] = useState(10);
  const toggleExpandedTask = (task: string) =>
    setExpandedTasks((current) => {
      const next = new Set(current);
      if (next.has(task)) next.delete(task);
      else next.add(task);
      return next;
    });
  const resetAt = currentDailyResetStart(now, dailyReset);
  const attemptsToday = value.undergroundAttempts.filter(
    (attempt) => attempt.at >= resetAt && attempt.at <= now,
  );
  const chrisRemaining = value.chrisDoneAt
    ? Math.max(0, 23 * 3600000 - (now - value.chrisDoneAt))
    : 0;
  const shieonRemaining = value.shieonDoneAt
    ? Math.max(0, 3 * 86400000 - (now - value.shieonDoneAt))
    : 0;
  const huntRemaining = value.hunt.acceptedAt
    ? Math.max(0, 12 * 3600000 - (now - value.hunt.acceptedAt))
    : 0;
  const huntActive = !!value.hunt.acceptedAt && huntRemaining > 0;
  const completedCount =
    Number(chrisRemaining > 0) +
    Number(attemptsToday.length >= 3) +
    Number(value.hunt.found.length === xmasSpecies.length) +
    Number(shieonRemaining > 0);
  const availableCount =
    Number(chrisRemaining === 0) +
    Number(attemptsToday.length < 3) +
    Number(!value.hunt.acceptedAt || huntRemaining === 0 || huntActive) +
    Number(shieonRemaining === 0);
  const update = (changes: Partial<XmasDailyProgress>) =>
    onChange({ ...value, ...changes });
  const startHunt = () =>
    update({
      hunt: {
        challengeId: crypto.randomUUID(),
        acceptedAt: now,
        found: [],
      },
    });
  const toggleFound = (name: string, found: boolean) => {
    if (!huntActive || (found && value.hunt.found.includes(name))) return;
    update({
      hunt: {
        ...value.hunt,
        found: found
          ? [...value.hunt.found, name]
          : value.hunt.found.filter((item) => item !== name),
      },
    });
  };
  const shownChrisReward =
    christmasChrisRewards[value.chrisRewardStage - 1];
  const pageTasks = [
    {
      name: "Christmas Chris",
      region: "Evergreen Island Village",
      location: "Hideout opposite Evergreen Island Shore",
      reward: `Christmas Tokens money Delibird ${shownChrisReward ?? ""}`,
      available: chrisRemaining === 0,
    },
    {
      name: "Battle Underground",
      region: "Evergreen Island Crystal Cave",
      location: "Underground Battle Porter",
      reward: "Christmas Tokens trainers",
      available: attemptsToday.length < 3,
    },
    {
      name: "Pokémon Hunt (Trevor, Hide & Seek)",
      region: "Evergreen Island Village",
      location: "House 6",
      reward: "Christmas Tokens shiny Pokémon",
      available: true,
    },
    {
      name: "Shieon Boss",
      region: "Mistpeak Valley",
      location: "Only house at the top of the mountain",
      reward: "Event Coins",
      available: shieonRemaining === 0,
    },
  ];
  const matchesTask = (name: string) => {
    if (!pageLayout) return true;
    const task = pageTasks.find((item) => item.name === name);
    if (!task) return false;
    return (
      (!availableOnly || task.available) &&
      `${task.name} ${task.region} ${task.location} ${task.reward}`
        .toLowerCase()
        .includes(pageSearch.toLowerCase())
    );
  };
  const visiblePageTaskCount = pageTasks.filter((task) =>
    matchesTask(task.name),
  ).length;
  return (
    <section
      className={`xmas-daily${pageLayout ? " xmas-daily-page" : " dashboard-task-group"}`}
    >
      {pageLayout ? (
        <div className="toolbar">
          <div className="search">
            <Search size={16} />
            <input
              value={pageSearch}
              onChange={(event) => setPageSearch(event.target.value)}
              placeholder="Search activities, places, rewards…"
            />
          </div>
          <div className="filters">
            <button
              className={`filter ${availableOnly ? "selected" : ""}`}
              onClick={() => setAvailableOnly((current) => !current)}
            >
              <Check size={14} /> Available
            </button>
            <button
              className="wiki-btn toolbar-wiki-btn"
              onClick={() => window.desktop?.open("https://wiki.pokemonrevolution.net/Evergreen_Island")}
            >
              Open wiki
            </button>
          </div>
        </div>
      ) : (
        <>
          <header className="dashboard-task-heading xmas-heading">
            <span className="dashboard-task-icon"><Sparkles size={16} /></span>
            <span className="dashboard-task-heading-copy">
              <strong>Xmas Daily</strong>
              <small>
                {completedCount}/4 complete · {availableCount} available now
              </small>
            </span>
          </header>
        </>
      )}
      {pageLayout && (
        <div className="section-caption">
          <span>
            XMAS DAILY · {completedCount}/4 COMPLETE · {availableCount} AVAILABLE NOW
          </span>
          <span>{visiblePageTaskCount} TRACKED</span>
        </div>
      )}
      <div className={pageLayout ? "activities-scroll xmas-activities-scroll" : ""}>
        <div className="xmas-subtasks">
          {pageLayout && visiblePageTaskCount === 0 && (
            <div className="empty">No Xmas activities match these filters.</div>
          )}
          {matchesTask("Christmas Chris") && (
            <XmasTaskCard
              title="Christmas Chris"
              portrait={photoAssets.bosses.christmaschris}
              region="Evergreen Island Village"
              location="Hideout opposite Evergreen Island Shore"
              reward={
                <>
                  10 Christmas Tokens · ₽3,000-5,000 · +₽10,000 if Delibird appears · Next win #
                  {value.chrisRewardStage}:{" "}
                  {shownChrisReward ? (
                    <span className="xmas-reward-item">
                      <ItemIcon name={shownChrisReward} />
                      {shownChrisReward}
                    </span>
                  ) : (
                    "No further listed item"
                  )}
                </>
              }
              state={chrisRemaining > 0 ? "cooldown" : "available"}
              timerLabel={chrisRemaining > 0 ? "AVAILABLE IN" : "STATUS"}
              timer={chrisRemaining > 0 ? countdown(chrisRemaining) : "Available"}
              actionLabel={
                value.chrisDoneAt && chrisRemaining > 0
                  ? "Undo victory"
                  : "Mark victory"
              }
              actionMarked={!!value.chrisDoneAt && chrisRemaining > 0}
              actionDisabled={
                chrisRemaining > 0 && !(value.chrisDoneAt && chrisRemaining > 0)
              }
              onAction={() => {
                if (value.chrisDoneAt && chrisRemaining > 0) {
                  update({
                    chrisDoneAt: undefined,
                    chrisWins: Math.max(0, value.chrisWins - 1),
                    chrisRewardStage:
                      value.chrisLastRewardStage ?? Math.max(1, value.chrisRewardStage - 1),
                    chrisLastRewardStage: undefined,
                  });
                  return;
                }
                update({
                  chrisDoneAt: now,
                  chrisWins: value.chrisWins + 1,
                  chrisLastRewardStage: value.chrisRewardStage,
                  chrisRewardStage: Math.min(
                    christmasChrisRewards.length + 1,
                    value.chrisRewardStage + 1,
                  ),
                });
              }}
              expanded={expandedTasks.has("chris")}
              onToggle={() => toggleExpandedTask("chris")}
            >
              <p>Defeat Christmas Chris to start a 23-hour cooldown. The reward item changes with your total victory count.</p>
              <div className="xmas-chris-cycle">
                <div className="xmas-cycle-heading">
                  <strong>Choose the next Chris battle</strong>
                  <span>
                    {Math.min(value.chrisRewardStage, christmasChrisRewards.length)}/24 · {value.chrisWins} wins
                  </span>
                </div>
                <div className="cycle-days xmas-chris-days">
                  {christmasChrisRewards.map((item, index) => {
                    const stage = index + 1;
                    const current = value.chrisRewardStage === stage;
                    const completed = value.chrisWins >= stage;
                    return (
                      <button
                        type="button"
                        key={stage}
                        className={current ? "current" : completed ? "complete" : ""}
                        aria-label={`Select Chris battle ${stage}: ${item}`}
                        aria-pressed={current}
                        onClick={() => update({ chrisRewardStage: stage })}
                      >
                        {value.chrisRewardStage > stage ? "✓" : stage}
                      </button>
                    );
                  })}
                </div>
                <small>Marking a victory starts the cooldown and advances to the next reward.</small>
              </div>
              <details className="xmas-rewards">
                <summary>Expand the 24-win reward list ({value.chrisWins} recorded wins)</summary>
                <ol>
                  {christmasChrisRewards.map((reward, index) => (
                    <li key={reward}>
                      <span className="xmas-win-label">Win {index + 1}</span>
                      <ItemIcon name={reward} />
                      <span className="xmas-reward-name">{reward}</span>
                    </li>
                  ))}
                </ol>
              </details>
            </XmasTaskCard>
          )}
          {matchesTask("Battle Underground") && (
            <XmasTaskCard
              title="Battle Underground"
              region="Evergreen Island Crystal Cave"
              location="Underground Battle Porter · up to 10 consecutive trainers"
              reward="1 Christmas Token per trainer defeated · +5 for winning all 10"
              state={attemptsToday.length >= 3 ? "cooldown" : "available"}
              timerLabel="DAILY RESET"
              timer={countdown(untilReset(dailyReset) ?? 0)}
              sideNote={`${attemptsToday.length}/3 attempts used`}
              expanded={expandedTasks.has("underground")}
              onToggle={() => toggleExpandedTask("underground")}
            >
              <p>Daily reset at {dailyReset} local time. Record up to three attempts each day.</p>
              <div className="xmas-attempts">
                <label>
                  Trainers defeated
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={battleWins}
                    onChange={(event) =>
                      setBattleWins(Math.max(0, Math.min(10, Number(event.target.value) || 0)))
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={attemptsToday.length >= 3}
                  onClick={() => {
                    if (attemptsToday.length >= 3) return;
                    update({
                      undergroundAttempts: [
                        ...value.undergroundAttempts,
                        {
                          id: crypto.randomUUID(),
                          at: now,
                          wins: battleWins,
                        },
                      ],
                    });
                  }}
                >
                  Record attempt
                </button>
                <span>Resets in {countdown(untilReset(dailyReset) ?? 0)}</span>
              </div>
              {attemptsToday.map((attempt, index) => (
                <div className="xmas-attempt-row" key={attempt.id}>
                  Attempt {index + 1}: {attempt.wins}/10 trainers · +
                  {attempt.wins + (attempt.wins === 10 ? 5 : 0)} tokens
                  <button
                    type="button"
                    aria-label={`Undo attempt ${index + 1}`}
                    onClick={() =>
                      update({
                        undergroundAttempts: value.undergroundAttempts.filter(
                          (item) => item.id !== attempt.id,
                        ),
                      })
                    }
                  >
                    Undo
                  </button>
                </div>
              ))}
            </XmasTaskCard>
          )}
          {matchesTask("Pokémon Hunt (Trevor, Hide & Seek)") && (
            <XmasTaskCard
              title="Pokémon Hunt (Trevor, Hide & Seek)"
              region="Evergreen Island Village"
              location="House 6"
              reward="5 Christmas Tokens per shiny Pokémon found · 20 total"
              state="available"
              timerLabel={huntActive ? "DEADLINE / COOLDOWN" : "CHALLENGE"}
              timer={
                value.hunt.acceptedAt
                  ? countdown(huntRemaining)
                  : "Not started"
              }
              sideNote={`${value.hunt.found.length}/4 found`}
              actionLabel={huntActive ? "Challenge active" : "Accept challenge"}
              actionDisabled={huntActive}
              onAction={startHunt}
              expanded={expandedTasks.has("hunt")}
              onToggle={() => toggleExpandedTask("hunt")}
            >
              <div className="xmas-hunt-details">
                <div className="xmas-hunt-intro">
                  <strong>How the challenge works</strong>
                  <p>
                    Accept to start the 12-hour deadline and cooldown. Find all four shiny Pokémon before it expires; the next challenge becomes available when the cooldown ends.
                  </p>
                </div>
                <section className="xmas-hunt-panel" aria-label="Shiny Pokémon checklist">
                  <div className="xmas-hunt-panel-heading">
                    <div>
                      <strong>Shiny checklist</strong>
                      <small>Tick each Pokémon when you find it.</small>
                    </div>
                    <span>{value.hunt.found.length} / {xmasSpecies.length}</span>
                  </div>
                  <div
                    className="xmas-hunt-progress"
                    role="progressbar"
                    aria-label="Hunt progress"
                    aria-valuemin={0}
                    aria-valuemax={xmasSpecies.length}
                    aria-valuenow={value.hunt.found.length}
                  >
                    <span style={{ width: `${(value.hunt.found.length / xmasSpecies.length) * 100}%` }} />
                  </div>
                  <div className="xmas-hunt-checklist">
                    {xmasSpecies.map((name) => {
                      const found = value.hunt.found.includes(name);
                      return (
                        <label className={found ? "found" : ""} key={name}>
                          <input
                            type="checkbox"
                            checked={found}
                            disabled={!huntActive}
                            onChange={(event) => toggleFound(name, event.target.checked)}
                          />
                          <span>Shiny {name}</span>
                          <small>{found ? "Found" : "Not found"}</small>
                        </label>
                      );
                    })}
                  </div>
                </section>
                <section className="xmas-hunt-panel xmas-hunt-guide" aria-label="Clue and location guide">
                  <div className="xmas-hunt-panel-heading">
                    <div>
                      <strong>Clue &amp; location guide</strong>
                      <small>Match each clue to its area and numbered spots.</small>
                    </div>
                    <span>{xmasClues.length} clues</span>
                  </div>
                  <div className="xmas-guide-table-wrap">
                    <table className="xmas-guide-table">
                      <thead><tr><th>Clue</th><th>Location</th></tr></thead>
                      <tbody>
                        {xmasGuideRows.map(({ clue, area, locations }) => (
                          <tr key={`${clue}-${area}`}>
                            <td>{clue}</td>
                            <td>
                              <div className="xmas-guide-area">
                                <strong>{area}</strong>
                                {locations.length > 0 && (
                                  <div className="xmas-guide-locations">
                                    {locations.map(({ description, image }, index) => (
                                      <figure className="xmas-guide-location" key={image}>
                                        <img
                                          src={`./images/xmas-hunt/${image}`}
                                          alt={`${area}, location ${index + 1}`}
                                          loading="lazy"
                                        />
                                        <figcaption>
                                          <strong>Location #{index + 1}:</strong> {description}
                                        </figcaption>
                                      </figure>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </XmasTaskCard>
          )}
          {matchesTask("Shieon Boss") && (
            <ActivityCard
              a={{
                id: "xmas-shieon",
                name: "Shieon Boss",
                kind: "boss",
                region: "Mistpeak Valley",
                location: "Only house at the top of the mountain",
                reward: "Event Coins",
                wiki: "https://wiki.pokemonrevolution.net/Mistpeak_Valley",
                requirement: "Defeat Guardian Kaguya at Mt. Crumpit Summit",
                bossId: "shieon",
                bossRewardSummary:
                  "Event Coins; the wiki does not specify an amount.",
              }}
              state={shieonRemaining > 0 ? "cooldown" : "available"}
              remaining={shieonRemaining}
              doneAt={shieonRemaining > 0 ? value.shieonDoneAt : undefined}
              onMark={() => update({ shieonDoneAt: now })}
              onUnmark={() => update({ shieonDoneAt: undefined })}
              onWiki={() => window.desktop?.open("https://wiki.pokemonrevolution.net/Mistpeak_Valley")}
            />
          )}
        </div>
      </div>
    </section>
  );
}
function PokemonImage({ dex, name, size = 32 }: any) {
  const src = photoAssets.pokemon[name] || photoAssets.pokemon[String(dex)];
  return (
    <img
      className="pokemon-image"
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
    />
  );
}
function CyclePanel({
  title,
  day,
  rewards,
  quantity,
  task,
  onTask,
  onComplete,
  onDayChange,
  choiceReward,
  extra,
  species,
  speciesNote,
}: any) {
  const [filter, setFilter] = useState("");
  const visible = species.filter((p: any) =>
    p.name.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <section className="cycle-panel">
      <div className="cycle-top">
        <div>
          <span className="eyebrow">7 DAY REWARD CYCLE</span>
          <h2>
            {title} - Day {day}
          </h2>
        </div>
        <div className="cycle-days" aria-label="Select current cycle day">
          {Array.from({ length: 7 }, (_, i) => (
            <button
              type="button"
              key={i}
              className={
                i + 1 === day ? "current" : i + 1 < day ? "complete" : ""
              }
              aria-label={`Set current day to ${i + 1}`}
              aria-pressed={i + 1 === day}
              onClick={() => onDayChange(i + 1)}
            >
              {i + 1 < day ? "\u2713" : i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="cycle-reward">
        <b>Today's reward</b>
        <div className="cycle-reward-items">
          {choiceReward ? (
            <div className="cycle-choice-reward">
              <span className="cycle-reward-option">
                <ItemIcon name="Reroll Shard" /> Reroll Shard +
              </span>
              <span className="cycle-choice-label">Choose one:</span>
              {choiceReward.map((item: string) => (
                <span className="cycle-reward-option" key={item}>
                  <ItemIcon name={item} /> {item}
                </span>
              ))}
            </div>
          ) : (
            rewards.map((r: string) => <NewsRewardLine key={r} reward={r} />)
          )}
        </div>
        {quantity && <small>{quantity}</small>}
      </div>
      <div className="species-picker">
        <label>
          Requested Pokemon {speciesNote && <small>{speciesNote}</small>}{" "}
          {task && <span>Selected: {task}</span>}
        </label>
        <input
          className="species-search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search eligible Pokemon..."
        />
        <div className="species-grid">
          {visible.map((p: any) => (
            <button
              type="button"
              key={p.name}
              className={
                task === p.name ? "species-option selected" : "species-option"
              }
              aria-pressed={task === p.name}
              onClick={() => onTask(p.name)}
            >
              <PokemonImage dex={p.dex} name={p.name} size={36} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        {visible.length === 0 && (
          <small className="no-species">No matching Pokemon.</small>
        )}
      </div>
      <div className="cycle-bottom">
        <small>{extra}</small>
        <button className="done-btn" onClick={onComplete}>
          <Check size={15} /> Complete Day {day}
        </button>
      </div>
    </section>
  );
}
function BugRewards() {
  const rows = [
    ["1st place", bugRewards.first],
    ["2nd place", bugRewards.second],
    ["3rd place", bugRewards.third],
  ] as const;
  const bugPokemon: any = {
    Heracross: 214,
    Pinsir: 127,
    Scyther: 123,
    Pineco: 204,
    Venipede: 543,
    Shelmet: 616,
  };
  return (
    <section className="bug-rewards">
      <div className="eyebrow">CONTEST PRIZE TABLE</div>
      <h2>Placement rewards</h2>
      <div className="bug-reward-grid">
        {rows.map(([place, reward]) => (
          <article className="bug-reward-card" key={place}>
            <h3>{place}</h3>
            <p>
              {reward.cash} Pokedollars / {reward.coins} PvE Coins
            </p>
            <div className="reward-items">
              {reward.items.map((entry: any) => {
                const [item, qty] = entry;
                return (
                  <span className="reward-item" key={item}>
                    <span className="item-icon">
                      <ItemIcon name={item} />
                    </span>
                    <span>
                      {item} x{qty}
                    </span>
                  </span>
                );
              })}
            </div>
            {reward.pokemon.length > 0 && (
              <div className="reward-pokemon">
                <b>Pokemon rewards</b>
                <div>
                  {reward.pokemon.map((name) => (
                    <span key={name}>
                      <PokemonImage
                        dex={bugPokemon[name]}
                        name={name}
                        size={32}
                      />
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
      <section className="bug-special-rewards">
        <h2>Special rewards</h2>
        <div className="bug-special-grid">
          {bugRewards.extras.map((reward: any) => (
            <article className="bug-special-card" key={reward.name}>
              <div className="bug-special-icons">
                {reward.dex && (
                  <PokemonImage dex={reward.dex} name={reward.name} size={32} />
                )}
                {reward.item && <ItemIcon name={reward.item} />}
                {reward.items?.map((item: string) => (
                  <ItemIcon key={item} name={item} />
                ))}
                {!reward.dex && !reward.item && !reward.items && (
                  <span className="bug-special-gene">G</span>
                )}
              </div>
              <div>
                <b>{reward.name}</b>
                <p>{reward.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <BugEncounters />
    </section>
  );
}
function MiniPicker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value;
  return (
    <div className="mini-select-label">
      <span>{label}</span>
      <div className="mini-picker" onMouseLeave={() => setOpen(false)}>
        <button
          type="button"
          className="mini-picker-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span>{selectedLabel}</span>
          <ChevronDown size={12} />
        </button>
        {open && (
          <div
            className="mini-picker-options"
            role="listbox"
            aria-label={label}
          >
            {options.map((option) => (
              <button
                type="button"
                role="option"
                aria-selected={value === option.value}
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function MiniBugDetails() {
  return (
    <>
      <small className="mini-bug-score-note">Bonus score added to level + IVs</small>
      <div className="mini-bug-tier-grid">
        {bugContestTiers.map((group) => (
          <article className="mini-bug-tier" key={group.tier}>
            <header>
              <b>Tier {group.tier}</b>
              <span>+{group.score}</span>
            </header>
            <div>
              {group.pokemon.map(([name, dex]) => (
                <div className="mini-bug-pokemon" key={name}>
                  <BugSpeciesPhoto name={name} dex={dex} size={20} />
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
function MiniActivityDetails({
  activity,
  celadonDay,
  newsDay,
}: {
  activity: Activity;
  celadonDay: number;
  newsDay: number;
}) {
  const loot = drops[activity.id];
  const site = excavationSites.find((entry) => entry.id === activity.id);
  const boss = activity.bossId
    ? bossData.find((entry) => entry.id === activity.bossId)
    : undefined;
  const hasRewardDetails = !!loot || !!site || !!boss || activity.kind === "pokestops" || activity.kind === "celadon" || activity.kind === "news";
  return (
    <div className="mini-activity-details">
      {!hasRewardDetails && <span className="mini-reward-summary">{formatTmName(activity.reward)}</span>}
      {activity.kind === "celadon" && (
        <div className="mini-activity-loot">
          <strong>Day {celadonDay} rewards</strong>
          <small>{celadonQuantities[celadonDay - 1]}</small>
          {celadonDay === 7 ? (
            <>
              <div className="mini-choice-reward-label">Guaranteed</div>
              <ItemTiles items={[celadonRewards[6][0]]} />
              <div className="mini-choice-reward-label">Choose one</div>
              <ItemTiles items={celadonRewards[6].slice(1)} />
            </>
          ) : (
            <ItemTiles items={celadonRewards[celadonDay - 1]} />
          )}
        </div>
      )}
      {activity.kind === "news" && (
        <div className="mini-activity-loot">
          <strong>Day {newsDay} rewards</strong>
          {newsRewards[newsDay - 1].map((reward, index) => (
            <NewsRewardLine reward={reward} key={`${newsDay}-${index}`} />
          ))}
        </div>
      )}
      {loot && (
        <div className="mini-activity-loot">
          <strong>Possible items</strong>
          <ItemTiles items={loot.items} quantities={loot.itemQuantities} />
          {loot.pokemon.length > 0 && (
            <>
              <strong>Possible Pokémon</strong>
              <SpeciesTiles names={loot.pokemon} membersOnly details={loot.pokemonDetails} />
            </>
          )}
        </div>
      )}
      {activity.kind === "pokestops" && (
        <div className="mini-activity-loot">
          <strong>Possible items</strong>
          <ItemTiles items={pokestopItems} quantities={pokestopItemQuantities} />
        </div>
      )}
      {site && (
        <div className="mini-activity-loot">
          <strong>Items</strong>
          <ExcavationItemTiles items={site.items} />
          <strong>Pokémon</strong>
          <SpeciesTiles names={site.pokemon} />
          {site.shinyPokemon.length > 0 && (
            <>
              <strong>Shiny Pokémon</strong>
              <SpeciesTiles names={site.shinyPokemon} />
            </>
          )}
          {site.shinyItems.length > 0 && (
            <>
              <strong>Shiny items</strong>
              <ItemTiles items={site.shinyItems} />
            </>
          )}
        </div>
      )}
      {boss && <BossRewardDetails boss={boss} expanded />}
    </div>
  );
}
function DiggingInfo() {
  return (
    <section className="mushroom-info">
      <div>
        <div className="eyebrow">DIGGING REQUIREMENTS</div>
        <p>3rd regional badge; dig or shovel; happiness ≥150</p>
      </div>
    </section>
  );
}
function MushroomInfo() {
  return (
    <section className="mushroom-info">
      <div>
        <div className="eyebrow">PETALBURG WOODS - HOENN</div>
        <h2>Harvestable Mushrooms</h2>
        <p>
          Track all 8 mushroom spots separately. Each gives a random 1-6 Tiny
          Mushrooms and respawns after 14 days.
        </p>
        <p>
          Harvest while using Paras or Parasect to boost the amount you receive
          next time. The wiki does not state the size of the boost.
        </p>
      </div>
      <div className="mushroom-reward">
        <ItemIcon name="Tiny Mushroom" />
        <span>
          <b>1-6</b>
          <small>Tiny Mushrooms per spot</small>
        </span>
      </div>
    </section>
  );
}
function BugSpeciesPhoto({ name, dex, size = 32 }: any) {
  const src = photoAssets.pokemon[name] || photoAssets.pokemon[String(dex)];
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span
      className="bug-pokemon-placeholder"
      aria-label={name}
      style={{ width: size, height: size, fontSize: size < 24 ? 8 : 11 }}
    >
      {name.slice(0, 1)}
    </span>
  ) : (
    <img
      className="pokemon-image"
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
function BugEncounters() {
  const total = bugContestTiers.reduce(
    (count, tier) => count + tier.pokemon.length,
    0,
  );
  return (
    <section className="bug-encounters">
      <div className="eyebrow">BUG CONTEST WILD ENCOUNTERS</div>
      <h2>
        Pokemon you can find <span className="bug-roster-count">{total}</span>
      </h2>
      <div className="bug-tier-grid">
        {bugContestTiers.map((group) => (
          <article className="bug-tier-card" key={group.tier}>
            <header>
              <h3>Tier {group.tier}</h3>
              <span>+{group.score} score</span>
            </header>
            <div className="bug-tier-pokemon">
              {group.pokemon.map(([name, dex]) => (
                <div className="bug-tier-pokemon-row" key={name}>
                  <BugSpeciesPhoto name={name} dex={dex} />
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
      <small className="bug-tier-note">
        Tier bonus points are added to level (up to 25) and total IV score.
      </small>
    </section>
  );
}
function ItemIcon({ name }: { name: string }) {
  const key = name.replace(/\s*(?:x|\u00d7)\s*\d+(?:-\d+)?$/i, "").trim();
  const tmMove = key
    .match(/^TM\s*(?::\s*|[-#]?\d*\s*[-:]?\s*)(.+?)(?:\s*\([^)]*\))?$/i)?.[1]
    ?.trim();
  const tmType =
    tmMove &&
    Object.entries(photoAssets.tmTypes).find(
      ([move]) => normalizePhotoName(move) === normalizePhotoName(tmMove),
    )?.[1];
  const src = tmType
    ? photoAssets.tmIcons[tmType]
    : photoAssets.items[key] || photoAssets.items[name];
  return src ? (
    <img className="item-image" src={src} alt="" loading="lazy" />
  ) : (
    <span
      className="item-photo-missing"
      role="img"
      aria-label={`Photo missing for ${key}`}
      title={`Photo missing for ${key}`}
    >
      <ImageOff size={12} />
      <small>Photo missing</small>
    </span>
  );
}
function NewsRewardLine({ reward }: { reward: string }) {
  const options = reward.split(/\s+OR\s+/i);
  return (
    <span className="cycle-reward-entry">
      {options.map((option, index) => (
        <React.Fragment key={`${option}-${index}`}>
          {index > 0 && <b className="cycle-reward-or">OR</b>}
          <span className="cycle-reward-option">
            <ItemIcon name={option} />
            {formatTmName(option)}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}
function ItemTiles({ items, quantities = {} }: any) {
  return (
    <div className="loot-grid">
      {items.map((name: string) => {
        const listedQuantity =
          quantities[name] ||
          name.match(/(?:×|x)\s*[\d–-]+(?:\s*each)?$/i)?.[0];
        return (
          <span className="loot-chip" key={name}>
            <ItemIcon name={name} />
            <span>
              {formatTmName(name)}
              {listedQuantity && (
                <small className="item-quantity">
                  Drop quantity ×{listedQuantity}
                </small>
              )}
            </span>
          </span>
        );
      })}
    </div>
  );
}
function ExcavationItemTiles({ items }: any) {
  return (
    <div className="loot-grid excavation-item-grid">
      {items.map((name: string) => {
        const points = excavationItemPoints[name];
        const label =
          points === undefined || points === null
            ? "Threshold not listed"
            : `Safe at ${points.toLocaleString()}+ DP`;
        return (
          <span className="loot-chip excavation-item-chip" key={name}>
            <ItemIcon name={name} />
            <span className="excavation-item-label">
              {formatTmName(name)}
              <small>{label}</small>
            </span>
          </span>
        );
      })}
    </div>
  );
}
function SpeciesTiles({ names, membersOnly, details = {} }: any) {
  return (
    <div className="loot-grid">
      {names.map((name: string) => {
        const src = photoAssets.pokemon[name];
        return (
          <span
            className={
              membersOnly && diggingMembersOnly.has(name)
                ? "loot-chip members-only"
                : "loot-chip"
            }
            key={name}
          >
            {src ? (
              <img className="pokemon-image" src={src} alt="" loading="lazy" />
            ) : (
              <span
                className="item-photo-missing"
                role="img"
                aria-label={`Photo missing for ${name}`}
                title={`Photo missing for ${name}`}
              >
                <ImageOff size={12} />
                <small>Photo missing</small>
              </span>
            )}
            <span>
              {name}
              {details[name] && (
                <small className="item-quantity">{details[name]}</small>
              )}
            </span>
          </span>
        );
      })}
    </div>
  );
}
function ActivityCard({
  a,
  state,
  remaining,
  doneAt,
  onMark,
  onUnmark,
  onWiki,
  onNavigationWiki,
  showExpand = false,
  expanded = false,
  onToggleExpand,
  expandedDetails,
}: any) {
  const site = excavationSites.find((x) => x.id === a.id);
  const loot = drops[a.id];
  const boss = a.bossId ? bossData.find((x) => x.id === a.bossId) : undefined;
  return (
    <article className={`card${expanded ? " group-card-expanded" : ""}`}>
      <div className="card-main">
        <span className={`status-dot ${state}`} />
        <div className="card-text">
          <div className="card-title">
            {a.bossId && (
              <BossPortrait boss={boss} bossId={a.bossId} name={a.name} />
            )}
            <button onClick={onWiki}>
              {a.name} <span>↗</span>
            </button>
            {showExpand && (
              <button
                type="button"
                className="group-card-expand"
                aria-expanded={expanded}
                aria-label={expanded ? `Hide ${a.name} details` : `Show ${a.name} details`}
                title={expanded ? "Hide details" : "Show details"}
                onClick={onToggleExpand}
              >
                {expanded ? "−" : "+"}
              </button>
            )}
            {state !== "available" && (
              <span className={`pill ${state}`}>
                {state === "cooldown" ? "COOLDOWN" : "EDIT TIMING"}
              </span>
            )}
          </div>
          <div className="location">
            <MapPin size={13} />
            {a.region}
            <span>·</span>
            {a.location}
          </div>
          {a.kind !== "bug" && (
            <div className="reward">
              <span>REWARD</span>
              {formatTmName(a.reward)}
            </div>
          )}
          {a.requirement && (
            <div className="requirement">REQUIREMENT · {a.requirement}</div>
          )}
          {a.navigationHelp && (
            <NavigationHelp text={a.navigationHelp} onWiki={onNavigationWiki} />
          )}
          {a.note && <div className="note-hint">{a.note}</div>}
          {(loot || site || a.kind === "pokestops") && (
            <details className="drop-info" open={expanded}>
              <summary>Items and Pokemon that can drop</summary>
              <div className="drop-copy">
                {loot && (
                  <>
                    <h4>Items</h4>
                    <ItemTiles items={loot.items} quantities={loot.itemQuantities} />
                    {loot.pokemon.length > 0 && (
                      <>
                        <h4>Pokemon</h4>
                        <SpeciesTiles
                          names={loot.pokemon}
                          membersOnly
                          details={loot.pokemonDetails}
                        />
                      </>
                    )}
                  </>
                )}
                {a.kind === "pokestops" && (
                  <>
                    <h4>Items</h4>
                    <ItemTiles
                      items={pokestopItems}
                      quantities={pokestopItemQuantities}
                    />
                  </>
                )}
                {site && (
                  <>
                    <div className="site-points">
                      <b>Site unlock requirement</b>
                      <span>
                        {site.requiredDiscoveries === 0
                          ? "No Discovery Point unlock requirement"
                          : site.requiredDiscoveries.toLocaleString() +
                            " Discovery Points"}
                      </span>
                      <small>{site.unlockInfo}</small>
                      <b>Item safety thresholds</b>
                      <span>Shown on each item</span>
                      <small>
                        Thresholds below indicate when drops stop breaking.
                      </small>
                    </div>
                    <h4>Normal Rock items and safety points</h4>
                    <ExcavationItemTiles items={site.items} />
                    <h4>Pokemon</h4>
                    <SpeciesTiles names={site.pokemon} />
                    {site.specialPokemon && (
                      <>
                        <h4>Fossil revival Pokemon (6,000+ Discoveries)</h4>
                        <SpeciesTiles names={site.specialPokemon} />
                      </>
                    )}
                    {site.shinyPokemon.length > 0 && (
                      <>
                        <h4>Shiny Rock Pokemon</h4>
                        <SpeciesTiles names={site.shinyPokemon} />
                      </>
                    )}
                    {site.shinyItems.length > 0 && (
                      <>
                        <h4>Shiny Rock items (no Discovery Points required)</h4>
                        <ItemTiles items={site.shinyItems} />
                      </>
                    )}
                  </>
                )}
              </div>
            </details>
          )}
          {a.bossId && (
            <>
              <BossStrategyDetails
                bossId={boss?.id ?? a.bossId}
                expanded={expanded}
              />
              {boss ? (
                <BossRewardDetails boss={boss} expanded={expanded} />
              ) : a.bossRewardSummary ? (
                <details className="drop-info boss-drop-info">
                  <summary>All rewards by difficulty</summary>
                  <div className="drop-copy">
                    <p className="boss-reward-note">{a.bossRewardSummary}</p>
                  </div>
                </details>
              ) : null}
            </>
          )}
        </div>
        <div className="card-side">
          <div className="timer-label">
            {state === "available"
              ? ""
              : state === "cooldown"
                ? "AVAILABLE IN"
                : "TIMING NOT SET"}
          </div>
          <div className={`timer ${state}`}>
            {remaining === null ? "Unknown" : countdown(remaining)}
          </div>
          {doneAt && (
            <small>Last done {new Date(doneAt).toLocaleString()}</small>
          )}
          {doneAt ? (
            <button className="done-btn undo-btn" onClick={onUnmark}>
              <Undo2 size={15} /> Undo
            </button>
          ) : (
            <button className="done-btn" onClick={onMark}>
              <Check size={15} />  Mark as done
            </button>
          )}
        </div>
      </div>
      {expandedDetails && (
        <div className="group-card-expanded-details">{expandedDetails}</div>
      )}
    </article>
  );
}
function BossStrategyDetails({
  bossId,
  compact = false,
  expanded = false,
}: {
  bossId: string;
  compact?: boolean;
  expanded?: boolean;
}) {
  const strategy = bossStrategies[bossId];
  if (!strategy) return null;
  const isBanette = strategy.label.toLowerCase().includes("banette");
  if (compact)
    return (
      <div
        className={`mini-boss-strategy${isBanette ? " mini-boss-strategy--banette" : ""}`}
      >
        {strategy.label}
      </div>
    );
  return (
    <details className="boss-strategy" open={expanded}>
      <summary>
        <span
          className={`boss-strategy-label${isBanette ? " boss-strategy-label--banette" : ""}`}
        >
          {strategy.label}
        </span>
        {strategy.notes &&
          strategy.notes.map((note, i) => (
            <span key={i} className="boss-strategy-note">
              · {note}
            </span>
          ))}
      </summary>
      <div className="boss-strategy-content">
        <p className="boss-strategy-approach">{strategy.approach}</p>
        {strategy.team && (
          <ul>
            {strategy.team.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}
        {strategy.usesDefault && (
          <>
            <h4>Default sequence</h4>
            <ol>
              {(isBanette
                ? defaultBannetBossStrategy
                : defaultBossStrategy
              ).steps.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
          </>
        )}
        {strategy.notes && (
          <ul className="boss-strategy-notes-list">
            {strategy.notes.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
function NavigationHelp({
  text,
  onWiki,
  className = "",
}: {
  text: string;
  onWiki: () => void;
  className?: string;
}) {
  return (
    <div className={`navigation-help ${className}`}>
      <span>
        <Compass size={12} />
        <b>Navigation help</b>
        {text}
      </span>
      <button type="button" onClick={onWiki}>
        Tools ↗
      </button>
    </div>
  );
}
function formatBossMoney(money: object) {
  const minimum =
    "minimum" in money && typeof money.minimum === "number"
      ? money.minimum
      : undefined;
  const maximum =
    "maximum" in money && typeof money.maximum === "number"
      ? money.maximum
      : undefined;
  return minimum === undefined
    ? "Not listed"
    : `${minimum.toLocaleString()}–${maximum?.toLocaleString() ?? "not listed"}`;
}
function BossPortrait({
  boss,
  bossId,
  name,
}: {
  boss?: (typeof bossData)[number];
  bossId?: string;
  name?: string;
}) {
  const id = boss?.id ?? bossId ?? "";
  const bossName = boss?.name ?? name ?? id ?? "Boss";
  const src = photoAssets.bosses[id] || photoAssets.bosses[bossName];
  return src ? (
    <img className="boss-portrait" src={src} alt={bossName} loading="lazy" />
  ) : (
    <span
      className="boss-photo-missing"
      role="img"
      aria-label={`Photo missing for ${bossName}`}
      title={`Photo missing for ${bossName}`}
    >
      <ImageOff size={16} />
      <small>Photo missing</small>
    </span>
  );
}
function BossRewardDetails({
  boss,
  expanded = false,
}: {
  boss: (typeof bossData)[number];
  expanded?: boolean;
}) {
  const items = new Map<
    string,
    { name: string; details: Map<string, Set<string>> }
  >();
  const normalPokemon = new Map<
    string,
    {
      name: string;
      dexNumber: number;
      tiers: Map<
        string,
        { tier: number | null; tierLabel: string | null; modes: Set<string> }
      >;
    }
  >();
  const streakPokemon = new Map<
    string,
    {
      name: string;
      dexNumber: number;
      tiers: Map<
        string,
        { tier: number | null; tierLabel: string | null; modes: Set<string> }
      >;
    }
  >();
  const availableModes = boss.difficulties
    .filter((difficulty) => !difficulty.unavailableMessage)
    .map((difficulty) => difficulty.difficulty);
  const modeOrder = ["easy", "medium", "hard"];
  const modeName = (mode: string) => mode[0].toUpperCase() + mode.slice(1);
  const restriction = (modes: Set<string>, allModes: string[]) =>
    modes.size === allModes.length
      ? ""
      : ` · ${modeOrder
          .filter((mode) => modes.has(mode))
          .map(modeName)
          .join("/")} only`;
  const addPokemonTier = (
    target: typeof normalPokemon,
    entry: (typeof boss)["difficulties"][number]["pokemon"][number],
    mode: string,
  ) => {
    const key = entry.name.toLowerCase();
    const reward = target.get(key) ?? {
      name: entry.name,
      dexNumber: entry.dexNumber,
      tiers: new Map<
        string,
        { tier: number | null; tierLabel: string | null; modes: Set<string> }
      >(),
    };
    const documentedTier = documentedBossPokemonTiers[boss.id]?.[entry.name];
    const tier = typeof documentedTier === "number" ? documentedTier : null;
    const tierLabel =
      typeof documentedTier === "string" ? documentedTier : null;
    const tierKey = tier
      ? `tier-${tier}`
      : tierLabel
        ? `label-${tierLabel}`
        : "unlisted";
    const tierEntry = reward.tiers.get(tierKey) ?? {
      tier,
      tierLabel,
      modes: new Set<string>(),
    };
    tierEntry.modes.add(mode);
    reward.tiers.set(tierKey, tierEntry);
    target.set(key, reward);
  };
  for (const difficulty of boss.difficulties.filter(
    (entry) => !entry.unavailableMessage,
  )) {
    for (const item of difficulty.items) {
      const key = item.name.toLowerCase();
      const reward = items.get(key) ?? {
        name: item.name,
        details: new Map<string, Set<string>>(),
      };
      const quantity = item.quantity?.trim();
      const detail = `${item.tier ? `Tier ${item.tier}` : "Tier not listed"}${quantity ? ` · ×${quantity}` : ""}`;
      const modes = reward.details.get(detail) ?? new Set<string>();
      modes.add(difficulty.difficulty);
      reward.details.set(detail, modes);
      items.set(key, reward);
    }
    for (const entry of difficulty.pokemon) {
      if ("winStreakRequired" in entry && entry.winStreakRequired) {
        if (difficulty.difficulty !== "easy")
          addPokemonTier(streakPokemon, entry, difficulty.difficulty);
      } else addPokemonTier(normalPokemon, entry, difficulty.difficulty);
    }
  }
  const streakModes = modeOrder.filter((mode) =>
    [...streakPokemon.values()].some((entry) =>
      [...entry.tiers.values()].some((tier) => tier.modes.has(mode)),
    ),
  );
  const renderPokemon = (entries: typeof normalPokemon, allModes: string[]) => (
    <ul className="boss-reward-list">
      {[...entries.values()].map((entry) => (
        <li key={entry.name}>
          <PokemonImage dex={entry.dexNumber} name={entry.name} size={24} />
          <span>
            {entry.name}
            {[...entry.tiers.values()].map((tier, index) => (
              <small key={`${entry.name}-${index}`}>
                {tier.tier
                  ? `Tier ${tier.tier}`
                  : (tier.tierLabel ?? "Tier not listed")}
                {restriction(tier.modes, allModes)}
              </small>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <details className="drop-info boss-drop-info" open={expanded}>
      <summary>All rewards by difficulty</summary>
      <div className="drop-copy">
        <table className="boss-reward-table">
          <thead>
            <tr>
              <th rowSpan={2}>Mode</th>
              <th rowSpan={2}>Pokémoney</th>
              <th colSpan={3}>Tier chances</th>
              <th rowSpan={2}>PvE Coins</th>
            </tr>
            <tr>
              <th>1</th>
              <th>2</th>
              <th>3</th>
            </tr>
          </thead>
          <tbody>
            {boss.difficulties.map((difficulty) =>
              difficulty.unavailableMessage ? (
                <tr key={difficulty.difficulty}>
                  <th>{difficulty.difficulty}</th>
                  <td colSpan={5}>
                    Not available: {difficulty.unavailableMessage}
                  </td>
                </tr>
              ) : (
                <tr key={difficulty.difficulty}>
                  <th>{difficulty.difficulty}</th>
                  <td>{formatBossMoney(difficulty.money)}</td>
                  <td>
                    {Object.entries(difficulty.tierChances).find(
                      ([tier]) => tier === "tier1",
                    )?.[1] ?? "—"}
                    %
                  </td>
                  <td>
                    {Object.entries(difficulty.tierChances).find(
                      ([tier]) => tier === "tier2",
                    )?.[1] ?? "—"}
                    %
                  </td>
                  <td>
                    {Object.entries(difficulty.tierChances).find(
                      ([tier]) => tier === "tier3",
                    )?.[1] ?? "—"}
                    %
                  </td>
                  <td>
                    {difficulty.pveCoins === 0
                      ? "None"
                      : (difficulty.pveCoins ?? "—")}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
        {items.size > 0 && (
          <>
            <h5>Items (each listed once)</h5>
            <ul className="boss-reward-list">
              {[...items.values()].map((item) => (
                <li key={item.name}>
                  <ItemIcon name={item.name} />
                  <span>
                    {formatTmName(item.name)}
                    {[...item.details].map(([detail, modes]) => (
                      <small key={detail}>
                        {detail}
                        {restriction(modes, availableModes)}
                      </small>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        {normalPokemon.size > 0 && (
          <section className="boss-pokemon-section">
            <h5>Normal (random)</h5>
            <p className="boss-reward-note">
              These Pokémon are random rewards; you do not choose them.
            </p>
            {renderPokemon(normalPokemon, availableModes)}
          </section>
        )}
        {streakPokemon.size > 0 && (
          <section className="boss-pokemon-section">
            <h5>
              3-win reward (guaranteed choice,{" "}
              {streakModes.map(modeName).join("/")} only)
            </h5>
            <p className="boss-reward-note">
              Win 3 in a row to be guaranteed a Pokémon choice. The selection
              offered varies each time; these are possible options, not a fixed
              selection.
            </p>
            {renderPokemon(streakPokemon, streakModes)}
          </section>
        )}
        {items.size === 0 &&
          normalPokemon.size === 0 &&
          streakPokemon.size === 0 && <p>No item or Pokémon rewards listed.</p>}
      </div>
    </details>
  );
}
function UpdatePanel({ feed: _feed, onFeed: _onFeed }: any) {
  const [state, setState] = useState({
    state: "idle",
    message: "Checks GitHub Releases automatically when the app starts.",
  } as any);
  useEffect(() => window.desktop?.onUpdateStatus(setState), []);
  const check = () =>
    window.desktop?.checkUpdates().catch((e) =>
      setState({
        state: "error",
        message: e.message || "Could not check for updates.",
      }),
    );
  const updateFound = ["available", "downloading", "downloaded"].includes(
    state.state,
  );
  return (
    <section className="setting-card">
      <h3>App updates</h3>
      <p>
        Updates are checked on launch and downloaded automatically from the
        GitHub repository.
      </p>
      <div className="update-status">
        {state.message}
        {state.version && <b> v{state.version}</b>}
        {state.percent !== undefined && (
          <progress max="100" value={state.percent} />
        )}
      </div>
      <div className="data-actions">
        <button
          onClick={check}
          disabled={state.state === "checking" || state.state === "downloading"}
        >
          Check for updates
        </button>
        {updateFound && (
          <button
            disabled={state.state !== "downloaded"}
            onClick={() => window.desktop?.installUpdate()}
          >
            Install and restart
          </button>
        )}
      </div>
    </section>
  );
}
function BackgroundPanel({ image, onSelect, onClear }: any) {
  const choose = async () => {
    try {
      const result = await window.desktop?.chooseBackground();
      if (result) onSelect(result);
    } catch {}
  };
  return (
    <section className="setting-card background-setting">
      <h3>App background</h3>
      <p>
        Choose an image from your computer. It is copied into app data and works
        offline. It fills the window while keeping its proportions.
      </p>
      <div className="data-actions">
        <button onClick={choose}>Choose image</button>
        {image && <button onClick={onClear}>Remove image</button>}
      </div>
      {image && (
        <div
          className="background-preview"
          style={{
            backgroundImage: 'url(\"' + image + '\")',
            backgroundSize: "cover",
          }}
        >
          <span>Background preview</span>
        </div>
      )}
    </section>
  );
}
function AnnualDateInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [monthText, dayText] = value.split("-");
  const month = Number(monthText) || 12;
  const day = Number(dayText) || 1;
  const daysInMonth = new Date(Date.UTC(2000, month, 0)).getUTCDate();
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return (
    <div className="xmas-date-input">
      <label>
        Month
        <select
          value={month}
          onChange={(event) => {
            const nextMonth = Number(event.target.value);
            const nextDay = Math.min(day, new Date(Date.UTC(2000, nextMonth, 0)).getUTCDate());
            onChange(`${String(nextMonth).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`);
          }}
        >
          {months.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
        </select>
      </label>
      <label>
        Day
        <select
          value={Math.min(day, daysInMonth)}
          onChange={(event) =>
            onChange(`${String(month).padStart(2, "0")}-${String(Number(event.target.value)).padStart(2, "0")}`)
          }
        >
          {Array.from({ length: daysInMonth }, (_, index) => (
            <option key={index + 1} value={index + 1}>{index + 1}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
function SettingsPanel({
  progress,
  update,
  reset,
  exportData,
  importData,
}: any) {
  const s: Settings = progress.settings;
  return (
    <div className="settings-grid">
      <div className="settings-column">
        <section className="setting-card">
          <h3>General</h3>
          <p>Control how dates and timers appear.</p>
          <label>
            Time zone
            <select
              value={s.timezone}
              onChange={(e) => update("timezone", e.target.value)}
            >
              <option>
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </option>
              <option>UTC</option>
              <option>Europe/Lisbon</option>
              <option>America/New_York</option>
              <option>Asia/Tokyo</option>
            </select>
          </label>
          <label>
            Game daily reset
            <input
              type="time"
              value={s.dailyReset}
              onChange={(e) => update("dailyReset", e.target.value)}
            />
            <small>Local-time reset used for the Battle Underground daily attempts.</small>
          </label>
          <label>
            Theme
            <select
              value={s.theme}
              onChange={(e) => update("theme", e.target.value)}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </label>
          <label className="switch-row">
            Show ready counts in menu
            <input
              type="checkbox"
              checked={s.showAvailabilityIndicator}
              onChange={(e) =>
                update("showAvailabilityIndicator", e.target.checked)
              }
            />
          </label>
          <label className="switch-row">
            Start with Windows
            <input
              type="checkbox"
              checked={s.startWithWindows}
              onChange={(e) => update("startWithWindows", e.target.checked)}
            />
          </label>
          <label>
            Global shortcut
            <input
              placeholder="e.g. CommandOrControl+Shift+P"
              value={s.shortcut}
              onChange={(e) => {
                update("shortcut", e.target.value);
                window.desktop?.shortcut(e.target.value);
              }}
            />
          </label>
        </section>
        <section className="setting-card">
          <h3>Xmas Daily event dates</h3>
          <p>
            The Xmas Daily group is shown only during this annual date range.
            Existing progress and cooldown timestamps are kept when the event is hidden.
          </p>
          <div className="xmas-date-setting">
            <span>Event starts</span>
            <AnnualDateInput
              value={s.xmasSeasonStart}
              onChange={(value) => update("xmasSeasonStart", value)}
            />
          </div>
          <div className="xmas-date-setting">
            <span>Event ends (inclusive)</span>
            <AnnualDateInput
              value={s.xmasSeasonEnd}
              onChange={(value) => update("xmasSeasonEnd", value)}
            />
          </div>
        </section>
        <section className="setting-card">
          <h3>Notifications</h3>
          <p>Notify when an activity becomes available.</p>
          {kinds.map((k) => (
            <label key={k} className="switch-row">
              {labels[k]}
              <input
                type="checkbox"
                checked={s.notifications[k]}
                onChange={(e) =>
                  update("notifications", {
                    ...s.notifications,
                    [k]: e.target.checked,
                  })
                }
              />
            </label>
          ))}
        </section>
        <section className="setting-card">
          <h3>Data & privacy</h3>
          <p>
            Progress stays in your local app data folder. Automatic .bak created
            on saves.
          </p>
          <div className="data-actions">
            <button onClick={exportData}>
              <Download size={15} /> Export progress
            </button>
            <label className="upload">
              <FileUp size={15} /> Import progress
              <input
                type="file"
                accept="application/json"
                onChange={importData}
              />
            </label>
          </div>
          <button className="danger" onClick={reset}>
            <RotateCcw size={15} /> Reset all progress
          </button>
          <div className="data-path">
            Offline by design · no account or server
          </div>
        </section>
      </div>
      <div className="settings-column">
        <section className="setting-card appearance-card">
          <h3>Appearance</h3>
          <p>
            Choose one accent color for highlights, buttons, and active
            navigation.
          </p>
          <div className="accent-setting">
            <span>Interface accent</span>
            <div className="accent-options">
              {[
                { name: "Indigo", color: "#5865f2" },
                { name: "Mint", color: "#63ddb0" },
                { name: "Rose", color: "#eb459e" },
                { name: "Orange", color: "#f08c4b" },
                { name: "Green", color: "#57f287" },
                { name: "Gold", color: "#e9c46a" },
              ].map(({ name, color }) => (
                <button
                  key={name}
                  className={
                    s.accent === color
                      ? "accent-swatch selected"
                      : "accent-swatch"
                  }
                  style={{ backgroundColor: color }}
                  aria-label={"Use " + name + " accent"}
                  title={name}
                  onClick={() => update("accent", color)}
                >
                  {s.accent === color && <Check size={13} />}
                </button>
              ))}
              <label className="custom-accent" title="Choose a custom accent">
                <input
                  aria-label="Custom accent color"
                  type="color"
                  value={s.accent || "#63ddb0"}
                  onChange={(e) => update("accent", e.target.value)}
                />
                <span>Custom</span>
              </label>
            </div>
            <small>
              Region colors stay distinct from the interface accent.
            </small>
          </div>
        </section>
        <BackgroundPanel
          image={s.backgroundImage}
          onSelect={(v: string) => update("backgroundImage", v)}
          onClear={() => update("backgroundImage", "")}
        />
        <UpdatePanel
          feed={s.updateFeedUrl}
          onFeed={(v: string) => update("updateFeedUrl", v)}
        />
      </div>
    </div>
  );
}
function BossTierRoster() {
  const tiers: { tier: BossTier; label: string }[] = [
    { tier: "All", label: "All bosses" },
    { tier: "tier1", label: "Tier 1 · Best 20" },
    { tier: "tier2", label: "Tier 2 · Next 20" },
    { tier: "tier3", label: "Tier 3 · Remaining 9" },
  ];
  return (
    <section
      className="boss-tier-roster"
      aria-labelledby="boss-tier-roster-title"
    >
      <div className="boss-tier-roster-heading">
        <div>
          <h2 id="boss-tier-roster-title">Boss tiers</h2>
          <p>Browse the complete boss lists by tier.</p>
        </div>
        <span>49 bosses</span>
      </div>
      <div className="boss-tier-roster-grid">
        {tiers.map(({ tier, label }) => (
          <article className="boss-tier-roster-card" key={tier}>
            <header>
              <strong>{label}</strong>
              <span>{bossTierNames[tier].length}</span>
            </header>
            <ul>
              {bossTierNames[tier].map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
function App() {
  const mini = new URLSearchParams(location.search).has("mini");
  const skipNextSave = useRef(false);
  const reorderElements = useRef(new Map<string, HTMLElement>());
  const reorderAnimations = useRef(new WeakMap<HTMLElement, Animation>());
  const sidebarOrderPreviewRef = useRef<string[] | null>(null);
  const draggedEntryRef = useRef<string | null>(null);
  const draggedGroupKindRef = useRef<Kind | null>(null);
  const pendingOrderMoveRef = useRef<string | null>(null);
  const orderMoveTimerRef = useRef<number | null>(null);
  const [page, setPage] = useState("dashboard"),
    [progress, setProgress] = useState(blank),
    [loaded, setLoaded] = useState(false),
    [now, setNow] = useState(Date.now()),
    [query, setQuery] = useState(""),
    [region, setRegion] = useState("All regions"),
    [readyOnly, setReadyOnly] = useState(false),
    [undo, setUndo] = useState<{
      id: string;
      old?: number;
      action?: "mark" | "unmark";
      batch?: Record<string, { doneAt?: number } | undefined>;
    } | null>(null),
    [toast, setToast] = useState(""),
    [showSidebarManager, setShowSidebarManager] = useState(false),
    [groupDraft, setGroupDraft] = useState<{ id?: string; name: string; kinds: Kind[] } | null>(null),
    [draggingEntry, setDraggingEntry] = useState<string | null>(null),
    [draggingGroupKind, setDraggingGroupKind] = useState<Kind | null>(null),
    [expandedGroupCardId, setExpandedGroupCardId] = useState<string | null>(null),
    [expandedMiniTaskId, setExpandedMiniTaskId] = useState<string | null>(null),
    [sidebarOrderPreview, setSidebarOrderPreview] = useState<string[] | null>(null),
    [showResetConfirm, setShowResetConfirm] = useState(false);
  const xmasSeasonActive = isXmasSeason(
    now,
    progress.settings.xmasSeasonStart,
    progress.settings.xmasSeasonEnd,
  );
  useEffect(() => {
    (async () => {
      try {
        const raw = await window.desktop?.load();
        if (raw) {
          const p = JSON.parse(raw);
          const records = { ...(p.records || {}) };
          const oldMushroomTimes = Array.from(
            { length: 8 },
            (_, i) => records["petalburg-mushroom-" + (i + 1)]?.doneAt || 0,
          );
          const latestMushroomTime = Math.max(...oldMushroomTimes);
          if (latestMushroomTime && !records["petalburg-mushrooms"]?.doneAt)
            records["petalburg-mushrooms"] = { doneAt: latestMushroomTime };
          setProgress(mergeProgress({ ...p, records }));
        }
      } catch {
        setToast("Could not load saved progress; starting with defaults.");
      }
      setLoaded(true);
    })();
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    window.desktop
      ?.save(JSON.stringify(progress))
      .then((saved) => {
        if (!saved) setToast("Save failed.");
      })
      .catch(() => setToast("Save failed."));
  }, [progress, loaded]);
  useEffect(
    () =>
      window.desktop?.onDataReload((v) => {
        try {
          skipNextSave.current = true;
          setProgress(mergeProgress(JSON.parse(v)));
        } catch {
          setToast("Could not sync saved progress.");
        }
      }),
    [],
  );
  useEffect(() => {
    if (mini && loaded)
      window.desktop?.miniAlwaysOnTop(
        progress.settings.mini.alwaysOnTop !== false,
      );
  }, [mini, loaded, progress.settings.mini.alwaysOnTop]);
  useEffect(() => {
    if (progress.settings.theme === "light")
      document.body.dataset.theme = "light";
    else delete document.body.dataset.theme;
    document.documentElement.style.setProperty(
      "--accent",
      progress.settings.accent || "#63ddb0",
    );
  }, [progress.settings.theme, progress.settings.accent]);
  useEffect(() => {
    const image = progress.settings.backgroundImage;
    const root = document.documentElement;
    if (image) {
      root.style.setProperty("--user-background", 'url(\"' + image + '\")');
      document.querySelector(".app")?.classList.add("user-background");
    } else {
      root.style.removeProperty("--user-background");
      document.querySelector(".app")?.classList.remove("user-background");
    }
  }, [progress.settings.backgroundImage]);
  const duration = (a: Activity) => a.cooldownMs;
  const dailyComplete = (a: Activity, at: number) => {
    if (a.kind === "bug" || a.kind === "celadon" || a.kind === "news")
      return (
        new Date(at).toISOString().slice(0, 10) ===
        new Date(now).toISOString().slice(0, 10)
      );
    return new Date(at).toDateString() === new Date(now).toDateString();
  };
  const remaining = (a: Activity) => {
    const r = progress.records[a.id];
    if (a.reset === "daily" && r?.doneAt) {
      if (!dailyComplete(a, r.doneAt)) return 0;
      return untilUtcReset(now);
    }
    if (a.reset === "weekly" && r?.doneAt)
      return Math.max(0, 7 * 86400000 - (now - r.doneAt));
    if (r?.doneAt) {
      const d = duration(a);
      return d === undefined ? null : Math.max(0, d - (now - r.doneAt));
    }
    return 0;
  };
  const weeklyBossCount =
    progress.weeklyBosses.week === utcWeekKey(now)
      ? progress.weeklyBosses.defeated.length
      : 0;
  const status = (a: Activity) => {
    const rem = remaining(a);
    if (rem === null) return "unknown";
    return rem <= 0 ? "available" : "cooldown";
  };
  const canDoNow = (a: Activity) =>
    status(a) === "available" && !(a.kind === "boss" && weeklyBossCount >= 20);
  const activeCustomGroup = progress.settings.customGroups?.find(
    (group) => page === `group-${group.id}`,
  );
  const isCustomGroupPage = page.startsWith("group-");
  useEffect(() => {
    if (loaded && isCustomGroupPage && !activeCustomGroup) setPage("dashboard");
  }, [loaded, isCustomGroupPage, activeCustomGroup]);
  useEffect(() => {
    if (
      loaded &&
      page === "xmas" &&
      (!xmasSeasonActive || progress.settings.xmasDailyVisible === false)
    )
      setPage("dashboard");
  }, [loaded, page, xmasSeasonActive, progress.settings.xmasDailyVisible]);
  const readyNow = activities.filter(canDoNow);
  const availabilityTasks = activities.filter(
    (a) =>
      (page === "dashboard" ||
        a.kind === page ||
        activeCustomGroup?.kinds.includes(a.kind)) &&
      canDoNow(a),
  );
  const list = useMemo(
    () =>
      activities
        .filter(
          (a) =>
            page === "dashboard" ||
            page === "settings" ||
            a.kind === page ||
            !!activeCustomGroup?.kinds.includes(a.kind),
        )
        .filter(
          (a) =>
            (region === "All regions" || a.region === region) &&
            (!readyOnly || status(a) === "available") &&
            `${a.name} ${a.region} ${a.location} ${a.reward}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) => {
          if (page === "digging") {
            const completionOrder =
              Number(status(a) === "cooldown") -
              Number(status(b) === "cooldown");
            return (
              completionOrder || activities.indexOf(a) - activities.indexOf(b)
            );
          }
          return page === "dashboard" || activeCustomGroup
            ? kinds.indexOf(a.kind) - kinds.indexOf(b.kind) ||
                (a.kind === "digging"
                  ? activities.indexOf(a) - activities.indexOf(b)
                  : (remaining(a) ?? Infinity) - (remaining(b) ?? Infinity))
            : (remaining(a) ?? Infinity) - (remaining(b) ?? Infinity);
        }),
    [page, region, readyOnly, query, now, progress, activeCustomGroup],
  );
  const counters = {
    available: readyNow.length,
    cooldown: activities.filter((a) => status(a) === "cooldown").length,
    done: Object.values(progress.records).filter(
      (r) =>
        r.doneAt &&
        new Date(r.doneAt).toDateString() === new Date(now).toDateString(),
    ).length,
  };
  const updateSetting = (key: keyof Settings, value: any) =>
    setProgress((p) => ({ ...p, settings: { ...p.settings, [key]: value } }));
  const setDailyVisible = (kind: Kind, visible: boolean) => {
    updateSetting(
      "sidebarDailies",
      setSidebarDailyVisibility(
        progress.settings.sidebarDailies,
        kind,
        visible,
      ),
    );
    if (!visible && page === kind) setPage("dashboard");
  };
  const animateReorder = (commit: () => void) => {
    const before = new Map<string, { element: HTMLElement; rect: DOMRect }>();
    reorderElements.current.forEach((element, key) => {
      reorderAnimations.current.get(element)?.cancel();
      before.set(key, { element, rect: element.getBoundingClientRect() });
    });
    commit();
    requestAnimationFrame(() => {
      before.forEach(({ element, rect }, key) => {
        if (!element.isConnected) return;
        const next = reorderElements.current.get(key);
        if (!next) return;
        const moved = next.getBoundingClientRect();
        const dx = rect.left - moved.left;
        const dy = rect.top - moved.top;
        if (!dx && !dy) return;
        const animation = next.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0, 0)" },
          ],
          { duration: 150, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
        reorderAnimations.current.set(next, animation);
        animation.onfinish = () => {
          if (reorderAnimations.current.get(next) === animation)
            reorderAnimations.current.delete(next);
        };
      });
    });
  };
  const previewSidebarOrder = (
    dragged: string,
    target: string,
    after: boolean,
  ) => {
    const current = sidebarOrderPreviewRef.current;
    if (!current) return;
    const next = moveBeforeOrAfter(current, dragged, target, after);
    if (next === current || next.every((key, index) => key === current[index]))
      return;
    sidebarOrderPreviewRef.current = next;
    animateReorder(() => setSidebarOrderPreview(next));
  };
  const scheduleSidebarOrderPreview = (
    dragged: string,
    target: string,
    after: boolean,
  ) => {
    const pendingKey = `${dragged}|${target}|${after}`;
    if (pendingOrderMoveRef.current === pendingKey) return;
    if (orderMoveTimerRef.current !== null)
      window.clearTimeout(orderMoveTimerRef.current);
    pendingOrderMoveRef.current = pendingKey;
    orderMoveTimerRef.current = window.setTimeout(() => {
      if (pendingOrderMoveRef.current === pendingKey)
        previewSidebarOrder(dragged, target, after);
      pendingOrderMoveRef.current = null;
      orderMoveTimerRef.current = null;
    }, 0);
  };
  const clearPendingOrderMove = () => {
    if (orderMoveTimerRef.current !== null)
      window.clearTimeout(orderMoveTimerRef.current);
    orderMoveTimerRef.current = null;
    pendingOrderMoveRef.current = null;
  };
  const beginSidebarEntryDrag = (entry: string) => {
    const order = [
      ...(sidebarOrderPreviewRef.current ?? sidebarOrder),
    ];
    sidebarOrderPreviewRef.current = order;
    draggedEntryRef.current = entry;
    setSidebarOrderPreview(order);
    setDraggingEntry(entry);
  };
  const dragOverSidebarEntry = (target: string, after: boolean) => {
    const dragged = draggedEntryRef.current;
    if (dragged) scheduleSidebarOrderPreview(dragged, target, after);
  };
  const dropSidebarEntry = (target: string, after: boolean) => {
    const dragged = draggedEntryRef.current;
    clearPendingOrderMove();
    if (dragged) previewSidebarOrder(dragged, target, after);
    finishSidebarOrder();
  };
  const sidebarEntryDragProps = (entry: string) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent<HTMLElement>) => {
      beginSidebarEntryDrag(entry);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", entry);
    },
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      dragOverSidebarEntry(entry, e.clientY > rect.top + rect.height / 2);
    },
    onDrop: (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      dropSidebarEntry(entry, e.clientY > rect.top + rect.height / 2);
    },
    onDragEnd: cancelSidebarOrder,
  });
  const finishSidebarOrder = () => {
    clearPendingOrderMove();
    const order = sidebarOrderPreviewRef.current;
    if (order) updateSetting("sidebarOrder", order);
    sidebarOrderPreviewRef.current = null;
    draggedEntryRef.current = null;
    setSidebarOrderPreview(null);
    setDraggingEntry(null);
  };
  const cancelSidebarOrder = () => {
    clearPendingOrderMove();
    if (sidebarOrderPreviewRef.current) {
      sidebarOrderPreviewRef.current = null;
      animateReorder(() => setSidebarOrderPreview(null));
    }
    draggedEntryRef.current = null;
    setDraggingEntry(null);
  };
  const saveCustomGroup = () => {
    if (!groupDraft?.name.trim() || groupDraft.kinds.length === 0) return;
    const groups = progress.settings.customGroups ?? [];
    const updatedGroup = {
      id: groupDraft.id,
      name: groupDraft.name.trim(),
      kinds: [...groupDraft.kinds],
    };
    if (groupDraft.id) {
      updateSetting(
        "customGroups",
        groups.map((group) =>
          group.id === groupDraft.id
            ? { ...group, name: updatedGroup.name, kinds: updatedGroup.kinds }
            : group,
        ),
      );
      setGroupDraft(null);
      return;
    }
    let suffix = 1;
    while (groups.some((group) => group.id === `group-${suffix}`)) suffix++;
    const id = `group-${suffix}`;
    updateSetting("customGroups", [
      ...groups,
      {
        id,
        name: updatedGroup.name,
        kinds: updatedGroup.kinds,
      },
    ]);
    updateSetting("sidebarOrder", [
      ...(progress.settings.sidebarOrder ?? kinds.map(kindEntryKey)),
      groupEntryKey(id),
    ]);
    setGroupDraft(null);
  };
  const editCustomGroup = (group: CustomGroup) =>
    setGroupDraft({ id: group.id, name: group.name, kinds: [...group.kinds] });
  const reorderGroupDraftKind = (
    dragged: Kind,
    target: Kind,
    after: boolean,
  ) => {
    const current = groupDraft;
    if (!current) return;
    const nextKinds = moveBeforeOrAfter(current.kinds, dragged, target, after);
    if (nextKinds.every((kind, index) => kind === current.kinds[index])) return;
    animateReorder(() =>
      setGroupDraft((draft) =>
        draft ? { ...draft, kinds: nextKinds } : draft,
      ),
    );
  };
  const deleteCustomGroup = (group: NonNullable<Settings["customGroups"]>[number]) => {
    if (groupDraft?.id === group.id) setGroupDraft(null);
    updateSetting(
      "customGroups",
      (progress.settings.customGroups ?? []).filter((item) => item.id !== group.id),
    );
    updateSetting(
      "sidebarOrder",
      (progress.settings.sidebarOrder ?? kinds.map(kindEntryKey)).filter(
        (key) => key !== groupEntryKey(group.id),
      ),
    );
    if (page === `group-${group.id}`) setPage("dashboard");
  };
  const mark = (a: Activity) => {
    const old = progress.records[a.id]?.doneAt,
      week = utcWeekKey(now),
      currentDefeated =
        progress.weeklyBosses.week === week
          ? progress.weeklyBosses.defeated
          : [];
    if (old && remaining(a) !== 0) return;
    const doneAt = Date.now();
    setProgress((p) => {
      const defeated =
        p.weeklyBosses.week === week ? p.weeklyBosses.defeated : [];
      return {
        ...p,
        records: { ...p.records, [a.id]: { ...p.records[a.id], doneAt } },
        ...(a.kind === "boss"
          ? {
              weeklyBosses: {
                week,
                defeated: [...new Set([...defeated, a.id])].slice(0, 20),
              },
            }
          : {}),
        ...(a.kind === "celadon"
          ? {
              celadonStreak: p.celadonStreak + 1,
              celadonDay: nextCycleDay(p.celadonDay),
            }
          : a.kind === "news"
            ? { newsStreak: p.newsStreak + 1, newsDay: nextCycleDay(p.newsDay) }
            : {}),
      };
    });
    setUndo({ id: a.id, old, action: "mark" });
    setToast("Marked done · timestamp saved");
    setTimeout(() => setToast(""), 3500);
  };
  const unmark = (a: Activity) => {
    const old = progress.records[a.id]?.doneAt;
    if (!old) return;
    const week = utcWeekKey(now);
    setProgress((p) => ({
      ...p,
      records: {
        ...p.records,
        [a.id]: { ...p.records[a.id], doneAt: undefined },
      },
      ...(a.kind === "boss" && p.weeklyBosses.week === week
        ? {
            weeklyBosses: {
              ...p.weeklyBosses,
              defeated: p.weeklyBosses.defeated.filter((id) => id !== a.id),
            },
          }
        : {}),
      ...(a.kind === "celadon"
        ? {
            celadonStreak: Math.max(0, p.celadonStreak - 1),
            celadonDay: previousCycleDay(p.celadonDay),
          }
        : a.kind === "news"
          ? {
              newsStreak: Math.max(0, p.newsStreak - 1),
              newsDay: previousCycleDay(p.newsDay),
            }
          : {}),
    }));
    setUndo({ id: a.id, old, action: "unmark" });
    setToast("Completion cleared");
    setTimeout(() => setToast(""), 3500);
  };
  const undoMark = () => {
    if (!undo) return;
    if (undo.batch) {
      setProgress((p) => {
        const records = { ...p.records };
        for (const [id, record] of Object.entries(undo.batch!)) {
          if (record) records[id] = record;
          else delete records[id];
        }
        return { ...p, records };
      });
      setUndo(null);
      return;
    }
    const activity = activities.find((a) => a.id === undo.id),
      undoMarking = undo.action === "mark",
      week = utcWeekKey(now);
    setProgress((p) => {
      const records = { ...p.records };
      if (undo.old)
        records[undo.id] = { ...records[undo.id], doneAt: undo.old };
      else delete records[undo.id];
      const undoBoss =
          activity?.kind === "boss" &&
          (undoMarking || (!!undo.old && utcWeekKey(undo.old) === week)),
        defeated = p.weeklyBosses.week === week ? p.weeklyBosses.defeated : [];
      return {
        ...p,
        records,
        ...(undoBoss
          ? {
              weeklyBosses: {
                week,
                defeated: undoMarking
                  ? defeated.filter((id) => id !== undo.id)
                  : [...new Set([...defeated, undo.id])].slice(0, 20),
              },
            }
          : {}),
        ...(activity?.kind === "celadon"
          ? {
              celadonStreak: Math.max(
                0,
                p.celadonStreak + (undoMarking ? -1 : 1),
              ),
              celadonDay: undoMarking
                ? previousCycleDay(p.celadonDay)
                : nextCycleDay(p.celadonDay),
            }
          : activity?.kind === "news"
            ? {
                newsStreak: Math.max(0, p.newsStreak + (undoMarking ? -1 : 1)),
                newsDay: undoMarking
                  ? previousCycleDay(p.newsDay)
                  : nextCycleDay(p.newsDay),
              }
            : {}),
      };
    });
    setUndo(null);
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
        type: "application/json",
      }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pro-activity-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f)
      f.text()
        .then((t) => {
          setProgress(mergeProgress(JSON.parse(t)));
        })
        .catch(() => setToast("Invalid JSON file."));
  };
  const reset = () => {
    setShowResetConfirm(true);
  };
  const confirmReset = () => {
    setProgress({
      ...blank,
      weeklyBosses: { week: utcWeekKey(now), defeated: [] },
      settings: progress.settings,
    });
    setShowResetConfirm(false);
  };
  useEffect(() => {
    const week = utcWeekKey(now);
    setProgress((p) =>
      p.weeklyBosses.week === week
        ? p
        : { ...p, weeklyBosses: { week, defeated: [] } },
    );
  }, [now]);
  const markNotif = (a: Activity) => {
    const r = remaining(a);
    if (
      r !== null &&
      r > 0 &&
      r < 60000 &&
      progress.settings.notifications[a.kind]
    )
      window.desktop?.notify(`${a.name} ready`, a.location);
  };
  useEffect(() => {
    activities.forEach(markNotif);
  }, [now]);
  const activityCard = (a: Activity) => {
    const expanded = !!activeCustomGroup && expandedGroupCardId === a.id;
    let expandedDetails: React.ReactNode = null;
    if (expanded) {
      if (a.kind === "celadon")
        expandedDetails = (
          <CyclePanel
            title="Celadon Daily"
            day={progress.celadonDay}
            rewards={celadonRewards[progress.celadonDay - 1]}
            quantity={celadonQuantities[progress.celadonDay - 1]}
            choiceReward={progress.celadonDay === 7 ? celadonRewards[6].slice(1) : null}
            streak={progress.celadonStreak}
            task={progress.celadonTask}
            species={celadonSpecies}
            onTask={(value: string) => setProgress((p) => ({ ...p, celadonTask: value }))}
            onDayChange={(day: number) => setProgress((p) => ({ ...p, celadonDay: day }))}
            onComplete={() => mark(a)}
            extra="Every 25th task: Trainer Tower Pass. Requested Pokemon must be freshly caught."
          />
        );
      else if (a.kind === "news")
        expandedDetails = (
          <CyclePanel
            title="News Press"
            day={progress.newsDay}
            rewards={newsRewards[progress.newsDay - 1]}
            streak={progress.newsStreak}
            task={progress.newsTask}
            species={progress.newsDay <= 5 ? newsCommonSpecies : newsRareSpecies}
            speciesNote={progress.newsDay <= 5 ? "Eligible request pool: Days 1-5" : "Eligible request pool: Days 6-7"}
            onTask={(value: string) => setProgress((p) => ({ ...p, newsTask: value }))}
            onDayChange={(day: number) => setProgress((p) => ({ ...p, newsDay: day }))}
            onComplete={() => mark(a)}
            extra="Submit an OT Pokemon caught after the request. Resets at 00:00 GMT. Shiny doubles rewards. Every 25 requests: 48-hour Safari Pass."
          />
        );
      else if (a.kind === "bug") expandedDetails = <BugRewards />;
      else if (a.kind === "mushrooms") expandedDetails = <MushroomInfo />;
      else if (a.kind === "digging") expandedDetails = <DiggingInfo />;
    }
    return (
      <ActivityCard
        key={a.id}
        a={a}
        state={status(a)}
        remaining={remaining(a)}
        doneAt={
          progress.records[a.id]?.doneAt && remaining(a) !== 0
            ? progress.records[a.id]?.doneAt
            : undefined
        }
        onMark={() => mark(a)}
        onUnmark={() => unmark(a)}
        onWiki={() => window.desktop?.open(a.wiki)}
        onNavigationWiki={() => window.desktop?.open(navigationDevicesWiki)}
        showExpand={!!activeCustomGroup}
        expanded={expanded}
        onToggleExpand={() =>
          setExpandedGroupCardId(expanded ? null : a.id)
        }
        expandedDetails={expandedDetails}
      />
    );
  };
  const markBatch = (items: Activity[], description: string) => {
    const readyItems = items.filter((a) => status(a) === "available");
    const skipped = items.length - readyItems.length;
    if (!readyItems.length) {
      setToast("No tasks are available in this region.");
      return;
    }
    const batch: Record<string, { doneAt?: number } | undefined> = {};
    for (const a of readyItems) batch[a.id] = progress.records[a.id];
    const stamp = Date.now();
    setProgress((p) => {
      const records = { ...p.records };
      for (const a of readyItems)
        records[a.id] = { ...p.records[a.id], doneAt: stamp };
      return { ...p, records };
    });
    setUndo({ id: "region-batch", batch });
    setToast(
      "Marked " +
        readyItems.length +
        " ready " +
        description +
        " done" +
        (skipped ? " · skipped " + skipped + " on cooldown" : ""),
    );
  };
  const markRegion = (region: string) =>
    markBatch(
      activities.filter((a) => a.kind === page && a.region === region),
      region + " region",
    );
  const markAllRegions = () =>
    markBatch(
      activities.filter((a) => a.kind === page),
      "activities across all regions",
    );
  const customGroups = progress.settings.customGroups ?? [];
  const sidebarOrder =
    sidebarOrderPreview ??
    progress.settings.sidebarOrder ??
    normalizeSidebarOrder([], customGroups);
  const visibleSidebarEntries = sidebarOrder.filter((key) => {
    if (key.startsWith("kind:"))
      return progress.settings.sidebarDailies[key.slice(5) as Kind] !== false;
    if (key === "xmas")
      return xmasSeasonActive && progress.settings.xmasDailyVisible !== false;
    if (key.startsWith("group:"))
      return customGroups.some((group) => groupEntryKey(group.id) === key);
    return false;
  });
  const visibleNav = ["dashboard", ...visibleSidebarEntries, "settings"];
  const visibleDailies = visibleSidebarEntries.flatMap((key) =>
    key.startsWith("kind:") ? [key.slice(5) as Kind] : [],
  );
  const dashboardSections = (activeCustomGroup?.kinds ?? kinds).map((kind) => {
    if (activeCustomGroup && !activeCustomGroup.kinds.includes(kind)) return null;
    const group = list.filter((a) => a.kind === kind);
    if (!group.length) return null;
    const Icon = icons[kind];
    const readyCount = group.filter(canDoNow).length;
    return (
      <section
        className={`dashboard-task-group ${kind === "loveisland" ? "task-love-island" : `task-${kind}`}`}
        key={kind}
      >
        <header className="dashboard-task-heading">
          <span className="dashboard-task-icon">
            <Icon size={16} />
          </span>
          <span className="dashboard-task-heading-copy">
            <strong>{labels[kind]}</strong>
            <small>
              {group.length} {group.length === 1 ? "task" : "tasks"} ·{" "}
              {readyCount} ready
            </small>
          </span>
        </header>
        {kind === "digging" || kind === "pokestops" ? (
          [...new Set(group.map((a) => a.region))].map((region) => {
            const regionalTasks = group.filter((a) => a.region === region);
            return (
              <section className="dashboard-region" key={region}>
                <div className="dashboard-region-heading">
                  {region}
                  <span>{regionalTasks.length}</span>
                </div>
                <div className="cards">{regionalTasks.map(activityCard)}</div>
              </section>
            );
          })
        ) : (
          <div className="cards">{group.map(activityCard)}</div>
        )}
      </section>
    );
  });
  const legacyMiniActivity = activities.find(
    (a) => a.id === progress.settings.mini.selectedActivity,
  );
  const savedMiniKind = (progress.settings.mini.selectedKind ??
    legacyMiniActivity?.kind ??
    "digging") as Kind;
  const miniDailyOptions = sidebarOrder.flatMap((entry) => {
    if (entry.startsWith("kind:")) {
      const kind = entry.slice(5) as Kind;
      return progress.settings.sidebarDailies[kind] === false
        ? []
        : [
            {
              value: entry,
              label: labels[kind],
              kinds: [kind],
              kind,
              groupId: undefined as string | undefined,
            },
          ];
    }
    if (entry.startsWith("group:")) {
      const group = customGroups.find(
        (item) => groupEntryKey(item.id) === entry,
      );
      return group
        ? [
            {
              value: entry,
              label: group.name,
              kinds: group.kinds,
              kind: undefined as Kind | undefined,
              groupId: group.id as string | undefined,
            },
          ]
        : [];
    }
    return [];
  });
  const savedMiniDaily =
    progress.settings.mini.selectedDaily ?? `kind:${savedMiniKind}`;
  const miniDaily =
    miniDailyOptions.find((option) => option.value === savedMiniDaily) ??
    miniDailyOptions[0];
  const miniDailyKinds = miniDaily?.kinds ?? [];
  const miniKind = miniDaily?.kind ?? miniDailyKinds[0] ?? savedMiniKind;
  const miniDailyHidden = !miniDaily;
  const miniHasBoss = miniDailyKinds.includes("boss");
  const miniRegion = progress.settings.mini.selectedRegion ?? "All regions";
  const selectedBossTier = progress.settings.mini.selectedBossTier;
  const miniRegions = [
    "All regions",
    ...new Set(
      activities
        .filter((a) => miniDailyKinds.includes(a.kind))
        .map((a) => a.region),
    ),
  ];
  const miniActivities = activities
    .filter(
      (a) =>
        !miniDailyHidden &&
        miniDailyKinds.includes(a.kind) &&
        (miniRegion === "All regions" || a.region === miniRegion) &&
        (a.kind !== "boss" ||
          (!!selectedBossTier &&
            bossTierNames[selectedBossTier].includes(a.name))),
    )
    .sort((a, b) => {
      const aDone =
        !!progress.records[a.id]?.doneAt &&
        remaining(a) !== null &&
        remaining(a)! > 0;
      const bDone =
        !!progress.records[b.id]?.doneAt &&
        remaining(b) !== null &&
        remaining(b)! > 0;
      const kindOrder = miniDaily?.groupId
        ? miniDailyKinds.indexOf(a.kind) - miniDailyKinds.indexOf(b.kind)
        : 0;
      return (
        kindOrder ||
        Number(aDone) - Number(bDone) ||
        (miniKind === "digging"
          ? activities.indexOf(a) - activities.indexOf(b)
          : (remaining(a) ?? Infinity) - (remaining(b) ?? Infinity))
      );
    });
  const miniReadyCount = miniActivities.filter(
    (a) => remaining(a) === 0,
  ).length;
  const miniCooldownCount = miniActivities.filter((a) => {
    const rem = remaining(a);
    return rem !== null && rem > 0;
  }).length;
  const miniBossGroups =
    miniHasBoss
      ? ["Kanto", "Johto", "Hoenn", "Sinnoh"]
          .filter((region) => miniActivities.some((a) => a.region === region))
          .map((region) => ({
            region,
            activities: miniActivities.filter((a) => a.region === region),
          }))
      : [];
  const renderMiniActivity = (a: Activity) => {
    const rem = remaining(a),
      taskInfoExpanded = expandedMiniTaskId === a.id,
      done = !!progress.records[a.id]?.doneAt && rem !== null && rem > 0,
      state = done
        ? "done"
        : rem === 0
          ? "ready"
          : rem === null
            ? "unknown"
            : "cooldown";
    return (
      <article className={`mini-task-row ${state}`} key={a.id}>
        <span className="mini-task-status" aria-hidden="true" />
        <div className="mini-row-copy">
          <div className="mini-row-heading">
            <strong>{a.name}</strong>
            <span className="mini-region-badge">{a.region}</span>
            {(miniDaily?.groupId || a.kind === "bug") && (
              <button
                type="button"
                className="mini-bug-card-expand"
                aria-expanded={taskInfoExpanded}
                aria-label={taskInfoExpanded ? "Hide task details" : "Show task details"}
                title={taskInfoExpanded ? "Hide details" : "Show details"}
                onClick={(event) => {
                  event.stopPropagation();
                  setExpandedMiniTaskId(taskInfoExpanded ? null : a.id);
                }}
              >
                {taskInfoExpanded ? "−" : "+"}
              </button>
            )}
          </div>
          <small>{a.location}</small>
          {a.requirement && (
            <small className="mini-row-detail">
              Requirement: {a.requirement}
            </small>
          )}
          {a.bossId && <BossStrategyDetails bossId={a.bossId} compact />}
        </div>
        <div className="mini-row-timer">
      <b className={rem === 0 ? "ready" : ""}>
            {rem === null ? "Unknown" : rem === 0 ? "" : countdown(rem)}
          </b>
          <button
            disabled={rem === null || (rem > 0 && !done)}
            className={done ? "mini-row-undo" : "mini-row-mark"}
            aria-label={
              done
                ? "Undo completion for " + a.name
                : "Mark " + a.name + " done"
            }
            title={done ? "Undo completion" : "Mark as done"}
            onClick={() => (done ? unmark(a) : mark(a))}
          >
            <Check size={14} />
            <span>{done ? "Undo" : "Mark as done"}</span>
          </button>
        </div>
        {taskInfoExpanded && (
          <div className="mini-bug-card-details">
            {a.kind === "bug" ? (
              <MiniBugDetails />
            ) : (
              <MiniActivityDetails
                activity={a}
                celadonDay={progress.celadonDay}
                newsDay={progress.newsDay}
              />
            )}
          </div>
        )}
      </article>
    );
  };
  if (mini)
    return (
      <main className="mini">
        <header className="mini-topbar">
          <div className="mini-brand">
            <img
              className="app-logo mini-logo"
              src="./logo.png"
              alt="PRO Activity Tracker"
            />
            <div>
              <strong>PRO tracker</strong>
              <small>QUICK TASKS</small>
            </div>
          </div>
          <div className="mini-head-actions">
            <button
              className="mini-open"
              onClick={() => window.desktop?.main()}
            >
              Open app
            </button>
            <button
              className="mini-close"
              aria-label="Close mini window"
              title="Close"
              onClick={() => window.desktop?.closeMini()}
            >
              <X size={15} />
            </button>
          </div>
        </header>
        <div className="mini-select-grid">
          {miniDailyOptions.length > 0 ? (
            <MiniPicker
              label="Dailies"
              value={miniDaily?.value ?? ""}
              options={miniDailyOptions.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
              onChange={(value) => {
                const selected = miniDailyOptions.find(
                  (option) => option.value === value,
                );
                setProgress((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    mini: {
                      ...p.settings.mini,
                      selectedDaily: value,
                      selectedKind: selected?.kind,
                      selectedRegion: activities.some(
                        (a) =>
                          selected?.kinds.includes(a.kind) &&
                          a.region === p.settings.mini.selectedRegion,
                      )
                        ? p.settings.mini.selectedRegion
                        : "All regions",
                    },
                  },
                }));
              }}
            />
          ) : (
            <div className="mini-select-label">
              <span>Dailies</span>
              <div className="mini-no-dailies">No dailies visible</div>
            </div>
          )}
          {!miniDailyHidden && (
            <MiniPicker
              label="Region"
              value={miniRegion}
              options={miniRegions.map((region) => ({
                value: region,
                label: region,
              }))}
              onChange={(value) =>
                setProgress((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    mini: { ...p.settings.mini, selectedRegion: value },
                  },
                }))
              }
            />
          )}
          {!miniDailyHidden && miniHasBoss && (
            <MiniPicker
              label="Boss tier"
              value={selectedBossTier ?? ""}
              options={bossTierOptions}
              onChange={(value) =>
                setProgress((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    mini: {
                      ...p.settings.mini,
                      selectedBossTier: value ? (value as BossTier) : undefined,
                    },
                  },
                }))
              }
            />
          )}
        </div>
        <section className="mini-overview">
          <div className="mini-overview-title">
            <strong>{miniDaily?.label ?? labels[miniKind]}</strong>
            <span className="mini-region-badge">{miniRegion}</span>
          </div>
          <div className="mini-overview-counts">
            <span className="mini-ready-count">
              <b>{miniReadyCount}</b> ready
            </span>
            <span>
              <b>{miniCooldownCount}</b> cooling
            </span>
          </div>
        </section>
        {!miniDailyHidden && miniHasBoss && (
          <WeeklyBossTracker count={weeklyBossCount} now={now} compact />
        )}
        {miniDailyHidden ? (
          <div className="mini-empty">
            This daily is hidden from the sidebar. Open the app to customize
            your sidebar.
          </div>
        ) : (
          miniHasBoss &&
          !selectedBossTier && (
            <p className="mini-tier-placeholder">
              Choose a boss tier to review only its bosses.
            </p>
          )
        )}
        {!miniDailyHidden && (
          <div
            className={`mini-task-list ${miniDailyKinds.includes("bug") ? "mini-task-list-bug" : ""}`}
          >
            {miniKind === "boss" && !miniDaily?.groupId
              ? miniBossGroups.map((group) => (
                  <section className="mini-boss-region" key={group.region}>
                    <h3>
                      {group.region}
                      <span>{group.activities.length}</span>
                    </h3>
                    {group.activities.map(renderMiniActivity)}
                  </section>
                ))
              : miniActivities.map(renderMiniActivity)}
          </div>
        )}
        <label className="mini-always-top">
          <input
            type="checkbox"
            checked={progress.settings.mini.alwaysOnTop !== false}
            onChange={(e) => {
              const enabled = e.target.checked;
              setProgress((p) => ({
                ...p,
                settings: {
                  ...p.settings,
                  mini: { ...p.settings.mini, alwaysOnTop: enabled },
                },
              }));
              window.desktop?.miniAlwaysOnTop(enabled);
            }}
          />
          <span>Keep mini window on top</span>
          <small>
            Works in windowed or borderless mode. Exclusive fullscreen blocks
            desktop overlays.
          </small>
        </label>
      </main>
    );
  return (
    <div className="app">
      <aside>
        <div className="brand">
          <img
            className="app-logo brand-logo"
            src="./logo.png"
            alt="PRO Activity Tracker"
          />
          <div>
            <b>PRO Activity</b>
            <small>TRACKER</small>
          </div>
        </div>
        <div className="nav-label">DAILY TASK</div>
        {visibleNav.map((entry) => {
          if (entry.startsWith("group:")) {
            const group = customGroups.find(
              (item) => groupEntryKey(item.id) === entry,
            );
            if (!group) return null;
            const groupPage = `group-${group.id}`;
            const readyCount = activities.filter(
              (activity) =>
                group.kinds.includes(activity.kind) && canDoNow(activity),
            ).length;
            return (
              <button
                key={entry}
                className={`nav ${page === groupPage ? "active" : ""}`}
                onClick={() => setPage(groupPage)}
              >
                <Layers size={17} />
                <span className="custom-group-nav-name">{group.name}</span>
                {progress.settings.showAvailabilityIndicator && readyCount > 0 && (
                  <span className="nav-count">{readyCount}</span>
                )}
              </button>
            );
          }
          const n = entry.startsWith("kind:") ? entry.slice(5) : entry;
          const Icon = icons[n];
          return (
            <button
              key={entry}
              className={`nav ${page === n ? "active" : ""}`}
              onClick={() => setPage(n)}
            >
              <Icon size={17} />
              <span>{labels[n]}</span>
              {progress.settings.showAvailabilityIndicator &&
                n === "dashboard" &&
                counters.available > 0 && (
                  <span className="nav-count">{counters.available}</span>
                )}
              {progress.settings.showAvailabilityIndicator &&
                entry.startsWith("kind:") &&
                activities.some((a) => a.kind === n && canDoNow(a)) && (
                  <span className="nav-count">
                    {
                      activities.filter((a) => a.kind === n && canDoNow(a))
                        .length
                    }
                  </span>
                )}
            </button>
          );
        })}
        {visibleDailies.length === 0 &&
          !visibleSidebarEntries.some(
            (entry) => entry.startsWith("group:") || entry === "xmas",
          ) && (
          <div className="sidebar-empty">All dailies are hidden.</div>
          )}
        <button
          type="button"
          className="manage-dailies"
          onClick={() => setShowSidebarManager(true)}
        >
          <SettingsIcon size={15} />
          <span>Customize sidebar</span>
        </button>
        {showSidebarManager && (
          <div
            className="sidebar-modal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowSidebarManager(false);
            }}
          >
            <section
              className="sidebar-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sidebar-modal-title"
            >
              <header>
                <div>
                  <h2 id="sidebar-modal-title">Customize sidebar</h2>
                  <p>Drag dailies and groups to arrange the sidebar. Toggle daily visibility.</p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setShowSidebarManager(false)}
                >
                  <X size={17} />
                </button>
              </header>
              <h3 className="sidebar-order-title">Sidebar order</h3>
              <div className="sidebar-daily-options">
                {sidebarOrder.map((entry) => {
                  const kind = entry.startsWith("kind:")
                    ? (entry.slice(5) as Kind)
                    : null;
                  const group = entry.startsWith("group:")
                    ? customGroups.find(
                        (item) => groupEntryKey(item.id) === entry,
                      )
                    : null;
                  const isXmas = entry === "xmas";
                  if (!kind && !group && !isXmas) return null;
                  return (
                    <div
                      key={entry}
                      ref={(node) => {
                        if (node)
                          reorderElements.current.set(`entry:${entry}`, node);
                        else reorderElements.current.delete(`entry:${entry}`);
                      }}
                      className={`sidebar-order-entry ${draggingEntry === entry ? "dragging" : ""}`}
                      aria-grabbed={draggingEntry === entry}
                      {...sidebarEntryDragProps(entry)}
                    >
                      <GripVertical size={15} aria-hidden="true" />
                      {kind ? (
                        <label className="switch-row">
                          <span>{labels[kind]}</span>
                          <input
                            type="checkbox"
                            checked={progress.settings.sidebarDailies[kind] !== false}
                            onChange={(e) =>
                              setDailyVisible(kind, e.target.checked)
                            }
                          />
                        </label>
                      ) : isXmas ? (
                        <label className="switch-row">
                          <span>{labels.xmas}</span>
                          <input
                            type="checkbox"
                            checked={progress.settings.xmasDailyVisible !== false}
                            onChange={(e) => {
                              updateSetting("xmasDailyVisible", e.target.checked);
                              if (!e.target.checked && page === "xmas")
                                setPage("dashboard");
                            }}
                          />
                        </label>
                      ) : (
                        <>
                          <div className="sidebar-order-group-copy">
                            <strong>{group!.name}</strong>
                            <div className="custom-group-badges">
                              {group!.kinds.map((groupKind) => (
                                <span key={groupKind}>{labels[groupKind]}</span>
                              ))}
                            </div>
                          </div>
                          <div className="custom-group-actions">
                            <button
                              type="button"
                              className="custom-group-edit"
                              title={`Edit ${group!.name}`}
                              aria-label={`Edit ${group!.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                editCustomGroup(group!);
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="custom-group-delete"
                              title={`Delete ${group!.name}`}
                              aria-label={`Delete ${group!.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteCustomGroup(group!);
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <section className="custom-group-manager">
                <h3>{groupDraft?.id ? "Edit custom group" : "Custom groups"}</h3>
                <button
                  type="button"
                  className="custom-group-add"
                  onClick={() => setGroupDraft({ name: "", kinds: [] })}
                  disabled={groupDraft !== null}
                >
                  + New group
                </button>
                {groupDraft && (
                  <div className="custom-group-form">
                    <label className="custom-group-name">
                      Group name
                      <input
                        autoFocus
                        value={groupDraft.name}
                        onChange={(e) =>
                          setGroupDraft({ ...groupDraft, name: e.target.value })
                        }
                        placeholder="e.g. Kanto Run"
                      />
                    </label>
                    {groupDraft.kinds.length > 0 && (
                      <div className="custom-group-kind-order-section">
                        <span>Order in group (drag to reorder)</span>
                        <div className="custom-group-kind-order">
                          {groupDraft.kinds.map((kind) => (
                            <div
                              key={kind}
                              ref={(node) => {
                                const key = `group-kind:${kind}`;
                                if (node) reorderElements.current.set(key, node);
                                else reorderElements.current.delete(key);
                              }}
                              className={`custom-group-kind-order-row ${draggingGroupKind === kind ? "dragging" : ""}`}
                              draggable
                              onDragStart={(e) => {
                                draggedGroupKindRef.current = kind;
                                setDraggingGroupKind(kind);
                                e.dataTransfer.effectAllowed = "move";
                                e.dataTransfer.setData("text/plain", kind);
                              }}
                              onDragOver={(e) => {
                                e.preventDefault();
                                const dragged = draggedGroupKindRef.current;
                                if (dragged) {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  reorderGroupDraftKind(
                                    dragged,
                                    kind,
                                    e.clientY > rect.top + rect.height / 2,
                                  );
                                }
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const dragged = draggedGroupKindRef.current;
                                if (dragged) {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  reorderGroupDraftKind(
                                    dragged,
                                    kind,
                                    e.clientY > rect.top + rect.height / 2,
                                  );
                                }
                              }}
                              onDragEnd={() => {
                                draggedGroupKindRef.current = null;
                                setDraggingGroupKind(null);
                              }}
                            >
                              <GripVertical size={13} aria-hidden="true" />
                              <span>{labels[kind]}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="custom-group-kind-options">
                      {kinds.map((kind) => (
                        <label key={kind}>
                          <input
                            type="checkbox"
                            checked={groupDraft.kinds.includes(kind)}
                            onChange={(e) =>
                              setGroupDraft({
                                ...groupDraft,
                                kinds: e.target.checked
                                  ? [...groupDraft.kinds, kind]
                                  : groupDraft.kinds.filter((item) => item !== kind),
                              })
                            }
                          />
                          {labels[kind]}
                        </label>
                      ))}
                    </div>
                    <div className="custom-group-form-actions">
                      <button
                        type="button"
                        onClick={saveCustomGroup}
                        disabled={!groupDraft.name.trim() || groupDraft.kinds.length === 0}
                      >
                        {groupDraft.id ? "Save changes" : "Save group"}
                      </button>
                      <button type="button" onClick={() => setGroupDraft(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </section>
          </div>
        )}
        <div className="sidebar-foot">
          <div className="offline">
            <i /> Offline · local save
          </div>
          <small>Pokémon Revolution Online</small>
          <small className="sidebar-version">v{packageInfo.version}</small>
        </div>
      </aside>
      <section className="main">
        <div style={{ position: "absolute", top: 12, right: 16, zIndex: 10, display: "flex", alignItems: "center", gap: 8 }}>
          <button
            className="mini-launch-btn"
            title="Open the mini task window"
            onClick={() => window.desktop?.mini()}
          >
            <Minus size={16} />
            <span>Mini window</span>
          </button>
          <img
            className="app-logo avatar-logo"
            src="./logo.png"
            alt="PRO Activity Tracker"
            style={{ width: 27, height: 27 }}
          />
        </div>
        <main className="content">
          <div className="page-head">
            <div>
              <div className="eyebrow">PERSONAL ACTIVITY LOG</div>
              <h1>
                {page === "dashboard"
                  ? "What can I do now?"
                  : activeCustomGroup?.name ?? labels[page] ?? "Dashboard"}
              </h1>
              <p>
                {page === "dashboard" || activeCustomGroup
                  ? "Your PRO routine, at a glance. Timers are calculated from saved timestamps."
                  : page === "settings"
                    ? "Preferences and local data controls."
                    : "Track availability, rewards and your next visit."}
              </p>
            </div>
          </div>
          {page === "dashboard" && (
            <>
              <div className="stats">
                <Stat
                  label="AVAILABLE"
                  value={counters.available}
                  color="green"
                  icon={<Check />}
                />
                <Stat
                  label="ON COOLDOWN"
                  value={counters.cooldown}
                  color="amber"
                  icon={<Clock3 />}
                />
                <Stat
                  label="DONE TODAY"
                  value={counters.done}
                  color="blue"
                  icon={<CalendarDays />}
                />
              </div>
            </>
          )}
          {page === "settings" ? (
            <SettingsPanel
              progress={progress}
              update={updateSetting}
              reset={reset}
              exportData={exportData}
              importData={importData}
            />
          ) : page === "xmas" ? (
            <XmasDailyPanel
              value={progress.xmasDaily}
              now={now}
              dailyReset={progress.settings.dailyReset}
              pageLayout
              onChange={(xmasDaily) =>
                setProgress((p) => ({ ...p, xmasDaily }))
              }
            />
          ) : (
            <>
              <div className="toolbar">
                <div className="search">
                  <Search size={16} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search activities, places, rewards…"
                  />
                </div>
                <div className="filters">
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  >
                    <option>All regions</option>
                    {[...new Set(activities.map((a) => a.region))].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  <button
                    className={`filter ${readyOnly ? "selected" : ""}`}
                    onClick={() => setReadyOnly(!readyOnly)}
                  >
                    <Check size={14} /> Available
                  </button>
                  {page !== "dashboard" && !isCustomGroupPage && (
                    <button
                      className="wiki-btn toolbar-wiki-btn"
                      onClick={() =>
                        window.desktop?.open(wiki[page as keyof typeof wiki])
                      }
                    >
                      Open wiki
                    </button>
                  )}
                </div>
              </div>
              {(page === "boss" ||
                activeCustomGroup?.kinds.includes("boss")) && (
                <WeeklyBossTracker count={weeklyBossCount} now={now} />
              )}
              {page === "celadon" && (
                <CyclePanel
                  title="Celadon Daily"
                  day={progress.celadonDay}
                  rewards={celadonRewards[progress.celadonDay - 1]}
                  quantity={celadonQuantities[progress.celadonDay - 1]}
                  choiceReward={progress.celadonDay === 7 ? celadonRewards[6].slice(1) : null}
                  streak={progress.celadonStreak}
                  task={progress.celadonTask}
                  species={celadonSpecies}
                  onTask={(v: string) =>
                    setProgress((p) => ({ ...p, celadonTask: v }))
                  }
                  onDayChange={(day: number) =>
                    setProgress((p) => ({ ...p, celadonDay: day }))
                  }
                  onComplete={() => {
                    const a = activities.find((x) => x.id === "celadon")!;
                    mark(a);
                  }}
                  extra="Every 25th task: Trainer Tower Pass. Requested Pokemon must be freshly caught."
                />
              )}
              {page === "news" && (
                <CyclePanel
                  title="News Press"
                  day={progress.newsDay}
                  rewards={newsRewards[progress.newsDay - 1]}
                  streak={progress.newsStreak}
                  task={progress.newsTask}
                  species={
                    progress.newsDay <= 5 ? newsCommonSpecies : newsRareSpecies
                  }
                  speciesNote={
                    progress.newsDay <= 5
                      ? "Eligible request pool: Days 1-5"
                      : "Eligible request pool: Days 6-7"
                  }
                  onTask={(v: string) =>
                    setProgress((p) => ({ ...p, newsTask: v }))
                  }
                  onDayChange={(day: number) =>
                    setProgress((p) => ({ ...p, newsDay: day }))
                  }
                  onComplete={() => {
                    const a = activities.find((x) => x.id === "news")!;
                    mark(a);
                  }}
                  extra="Submit an OT Pokemon caught after the request. Resets at 00:00 GMT. Shiny doubles rewards. Every 25 requests: 48-hour Safari Pass."
                />
              )}
              {(page === "dashboard" || activeCustomGroup) && (
                <div className="section-caption">
                  <span>{activeCustomGroup?.name ?? "YOUR ACTIVITIES"}</span>
                  <span>{list.length} TRACKED</span>
                </div>
              )}
              {page === "digging" && <DiggingInfo />}
              <div className="activities-scroll">
                {page === "dashboard" || activeCustomGroup ? (
                  <>
                    {page === "dashboard" && xmasSeasonActive && (
                      <XmasDailyPanel
                        value={progress.xmasDaily}
                        now={now}
                        dailyReset={progress.settings.dailyReset}
                        onChange={(xmasDaily) =>
                          setProgress((p) => ({ ...p, xmasDaily }))
                        }
                      />
                    )}
                    {dashboardSections}
                  </>
                ) : page === "digging" || page === "pokestops" ? (
                  [...new Set(list.map((a) => a.region))].map((region) => {
                    const group = list.filter((a) => a.region === region);
                    const readyCount = group.filter(
                      (a) => status(a) === "available",
                    ).length;
                    return (
                      <section
                        className={
                          "region-group region-" +
                          region.toLowerCase().replace(/[^a-z0-9]+/g, "-")
                        }
                        key={region}
                      >
                        <div className="region-heading">
                          <span>
                            {region} <small>{group.length} tracked</small>
                          </span>
                          <button
                            className="region-complete"
                            disabled={readyCount === 0}
                            title="Only tasks Available will be marked"
                            onClick={() => markRegion(region)}
                          >
                            Mark {readyCount} ready tasks
                          </button>
                        </div>
                        <div className="cards">{group.map(activityCard)}</div>
                      </section>
                    );
                  })
                ) : (
                  <>
                    {page === "bug" && <BugRewards />}
                    {page === "mushrooms" && <MushroomInfo />}
                    <div className="cards">{list.map(activityCard)}</div>
                  </>
                )}
              </div>
              {list.length === 0 && (
                <div className="empty">
                  <CircleHelp />
                  <p>No activities match these filters.</p>
                </div>
              )}
            </>
          )}
        </main>
      </section>
      {toast && (
        <div className="toast">
          {toast}
          {undo && (
            <button onClick={undoMark}>
              <Undo2 size={14} /> Undo
            </button>
          )}
          <button className="dismiss" onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {showResetConfirm && (
        <div className="sidebar-modal-backdrop">
          <section
            className="sidebar-modal reset-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
          >
            <header>
              <div>
                <h2 id="reset-confirm-title">PRO Activity Tracker</h2>
                <p>Reset all saved progress and logs? This cannot be undone.</p>
              </div>
            </header>
            <div className="custom-group-form-actions">
              <button type="button" onClick={() => setShowResetConfirm(false)}>
                Cancel
              </button>
              <button type="button" onClick={confirmReset}>
                Reset progress
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
