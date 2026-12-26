export type Kind='digging'|'excavation'|'pokestops'|'mushrooms'|'bug'|'celadon'|'news'|'loveisland'|'boss';
export type BossTier='All'|'tier1'|'tier2'|'tier3';
export type Activity={id:string;name:string;kind:Kind;region:string;location:string;reward:string;cooldownMs?:number;reset?:'daily'|'weekly';wiki:string;requirement?:string;navigationHelp?:string;note?:string;bossId?:string};
export type Settings={dailyReset:string;timezone:string;clock24:boolean;theme:'dark'|'light'|'system';accent:string;notifications:Record<Kind,boolean>;startWithWindows:boolean;showAvailabilityIndicator:boolean;sidebarDailies:Record<Kind,boolean>;sidebarOrder?:string[];customGroups?:{id:string;name:string;kinds:Kind[]}[];shortcut:string;updateFeedUrl:string;backgroundImage:string;xmasSeasonStart:string;xmasSeasonEnd:string;xmasDailyVisible:boolean;mini:{width:number;height:number;x:number;y:number;selectedActivity?:string;selectedKind?:Kind;selectedDaily?:string;selectedRegion?:string;selectedBossTier?:BossTier;alwaysOnTop?:boolean}};
export type XmasBattleAttempt={id:string;at:number;wins:number};
export type XmasDailyProgress={
  chrisDoneAt?:number;
  chrisWins:number;
  chrisRewardStage:number;
  chrisLastRewardStage?:number;
  undergroundAttempts:XmasBattleAttempt[];
  hunt:{
    challengeId?:string;
    acceptedAt?:number;
    found:string[];
    hintCounts:Record<string,number>;
    selectedClues:Record<string,string>;
  };
  shieonDoneAt?:number;
  guardianKaguyaDefeated:boolean;
};
export type Progress={records:Record<string,{doneAt?:number}>;excavationLog:{at:number;site:string;found:string}[];bugLog:{at:number;rank:string;reward:string}[];celadonTask:string;celadonStreak:number;celadonDay:number;newsTask:string;newsStreak:number;newsDay:number;weeklyBosses:{week:string;defeated:string[]};xmasDaily:XmasDailyProgress;settings:Settings};
