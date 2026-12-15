export const diagnosisPaths = {driver:'/diagnosis/driver',ball:'/ball-diagnosis'} as const;

export const hasDiagnosisPreview = (path:string) =>
  ['/diagnosis',diagnosisPaths.driver,diagnosisPaths.ball].includes(path.replace(/\/$/,''));

// Carry only the existing comparison context through the sign-in flow.
export function diagnosisDestination(value:string|null) {
  const [path,query] = (value || '').split('?');
  if (!hasDiagnosisPreview(path)) return '/diagnosis';
  const original = new URLSearchParams(query);
  const params = new URLSearchParams();
  if (original.get('source')==='compare') {
    for (const key of ['source','priority','profile','profileSlug']) {
      const field = original.get(key);
      if (field) params.set(key,field);
    }
  }
  return params.size ? path+'?'+params.toString() : path;
}
