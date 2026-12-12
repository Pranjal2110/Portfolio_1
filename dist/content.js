export const content = {
  name: 'Pranjal',
  github: 'https://github.com/Pranjal2110',
  headline: ['I build ', 'software', ' and work in ', 'open source', '.'],
  bio: 'I’m Pranjal. This is where I share my open-source contributions, experiments and projects on GitHub. Explore what I’ve built, the bugs I’ve investigated, and the changes I’ve proposed.',
  role: null, location: null, portrait: null, email: null, linkedin: null,
  resume: null, booking: null, mentoring: null,
  hero: '/assets/hero.jpg',
  nav: [
    ['Work','work','Projects and case studies'],
    ['How I work','ai','From investigation to verification'],
    ['Story','story','About Pranjal'],
    ['Outside work','world','A virtual space and personal interests'],
    ['Mentorship','mentorship','Availability and topics'],
    ['Contact','contact','Ways to reach me']
  ],
  process: [
    ['Discover & define','Read the issue, trace the affected code and establish what should happen.'],
    ['Explore & prototype','Isolate the behavior in a small reproduction and compare possible fixes.'],
    ['Build & validate','Keep the patch focused and add a regression check for the original behavior.'],
    ['Ship & learn','Read CI results and review feedback, then follow up on what remains.']
  ],
  experience: [], testimonials: [], credentials: [], photos: [], books: [], music: [],
  projects: [
    {
      slug:'qiskit', title:'Qiskit', type:'Open-source contribution', theme:'#6674a4',
      summary:'Fix QS decomposition when using the predefined CX decomposer.',
      context:'The predefined CX decomposer initializes lazily. Quantum Shannon decomposition could access its internal decomposer before initialization.',
      approach:'Initialize the underlying decomposer on demand. Add a three-qubit regression test that checks unitary equivalence.',
      outcome:'A patch and regression test were submitted for review.',
      url:'https://github.com/Qiskit/qiskit/pull/17756', image:null
    },
    {
      slug:'qr-link-generator', title:'QR Link Generator', type:'GitHub repository', theme:'#577c67',
      summary:'A browser-based tool that encodes a URL as a scannable QR code.',
      preview:{label:'Client-side tool',heading:'Turn a link into a QR code',items:['URL input','Direct encoding','Scannable code']},
      approach:'Validate HTTP and HTTPS links and encode the exact URL in the browser.',
      outcome:'The generated code points directly to the original link.',
      url:'https://github.com/Pranjal2110/Prompt', image:null
    },
    {
      slug:'ass-gen', title:'ASS_gen', type:'GitHub repository', theme:'#8f6077',
      summary:'A public repository from Pranjal’s GitHub.',
      url:'https://github.com/Pranjal2110/ASS_gen', image:null
    },
    {
      slug:'web2', title:'Athenaeum', type:'GitHub repository', theme:'#9d7450',
      summary:'A role-based library management and circulation app.',
      preview:{label:'Library management',heading:'Library circulation',items:['Catalog','Borrow and return','Role-based access']},
      approach:'Server-rendered EJS views with Node.js, Express, MongoDB Atlas and session-based authentication.',
      outcome:'The project README links to a hosted demo.',
      demo:'https://web2-3-g3bg.onrender.com',
      url:'https://github.com/Pranjal2110/web2', image:null
    },
    {
      slug:'dsa-assis', title:'DSA-Assis', type:'GitHub repository', theme:'#537e97',
      summary:'A public repository from Pranjal’s GitHub.',
      url:'https://github.com/Pranjal2110/DSA-Assis', image:null
    },
    {
      slug:'anti-project-1', title:'TaskFlow Studio', type:'GitHub repository', theme:'#797251',
      summary:'A full-stack project and sprint task management platform.',
      preview:{label:'Project management',heading:'Project dashboard',items:['Projects','Sprint tasks','Dashboard metrics']},
      approach:'Node.js, Express, EJS and MongoDB Atlas support project and sprint task operations.',
      outcome:'The README documents an executive dashboard and project and task management features.',
      url:'https://github.com/Pranjal2110/Anti-project-1', image:null
    }
  ],

}

