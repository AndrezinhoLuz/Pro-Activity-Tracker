import type {Kind} from '../types';

export function normalizeSidebarDailies(kinds:readonly Kind[],saved?:Partial<Record<Kind,boolean>>):Record<Kind,boolean>{
  return Object.fromEntries(kinds.map(kind=>[kind,saved?.[kind]!==false])) as Record<Kind,boolean>;
}

export function setSidebarDailyVisibility(current:Record<Kind,boolean>,kind:Kind,visible:boolean):Record<Kind,boolean>{
  return{...current,[kind]:visible};
}
