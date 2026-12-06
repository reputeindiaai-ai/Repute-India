/* Builds the search-targeted solution pages (one folder each) from the homepage design.
   Run from the project root:   node tools/build-pages.js   and then   node tools/seo.js YYYY-MM-DD
   (seo.js adds the Google Analytics tag and rebuilds the sitemap).
   It copies the homepage's styles, navigation, contact form and footer, so the pages always match.
   HONESTY RULES for the copy below: no invented numbers, client names, testimonials or reviews;
   no integrations we have not built; never "#1", "best" or "top" about ourselves. */
const fs=require('fs'),path=require('path');
const SITE='https://reputeindiaai.com';
const home=fs.readFileSync('index.html','utf8').replace(/\r\n/g,'\n');
const cut=(a,b)=>{const i=home.indexOf(a);const j=home.indexOf(b,i+a.length);if(i<0||j<0)throw new Error('marker missing: '+a+' … '+b);return home.slice(i,j)};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const WA='919601930266';
const wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);

/* ---------- shared pieces taken from the homepage ---------- */
// links that pointed inside the homepage must point back to it from a sub-page
const fixLinks=s=>s.replace(/href="#home"/g,'href="/"')
  .replace(/href="#(?!contact"|faq")([a-z-]+)"/g,'href="/#$1"')
  .replace(/href="showcase\/index\.html"/g,'href="/showcase/"').replace(/href="showcase\//g,'href="/showcase/')
  .replace(/href="login\.html"/g,'href="/login.html"');
const NAV=fixLinks(cut('<!-- NAV -->','<main>'));
const CONTACT=fixLinks(cut('<!-- CONTACT -->','</main>'));
const FOOT=fixLinks(cut('<!-- FOOTER -->','<script>\nvar WA='));
const PLANS=cut('<!-- plans -->','<!-- promise -->');
const FONTJS=cut("<script>document.documentElement.className='js';",'</script>')+'</script>';

// shared stylesheet = the homepage's styles + a few page-specific additions
let css=cut('<style>\n','</style>').replace('<style>\n','').replace(/url\(assets\/fonts\//g,'url(fonts/');
css+=`
/* ---------- solution pages ---------- */
.lp-hero{ position:relative; padding:clamp(124px,14vw,176px) 0 clamp(44px,6vw,76px); overflow:hidden; }
.lp-hero::after{ content:''; position:absolute; width:620px; height:620px; right:-160px; top:-120px; border-radius:50%; pointer-events:none; background:radial-gradient(closest-side, rgba(255,79,26,.18), transparent 70%); }
.lp-hero .wrap{ position:relative; z-index:2; }
.crumb{ font-family:var(--mono); font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; color:var(--txt2); display:flex; gap:10px; flex-wrap:wrap; margin-bottom:26px; }
.crumb a{ display:inline-flex; align-items:center; min-height:44px; } .crumb span{ display:inline-flex; align-items:center; min-height:44px; }
.crumb a:hover{ color:var(--acc); }
.lp-hero h1{ font-size:clamp(2.15rem,5.6vw,4.5rem); line-height:1; letter-spacing:-.042em; max-width:17ch; margin-bottom:26px; }
.lp-hero .lead{ max-width:680px; color:var(--txt); }
.lp-hero .lead + .lead{ margin-top:14px; color:var(--txt2); }
.areas{ display:flex; flex-wrap:wrap; gap:8px; margin-top:30px; }
.areas span{ font-size:.8rem; padding:6px 13px; border-radius:999px; border:1px solid var(--line2); color:var(--txt2); background:rgba(251,250,246,.7); }
div.svc{ min-height:200px; } div.svc:hover{ transform:none; box-shadow:none; }
.quote-box{ border:1px solid var(--line2); border-radius:var(--r-lg); padding:clamp(24px,4vw,40px); background:var(--ink2); display:grid; grid-template-columns:1.2fr .8fr; gap:28px; align-items:center; }
.quote-box h3{ font-size:clamp(1.5rem,3vw,2.2rem); margin-bottom:12px; } .quote-box p{ color:var(--txt2); }
.from{ display:grid; gap:10px; } .from div{ display:flex; justify-content:space-between; gap:14px; padding:12px 0; border-bottom:1px solid var(--line); font-size:.92rem; color:var(--txt2); }
.from b{ color:var(--txt); font-family:var(--display); font-size:1.1rem; letter-spacing:-.02em; white-space:nowrap; }
.from .pk{ display:grid; gap:4px; } .from .pk span:first-child{ color:var(--txt2); font-size:.86rem; } .from .pk span:first-child b{ display:block; }
.from .pk .pr{ color:var(--txt); font-weight:600; font-size:.95rem; }
.from .fine{ font-size:.8rem; color:var(--txt2); margin-top:6px; }
.demo-links{ display:flex; gap:10px; flex-wrap:wrap; }
.doc{ max-width:760px; } .doc h2{ font-size:clamp(1.3rem,2.4vw,1.7rem); margin:44px 0 12px; letter-spacing:-.03em; }
.doc p, .doc li{ color:var(--txt2); margin-bottom:12px; } .doc ul{ list-style:disc; padding-left:22px; } .doc a{ text-decoration:underline; }
.doc b{ color:var(--txt); }
@media (max-width:960px){ .quote-box{ grid-template-columns:1fr; } }
.check > *, .quote-box > *{ min-width:0; }
.check .demo-links{ max-width:470px; }
@media (max-width:640px){ .demo-links{ display:grid; } .demo-links .btn{ white-space:normal; text-align:center; } }
`;
fs.writeFileSync('assets/site.css',css);

// shared script = the homepage's script without the AI-answer animation
let js=cut('<script>\nvar WA=','/* ---------- AI answer demo').replace('<script>\n','');
fs.writeFileSync('assets/landing.js','/* Generated by tools/build-pages.js from the homepage script. Edit the homepage, then rebuild. */\n'+js);

/* ---------- page content ---------- */
const WORLD=['Worldwide','India','United Arab Emirates','Kenya','Tanzania','Uganda','United Kingdom'];
/* One-time build "from" prices: package, what it is, India ₹, UAE AED, USA/elsewhere US$.
   Source of truth is the private price list (sales-kit/assets/pricing-config.js: PACKAGES.own and
   OVERSEAS_PRICES ae/us own). If a number changes there, change it here and rebuild. */
const BUILD=[['Starter','Premium website',29000,2750,749],
             ['Growth','Website + your own CRM',79000,6900,1899],
             ['Complete','Website, CRM, customer and staff apps, AI',149000,12900,3499]];
const money=(k,b)=>k==='in'?'₹'+b[2].toLocaleString('en-IN'):k==='ae'?'AED '+b[3].toLocaleString('en-US'):'US$'+b[4].toLocaleString('en-US');
const CURNAME={in:'INR for India',ae:'AED for the UAE',us:'USD elsewhere'};
// p.cur = the currencies named in the headline, in order; the rest follow in the price rows
const ORDER=p=>p.cur.concat(['in','ae','us'].filter(k=>!p.cur.includes(k)));
const FROM={in:['India','₹4,999'],ae:['UAE','AED 799'],uk:['UK','£179'],us:['USA and elsewhere','US$219'],ea:['East Africa','US$59']};
const P=[
{ slug:'whatsapp-crm-for-clinics', short:'WhatsApp CRM for clinics',
  title:'WhatsApp CRM for Clinics in India, UAE & Kenya | Repute',
  desc:'A WhatsApp-based CRM for clinics in India, the UAE and Kenya: every patient enquiry captured, followed up and booked. See the live demo.',
  h1:'WhatsApp CRM for Clinics: <span class="it acc">India, UAE &amp; Kenya</span>',
  lead:'Repute India AI builds WhatsApp-based CRMs for clinics in India, the UAE and Kenya, so every patient enquiry is captured, followed up and booked automatically.',
  lead2:'Your front desk stops juggling phones and chat threads. Patients get an answer in seconds, a reminder before the appointment and a recall when a follow-up is due.',
  areas:['India','United Arab Emirates','Kenya'], serviceType:'WhatsApp CRM development for clinics', formService:'CRM Development',
  problems:[['Enquiries get buried','Patients message after hours and the chat sinks under forty others. By morning nobody remembers to reply.'],
            ['No-shows empty the day','A booked slot goes unused with no warning, and there is no simple way to fill it.'],
            ['Follow-ups never happen','A patient told to return in three weeks is not reminded, so the visit and the revenue are lost.'],
            ['Everything lives on one phone','Patient history sits in a receptionist\'s personal WhatsApp. When that person leaves, it goes too.']],
  build:[['Capture','One shared clinic inbox','Every WhatsApp enquiry lands in the CRM as a patient record with the full conversation, visible to the whole front desk.'],
         ['Reply','Instant first reply','An automatic reply answers common questions on timings, doctors and fees, and offers appointment slots.'],
         ['Book','Appointments and reminders','Patients book on WhatsApp. Reminders go out before the visit so fewer slots go empty.'],
         ['Recall','Follow-up and recall engine','The CRM tracks who is due back and sends the reminder for you, by condition or by doctor.'],
         ['Records','Prescriptions and reports on file','Visit history, prescriptions and reports stay with the patient record instead of in a chat thread.'],
         ['Collect','Payment links','Send a payment link with the bill. For Kenya, M-Pesa payment links are available on request.']],
  steps:[['Free consultation','We map how enquiries, bookings and follow-ups work in your clinic today.'],
         ['Written scope and quote','You get a clear list of what will be built and a fixed price.'],
         ['Build and connect WhatsApp','We build the CRM and connect it to your clinic number on the official WhatsApp Business Platform.'],
         ['Train and support','We train your front desk and stay on for support and changes.']],
  demos:[['/showcase/clinics/','Open the clinic demo'],['/showcase/clinics/crm.html','See the clinic CRM']],
  demoText:'A full clinic demo is live: the website, the CRM, the patient app and the AI features, with sample data you can click through.',
  from:['in','ae','ea'],
  faq:[['What is a WhatsApp CRM for a clinic?','It is a patient-management system where WhatsApp is the main channel. Enquiries, bookings, reminders and follow-ups all run through your clinic\'s WhatsApp number, and every conversation is saved against the patient record.'],
       ['Does it work with our existing clinic number?','Yes, in most cases. We connect your number to the official WhatsApp Business Platform from Meta. We check your number during the consultation and explain what changes for your staff.'],
       ['Can patients book appointments on WhatsApp?','Yes. Patients can pick a doctor and a time in the chat, and the booking appears in the CRM. Reminders are sent automatically before the visit.'],
       ['Do you support M-Pesa for clinics in Kenya?','M-Pesa payment links are available on request for clinics in Kenya. Tell us how you collect payments today and we will include it in the scope.'],
       ['How much does a clinic CRM cost?','Each build is quoted after a free consultation, because clinics differ in size and workflow. Quotes are in INR for India, AED for the UAE and USD elsewhere, with a written scope and a fixed price.'],
       ['Which countries do you work in?','We build for clinics in India, the UAE and Kenya, and serve businesses worldwide. Everything is delivered remotely from our headquarters in Vadodara, India.']],
  related:['whatsapp-automation','custom-crm-for-small-business','app-development-for-small-business'] },

{ slug:'custom-crm-development-dubai', short:'Custom CRM development in Dubai',
  title:'Custom CRM Development for Small Businesses in Dubai',
  desc:'Custom CRM development for small businesses in Dubai and across the UAE: leads, follow-ups, quotes and WhatsApp in one system. Quoted in AED.',
  h1:'Custom CRM Development for Small Businesses <span class="it acc">in Dubai</span>',
  lead:'Repute India AI builds custom CRMs for small businesses in Dubai and across the UAE, so every lead, quote and follow-up lives in one system shaped around how your team already works.',
  lead2:'You do not pay per user for features you never open. You get the screens your business needs, quoted in AED, with WhatsApp built in.',
  areas:['United Arab Emirates'], serviceType:'Custom CRM development', formService:'CRM Development',
  problems:[['Leads arrive from everywhere','Instagram, WhatsApp, the website and walk-ins each end up in a different place, and some are never called back.'],
            ['Spreadsheets stop scaling','The sheet that worked for one salesperson breaks with five, and nobody trusts the numbers.'],
            ['Off-the-shelf CRMs do not fit','You bend your process to match the software, pay per seat, and still export to Excel.'],
            ['The owner cannot see the pipeline','Knowing what is closing this month means asking each person in turn.']],
  build:[['Leads','Every lead in one pipeline','Website forms, WhatsApp and manual entries land in one list with an owner and a next step.'],
         ['Follow-up','Automatic follow-ups','Reminders and WhatsApp follow-ups go out on schedule, so a lead is never forgotten.'],
         ['Sell','Quotes, orders and invoices','Create a quotation from the lead, convert it to an order and track what has been paid.'],
         ['Team','Roles and permissions','Each person sees what they should. Owners see everything.'],
         ['Decide','Reports that answer questions','Pipeline, conversion by source and collections, on one screen.'],
         ['AI','An AI layer on top','Lead scoring, suggested next actions and drafted replies, added where they save real time.']],
  steps:[['Free consultation','A call to understand your sales process, team and current tools.'],
         ['Scope and AED quote','A written scope with a fixed price in AED. No obligation.'],
         ['Design and build','We build in stages and show you working screens as we go.'],
         ['Launch and support','We move your existing data in, train the team and stay on for support.']],
  demos:[['/showcase/realestate/crm-live.html','Try a live CRM demo'],['/showcase/chahal/','Read the Chahal Academy case study']],
  demoText:'See the level of detail we build to: a complete CRM demo you can click through, and a case study of a CRM that runs an academy every day.',
  from:['ae','in','us'],
  faq:[['Why build a custom CRM instead of buying one?','A ready-made CRM is quicker to start, but you adapt to it and usually pay per user every month. A custom CRM matches your process exactly and contains only what your team uses. We will tell you honestly if an off-the-shelf tool is the better fit.'],
       ['Do you work with businesses in Dubai remotely?','Yes. Our headquarters is in Vadodara, India, and we work with UAE businesses over video calls and WhatsApp. You get a written scope, regular demos and a named contact.'],
       ['How much does custom CRM development cost in Dubai?','It depends on the number of modules and integrations, so every build is quoted after a free consultation. You receive a fixed price in AED before any work starts.'],
       ['Can the CRM connect to WhatsApp?','Yes. We connect it to the official WhatsApp Business Platform so replies, reminders and follow-ups can be sent from the CRM and saved against each lead.'],
       ['Can you move our data from Excel or another CRM?','Yes. Importing your existing leads, customers and history is part of the launch step, and we check the imported data with you before going live.'],
       ['What happens after launch?','We stay on for support, hosting and changes under a monthly plan. As your process changes, the CRM changes with it.']],
  related:['custom-crm-for-small-business','whatsapp-automation','ai-search-visibility-geo'] },

{ slug:'real-estate-website-and-app', short:'Website + app for real estate',
  title:'Website + App for Real Estate Developers | India & UAE',
  desc:'Website and app for real estate developers in India and the UAE: project site, buyer app, channel-partner app and a CRM. Explore the live demo.',
  h1:'Website + App for Real Estate Developers: <span class="it acc">India &amp; UAE</span>',
  lead:'Repute India AI builds websites, mobile apps and CRMs for real estate developers in India and the UAE, so enquiries, site visits, bookings and payments are tracked in one connected system.',
  lead2:'The project website brings the enquiry in, the CRM keeps the sales team on it, and the buyer app keeps the customer informed until possession.',
  areas:['India','United Arab Emirates'], serviceType:'Real estate website, app and CRM development', formService:'Website Development',
  problems:[['Portal leads go cold','Leads from portals and ads wait hours for a call. By then the buyer has spoken to someone else.'],
            ['Inventory lives in a spreadsheet','Two people offer the same unit, or a held unit quietly stays blocked for weeks.'],
            ['Channel partner disputes','Without a timestamp, nobody can prove who registered the buyer first.'],
            ['Buyers keep calling for updates','Payment schedules, receipts and construction progress are sent one by one on request.']],
  build:[['Website','Project website','A fast site for each project with plans, pricing on request, location, gallery and enquiry forms that feed the CRM.'],
         ['CRM','Sales CRM','Leads, follow-ups, site visits, quotations, bookings and collections in one pipeline.'],
         ['Inventory','Live unit inventory','A unit plan showing available, held and sold, with a time limit on holds.'],
         ['Partners','Channel-partner app','Partners register a buyer with a timestamp, see status and track brokerage.'],
         ['Buyers','Buyer app','Payment schedule, receipts, documents and construction updates in the customer\'s pocket.'],
         ['AI','AI layer','Instant WhatsApp replies to new leads, lead scoring and reminders that reduce site-visit no-shows.']],
  steps:[['Free consultation','We look at your projects, sales team and the tools you use now.'],
         ['Scope and quote','A written scope and fixed price, in INR for India or AED for the UAE.'],
         ['Build in stages','Website first, then CRM and apps, with working demos at each stage.'],
         ['Launch and support','Data import, team training and ongoing support.']],
  demos:[['/showcase/realestate/','Open the real estate demo'],['/showcase/realestate/crm-live.html','Try the live CRM'],['/showcase/realestate/apps.html','See the apps']],
  demoText:'The complete real estate demo is live: a builder website, three apps and a full CRM with sample data, including inventory, site visits and channel partners.',
  from:['in','ae','us'],
  faq:[['What does a real estate developer need besides a website?','A website brings enquiries in, but the sale is won in follow-up. Most developers also need a CRM for leads and site visits, live inventory, and an app for buyers or channel partners. We build them as one connected system.'],
       ['Can you keep the modules of the CRM we use today?','Yes. If you share how your current CRM is organised, we match those modules first and then add the real estate and AI features on top, so your team does not have to relearn everything.'],
       ['Do you build for developers in the UAE?','Yes. We build for developers in India and the UAE and quote in AED for UAE clients. The work is delivered remotely with regular demos.'],
       ['Is there an app for channel partners and brokers?','Yes. Partners can register a buyer, which records the time of the claim, follow the status and see their brokerage. This reduces disputes over who brought the buyer.'],
       ['How much does it cost?','It depends on how many projects, apps and modules you need. Every build is quoted after a free consultation with a written scope and a fixed price.'],
       ['Can I see it before deciding?','Yes. The real estate demo on this site is open to everyone. Click through the website, the apps and the CRM, then tell us what you would change for your business.']],
  related:['custom-crm-for-small-business','app-development-for-small-business','ai-search-visibility-geo'] },

{ slug:'ai-search-visibility-geo', short:'AI search visibility (GEO)',
  title:'AI Search Visibility (GEO) Agency: India, UAE & UK',
  desc:'AI search visibility (GEO) for businesses in India, the UAE and the UK: get named in ChatGPT, Gemini, Perplexity and Google. Plans from ₹4,999.',
  h1:'AI Search Visibility (GEO) for Businesses: <span class="it acc">India, UAE &amp; UK</span>',
  lead:'Repute India AI helps businesses in India, the UAE and the UK get named when buyers ask ChatGPT, Gemini, Perplexity or Google for a recommendation. This is called AI search visibility, or generative engine optimisation (GEO).',
  lead2:'AI tools name the businesses they keep seeing across trusted websites. We make sure yours is one of them, and report every month with real screenshots.',
  areas:['India','United Arab Emirates','United Kingdom'], serviceType:'Generative engine optimisation (GEO) and AI search visibility', formService:'Get Found in AI Search',
  problems:[['Buyers ask AI first','More buyers ask an AI assistant who to hire before they open a search results page.'],
            ['AI names your competitor','If your business is not mentioned on the sites AI trusts, it recommends someone else.'],
            ['Your details do not match','A different name or description on each platform makes AI and Google less sure it is the same business.'],
            ['You cannot see the problem','Nobody on your team is checking what AI says about you each month.']],
  build:[['Website','AI-ready website','Short question-and-answer blocks, structured data (schema), an llms.txt file, page speed fixes and a Google Business Profile tune-up.'],
         ['Profiles','Consistent profiles','The same name, title and description across 15–40 platforms such as LinkedIn, Google, Justdial, IndiaMART, Clutch, Crunchbase, Medium and Quora.'],
         ['Content','Expert content','Articles on your site and LinkedIn that answer the exact questions your buyers ask.'],
         ['Mentions','Third-party mentions','Guest articles, PR and interview pitches, and clearly labelled sponsored placements. Media fees are billed at actuals and approved by you.'],
         ['Reviews','Real reviews','A WhatsApp or QR review drive with your genuine customers only.'],
         ['Report','Monthly AI Visibility Report','We ask the AI tools your tracked questions and show screenshots of where you appear.']],
  steps:[['Free AI Visibility Check','We ask 5 buyer questions in ChatGPT and Gemini and show you who appears.'],
         ['Choose a plan','Found, Featured or Authority, on a 6-month minimum term.'],
         ['Setup','We fix the website, build the profiles and agree the questions to track.'],
         ['Monthly work and report','Content, mentions and reviews every month, with an honest report.']],
  demos:[['/#ai-search','See how an AI answer changes'],[wa('CHECK — I\'d like a free AI visibility check for my business.'),'Get a free AI Visibility Check']],
  demoText:'Start with the free check: we ask 5 buyer questions in ChatGPT and Gemini and send a one-page result showing whether you appear, and who appears instead.',
  plans:true,
  faq:[['What is GEO, or generative engine optimisation?','GEO is the work of getting a business mentioned in answers from AI tools such as ChatGPT, Gemini and Perplexity. It builds on SEO, and adds consistent profiles, expert content and mentions on the websites those tools rely on.'],
       ['How is GEO different from SEO?','SEO aims at a position in a list of links. GEO aims at being named inside the answer itself. Much of the groundwork is shared, so we work on both, including your Google presence.'],
       ['Can you guarantee my business will be named?','No. AI answers change daily, and anyone guaranteeing a position is guessing. We promise every deliverable in your plan, on time, and an honest monthly report with real screenshots.'],
       ['How long does it take to see results?','AI answers usually take 3 to 6 months to change. That is why the minimum term is 6 months: a shorter contract would end before you see results.'],
       ['How much does it cost?','Plans start at ₹4,999 a month in India, AED 799 in the UAE and £179 in the UK, plus a one-time setup fee. Sponsored and media fees are extra, billed at cost and always approved by you first.'],
       ['Do you use fake reviews or paid rankings?','Never. We do not use fake reviews, made-up awards or paid lists presented as independent rankings. Paid placements are always labelled.']],
  related:['custom-crm-for-small-business','whatsapp-automation','custom-crm-development-dubai'] },

{ slug:'custom-crm-for-small-business', short:'Custom CRM for small business',
  title:'Custom CRM for Small Business | Repute India AI',
  desc:'A custom CRM for small business, built around how you work: leads, follow-ups, quotes and WhatsApp in one place. Try a live CRM demo.',
  h1:'Custom CRM for Small Businesses, <span class="it acc">Built Around How You Work</span>',
  lead:'Repute India AI builds custom CRMs for small businesses, so leads, follow-ups, quotes, orders and customer history sit in one system that matches the way your team already works.',
  lead2:'We serve businesses across India, the UAE, East Africa, the UK and worldwide. You get only the screens you need, with WhatsApp and AI built in.',
  areas:WORLD, serviceType:'Custom CRM development', formService:'CRM Development',
  problems:[['Leads slip through','Enquiries come by phone, WhatsApp and the website, and some are never followed up.'],
            ['Customer history is scattered','It lives in notebooks, spreadsheets and individual phones.'],
            ['Generic CRMs feel heavy','Dozens of features you do not need, and the one you do need is missing.'],
            ['No clear picture','You cannot see at a glance what is due, what is stuck and what was collected.']],
  build:[['Leads','One pipeline for every lead','Each enquiry gets an owner, a status and a next step.'],
         ['Follow-up','Automatic reminders','Follow-ups by WhatsApp or task reminder, so nothing depends on memory.'],
         ['Sell','Quotes, orders and invoices','From first enquiry to payment received, in one flow.'],
         ['Customers','Full customer history','Every purchase, message and note against the customer record.'],
         ['Team','Tasks and roles','Assign work, set permissions and see who did what.'],
         ['Decide','Dashboards and AI','Reports that show where the money is, and AI that suggests who to call next.']],
  steps:[['Free consultation','We learn how your business takes an enquiry through to payment.'],
         ['Written scope and quote','A fixed price in INR, AED or USD. No obligation.'],
         ['Build in stages','You see working screens early and often.'],
         ['Launch and support','Data import, training and a monthly support plan.']],
  demos:[['/showcase/realestate/crm-live.html','Try a live CRM demo'],['/showcase/chahal/','Read the Chahal Academy case study'],['/showcase/','Browse industry demos']],
  demoText:'Click through a complete CRM demo, read how a CRM we built runs an academy every day, or browse demos for clinics, gyms, salons, restaurants, coaching, jewellery and real estate.',
  from:['in','ae','ea','us'],
  faq:[['What is a custom CRM?','It is customer-management software built for one business instead of bought as a standard product. It follows your process, uses your terms and includes only the modules you need.'],
       ['Is a custom CRM worth it for a small business?','It is when a spreadsheet no longer copes and a standard CRM does not fit how you sell. If a ready-made tool would serve you well, we will say so in the consultation.'],
       ['How long does it take to build?','It depends on the number of modules. You receive a written scope with a timeline and a fixed price before work starts, and you see working screens along the way.'],
       ['Can it work on mobile?','Yes. The CRM works in a phone browser, and we can also build a dedicated mobile app for staff or customers.'],
       ['Can it send WhatsApp messages?','Yes. We connect the CRM to the official WhatsApp Business Platform for replies, reminders and follow-ups, saved against each customer.'],
       ['Which countries do you serve?','We serve businesses across India, the UAE, East Africa, the UK and worldwide. Work is delivered remotely from our headquarters in Vadodara, India.']],
  related:['whatsapp-automation','custom-crm-development-dubai','app-development-for-small-business'] },

{ slug:'whatsapp-automation', short:'WhatsApp automation',
  title:'WhatsApp Automation for Business | Repute India AI',
  desc:'WhatsApp automation for business: instant replies, follow-ups, reminders, broadcasts and review requests on the official WhatsApp Business Platform.',
  h1:'WhatsApp Automation <span class="it acc">for Small Businesses</span>',
  lead:'Repute India AI sets up WhatsApp automation for small businesses, so enquiries get an instant reply, follow-ups and reminders go out on time, and every conversation is saved in one place.',
  lead2:'It runs on the official WhatsApp Business Platform from Meta, connected to your CRM or to a simple dashboard we build for you.',
  areas:WORLD, serviceType:'WhatsApp Business automation', formService:'WhatsApp Automation',
  problems:[['Slow replies lose customers','A buyer who waits an hour for an answer has usually messaged a competitor.'],
            ['Missed calls stay missed','Nobody calls back, and the enquiry is gone.'],
            ['WhatsApp chaos','One phone, many staff, no record of who promised what.'],
            ['Reminders are manual','Payment, appointment and renewal reminders depend on someone remembering.']],
  build:[['Reply','Instant auto-replies','Answers to common questions and a clear next step, any time of day.'],
         ['Qualify','AI agent on WhatsApp','An assistant trained on your business that answers, qualifies and hands over to your team.'],
         ['Remind','Reminders and follow-ups','Appointments, payments, renewals and quotes, sent on schedule.'],
         ['Broadcast','Broadcasts to opted-in customers','Offers and updates sent to customers who have agreed to receive them.'],
         ['Reviews','Review requests','A message after the sale asking genuine customers for a Google review.'],
         ['Record','Shared inbox and history','Every chat saved against the customer, visible to the whole team.']],
  steps:[['Free consultation','We list the messages your team sends by hand every day.'],
         ['Scope and quote','You approve the message flows and a fixed price.'],
         ['Connect your number','We connect your business number to the official WhatsApp Business Platform.'],
         ['Go live and adjust','We switch it on, watch the first weeks and adjust the flows.']],
  demos:[['/showcase/clinics/','See it in the clinic demo'],['/showcase/','Browse all industry demos']],
  demoText:'The industry demos show WhatsApp automation in context: enquiry replies, reminders, recalls and review requests inside a working CRM.',
  from:['in','ae','ea','us'],
  faq:[['What is WhatsApp automation?','It means WhatsApp messages are sent or answered by software rather than typed by a person each time. Common uses are instant replies, appointment and payment reminders, follow-ups and review requests.'],
       ['Is it allowed by WhatsApp?','Yes, when it is done on the official WhatsApp Business Platform from Meta, which is what we use. We do not use unofficial tools that send bulk messages from a personal number.'],
       ['Are there message charges from Meta?','Meta charges for certain business-initiated messages, and the rates depend on the country and message type. We explain these costs in your quote before you commit.'],
       ['Can we still reply to customers ourselves?','Yes. Your team can take over any conversation at any time. Automation handles the routine messages and hands over when a person is needed.'],
       ['Can it send bulk promotional messages?','It can send broadcasts to customers who have opted in, using message templates approved by Meta. We do not send messages to purchased lists or to people who have not agreed to hear from you.'],
       ['Do you support payment links such as M-Pesa?','Payment links can be included in messages. For East Africa, M-Pesa payment links are available on request.']],
  related:['whatsapp-crm-for-clinics','custom-crm-for-small-business','ai-search-visibility-geo'] },

{ slug:'crm-for-coaching-institutes', short:'CRM for coaching institutes',
  title:'CRM for Coaching Institutes + Student App | Repute',
  desc:'CRM for coaching institutes with a student and parent app: enquiries, admissions, fees, attendance and results in one system. See the live demo.',
  h1:'CRM + App <span class="it acc">for Coaching Institutes</span>',
  lead:'Repute India AI builds CRMs and student apps for coaching institutes, so enquiries, admissions, fees, attendance and results are managed in one system instead of registers and spreadsheets.',
  lead2:'We built and run the Chahal Academy CRM, an admissions and education management system used every day by a UPSC academy.',
  areas:WORLD, serviceType:'CRM and app development for coaching institutes', formService:'CRM Development',
  problems:[['Enquiries are not followed up','A student who asked about a batch in April is never called before it starts.'],
            ['Fee dues are hard to track','Instalments are scattered across registers, and reminders are awkward and late.'],
            ['Parents are in the dark','They hear about attendance and test scores only at a meeting.'],
            ['Too many tools','Admissions in one sheet, attendance in another, results in a third.']],
  build:[['Admissions','Enquiry to admission pipeline','Every enquiry tracked through counselling, documents and admission.'],
         ['Fees','Fee tracking and reminders','Instalment schedules, dues and automatic WhatsApp reminders.'],
         ['Students','Student records','Batches, attendance, tests and results against each student.'],
         ['App','Student and parent app','Timetable, attendance, scores and fee status on the phone.'],
         ['Faculty','Faculty coordination','Schedules, batches and workload in one view.'],
         ['Reports','Reports for the owner','Admissions, collections and batch strength without asking anyone.']],
  steps:[['Free consultation','We map your admission, fee and batch process.'],
         ['Scope and quote','A written scope and fixed price.'],
         ['Build and import','We build the system and import your current students.'],
         ['Train and support','Staff training and ongoing support.']],
  demos:[['/showcase/coaching/','Open the coaching demo'],['/showcase/chahal/','Read the Chahal Academy case study']],
  demoText:'Open the coaching demo to click through the website, CRM and app, or read the case study of the system we run for Chahal Academy.',
  from:['in','ae','us'],
  faq:[['What does a CRM for a coaching institute do?','It tracks every enquiry until admission, then manages fees, attendance, tests and results for each student. Staff, faculty and the owner work from the same data.'],
       ['Have you built this for a real institute?','Yes. We built and maintain the Chahal Academy CRM, which covers leads, admissions, student records, fees, attendance, faculty coordination and reporting. The case study on this site describes it.'],
       ['Is there an app for students and parents?','Yes. The app can show the timetable, attendance, test scores and fee status. What parents can see is decided with you.'],
       ['Can it send fee reminders on WhatsApp?','Yes. Reminders go out automatically before and after the due date through the official WhatsApp Business Platform.'],
       ['Can we move our existing student data in?','Yes. Importing current students, batches and fee records is part of the launch, and we verify the data with you.'],
       ['How much does it cost?','Every build is quoted after a free consultation, based on the modules you need. You get a written scope and a fixed price before work starts.']],
  related:['custom-crm-for-small-business','whatsapp-automation','app-development-for-small-business'] },

{ slug:'app-development-for-small-business', short:'Mobile apps for small business',
  title:'Mobile App Development for Small Business | Repute',
  desc:'Mobile app development for small business: customer apps and staff apps for Android and iOS, connected to your CRM. Try the live app demos.',
  h1:'Mobile Apps for Small Businesses: <span class="it acc">Customer &amp; Staff Apps</span>',
  lead:'Repute India AI builds mobile apps for small businesses: customer apps for booking, ordering and loyalty, and staff apps for daily work, on Android and iOS and connected to your CRM.',
  lead2:'We serve businesses across India, the UAE, East Africa, the UK and worldwide. You can try working app demos on this site before you speak to us.',
  areas:WORLD, serviceType:'Mobile app development', formService:'Mobile App',
  problems:[['Customers cannot self-serve','Every booking, order or question needs a phone call in working hours.'],
            ['Aggregators own your customers','They take a commission and keep the relationship.'],
            ['Regulars drift away','There is nothing reminding them to come back.'],
            ['Staff work from paper','Tasks, attendance and collections are written down and typed up later.']],
  build:[['Customers','Customer app','Booking, ordering, payments, history and offers under your own brand.'],
         ['Loyalty','Loyalty and rewards','Points, packages and reminders that bring customers back.'],
         ['Staff','Staff app','Tasks, attendance, visits and collections from the phone.'],
         ['Connect','Connected to your CRM','The app and the CRM share the same data, so nothing is typed twice.'],
         ['Notify','Notifications','Reminders and updates by push notification or WhatsApp.'],
         ['AI','AI features','Personalised suggestions and assistants where they are useful.']],
  steps:[['Free consultation','We decide who the app is for and the few things it must do well.'],
         ['Scope and quote','Screens, features and a fixed price in writing.'],
         ['Design and build','You see the design first, then working builds on your own phone.'],
         ['Publish and support','We publish to the app stores and stay on for updates.']],
  demos:[['/showcase/gyms/apps.html','Gym app demos'],['/showcase/salons/apps.html','Salon app demos'],['/showcase/restaurants/apps.html','Restaurant app demos'],['/#live','Tap the live app on the homepage']],
  demoText:'Tap through working app demos for gyms, salons, restaurants and clinics. Every row opens a real screen.',
  from:['in','ae','ea','us'],
  faq:[['Does a small business really need an app?','Not always. An app makes sense when customers come back often, such as for bookings, orders, memberships or loyalty, or when staff work away from a desk. We will tell you if a mobile-friendly website would do the job.'],
       ['Do you build for both Android and iOS?','Yes. We build for both and publish to Google Play and the App Store.'],
       ['What is the difference between a customer app and a staff app?','A customer app is for your buyers: booking, ordering, paying and loyalty. A staff app is for your team: tasks, attendance, visits and collections. Many businesses start with one and add the other later.'],
       ['Will the app connect to our existing software?','Usually, if your current software allows it. If you do not have a system yet, we build the CRM and the app together so they share one database.'],
       ['How much does an app cost?','It depends on the number of screens and features, so every app is quoted after a free consultation. You get a written scope and a fixed price in INR, AED or USD.'],
       ['Can I try an example first?','Yes. The app demos on this site are open to everyone and run in your browser.']],
  related:['custom-crm-for-small-business','whatsapp-automation','real-estate-website-and-app'] }
];
const bySlug=Object.fromEntries(P.map(p=>[p.slug,p]));
const ORG={ "@type":"Organization","name":"Repute India AI","url":SITE+"/","logo":SITE+"/assets/logo-512.png","telephone":"+919601930266","email":"support@reputeindiaai.com",
  "address":{"@type":"PostalAddress","streetAddress":"401, Besides Chamunda Restaurant, Aman Square, Petrol Pump, behind Fatehgunj, Fatehgunj","addressLocality":"Vadodara","addressRegion":"Gujarat","postalCode":"390008","addressCountry":"IN"} };

function page(p){
  if(p.title.length>60) throw new Error(p.slug+': title is '+p.title.length+' chars');
  if(p.desc.length>155) throw new Error(p.slug+': description is '+p.desc.length+' chars');
  const url=SITE+'/'+p.slug+'/';
  const plain=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&');
  const service={"@context":"https://schema.org","@type":"Service","name":plain(p.h1),"serviceType":p.serviceType,"description":p.lead,"url":url,"provider":ORG,"areaServed":p.areas};
  const faq={"@context":"https://schema.org","@type":"FAQPage","mainEntity":p.faq.map(f=>({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))};
  const crumbs={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":p.short,"item":url}]};
  const waMsg=wa('Hi! I\'d like to know more about '+p.short+' from Repute India AI.');
  const pricing = p.plans
    ? PLANS.replace('<div class="sub" id="plans">','<div id="plans">')
    : `<div class="sub-head"><h2 class="h-md" data-rv>Pricing</h2></div>
      <div class="quote-box" data-rv>
        <div><h3>From ${p.cur.map(k=>money(k,BUILD[0])).join(" · ")}. <span class="it acc">Final quote after a free consultation.</span></h3>
          <p>These are starting prices for a one-time build. ${esc(p.fit)} You get a written scope and a fixed price before any work starts.</p>
          <div class="demo-links" style="margin-top:22px"><a class="btn btn-acc" href="#contact" data-ev="cta_consult">Get my quote ${ARROW}</a><a class="btn btn-ghost" href="/#plans" data-ev="cta_ai_plans">See AI Search plans</a></div></div>
        <div class="from"><div style="border:none;padding-top:0"><span class="label">One-time build · from</span></div>
          ${BUILD.map(b=>'<div class="pk"><span><b>'+b[0]+'</b>'+b[1]+'</span><span class="pr">'+ORDER(p).map(k=>money(k,b)).join(' · ')+'</span></div>').join('')}
          <p class="fine">Starting prices. Final quote after a free consultation. AI search visibility is a separate monthly plan from ${p.from.slice().sort((x,y)=>ORDER(p).indexOf(x==='ea'?'us':x)-ORDER(p).indexOf(y==='ea'?'us':y)).map(k=>FROM[k][1]+' ('+FROM[k][0]+')').join(', ')}.</p></div>
      </div>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#F3F1EA">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Repute India AI">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${SITE}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.desc)}">
<meta name="twitter:image" content="${SITE}/assets/og-image.png">
${FONTJS}
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<noscript><style>.js [data-rv]{ opacity:1 !important; } :root{ --display:'Inter Tight',sans-serif; --sans:'Inter',sans-serif; --serif:'Instrument Serif',serif; }</style></noscript>
<script type="application/ld+json">${JSON.stringify(service)}</script>
<script type="application/ld+json">${JSON.stringify(faq)}</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
</head>
<body>

${NAV}<main>
<section class="lp-hero hero" id="home">
  <div class="wrap">
    <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/#services">Services</a><span>/</span><span>${esc(p.short)}</span></nav>
    <h1>${p.h1}</h1>
    <p class="lead hin">${esc(p.lead)}</p>
    <p class="lead hin" style="--d:.08s">${esc(p.lead2)}</p>
    <div class="hero-actions hin" style="--d:.16s">
      <a href="${waMsg}" target="_blank" rel="noopener" class="btn btn-accent mag">WhatsApp us ${ARROW}</a>
      <a href="#contact" class="btn btn-ghost mag" data-ev="cta_consult">Get a free consultation</a>
    </div>
    <div class="areas hin" style="--d:.22s">${(p.areas[0]==='Worldwide'?['India','UAE','East Africa','UK','Worldwide']:p.areas.map(a=>a.replace('United Arab Emirates','UAE').replace('United Kingdom','UK'))).map(a=>'<span>'+a+'</span>').join('')}<span>HQ: Vadodara, India</span></div>
  </div>
</section>

<section class="sec" id="problem" style="padding-top:clamp(40px,6vw,80px)">
  <div class="wrap">
    <div class="head"><div><span class="label" data-rv>The problem</span><h2 class="h-lg" data-split>Where the business <span class="it">leaks.</span></h2></div>
      <p class="lead" data-rv>Lost leads, missed calls and WhatsApp chaos cost more than any software does.</p></div>
    <div class="bento">
      ${p.problems.map((x,i)=>'<div class="svc w6" data-rv'+(i%2?' style="--d:.07s"':'')+'><div class="no">0'+(i+1)+'</div><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></div>').join('\n      ')}
    </div>
  </div>
</section>

<section class="sec edge-sec" id="what-we-build">
  <div class="wrap">
    <div class="split">
      <div class="stick"><span class="label" data-rv>What we build</span><h2 class="h-lg" data-split>Built for the way <span class="it acc">you work.</span></h2>
        <p class="lead" data-rv>Concrete features, agreed in writing before we start.</p></div>
      <div>
        ${p.build.map((x,i)=>'<div class="feat" data-rv><span class="n">'+(i+1)+'</span><div><small>'+esc(x[0])+'</small><h3>'+esc(x[1])+'</h3><p>'+esc(x[2])+'</p></div></div>').join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="sec" id="how-it-works">
  <div class="wrap">
    <div class="head"><div><span class="label" data-rv>How it works</span><h2 class="h-lg" data-split>From first call to <span class="it">live.</span></h2></div>
      <p class="lead" data-rv>A simple, clear path. You always know what happens next and what it costs.</p></div>
    <div class="proc">
      ${p.steps.map((x,i)=>'<div data-rv'+(i?' style="--d:'+(i*.07).toFixed(2)+'s"':'')+'><span class="n">STEP 0'+(i+1)+'</span><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></div>').join('\n      ')}
    </div>
    <div class="check" data-rv style="margin-top:clamp(48px,7vw,84px)">
      <div><h3>See it working</h3><p>${esc(p.demoText)}</p></div>
      <div class="demo-links">${p.demos.map(d=>'<a class="btn" href="'+d[0]+'"'+(d[0].indexOf('http')===0?' target="_blank" rel="noopener"':'')+'>'+esc(d[1])+' '+ARROW+'</a>').join('')}</div>
    </div>
  </div>
</section>

<section class="ais dark" id="pricing">
  <div class="wrap">
    ${pricing}
  </div>
</section>

<section class="sec" id="faq">
  <div class="wrap">
    <div style="text-align:center;margin-bottom:clamp(34px,5vw,56px)"><span class="label" data-rv>Questions, answered</span><h2 class="h-lg" data-split style="margin-top:20px">Good to <span class="it acc">know.</span></h2></div>
    <div class="faq" data-rv>
      ${p.faq.map((f,i)=>'<details'+(i?'':' open')+'><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>').join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" id="related" style="padding-top:0">
  <div class="wrap">
    <div class="head"><div><span class="label" data-rv>Related</span><h2 class="h-md" data-rv style="margin-top:6px">More from Repute India AI</h2></div><p></p></div>
    <div class="inds" data-rv>
      ${p.related.map(s=>'<a class="ind" href="/'+s+'/"><div><b>'+esc(bySlug[s].short)+'</b><small>'+esc(bySlug[s].serviceType)+'</small></div><span class="go">Open →</span></a>').join('\n      ')}
    </div>
  </div>
</section>

${CONTACT}</main>

${FOOT}<script src="/assets/landing.js"></script>
<script>(function(){var s=document.getElementById('cService');if(s)s.value=${JSON.stringify(p.formService)};})();</script>
<script src="/assets/premium.js" defer></script>
</body>
</html>
`;
}

/* which package a page's service usually falls under (shown next to the "from" prices) */
const FIT={
 'whatsapp-crm-for-clinics':'A clinic CRM with WhatsApp is usually the Growth package.',
 'custom-crm-development-dubai':'A custom CRM is usually the Growth package.',
 'real-estate-website-and-app':'A website, CRM and apps together is usually the Complete package.',
 'custom-crm-for-small-business':'A custom CRM is usually the Growth package.',
 'whatsapp-automation':'WhatsApp reminders and follow-ups are included from the Growth package.',
 'crm-for-coaching-institutes':'A coaching CRM is usually the Growth package, or Complete with the student app.',
 'app-development-for-small-business':'Customer and staff apps are part of the Complete package.'};
for(const p of P) p.fit=FIT[p.slug]||'';
/* which currency leads on each page: the country the page is about comes first; ₹ leads only on India-focused pages */
const CUR={
 'whatsapp-crm-for-clinics':['in','ae','us'],        // India, UAE, Kenya: all three side by side
 'custom-crm-development-dubai':['ae'],              // Dubai: AED first
 'real-estate-website-and-app':['in','ae'],          // India + UAE
 'crm-for-coaching-institutes':['in'],               // India-focused
 'custom-crm-for-small-business':['us','ae','in'],   // global
 'whatsapp-automation':['us','ae','in'],             // global
 'app-development-for-small-business':['us','ae','in']};
for(const p of P) p.cur=CUR[p.slug]||['in'];

/* ---------- privacy page ---------- */
function privacy(){
  const url=SITE+'/privacy/';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Privacy Policy | Repute India AI</title>
<meta name="description" content="How Repute India AI collects, uses and protects information from visitors and enquiries, and how to change your analytics cookie choice.">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#F3F1EA">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Repute India AI">
<meta property="og:url" content="${url}">
<meta property="og:title" content="Privacy Policy | Repute India AI">
<meta property="og:description" content="How Repute India AI collects, uses and protects information, and how to change your analytics cookie choice.">
<meta property="og:image" content="${SITE}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
${FONTJS}
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<noscript><style>.js [data-rv]{ opacity:1 !important; } :root{ --display:'Inter Tight',sans-serif; --sans:'Inter',sans-serif; --serif:'Instrument Serif',serif; }</style></noscript>
</head>
<body>

${NAV}<main>
<section class="lp-hero hero" id="home">
  <div class="wrap">
    <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Privacy</span></nav>
    <h1>Privacy <span class="it acc">policy</span></h1>
    <p class="lead">This page explains what information Repute India AI collects on this website, why, and the choices you have. Last updated: 6 December 2026.</p>
  </div>
</section>
<section class="sec" style="padding-top:0">
  <div class="wrap"><div class="doc">
    <h2>Who we are</h2>
    <p><b>Repute India AI</b>, 401, Besides Chamunda Restaurant, Aman Square, Petrol Pump, behind Fatehgunj, Fatehgunj, Vadodara, Gujarat 390008, India. Email <a href="mailto:support@reputeindiaai.com">support@reputeindiaai.com</a>, phone and WhatsApp +91 96019 30266.</p>

    <h2>What we collect</h2>
    <ul>
      <li><b>Enquiries.</b> When you use the enquiry form we receive what you type: your name, phone number, email, business name, the service and budget you choose, and your message. The form saves these details and opens WhatsApp so you can send them to us.</li>
      <li><b>Messages.</b> If you contact us by WhatsApp, phone or email, we keep that conversation so we can reply and follow up.</li>
      <li><b>Accounts.</b> If you register for a client account, we store the details you enter: your name, business name, business category, phone number, email and city.</li>
      <li><b>Analytics.</b> We use Google Analytics 4 to understand how visitors use the site: pages viewed, the type of device and browser, and an approximate location. It uses cookies. For visitors in the UK and the EU, analytics stays off unless you press Accept.</li>
      <li><b>Ad measurement.</b> We use the OpenAI ads pixel to measure whether our advertising leads to enquiries. It records page visits and taps on the WhatsApp, call and enquiry buttons, and it uses cookies. For visitors in the UK and the EU it stays off unless you press Accept.</li>
    </ul>

    <h2>What we use it for</h2>
    <p>To reply to your enquiry, prepare a quote, deliver the work you ask for, and improve this website. We do not sell your information. The only advertising technology on this site is the ad-measurement pixel described above.</p>

    <h2>Who helps us run the site</h2>
    <p>We use a small number of service providers, who process information on our behalf: Google (Analytics), OpenAI (ad measurement), Supabase (the database that stores enquiries and accounts, hosted in Singapore), Meta (WhatsApp), Resend (login emails), Render (application hosting) and GitHub (website hosting). Because of this, your information may be processed outside your own country.</p>

    <h2>How long we keep it</h2>
    <p>We keep enquiry and account details for as long as we need them to reply to you and to do business with you. You can ask us to delete them at any time.</p>

    <h2>Your choices</h2>
    <p>You can change your analytics and ad-measurement choice here at any time:</p>
    <div class="demo-links" style="margin:6px 0 14px"><button type="button" class="btn btn-accent" onclick="riConsent(true);this.textContent='Both are on'">Allow analytics and ad measurement</button><button type="button" class="btn btn-ghost" onclick="riConsent(false);this.textContent='Both are off'">Turn both off</button></div>
    <h2>Privacy requests and complaints</h2>
    <p><b>Email <a href="mailto:support@reputeindiaai.com">support@reputeindiaai.com</a> to access, correct or delete your data, or to withdraw your consent.</b> Please write from the email address or phone number you used with us, so we can find your details. You can also write to us at the address above or message +91 96019 30266.</p>
    <p>If you are unhappy with how we have handled your information, contact us at the same email first. If you are in the UK or the EU you also have the right to complain to your data protection authority, and in India to the Data Protection Board.</p>

    <h2>Changes to this page</h2>
    <p>If we change how we handle information, we will update this page and the date at the top.</p>
  </div></div>
</section>
</main>

${FOOT}<script src="/assets/landing.js"></script>
<script src="/assets/premium.js" defer></script>
</body>
</html>
`;
}
fs.mkdirSync('privacy',{recursive:true});
fs.writeFileSync('privacy/index.html',privacy());

for(const p of P){
  fs.mkdirSync(p.slug,{recursive:true});
  fs.writeFileSync(path.join(p.slug,'index.html'),page(p));
}
fs.writeFileSync('tools/pages.json',JSON.stringify(P.map(p=>({slug:p.slug,short:p.short,lead:p.lead})),null,1));
console.log('built',P.length,'pages:',P.map(p=>'/'+p.slug+'/').join(' '));
