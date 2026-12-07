import {useEffect, useRef, useState} from 'react';

type Enterprise = {
  render: (element: HTMLElement, options: Record<string, unknown>) => number;
  reset: (id: number) => void;
};
declare global { interface Window { grecaptcha?: {enterprise?: Enterprise}; communitCaptchaReady?: () => void; } }
let scriptReady: Promise<Enterprise> | null = null;

function loadCaptcha(): Promise<Enterprise> {
  if (window.grecaptcha?.enterprise?.render) return Promise.resolve(window.grecaptcha.enterprise);
  if (scriptReady) return scriptReady;
  scriptReady = new Promise<Enterprise>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/enterprise.js?onload=communitCaptchaReady&render=explicit';
    script.async = true;
    const timeout = window.setTimeout(fail, 15000);
    function fail() { clearTimeout(timeout); script.remove(); scriptReady = null; reject(new Error('CAPTCHA unavailable')); }
    script.onerror = fail;
    window.communitCaptchaReady = () => {
      clearTimeout(timeout);
      if (window.grecaptcha?.enterprise?.render) resolve(window.grecaptcha.enterprise);
      else fail();
    };
    document.head.appendChild(script);
  });
  return scriptReady;
}

export function SubmissionCaptcha({siteKey, reset, onToken}: {siteKey: string; reset: number; onToken: (token: string) => void}) {
  const element = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false), [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false, widget: number | undefined, api: Enterprise | undefined;
    setFailed(false); onToken('');
    loadCaptcha().then(enterprise => {
      if (cancelled || !element.current) return;
      api = enterprise;
      widget = enterprise.render(element.current, {
        sitekey: siteKey, size: 'compact',
        callback: (value: string) => { if (!cancelled) { onToken(value); setFailed(false); } },
        'expired-callback': () => { if (!cancelled) onToken(''); },
        'error-callback': () => { if (!cancelled) { onToken(''); setFailed(true); } },
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    const container = element.current;
    return () => {
      cancelled = true;
      if (api && widget !== undefined) api.reset(widget);
      container?.replaceChildren();
    };
  }, [siteKey, reset, retry, onToken]);
  return <div className="submission-captcha">
    <p className="submission-note">Complete the CAPTCHA to submit without signing in.</p>
    <div ref={element}/>
    {failed && <div role="status"><p className="submission-note">The CAPTCHA could not load. Your details are still here.</p><button type="button" className="submission-text-button" onClick={() => setRetry(value => value + 1)}>Retry CAPTCHA</button></div>}
  </div>;
}
