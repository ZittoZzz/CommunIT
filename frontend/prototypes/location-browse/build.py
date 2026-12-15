"""Build a separate main-source copy; never modify the running app or main dist."""
from pathlib import Path
import shutil, subprocess, os, hashlib, json
REPO=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
ROOT=REPO/'data/location-browse-2026-12-11'
DEST=ROOT/'frontend'
DEST.mkdir(parents=True,exist_ok=True)
protected={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (REPO/'frontend/src').rglob('*') if p.is_file()}
for name in ['src','public']:
    shutil.copytree(REPO/'frontend'/name,DEST/name,dirs_exist_ok=True)
for name in ['package.json','tsconfig.json','vite.config.ts','index.html']:
    shutil.copy2(REPO/'frontend'/name,DEST/name)
if not (DEST/'node_modules').exists(): (DEST/'node_modules').symlink_to(REPO/'frontend/node_modules',target_is_directory=True)
for name in ['location-browse.tsx','location-browse.css','public-audience.ts']:shutil.copy2(HERE/name,DEST/'src'/name)
if "import {hasRestrictedAudience} from './public-audience';" not in (DEST/'src/App.tsx').read_text():
    p=DEST/'src/App.tsx';s=p.read_text();s=s.replace('export { BoardFilters,','export { eventVenue, BoardFilters,')
    s="import {hasRestrictedAudience} from './public-audience';\n"+s
    assert s.count("(!format || e.format === format) &&")==1
    s=s.replace("(!format || e.format === format) &&", "(hasFilters || !hasRestrictedAudience(e)) && (!format || e.format === format) &&")
    s=s.replace("), [data, format, query]);", "), [data, format, query, hasFilters]);")
    p.write_text(s)
    p=DEST/'src/warm-discovery.tsx';s=p.read_text()
    def replace(a,b):
        global s
        assert s.count(a)==1,(a,s.count(a))
        s=s.replace(a,b)
    replace("import {WeeklyHome} from './weekly-home';", "import {WeeklyHome} from './weekly-home';\nimport {LocationContext, LocationBrowse, LocationResult, eventLocation} from './location-browse';")
    replace('<WeeklyHome board={board} today={dateFilter.today} onSelect={selectEvent}/>','<WeeklyHome board={board} today={dateFilter.today} onSelect={selectEvent}/>\n      <LocationBrowse board={board}/>')
    replace("{!noFilters && <span className=\"warm-timezone\">", "<LocationResult board={board}/>\n        {!noFilters && <span className=\"warm-timezone\">")
    replace("const [filters, setFilters] = useState<OpportunityFilters>(emptyOpportunityFilters);", "const [location, selectLocation] = useState('');\n  const [filters, setFilters] = useState<OpportunityFilters>(emptyOpportunityFilters);")
    replace('() => range || Object.values(filters).some(Boolean)', '() => location || range || Object.values(filters).some(Boolean)')
    replace('JSON.stringify([choice, filters])','JSON.stringify([choice, filters, location])')
    replace('&& matchesOpportunity(event, filters), clear:', '&& matchesOpportunity(event, filters) && (!location || eventLocation(event) === location), clear:')
    replace("clear: () => {setChoice('');", "clear: () => {selectLocation(''); setChoice('');")
    replace('[choice, range, filters]);', '[choice, range, filters, location]);')
    replace('return <LearningCardsContext.Provider', 'return <LocationContext.Provider value={{location, selectLocation}}><LearningCardsContext.Provider')
    replace('</LearningCardsContext.Provider>;', '</LearningCardsContext.Provider></LocationContext.Provider>;')
    p.write_text(s)
    p=DEST/'src/weekly-home.tsx';s=p.read_text()
    s=s.replace('board.filtered.flatMap', "(board.data?.events || []).filter(event => event.section === 'upcoming').flatMap")
    s=s.replace('data-has-deadlines={deadlines.length > 0}', 'data-has-deadlines={true}')
    s=s.replace("{board.hasFilters ? 'No newly listed events match these filters. Try another interest or browse the upcoming events below.' : 'No upcoming events were added this week. You can still explore the calendar below.'}", "No upcoming events were added this week. You can still explore the calendar below.")
    s=s.replace('{deadlines.length > 0 && <section className="weekly-closing"', '<section className="weekly-closing"')
    s=s.replace('<Slider key={deadlines.map', '{deadlines.length ? <Slider key={deadlines.map')
    s=s.replace('cutoff={label}/>}))}/>\n      </section>}', '''cutoff={label}/>}))}/>
              : <div className="weekly-card"><div className="weekly-closing-surface">
                <div className="weekly-section-heading"><h2 id="weekly-closing-title">Registration closing soon</h2></div>
                <div className="weekly-status" role="status"><p>{!board.data ? (board.error ? 'Registration deadlines couldn’t be loaded.' : 'Loading registration deadlines…') : 'No confirmed registration deadlines in the next 7 days. Check back soon.'}</p>{!board.data && board.error && <button type="button" onClick={() => void board.load()}>Try again</button>}</div>
              </div></div>}
          </section>''')
    p.write_text(s)
    p=DEST/'src/navigation.ts';s=p.read_text().replace("['#events', '#courses',", "['#locations', '#events', '#courses',");p.write_text(s)
env=dict(os.environ, PATH=str(REPO/'.tools/node/bin')+':'+os.environ['PATH'])
subprocess.run(['npm','run','build','--','--outDir',str(ROOT/'build'),'--emptyOutDir'],cwd=DEST,env=env,check=True)
assert all(hashlib.sha256(Path(f).read_bytes()).hexdigest()==digest for f,digest in protected.items())
(ROOT/'protected-build.json').write_text(json.dumps({'verified_main_files':len(protected)},indent=2))
