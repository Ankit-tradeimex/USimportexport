import { NextResponse, after } from 'next/server';
import { validateContact } from '@/lib/contactValidation';
import { adminAddress, mailConfigured, sendMail } from '@/lib/mailer';
import { saveSubmission, setMailStatus } from '@/lib/cms/submissions';
import { createThankyouPass, PASS_COOKIE, thankyouSecretReady } from '@/lib/thankyou';
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

// the page the visitor sent the form from, e.g. "/contact-us"
function sourcePageOf(req) {
  try {
    const referer = req.headers.get('referer');
    return referer ? new URL(referer).pathname.slice(0, 190) : null;
  } catch {
    return null;
  }
}

function adminText(data, id, cmsLink) {
  return [
    `New enquiry #${id}`,
    '',
    `Name: ${data.name}`,
    `Company: ${data.company || '-'}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || '-'}`,
    `Data type: ${data.dataType || '-'}`,
    '',
    'Query:',
    data.query,
  ].join('\n');
}

function visitorText(data, id) {
  return [
    `Hello ${data.name},`,
    '',
    `Thank you for contacting USImportdata. We have received your enquiry (reference #${id}). Our team will review it and get back to you by email.`,
    '',
    'Here is a copy of what you sent:',
    `Company: ${data.company || '-'}`,
    `Data type: ${data.dataType || '-'}`,
    `Phone: ${data.phone || '-'}`,
    '',
    'Query:',
    data.query,
    '',
    'Regards,',
    'USImportdata team',
  ].join('\n');
}

// runs after the response is sent: sends both mails, then records the result on the submission
async function deliverMail(id, data) {
  if (!mailConfigured()) {
    console.error(`[contact] mail not configured, enquiry #${id} not emailed`);
    await setMailStatus(id, 'failed').catch((e) => console.error('[contact] status:', e.message));
    return;
  }

  const base = process.env.CMS_PUBLIC_URL;
  const cmsLink = base ? `${base.replace(/\/$/, '')}/submissions/${id}` : null;
  const admin = adminAddress();

  const jobs = [
    sendMail({
      to: data.email,
      subject: `We received your enquiry (#${id}) | USImportdata`,
      text: visitorText(data, id),
      replyTo: admin || undefined,
    }),
  ];
  if (admin) {
    jobs.push(
      sendMail({
        to: admin,
        subject: `New enquiry #${id} from ${data.name}`,
        text: adminText(data, id, cmsLink),
        replyTo: data.email,
      }),
    );
  } else {
    console.error('[contact] no admin address (MAIL_ADMIN_TO or MAIL_FROM_ADDRESS)');
  }

  const results = await Promise.allSettled(jobs);
  const sent = results.filter((r) => r.status === 'fulfilled').length;
  results.forEach((r) => {
    if (r.status === 'rejected') console.error('[contact] mail failed:', r.reason?.message);
  });

  const status = sent === results.length ? 'sent' : sent === 0 ? 'failed' : 'partial';
  await setMailStatus(id, status).catch((e) => console.error('[contact] status:', e.message));
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // honeypot: real visitors never see or fill this field, bots usually do. Pretend it worked.
  if (body?.website) return NextResponse.json({ ok: true });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes.' },
      { status: 429 },
    );
  }

  const result = validateContact(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', errors: result.errors },
      { status: 400 },
    );
  }

  if (!thankyouSecretReady()) {
    console.error('[contact] THANKYOU_SECRET is missing or too short');
    return NextResponse.json(
      { error: 'We could not save your message right now. Please email us directly.' },
      { status: 500 },
    );
  }

  let id;
  try {
    id = await saveSubmission(result.data, sourcePageOf(req));
  } catch (err) {
    console.error('[contact] save failed:', err.message);
    return NextResponse.json(
      { error: 'We could not save your message right now. Please email us directly.' },
      { status: 500 },
    );
  }

  // the visitor gets the pass straight away; the mail is sent after the response
  after(() => deliverMail(id, result.data));

  // the pass is kept in a short-lived, httpOnly cookie, so the URL can stay /thankyou
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PASS_COOKIE, createThankyouPass(id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 10 * 60,
  });
  return res;
}
