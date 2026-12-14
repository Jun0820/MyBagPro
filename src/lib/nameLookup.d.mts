type Candidate = {slug:string; name:string; kana:string};
export function nameLookup(entries:string[][]):(query:string)=>{direct?:Candidate;matches:Candidate[]};
