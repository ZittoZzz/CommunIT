import json
import pytest
from backend.listing_policy import paid_training
from backend.source_index import load_exclude_paid_training, SourceConfigurationError


@pytest.mark.parametrize('event,excluded', [
    ({'name': 'AI course', 'price': {'kind': 'paid'}}, True),
    ({'name': 'Community workshop', 'price': {'kind': 'free', 'amount': 0}}, False),
    ({'name': 'Community workshop', 'price': None}, False),
    ({'name': 'Technology conference', 'price': {'kind': 'paid'}, 'description': 'Includes optional workshops.'}, False),
    ({'name': 'AI course', 'price': {'kind': 'free'}, 'description': '💰 Course Fee: ₱899 (certificate included)'}, True),
    ({'name': 'AI course', 'price': {'kind': 'free'}, 'description': 'Course Fee: PHP 0'}, False),
    ({'name': 'Community workshop', 'price': {'kind': 'free'}, 'description': 'Optional software subscription: US$20'}, False),
    ({'name': 'Build a website', 'price': {'kind': 'paid'}, 'description': 'Change your website after the workshop.'}, True),
    ({'name': 'AI Essentials', 'price': {'kind': 'paid'}, 'description': 'COURSE DESCRIPTION: hands-on training.'}, True),
])
def test_paid_training_requires_both_learning_and_payment_evidence(event, excluded):
    assert paid_training(event) is excluded


def test_paid_training_policy_is_inherited_and_default_scope_unchanged(tmp_path):
    parent = tmp_path / 'parent.json'; child = tmp_path / 'child.json'
    parent.write_text(json.dumps({'exclude_paid_training': True}))
    child.write_text(json.dumps({'extends': 'parent.json'}))
    assert load_exclude_paid_training(child)
    assert load_exclude_paid_training('sources.community.json')
    assert not load_exclude_paid_training('sources.json')
    parent.write_text(json.dumps({'exclude_paid_training': 'yes'}))
    with pytest.raises(SourceConfigurationError): load_exclude_paid_training(child)
