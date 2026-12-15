"""Email-safe presentation; selection, consent and delivery live in account_mail."""
from datetime import date
from html import escape
from urllib.parse import urlencode


def _letter(origin, title, preheader, content, unsubscribe_url, *, heading_lines=None):
    # Solid bgcolor fallbacks and inline styles carry the whole reading flow.
    # Gradients/translucency are optional enhancements, never required for contrast.
    home = escape(origin + '/', quote=True)
    logo = escape(origin + '/brand/communit-cit-64.png', quote=True)
    preferences = escape(origin + '/?view=account', quote=True)
    unsubscribe = escape(unsubscribe_url, quote=True)
    heading = '<br>'.join(escape(line) for line in (heading_lines or (title,)))
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)}</title>
  <style>
    a:focus {{ outline:3px solid #603b8d; outline-offset:3px; }}
    a:hover {{ text-decoration:underline !important; }}
    ::selection {{ background:#38235e; color:#ffffff; }}
    @media only screen and (max-width:480px) {{
      .email-outer {{ padding:16px 8px !important; }}
      .email-frame {{ padding:12px !important; }}
      .email-section {{ padding-left:20px !important; padding-right:20px !important; }}
      .email-title {{ font-size:27px !important; line-height:34px !important; }}
      .email-action {{ width:100% !important; }}
    }}
    @media (prefers-reduced-transparency:reduce) {{
      .email-sheet {{ background:#f8f4fc !important; }}
    }}
    @media (forced-colors:active) {{
      .email-surface, .email-sheet {{ background:Canvas !important; }}
      .email-sheet {{ border-color:CanvasText !important; }}
      a:focus {{ outline-color:Highlight; }}
    }}
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f4f0f8;color:#38235e;font-family:Manrope,Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">{escape(preheader)}</div>
  <table class="email-surface" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f4f0f8" style="width:100%;background-color:#f4f0f8;">
    <tr><td class="email-outer" align="center" style="padding:32px 16px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
      <table class="email-surface" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#e7dcf8" style="width:100%;max-width:600px;table-layout:fixed;border-radius:16px;background-color:#e7dcf8;background-image:radial-gradient(ellipse at 0% 100%,#e5f3ce,transparent 75%),linear-gradient(135deg,#ece2ff,#d9c7fa);">
        <tr><td class="email-frame" style="padding:16px;">
          <table class="email-sheet" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f8f4fc" style="width:100%;table-layout:fixed;border:1px solid #ffffff;border-radius:12px;background-color:#f8f4fc;background-color:rgba(255,255,255,0.70);">
            <tr><td class="email-section" style="padding:20px 28px;border-bottom:1px solid #cdbfe0;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="40" valign="middle" style="width:40px;"><img src="{logo}" width="28" height="28" alt="" style="display:block;width:28px;height:28px;border:0;"></td>
                  <td valign="middle" style="font-family:Manrope,Arial,Helvetica,sans-serif;"><a href="{home}" style="display:inline-block;padding:10px 0;color:#38235e;font-size:20px;font-weight:800;line-height:24px;text-decoration:none;">CommunIT</a></td>
                </tr>
              </table>
            </td></tr>
            <tr><td class="email-section" style="padding:28px;font-family:Manrope,Arial,Helvetica,sans-serif;overflow-wrap:anywhere;word-wrap:break-word;">
              <h1 class="email-title" style="margin:0 0 14px;color:#38235e;font-size:30px;font-weight:800;line-height:37px;letter-spacing:-0.6px;">{heading}</h1>
              {content}
            </td></tr>
            <tr><td class="email-section" style="padding:18px 28px 16px;border-top:1px solid #cdbfe0;font-family:Manrope,Arial,Helvetica,sans-serif;">
              <p style="margin:0 0 4px;color:#51416d;font-size:13px;line-height:22px;">Your preferences. Your choice to unsubscribe.</p>
              <p style="margin:0;font-size:14px;line-height:24px;">
                <a href="{preferences}" style="display:inline-block;padding:10px 0;margin-right:20px;color:#603b8d;text-decoration:underline;">Manage preferences</a>
                <a href="{unsubscribe}" style="display:inline-block;padding:10px 0;color:#603b8d;text-decoration:underline;">Unsubscribe</a>
              </p>
            </td></tr>
          </table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>'''


def confirmation_html(origin, confirmation_url, unsubscribe_url):
    confirmation = escape(confirmation_url, quote=True)
    content = f'''
      <p style="margin:0 0 24px;color:#51416d;font-size:16px;line-height:26px;">You asked to receive a weekly CommunIT email. Confirm your subscription to turn it on.</p>
      <table class="email-action" role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:auto;">
        <tr><td align="center" bgcolor="#f8f4fc" style="border-radius:8px;background-color:#f8f4fc;mso-padding-alt:15px 24px;">
          <a href="{confirmation}" style="display:block;border:1px solid #603b8d;border-radius:8px;padding:14px 23px;color:#603b8d;background-color:#f8f4fc;font-family:Manrope,Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;line-height:24px;text-align:center;text-decoration:none;mso-padding-alt:0;">Confirm subscription</a>
        </td></tr>
      </table>
      <p style="margin:12px 0 24px;color:#51416d;font-size:14px;line-height:23px;">This link expires in 48 hours.</p>
      <p style="margin:0;color:#51416d;font-size:14px;line-height:23px;">If you didn’t request this, you can ignore this email. No digest will be sent.</p>'''
    return _letter(origin, 'Confirm your weekly digest.',
                   'Confirm your subscription to receive weekly CommunIT emails. Your link expires in 48 hours.',
                   content, unsubscribe_url)


def digest_html(origin, events, programs, saved, unsubscribe_url):
    """Render exactly the already-selected dated events and learning offers."""
    content = '''<p style="margin:0;color:#51416d;font-size:16px;line-height:26px;">A few reasons to meet your community this week.</p>
      <p style="margin:6px 0 0;color:#51416d;font-size:14px;line-height:23px;">Dates follow Philippine Time.</p>'''
    if events:
        content += '''<h2 style="margin:28px 0 4px;color:#38235e;font-size:18px;line-height:26px;font-weight:800;">Upcoming community events</h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;table-layout:fixed;">'''
        for day, event in events:
            target = escape(origin + '/?' + urlencode({'event': event['id']}), quote=True)
            label = escape(date.fromisoformat(day).strftime('%a, %d %b %Y'))
            saved_note = ('<span style="display:block;margin-top:4px;color:#51416d;font-size:13px;line-height:22px;font-weight:400;">Saved by you</span>'
                          if event['id'] in saved else '')
            content += f'''<tr><td style="border-bottom:1px solid #ded3ec;overflow-wrap:anywhere;word-wrap:break-word;">
              <h3 style="margin:0;font-size:18px;line-height:26px;font-weight:700;">
                <a href="{target}" style="display:block;padding:16px 0;color:#38235e;text-decoration:none;">
                  <span style="display:block;margin-bottom:4px;color:#51416d;font-size:14px;line-height:22px;font-weight:400;"><time datetime="{escape(day, quote=True)}">{label}</time></span>
                  <span style="text-decoration:underline;">{escape(event['name'])}</span>{saved_note}
                </a>
              </h3>
            </td></tr>'''
        content += '</table>'
    if programs:
        content += '''<h2 style="margin:28px 0 4px;color:#38235e;font-size:18px;line-height:26px;font-weight:800;">Learning &amp; certification</h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;table-layout:fixed;">'''
        for offer in programs:
            target = escape(origin + '/?' + urlencode({'view': 'program', 'program': offer['id']}), quote=True)
            content += f'''<tr><td style="border-bottom:1px solid #ded3ec;overflow-wrap:anywhere;word-wrap:break-word;">
              <h3 style="margin:0;font-size:18px;line-height:26px;font-weight:700;"><a href="{target}" style="display:block;padding:16px 0;color:#38235e;text-decoration:underline;">{escape(offer['title'])}</a></h3>
            </td></tr>'''
        content += '</table>'
    content += '''<p style="margin:24px 0 0;color:#51416d;font-size:14px;line-height:23px;">Check each organizer’s page for changes and registration details.</p>'''
    return _letter(origin, 'Your week in the CommunIT community',
                   'A few reasons to meet your community this week. Dates follow Philippine Time.',
                   content, unsubscribe_url, heading_lines=('Your week in the', 'CommunIT community'))
