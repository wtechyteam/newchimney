import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INCLUDES = path.join(ROOT, 'assets', 'includes');

const LOCATIONS = [
  {
    file: 'newnan.html',
    city: 'Newnan',
    title: 'Chimney Caps & Repair in Newnan, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Newnan, GA. Trusted local chimney experts serving homeowners and businesses in Newnan and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Peachtree City, Tyrone, and Fairburn',
  },
  {
    file: 'tyrone.html',
    city: 'Tyrone',
    title: 'Chimney Caps & Repair in Tyrone, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Tyrone, GA. Trusted local chimney experts serving homeowners and businesses in Tyrone and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Peachtree City, Newnan, and Fairburn',
  },
  {
    file: 'peachtree-city.html',
    city: 'Peachtree City',
    title: 'Chimney Caps & Repair in Peachtree City, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Peachtree City, GA. Trusted local chimney experts serving homeowners and businesses in Peachtree City and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Tyrone, Newnan, and Fairburn',
  },
  {
    file: 'griffin.html',
    city: 'Griffin',
    title: 'Chimney Caps & Repair in Griffin, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Griffin, GA. Trusted local chimney experts serving homeowners and businesses in Griffin and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Newnan, Peachtree City, and Fairburn',
  },
  {
    file: 'fairburn.html',
    city: 'Fairburn',
    title: 'Chimney Caps & Repair in Fairburn, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Fairburn, GA. Trusted local chimney experts serving homeowners and businesses in Fairburn and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Peachtree City, Tyrone, and Newnan',
  },
  {
    file: 'atlanta.html',
    city: 'Atlanta',
    title: 'Chimney Caps & Repair in Atlanta, GA | Custom Chimney Caps',
    description:
      'Professional chimney caps and chimney repair in Atlanta, GA. Trusted local chimney experts serving homeowners and businesses in Atlanta and surrounding areas.',
    image: 'assets/images/chimney-repair-fairburn-ga.webp',
    nearby: 'Fairburn, Newnan, and Peachtree City',
  },
];

function slug(file) {
  return file.replace(/\.html$/i, '');
}

function buildNavbar(filename) {
  let template = fs.readFileSync(path.join(INCLUDES, 'navbar.html'), 'utf8');
  const itemPlaceholders = [
    'chimney-cap-service.html',
    'chimney-repair.html',
    ...LOCATIONS.map((l) => l.file),
  ];
  for (const page of itemPlaceholders) {
    template = template.replaceAll(`{{ACTIVE_${page}}}`, '');
  }

  let home = '';
  let about = '';
  let services = '';
  let serviceAreas = '';
  let gallery = '';
  let contact = '';

  if (LOCATIONS.some((l) => l.file === filename)) serviceAreas = ' active';

  template = template
    .replaceAll('{{ACTIVE_HOME}}', home)
    .replaceAll('{{ACTIVE_ABOUT}}', about)
    .replaceAll('{{ACTIVE_SERVICES}}', services)
    .replaceAll('{{ACTIVE_SERVICE_AREAS}}', serviceAreas)
    .replaceAll('{{ACTIVE_GALLERY}}', gallery)
    .replaceAll('{{ACTIVE_CONTACT}}', contact);

  if (LOCATIONS.some((l) => l.file === filename)) {
    template = template.replace(
      `href="${filename}" class="dropdown-item"`,
      `href="${filename}" class="dropdown-item active"`
    );
  }

  return template.trim();
}

function buildFooter() {
  return fs.readFileSync(path.join(INCLUDES, 'footer.html'), 'utf8').trim();
}

function buildScripts() {
  return fs.readFileSync(path.join(INCLUDES, 'scripts.html'), 'utf8').trim();
}

