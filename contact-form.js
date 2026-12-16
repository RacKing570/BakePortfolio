/* Build an email draft after native form validation succeeds. */
const contactForm = document.getElementById('contact-form');

contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const details = new FormData(contactForm);
    const value = (name) => String(details.get(name) || '').trim();
    const subject = `[BakePortfolio • Website Contact] ${value('first')} ${value('last')} — ${value('company')}`.replace(/[\r\n]+/g, ' ');
    const body = [
        'Hello Daniel,',
        '',
        'First name: ' + value('first'),
        'Last name: ' + value('last'),
        'Company: ' + value('company'),
        'Email: ' + value('email'),
        'Phone: ' + (value('phone') || 'Not provided'),
        'Best contact time: ' + value('time'),
        'Preferred contact method: ' + value('prefContact'),
        '',
        'Message:',
        value('message') || 'Not provided',
    ].join('\r\n');

    const draftUrl = 'mailto:danielbake2005@gmail.com?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);
    document.getElementById('email-status').textContent =
        'Review and send the draft in your email app. If no draft opens, set up a default email app or email danielbake2005@gmail.com directly. Your details are still here.';
    window.location.href = draftUrl;
});
