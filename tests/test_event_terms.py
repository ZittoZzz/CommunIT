"""Admission prose must not turn paid RSVP placeholders into free events."""
import pytest

from backend.event_terms import payment_statement, payment_price, free_flag_safe


@pytest.mark.parametrize('text,amount', [
    ('Participation Fee: 950 PHP', 950),
    ('Participation fee: PHP 950', 950),
    ('Admission fee: ₱950.00', 950),
    ('Entrance cost: 1,250 pesos', 1250),
    ('Attendance fee is PHP 1,200.50', 1200.50),
    ('No donation required. Participation Fee: 950 PHP.', 950),
    ('No registration fee, but participation fee is PHP 950.', 950),
    ('Participation Fee: 950 PHP (optional exchange gift included).', 950),
    ('CTF prize pool: PHP 50,000. Participation fee: PHP 950.', 950),
])
def test_explicit_mandatory_admission_fee(text, amount):
    assert payment_statement(text)
    assert not free_flag_safe(text)
    assert payment_price(text) == {'kind': 'paid', 'amount': amount, 'currency': 'PHP'}


@pytest.mark.parametrize('text', [
    'Free admission. Optional exchange gift: ₱300.',
    'Registration is free. Optional donation: PHP 300.',
    'Free workshop. Software subscription costs PHP 950.',
    'No participation fee. Prize pool: PHP 10,000.',
    'Participation fee waived.', 'Participation fee: PHP 0',
    'No admission fee: PHP 950 was last year.',
])
def test_extras_waivers_and_prizes_do_not_establish_admission_payment(text):
    assert payment_statement(text) is None


@pytest.mark.parametrize('text', [
    'Early bird price: PHP 500; regular price: PHP 950.',
    'Participation fee: PHP 950 deposit.',
    'Students free; professionals participation fee: PHP 950.',
    'Participation fee: PHP 950–1500.',
    'Participation fee: PHP 950 per team.',
    'Participation fee: PHP 950 + 150 service charge.',
    'Admission fee: PHP 950 plus VAT.',
    'Participation fee: PHP 950 for two people.',
    'Participation fee: PHP 950/team.',
    'Participation fee: $20.',
    'Registration is confirmed after payment.',
])
def test_ambiguous_or_conditional_fees_never_invent_a_single_amount(text):
    assert payment_statement(text)
    assert payment_price(text) == {'kind': 'paid'}


def test_explicit_usd_keeps_its_currency():
    assert payment_price('Admission fee: 20 USD') == {'kind': 'paid', 'amount': 20, 'currency': 'USD'}
