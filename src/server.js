import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdir, appendFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dataFile = resolve(process.env.DATA_FILE || `${root}/../data/enquiries.ndjson`);
const port = Number(process.env.PORT || 4000);
const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';
const limitBytes = 16 * 1024;
const questions = [
  { id: 'services', group: 'Services', question: 'What services do you provide?', answer: 'We offer these services:', details: ['Home building: houses, duplexes, and villas.', 'Plans and design: floor plans, 3D views, and approval drawings.', 'Turnkey building: work from the foundation to handover.', 'Structural work: foundations, concrete frames, roofs, and compound walls.', 'Renovation: homes, bathrooms, kitchens, and structural changes.', 'Property help: house and plot sales, advice, and site visits.', 'Interiors: floors, painting, ceilings, and modular kitchens.'], href: '/service', label: 'See all services' },
  { id: 'house-types', group: 'Services', question: 'What types of homes can you build?', answer: 'We build individual houses, 1 and 2 bedroom homes, duplexes, and villas.', href: '/service', label: 'Home building' },
  { id: 'planning', group: 'Services', question: 'Can you help plan my home?', answer: 'Yes. We offer floor plans, 3D home views, and building approval drawings.', href: '/service', label: 'Plans and design' },
  { id: 'turnkey', group: 'Services', question: 'What does turnkey building include?', answer: 'We can manage the build from the foundation to handover.', details: ['Civil work', 'Electrical work', 'Plumbing', 'Flooring', 'Painting'], href: '/service', label: 'Turnkey building' },
  { id: 'structural', group: 'Services', question: 'What structural work do you do?', answer: 'We build foundations, concrete frames, roof slabs, and compound walls.', href: '/service', label: 'Structural work' },
  { id: 'renovation', group: 'Services', question: 'Can you renovate my home?', answer: 'Yes. We work on home and bathroom renovations, kitchen updates, and structural changes.', href: '/service', label: 'Renovation work' },
  { id: 'interiors', group: 'Services', question: 'What interior work do you offer?', answer: 'We do flooring, painting, false ceilings, and modular kitchen installation.', href: '/service', label: 'Interior work' },
  { id: 'real-estate', group: 'Services', question: 'Can you help me find a plot or property?', answer: 'We offer help with house and plot sales, property advice, and site visits. Ask us about current availability.', href: '/service', label: 'Property services' },
  { id: 'commercial', group: 'Services', question: 'Do you build commercial properties?', answer: 'Please contact us with your project details. Our team can confirm if we can help.', href: '/contact', label: 'Ask about my project' },
  { id: 'customize', group: 'Services', question: 'Can I ask about a different project?', answer: 'Yes. Tell us what you want to build, where it is, and what work you need.', href: '/contact', label: 'Talk to our team' },
  { id: 'projects', group: 'Projects', question: 'Can I see your completed projects?', answer: 'Yes. Visit the Projects page to see our work.', href: '/project', label: 'View projects' },
  { id: 'experience', group: 'About Hope', question: 'How long have you been building?', answer: 'The website says Hope Construction has worked in Tamil Nadu since 2014.', href: '/about', label: 'About Hope Construction' },
  { id: 'approach', group: 'About Hope', question: 'How do you support customers?', answer: 'We provide project guidance and clear communication. Contact us to discuss what your project needs.', href: '/about', label: 'How we work' },
  { id: 'location', group: 'Getting Started', question: 'Where are you based?', answer: 'Our address is Sakthi Nagar, Thenur, Chengalpattu, Tamil Nadu, 603003.', href: '/contact', label: 'Contact us' },
  { id: 'quote', group: 'Getting Started', question: 'How do I ask for a quote?', answer: 'Send us your contact details and a short description of your project.', details: ['Your name, email, and phone number', 'Project location and type of work', 'Approximate size and preferred timeline, if known'], href: '/contact', label: 'Request a quote' },
  { id: 'timeline', group: 'Getting Started', question: 'How long will my project take?', answer: 'Timing depends on the project size, design, site, and chosen materials. Contact us to discuss your project.', href: '/contact', label: 'Ask about timing' },
  { id: 'cost', group: 'Getting Started', question: 'How much will my project cost?', answer: 'There is no fixed price on the website. The cost depends on your project and chosen finishes.', href: '/contact', label: 'Ask about cost' },
  { id: 'contact', group: 'Getting Started', question: 'How can I contact you?', answer: 'Call us, email us, or send a message through the Contact page.', details: ['+91 8012767276', '+91 7200700907', 'Hopeconstruction81@gmail.com'], href: '/contact', label: 'Contact Hope Construction' },
  { id: 'hours', group: 'Getting Started', question: 'When are you open?', answer: 'Monday to Saturday: 7 am to 8 pm. Sunday: 8 am to 6 pm.', href: '/contact', label: 'Contact us' },
  { id: 'blog', group: 'Website Help', question: 'Where can I find construction tips?', answer: 'Visit the Blog page for construction news and guides.', href: '/blog', label: 'Visit the blog' },
  { id: 'privacy', group: 'Website Help', question: 'Where can I read your privacy policy?', answer: 'The Privacy Policy page has information about privacy on this website.', href: '/privacy-policy', label: 'Read the privacy policy' },
  { id: 'terms', group: 'Website Help', question: 'Where can I read your terms?', answer: 'The Terms and Conditions page has the website terms.', href: '/terms-conditions', label: 'Read the terms' },
  { id: 'approval', group: 'Services', question: 'Can you help with building approval?', answer: 'Yes. We prepare building approval drawings and guide you through the process.', href: '/service', label: 'Plans and design' },
  { id: 'materials', group: 'Getting Started', question: 'Can I choose the materials?', answer: 'Yes. We can discuss material options to suit your design and budget.', href: '/contact', label: 'Discuss materials' },
  { id: 'service-area', group: 'Getting Started', question: 'Which areas do you serve?', answer: 'We serve Chengalpattu, Tambaram, Chennai, and nearby areas in Tamil Nadu.', href: '/contact', label: 'Check my location' },
  { id: 'site-visit', group: 'Getting Started', question: 'Can I arrange a site visit?', answer: 'Yes. Contact us with your location to arrange a visit.', href: '/contact', label: 'Arrange a site visit' },
];

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(body));
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && (origin === allowedOrigin || process.env.NODE_ENV !== 'production')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > limitBytes) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
  }
  try { return JSON.parse(body || '{}'); }
  catch { throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }); }
}