export const tour = [
  {slug:'', title:'Arrival', zone:'Arriving', notes:['Welcome to Pranjal’s World. Follow the trail or open the map to choose a room.'], camera:{zoom:.29,pitch:.36,y:2.1}},
  {slug:'front-door',title:'Front door',zone:'Arriving',notes:['Come down to the front door. Select Next to step inside.'],camera:{zoom:1.23,pitch:.17,y:1.35,z:3.3}},
  {slug:'welcome',title:'Welcome',zone:'Inside',scene:'story',notes:['This house is a way to explore the work, process and personal sections of Pranjal’s portfolio.'],link:'/#story'},
  {slug:'study',title:'The study',zone:'Inside',scene:'research',notes:['Start with the issue and trace the behavior before choosing a fix.'],link:'/#ai',camera:{yaw:-.25,zoom:1.11}},
  {slug:'kitchen',title:'The kitchen',zone:'Inside',scene:'kitchen',notes:['Take a seat or pick another stop from the map.']},
  {slug:'teaching',title:'The library',zone:'Inside',scene:'teaching',notes:['Look around the shelves. A personal reading list will be added here.'],link:'/#books'},
  {slug:'research',title:'Research',zone:'Inside',scene:'research',notes:['A small reproduction makes a bug easier to explain and verify.'],link:'/#ai',camera:{yaw:-.92,zoom:1.06}},
  {slug:'lab',title:'The lab',zone:'Inside',scene:'lab',notes:['The lab holds work in progress and experiments from GitHub.'],link:content.github,camera:{yaw:-.29}},
  {slug:'collaborators',title:'Collaborators',zone:'Inside',scene:'collaboration',notes:['Testimonials and collaborator details are waiting to be added.'],link:'/#people',camera:{yaw:-.87}},
  {slug:'mentorship',title:'Mentorship',zone:'Inside',scene:'mentor',notes:['Mentoring topics and a booking link can be added here.'],link:'/#mentorship'},
  {slug:'at-work',title:'At work',zone:'Inside',scene:'work',notes:['Read about how Pranjal investigates, tests and documents changes.'],link:'/#ai',camera:{yaw:-.35,zoom:1.15}},
  {slug:'projects',title:'Projects',zone:'Inside',scene:'projects',notes:['Open the portfolio to explore Pranjal’s repositories and contributions.'],link:'/portfolio/'},
  {slug:'photography',title:'Photography',zone:'Inside',scene:'photography',notes:['The gallery frames are waiting for Pranjal’s photos.'],link:'/#photography'},
  {slug:'music',title:'Music room',zone:'Inside',scene:'music',notes:['A piano sits against the wall. A personal listening list is still to add.'],link:'/#music'},
  {slug:'favorite-music',title:'Favorite music',zone:'Inside',scene:'music',notes:['Record choices will appear when a listening list is supplied.'],link:'/#music',camera:{yaw:-.29,zoom:1.22}},
  {slug:'telescope',title:'The telescope',zone:'Inside',scene:'telescope',notes:['Use the day and night switch to change the light.'],link:'/#world'},
  {slug:'chess',title:'Chess',zone:'Inside',scene:'chess',notes:['A board is set up on the table.'],link:'/#chess',camera:{yaw:-.35,pitch:.58,zoom:1.15}},
  {slug:'next-chapter',title:'Next chapter',zone:'Inside',scene:'story',notes:['Return to the website to get in touch.'],link:'/#contact',camera:{yaw:-.33}},
  {slug:'garden',title:'The garden',zone:'Outside',notes:['Follow the stone path into the garden.'],camera:{x:-8,z:6,zoom:.94}},
  {slug:'flowers',title:'Roses and sunflowers',zone:'Outside',notes:['Look down at the flowerbeds beside the path.'],camera:{x:-12,z:3,zoom:1.25,pitch:.55}},
  {slug:'herbs',title:'Lavender and herbs',zone:'Outside',notes:['Turn the camera to see the beds from another side.'],camera:{x:-12,z:4,zoom:1.12,yaw:-.95}},
  {slug:'kitchen-garden',title:'Kitchen garden',zone:'Outside',notes:['Walk the trail toward the trees and the lake.'],camera:{x:-11,z:5,zoom:.81,yaw:.37}},
  {slug:'orchard',title:'The orchard',zone:'Outside',notes:['The trees line the far side of the meadow.'],camera:{x:-8,z:-10,zoom:.66,yaw:.34}},
  {slug:'lake',title:'The lake',zone:'Outside',notes:['This is the last stop. Revisit a room from the map or return to the portfolio.'],camera:{x:11,z:8,zoom:.68,yaw:-.91}},
]
