import { NextResponse } from 'next/server'
import { Resend } from 'resend'

export async function POST(req: Request) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { name, email, message, listingTitle, listingId } = await req.json()

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const to = process.env.CONTACT_EMAIL ?? 'jeremy.bulk@gmail.com'
  const subject = listingTitle
    ? `Inquiry about: ${listingTitle}`
    : 'Message from pedalboardom.com shop'

  const body = [
    `From: ${name} <${email}>`,
    listingTitle
      ? `Listing: ${listingTitle}\nhttps://shop.pedalboardom.com/listing/${listingId}`
      : '',
    '',
    message,
  ]
    .filter(Boolean)
    .join('\n')

  const { error } = await resend.emails.send({
    from: 'shop@pedalboardom.com',
    to,
    replyTo: email,
    subject,
    text: body,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
