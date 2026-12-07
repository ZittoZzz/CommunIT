"""Synthetic event posters: no network, live collection or original databases."""
from datetime import timedelta
import json
import pytest
from backend.event_images import image_url, retain_event_image
from backend import db
from backend.app import create_app
from backend.public_directory import public_event
from test_opportunity_pages import schema, page, verify, NOW, MEETUP
from test_luma_community import detail, page as luma_page, SOURCE, EVENT
from backend.luma import parse_community_event

POSTER = 'https://images.example.org/workshop.jpg'

@pytest.mark.parametrize('value', [POSTER, [POSTER], {'@type':'ImageObject','contentUrl':POSTER}, [{'url':POSTER}]])
def test_verified_schema_image_reaches_storage_and_normal_api(value, tmp_path, monkeypatch):
    node = schema(); node['image'] = value
    ann, _ = verify(page(node))
    assert ann['facts']['image_url'] == POSTER
    assert ann['field_evidence']['image_url']['url'] == MEETUP
    path = tmp_path/'preview.sqlite3'
    conn = db.connect(path)
    source = {'id':'test','kind':'html','name':'Synthetic','url':MEETUP}
    db.register_sources(conn,[source]); db.ingest(conn,'test',ann,NOW.isoformat()); conn.commit()
    config = tmp_path/'sources.json';config.write_text(json.dumps({'sources':[]}))
    monkeypatch.setenv('CTF_SOURCES',str(config))
    result = create_app(path).test_client().get('/api/events')
    assert result.status_code == 200
    assert result.json['events'][0]['image_url'] == POSTER
    assert result.json['events'][0]['image_source_url'] == MEETUP
    # An explicitly checked newer page without a poster clears the old projection.
    newer, _ = verify(page(schema()))
    db.ingest(conn,'test',newer,(NOW+timedelta(hours=1)).isoformat());conn.commit()
    assert public_event(db.events(conn,NOW)[0])['image_url'] is None
    # Raw historical revisions remain intact.
    assert POSTER in ' '.join(row[0] for row in conn.execute('SELECT facts_json FROM revisions'))
    conn.close()


def test_luma_event_cover_not_calendar_avatar():
    data=detail();data['event']['cover_url']=POSTER;data['calendar']['avatar_url']='https://images.example.org/avatar.jpg'
    ann,reason=parse_community_event(luma_page(data),data,EVENT,{**SOURCE,'_calendar_id':'cal-example'},NOW)
    assert ann,reason
    assert ann['facts']['image_url']==POSTER


def test_og_image_requires_matching_page_identity_and_resolves_relative_url():
    facts={'name':'Workshop'};proof={}
    retain_event_image('<meta property="og:url" content="https://example.org/event"><meta property="og:image" content="/poster.jpg">','https://example.org/event',facts,proof)
    assert facts['image_url']=='https://example.org/poster.jpg'
    for raw in ['<meta property="og:image" content="/logo.jpg">', '<meta property="og:url" content="https://example.org"><meta property="og:image" content="/logo.jpg">', '<script type="application/ld+json">'+json.dumps({'@type':'Event','url':'https://example.org/other','image':POSTER})+'</script>']:
        retain_event_image(raw,'https://example.org/event',facts,proof)
        assert facts['image_url'] is None
        assert 'image_url' not in proof


@pytest.mark.parametrize('value', ['javascript:alert(1)','data:image/png;base64,x','file:///tmp/x','https://user:secret@example.org/x','http://localhost/x','http://127.0.0.1/x','https://[::1]/x','http://10.0.0.1/x','https://broken:port/x',None,{},''])
def test_unsafe_or_malformed_images_are_not_public(value):
    assert image_url(value) is None
    event={'image_url':value,'image_source_url':MEETUP,'field_evidence':{'image_url':{'url':MEETUP,'quote':'image'}}}
    assert public_event(event)['image_url'] is None


def test_uncited_image_is_not_exposed():
    assert public_event({'image_url':POSTER,'image_source_url':MEETUP})['image_url'] is None
