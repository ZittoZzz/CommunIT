from pathlib import Path
import hashlib,json,shutil
R=Path.cwd(); D=R/'data/footer-community-2026-12-10'; F=D/'frontend'
protected=[p for base in ['frontend/src','frontend/dist','frontend/prototypes','data/event-depth-live-2026-12-10/candidate'] for p in (R/base).rglob('*') if p.is_file() and 'node_modules' not in p.parts and 'footer-community' not in p.parts]
(D/'protected-before.json').write_text(json.dumps({str(p.relative_to(R)):hashlib.sha256(p.read_bytes()).hexdigest() for p in protected},indent=2))
shutil.copytree(R/'data/event-depth-live-2026-12-10/candidate/frontend',F,ignore=shutil.ignore_patterns('node_modules','dist','*.tsbuildinfo'),dirs_exist_ok=True)
# Reuse the already reviewed local-only account guards from the matching prototype.
shutil.copyfile(R/'data/event-depth-2026-12-10/frontend/src/accounts.tsx',F/'src/accounts.tsx')
shutil.copyfile(R/'data/event-depth-2026-12-10/events.json',D/'events.json')
p=F/'src/warm-discovery.tsx';s=p.read_text();s=s.replace('<footer className={`warm-footer', '<footer id="footer" className={`warm-footer')
s=s.replace('        {noFilters && <EmailUpdatesFooterLink/>}\n','')
s=s.replace('      <div className="warm-footer-meta">','      {noFilters && <EmailUpdatesFooterLink/>}\n      <div className="warm-footer-meta">')
s=s.replace('<p className="warm-footer-copyright">© {dateFilter.today.slice(0, 4)} CommunIT</p>','<div className="warm-footer-copyright"><p>© {dateFilter.today.slice(0, 4)} CommunIT</p><p aria-label="Philippines, Philippine Time">Philippines · PHT</p></div>')
p.write_text(s)
p=F/'src/accounts.tsx';s=p.read_text();start=s.index('  return <a className="event-updates-link footer-email-updates"');end=s.index('\n}\n',start)
s=s[:start]+'''  const pending = subscribed && !session.email_confirmed;
  return <section className="footer-community-invitation" aria-labelledby="footer-email-title"><div className="footer-community-glass">
    <h2 id="footer-email-title">{subscribed ? 'Your community, in your inbox.' : 'Want to hear when new events are added?'}</h2>
    <p>{!session.email_delivery_available ? 'Weekly email delivery isn’t available yet. You can save your preferences for later.' : pending ? 'Confirm your email to start receiving your weekly event digest.' : subscribed ? 'You choose what reaches your inbox.' : 'Get a weekly email with upcoming tech events from CommunIT.'}</p>
    <a className="event-updates-link footer-email-updates" href={mainNavigation.account} onClick={openAccount}>
      <span>{subscribed ? 'Manage email updates' : 'Get email updates'}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
    </a>
  </div></section>;'''+s[end:];p.write_text(s)
p=F/'src/main.tsx';s=p.read_text().replace("import './depth.css';","import './depth.css';\nimport './footer-community.css';");p.write_text(s)
source=(R/'frontend/prototypes/event-depth/serve.py').read_text().replace("data/event-depth-2026-12-10","data/footer-community-2026-12-10").replace("data/weekly-colors-live-2026-12-10/candidate/build","data/event-depth-live-2026-12-10/candidate/build").replace('PORT = 5201','PORT = 5203').replace("query.get('depth')","query.get('footer')").replace('communit-depth-account','communit-footer-account').replace("else 'pending'","else 'guest'").replace("state='pending'","state='guest'").replace('Event depth prototype:', 'Footer prototype:').replace('/?event=1f9e70098f7151f4bc2c5252','/?preview=footer#footer')
# Preview entry scrolls only once, after the footer and public data have mounted.
source=source.replace("</script><style>","""if(new URLSearchParams(location.search).get('preview')==='footer'){
let tries=0;const timer=setInterval(()=>{const footer=document.querySelector('.warm-footer-main');if(footer&&document.querySelector('.warm-card-frame')){footer.scrollIntoView({block:'start',behavior:'instant'});clearInterval(timer);}else if(++tries>100)clearInterval(timer);},100);}
</script><style>""")
(R/'frontend/prototypes/footer-community/serve.py').write_text(source)
print('Prepared isolated source and saved public fixtures')
