"""Validated account email transports; no connections during capability checks."""
import smtplib
import ssl

from .submission_notifications import _mailbox, _smtp_settings


def smtp_settings(config):
    sender = config.get('ACCOUNT_EMAIL_SENDER', '')
    settings = {f'SUBMISSION_SMTP_{key}': config.get(f'ACCOUNT_SMTP_{key}', '')
                for key in ('HOST', 'PORT', 'USERNAME', 'PASSWORD')}
    settings.update(SUBMISSION_SMTP_FROM=sender, SUBMISSION_SMTP_TO=sender)
    return _smtp_settings(settings)[:5]


def configured(config):
    if config.get('ACCOUNT_EMAIL_TRANSPORT') == 'azure':
        return bool(config.get('ACCOUNT_EMAIL_CONNECTION') and config.get('ACCOUNT_EMAIL_SENDER'))
    if config.get('ACCOUNT_EMAIL_TRANSPORT') == 'smtp':
        try:
            smtp_settings(config)
            return True
        except ValueError:
            pass
    return False


def smtp_send(config, message):
    host, port, username, password, sender = smtp_settings(config)
    recipient = _mailbox(str(message['To']))
    connection = None
    try:
        connection = smtplib.SMTP_SSL(host, port, timeout=15, context=ssl.create_default_context())
        connection.login(username, password)
        if connection.send_message(message, from_addr=sender, to_addrs=[recipient]):
            raise RuntimeError('SMTP recipient rejected.')
    finally:
        if connection is not None:
            try:
                connection.quit()
            except (OSError, smtplib.SMTPException):
                # A failed QUIT cannot undo an already accepted message.
                connection.close()