function clean(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }

const server = createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { status: 'ok' });
  if (req.method === 'GET' && url.pathname === '/api/chat/questions') return json(res, 200, { questions });
  if (req.method === 'POST' && url.pathname === '/api/enquiries') {
    try {
      const payload = await readJson(req);
      const name = clean(payload.name, 100);
      const email = clean(payload.email, 254);
      const phone = clean(payload.phone, 30);
      const message = clean(payload.message, 3000);
      const subject = clean(payload.subject, 160);
      const service = clean(payload.service, 120);
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 7 || message.length < 5) {
        return json(res, 422, { error: 'Please provide a valid name, email, phone number, and message.' });
      }
      const entry = { id: randomUUID(), createdAt: new Date().toISOString(), name, email, phone, subject, service, message };
      await mkdir(dirname(dataFile), { recursive: true });
      await appendFile(dataFile, `${JSON.stringify(entry)}\n`, { encoding: 'utf8', mode: 0o600 });
      return json(res, 201, { id: entry.id, message: 'Your enquiry has been received.' });
    } catch (error) {
      return json(res, error.status || 500, { error: error.status ? error.message : 'Unable to save your enquiry right now.' });
    }
  }
  return json(res, 404, { error: 'Not found.' });
});

server.listen(port, () => console.log(`Hope Construction API listening on port ${port}`));
