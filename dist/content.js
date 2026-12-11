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
      approach:'Node.js, Express, EJS and MongoDB Atlas support project and sprint task operations.',
      outcome:'The README documents an executive dashboard and project and task management features.',
      url:'https://github.com/Pranjal2110/Anti-project-1', image:null
    }
  ],
  rooms: [
    {slug:'projects',title:'Projects',copy:'Browse Pranjal’s public repositories and contributions.',link:'/portfolio/'},
    {slug:'research',title:'Study',copy:'Explore the process behind the work.',link:'/#ai'},
    {slug:'teaching',title:'Library',copy:'Reading list to add.',link:'/#books'},
    {slug:'photography',title:'Photography',copy:'Photo collection to add.',link:'/#photography'},
    {slug:'chess',title:'Terrace',copy:'Personal interests to add.',link:'/#chess'},
    {slug:'music',title:'Music room',copy:'Listening list to add.',link:'/#music'},
    {slug:'telescope',title:'Telescope',copy:'Outside work details to add.',link:'/#world'}
  ],
}