function buildPage(loc) {
  const cityUpper = loc.city.toUpperCase();
  const canonical = `https://customchimneycaps.net/${slug(loc.file)}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="description" content="${loc.description}">
    <meta name="author" content="Custom Chimney Caps">
    <title>${loc.title}</title>
    <link rel="canonical" href="${canonical}" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="assets/css/font-awesome.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.6.3/css/font-awesome.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/redesign.css">
</head>
<body>
${buildNavbar(loc.file)}

    <header id="head" class="secondary" style="margin-top: 80px;">
        <div class="container">
            <h1 class="hero-title text-center">CHIMNEY SERVICES IN ${cityUpper}, GA</h1>
        </div>
    </header>

    <div class="container">
        <div class="row">
            <article class="col-md-12 maincontent">
                <img src="${loc.image}" alt="Custom Chimney Cap in ${loc.city}" class="img-fluid float-md-right ml-md-4 mb-4" style="max-width: 300px;">
                <p class="lead">When you need dependable chimney help for your home or business in ${loc.city}, GA, having a trusted team on your side makes all the difference. Custom Chimney Caps LLC proudly serves homeowners across ${loc.city}, ${loc.nearby}, and surrounding Georgia communities, offering reliable and friendly service you can count on.</p>

                <h2 class="labels">Your Trusted Chimney Experts for Every Situation</h2>
                <p>Our team of local chimney specialists understands the importance of having support when problems arise. From unexpected leaks to complete custom cap installations, our trained experts are committed to delivering quality craftsmanship and honest service. We work safely, efficiently, and with care for your property.</p>

                <img src="assets/images/copper-cap_sm.jpg" alt="Copper Chimney Cap" class="img-fluid float-md-left mr-md-4 mb-4" style="max-width: 300px;">
                <p>We assist with all types of residential chimney needs, offering solutions designed to last. For homeowners and builders in ${loc.city}, Custom Chimney Caps brings the expertise and attention to detail that every project deserves.</p>

                <h2 class="labels">Fast &amp; Reliable Support Whenever You Need It</h2>
                <p>Chimney issues rarely happen at convenient times. That's why we offer responsive service to act quickly. From damaged crowns to animal intrusions, we're equipped to restore your system without delay.</p>

                <img src="assets/images/powdercoated_sm.jpeg" alt="Powder Coated Chimney Cap" class="img-fluid float-md-right ml-md-4 mb-4" style="max-width: 250px;">
                <ul>
                    <li><strong>Have an urgent issue?</strong> Simply call <a href="tel:7702749687">(770) 274-9687</a> to connect with a professional right away.</li>
                    <li><strong>Local Expertise:</strong> Our crew offers services near you, ensuring help is always within reach in ${loc.city}.</li>
                    <li><strong>Free Inspections:</strong> We provide thorough assessments so you can get your home back to normal faster.</li>
                </ul>

                <h2 class="labels">Comprehensive Services for Your Property</h2>
                <p>Custom Chimney Caps offers a full range of services to keep your chimney running smoothly. Whether you're upgrading your home or improving system efficiency, we have dependable options to fit your needs.</p>

                <img src="${loc.image}" alt="Chimney repair in ${loc.city}" class="img-fluid float-md-left mr-md-4 mb-4" style="max-width: 250px;">
                <h4 class="labels">What We Can Do for You</h4>
                <ul>
                    <li>Custom Chimney Cap Design &amp; Installation</li>
                    <li>Professional Chimney Repair &amp; Restoration</li>
                    <li>Masonry Repair &amp; Tuckpointing</li>
                    <li>Chimney Shrouds &amp; Decorative Caps</li>
                    <li>Animal Guard Installation</li>
                    <li>Chimney Crown Repair &amp; Resurfacing</li>
                    <li>Waterproofing &amp; Leak Detection</li>
                </ul>
                <p>No matter the size or complexity of the project, our team delivers dependable results backed by over 20 years of experience and a commitment to customer satisfaction.</p>

                <h2 class="labels">Serving ${loc.city} With Care</h2>
                <p>Proudly serving ${loc.city} and surrounding areas, we bring dependable chimney solutions, friendly service, and clear communication to every job. Our focus is simple: provide fast, honest, and high-quality work that makes your home safer and more comfortable.</p>

                <h2 class="labels">Get Reliable Chimney Help Today</h2>
                <p>Need immediate help or planning a project? Custom Chimney Caps is here to support you every step of the way. For dependable service you can trust, reach out today.</p>
                <div class="text-center mb-5 mt-4">
                    <a href="tel:7702749687" class="btn btn-primary btn-lg" style="font-size: 24px; padding: 15px 40px; font-weight: 700;">
                        <i class="fa fa-phone"></i> CALL NOW: (770) 274-9687
                    </a>
                </div>
            </article>
        </div>
    </div>

${buildFooter()}

${buildScripts()}
</body>
</html>
`;
}

// Fix accidental motion tags in template string
function sanitize(html) {
  return html.replace(/<motion/g, '<div').replace(/<\/motion>/g, '</div>');
}

for (const loc of LOCATIONS) {
  const html = sanitize(buildPage(loc));
  fs.writeFileSync(path.join(ROOT, loc.file), html, 'utf8');
  console.log(`Built ${loc.file} — CHIMNEY SERVICES IN ${loc.city.toUpperCase()}, GA`);
}

execSync('node scripts/sync-site-components.mjs', { cwd: ROOT, stdio: 'inherit' });
