from copy import deepcopy
import pytest
from backend.opportunity_taxonomy import normalize, source_mix
from backend.listing_policy import paid_training
from backend.public_directory import public_event
from backend.global_opportunities import valid_offer, public_opportunities, save
from backend import db
from backend.tesda import parse, ROOT, ABOUT, ICT
from backend.network import FetchError
from datetime import datetime, timezone, timedelta


def test_backfill_is_source_independent_and_does_not_rewrite_facts():
    event = {'name': 'Beginner cloud workshop for students', 'price': {'kind': 'free'}, 'format': 'online',
             'announcement_url': 'https://luma.com/example', 'region': 'NCR'}
    original = deepcopy(event); first = public_event(event)['taxonomy']
    event['announcement_url'] = 'https://example.gov.ph/event'
    second = public_event(event)['taxonomy']
    assert {k:v for k,v in first.items() if k != 'evidence'} == {k:v for k,v in second.items() if k != 'evidence'}
    assert first['type'] == 'training' and 'audience' not in first
    assert not any(key.startswith('audience_') for key in first['evidence'])
    assert first['cost'] == 'free' and first['mode'] == 'online'
    assert original['name'] == event['name'] and 'taxonomy' not in event


def test_organizer_and_speaker_bios_never_determine_type():
    event = {'name': 'Monthly gathering', 'organizer': 'GDG on Campus Student Club',
             'description': 'Our speaker is a professional who teaches beginner courses. Previous competitions were fun.'}
    value = normalize(event)
    assert value['type'] == 'unknown' and 'audience' not in value and value['cost'] == 'unknown'



@pytest.mark.parametrize('label', ['student', 'beginner', 'professional'])
def test_public_taxonomy_omits_audience_including_legacy_values(label):
    event = {'name': f'Training for {label}s',
             'description': f'Open to {label}s. Bring a laptop.',
             'eligibility': f'Open to {label}s.',
             'taxonomy': {'audience': [label], 'evidence': {f'audience_{label}': {'quote': label}}}}
    before = deepcopy(event)
    public = public_event(event)
    assert public['taxonomy']['type'] == 'training'
    assert 'audience' not in public['taxonomy']
    assert not any(key.startswith('audience_') for key in public['taxonomy']['evidence'])
    assert public['description'] == event['description']
    assert public['eligibility'] == event['eligibility']
    assert event == before


def test_subsidy_requires_guaranteed_support_and_evidence_not_possible_sponsorship():
    event = {'name': 'Training course', 'price': {'kind': 'paid'}, 'description': 'Sponsored seats may be available.'}
    assert paid_training(event)
    event['funding'] = {'kind': 'subsidized', 'guaranteed': True, 'eligibility': 'Accepted scholarship recipients only'}
    assert paid_training(event)
    event['field_evidence'] = {'funding': {'url': 'https://example.gov.ph/course', 'quote': 'Subsidized tuition for accepted scholarship recipients.'}}
    assert not paid_training(event)
    assert normalize(event)['subsidized']
    event['funding']['guaranteed'] = False
    assert paid_training(event)


def test_platform_free_label_does_not_hide_explicit_fee_conflict():
    event = {'name': 'Beginner course', 'price': {'kind': 'free'}, 'description': 'Course Fee: PHP 899'}
    assert normalize(event)['cost'] == 'unknown' and normalize(event)['cost_conflict']
    assert paid_training(event)


def test_source_mix_uses_each_listing_once_and_separates_unknown():
    mix = source_mix([{'announcement_url':'https://luma.com/a'}, {'announcement_url':'https://www.meetup.com/a'}, {}])
    assert mix['denominator'] == 3 and mix['non_luma_percent'] == 33.3
    assert source_mix([])['non_luma_percent'] is None


def tesda_pages():
    return (f'<h1>TESDA Online Program</h1><a href="{ABOUT}">About TOP</a><a href="{ICT}">Information and Communication Technology</a>',
      '<div role="main"><div id="about-top">TESDA offers free Massive Open Online Courses (MOOCs) for the technical education and skills development of the Filipino workers. Learn at the learner\'s own space and time.</div></div>',
      '<h1>Information and Communication Technology</h1><div role="main"><div class="categoryname"><a href="https://e-tesda.gov.ph/course/index.php?categoryid=123">Cloud learning</a></div></div>')


def test_tesda_program_has_no_fabricated_event_date_or_exam_benefit():
    offer = parse(*tesda_pages())
    assert valid_offer(offer) and offer['deadline'] is None and 'start' not in offer
    assert offer['benefit_kind'] == 'free_training' and 'does not establish free' in offer['cost_note']
    connection = db.connect(':memory:'); source = {'id':'tesda-test','name':'TESDA','url':ROOT,'kind':'global_program','enabled':True}
    db.register_sources(connection,[source]);now=datetime.now(timezone.utc)
    save(connection,source['id'],offer,now.isoformat());connection.commit()
    saved=public_opportunities(connection,[source],now)
    assert saved[0]['taxonomy']['type']=='training' and 'audience' not in saved[0]['taxonomy']
    assert not public_opportunities(connection,[source],now+timedelta(days=8))
    connection.close()


@pytest.mark.parametrize('index,old,new', [(0,'TESDA Online Program','Unrelated'),(0,ICT,'https://example.org'),
    (1,'offers free','offers paid'),(1,"at the learner's own space and time.",''),(2,'Information and Communication Technology','Other')])
def test_tesda_template_or_benefit_changes_require_review(index,old,new):
    pages=list(tesda_pages());pages[index]=pages[index].replace(old,new)
    with pytest.raises(FetchError):parse(*pages)
