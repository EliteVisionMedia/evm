const Contact = require('../models/Contact');
const { sendEnquiryEmail } = require('./emailService');

/**
 * Persists a validated enquiry (only whitelisted fields), then emails the team in the background.
 * A repeated identical submission returns the original lead and sends no second email.
 */
async function createContact({ firstName, lastName, location, email, phone, services, message }) {
  const { lead, duplicate } = await Contact.createContact({ firstName, lastName, location, email, phone, services, message });

  if (!duplicate) {
    // The lead is already saved, so an email failure never loses it or creates a second row.
    sendEnquiryEmail({ ...lead, leadStatus: lead.status })
      .then((ok) => ok && Contact.markEmailSent(lead.id))
      .catch((err) => console.error('[email] status update failed for lead', lead.id, '-', err.message));
  }
  return { id: lead.id, status: lead.status, createdAt: lead.createdAt, duplicate };
}

module.exports = { createContact };
