import type { StockPhotoKey } from './stock-photo-map';
export type ContentSection = { title: string; text: string };
type ServiceStory = { intro: string; photo: StockPhotoKey; considerations: ContentSection[]; prepare: string; related: string[] };

export const serviceStories: Record<string, ServiceStory> = {
  'cctv-systems': {
    intro: 'Start with what you need to see, not a camera count. Plan the views, recording and day-to-day access around your actual property.',
    photo: 'surveillance',
    considerations: [
      { title: 'Pick the views that matter', text: 'List the entrances, walkways and shared spaces you need to see. Note where lighting changes after dark.' },
      { title: 'Plan how footage is used', text: 'Decide who needs live viewing and playback, which devices they use, and how long recordings should be kept.' },
      { title: 'Account for power and connectivity', text: 'Let us know whether there is existing cabling, a network connection or backup power. That helps frame a new installation or an upgrade.' },
    ],
    prepare: 'Share the property type, approximate number of areas, existing equipment if any, and who needs access. A description is enough to start.',
    related: ['intercoms-networking', 'solar-and-inverter', 'access-control-biometrics'],
  },
  'solar-and-inverter': {
    intro: 'Build a backup power plan around the equipment that matters most and how long you need it to run.',
    photo: 'power',
    considerations: [
      { title: 'Separate essential loads', text: 'List what should stay on through an outage. The answer could be as small as networking and surveillance or as broad as a selected set of business equipment.' },
      { title: 'Describe the interruptions', text: 'Note the frequency and typical duration of outages. Think about whether you need overnight coverage or just continuity during the working day.' },
      { title: 'Check the site before sizing', text: 'Existing power sources, available panel space, shading and a suitable equipment location all affect what can be proposed.' },
    ],
    prepare: 'Share a list of equipment, the usual outage length, and any inverter, batteries or panels already installed. Equipment ratings can help when available.',
    related: ['electric-fencing-wiring', 'cctv-systems', 'building-automation'],
  },
  'access-control-biometrics': {
    intro: 'Give the right people access to the right areas without making every entrance work the same way.',
    photo: 'access',
    considerations: [
      { title: 'Map the doors and users', text: 'Separate staff, residents, visitors and contractors. Identify the spaces each group needs to enter and any different access hours.' },
      { title: 'Choose an access method', text: 'Discuss cards, PINs or biometrics where appropriate. Consider how credentials are issued, revoked and managed, including privacy implications.' },
      { title: 'Plan entry and exit together', text: 'Talk through accessibility, emergency exits and how the property should operate during a power or network outage.' },
    ],
    prepare: 'Share the number of access points, groups of users and any existing readers or locks. Do not send access codes or biometric data.',
    related: ['smart-locks', 'automated-gates', 'intercoms-networking'],
  },
  'fire-burglar-alarm': {
    intro: 'An alert only helps if the right people receive it and know what to do. Begin by separating fire detection, intrusion detection and response.',
    photo: 'property',
    considerations: [
      { title: 'Identify areas needing attention', text: 'Describe the building use, occupied hours and the types of incidents you want the system to detect.' },
      { title: 'Plan the response', text: 'Clarify who is on site, who should be notified, and where an alert should be audible or visible.' },
      { title: 'Review the existing system', text: 'If devices are already installed, share their approximate age and any known issues. A site assessment is needed to evaluate suitability and applicable requirements.' },
    ],
    prepare: 'Share the property use, number of floors, existing alarm equipment and who needs to receive or respond to notifications.',
    related: ['cctv-systems', 'access-control-biometrics', 'building-automation'],
  },
  'electric-fencing-wiring': {
    intro: 'Plan electrical work and perimeter protection around the condition of the property, its boundary and how people use it.',
    photo: 'property',
    considerations: [
      { title: 'Describe the boundary', text: 'Note the type of wall or fence, approximate coverage, entrances and areas shared with neighbours or the public.' },
      { title: 'Separate new work from an upgrade', text: 'Say whether this is a new installation, an extension or a fault in an existing system. Share symptoms rather than attempting repairs.' },
      { title: 'Make safety part of the assessment', text: 'Site conditions, public access, power arrangements and applicable requirements need review before equipment or installation details can be agreed.' },
    ],
    prepare: 'Share the property type, approximate length or affected area and whether the work concerns wiring, the perimeter or both.',
    related: ['automated-gates', 'solar-and-inverter', 'cctv-systems'],
  },
  'automated-gates': {
    intro: 'Make daily arrival and departure easier while keeping pedestrian access and safe operation in view.',
    photo: 'access',
    considerations: [
      { title: 'Start with the existing entrance', text: 'Note whether the gate swings or slides, its condition and the amount of clear space around it.' },
      { title: 'Decide who operates it', text: 'Discuss how residents, staff and visitors should enter, and whether you need an intercom or a reader alongside the gate.' },
      { title: 'Plan for interruptions', text: 'Consider how the entrance should work when power is unavailable and which people should have a manual way in or out.' },
    ],
    prepare: 'Share gate type, whether it already has automation, estimated daily use and what you want to change. Do not send remote codes.',
    related: ['intercoms-networking', 'access-control-biometrics', 'electric-fencing-wiring'],
  },
  'smart-locks': {
    intro: 'A smart lock is a decision about one door at a time. Start with the door, the people using it and how temporary access should work.',
    photo: 'access',
    considerations: [
      { title: 'Check door compatibility', text: 'Door material, existing hardware and how the door opens affect which options are suitable.' },
      { title: 'Plan everyday and temporary entry', text: 'A home, office and guest room have different needs. Decide who issues access, who can revoke it, and when it should expire.' },
      { title: 'Plan backup entry', text: 'Discuss what to do if batteries run low or a credential is unavailable, including who can use any backup access method.' },
    ],
    prepare: 'Share how many doors are involved, how they are used and whether the project is a retrofit. Do not share guest records or lock codes.',
    related: ['access-control-biometrics', 'intercoms-networking', 'building-automation'],
  },
  'intercoms-networking': {
    intro: 'Connect the points that need to talk: the entrance, the person answering, and the devices that rely on a stable connection.',
    photo: 'property',
    considerations: [
      { title: 'Map who answers whom', text: 'Describe the entrances, rooms or desks that need to communicate and what happens if the first person is unavailable.' },
      { title: 'Look at the network as a whole', text: 'Different floors, separate buildings and existing cabling can change what is practical.' },
      { title: 'Factor in other connected equipment', text: 'Note cameras, gate controls and access readers that may share the network or need backup power.' },
    ],
    prepare: 'Share the site layout in broad terms, number of endpoints and any existing intercom or network equipment. Leave out passwords and network credentials.',
    related: ['automated-gates', 'cctv-systems', 'access-control-biometrics'],
  },
  'building-automation': {
    intro: 'Automate the routines worth simplifying. Start with a few decisions people repeat every day, then decide which systems need to work together.',
    photo: 'property',
    considerations: [
      { title: 'Choose the first routine', text: 'Think about arrival, closing time or switching to backup power. Describe what should happen and what should stay under manual control.' },
      { title: 'Work with existing equipment', text: 'Identify the lighting, access, power or security devices you already use. Compatibility needs to be checked before promising an integration.' },
      { title: 'Design for the people using it', text: 'Consider local controls, accessibility and a straightforward fallback if a connection or device fails.' },
    ],
    prepare: 'Share the routines you want to simplify, the equipment already installed and what people should be able to override.',
    related: ['smart-locks', 'solar-and-inverter', 'intercoms-networking'],
  },
  training: {
    intro: 'Interested in practical installation work? Tell us what you already know and the systems you would like to learn about.',
    photo: 'property',
    considerations: [
      { title: 'Start with your experience', text: 'Mention any electrical, networking or installation experience, including practical work you have observed or assisted with.' },
      { title: 'Choose a learning focus', text: 'Tell us whether your interest is in surveillance, power, access or seeing how several systems fit together.' },
      { title: 'Confirm current availability', text: 'Dates, place availability, eligibility and fees are not listed here. Ask Teedee for current details before making plans.' },
    ],
    prepare: 'Share the area you want to learn, your current skill level and your availability. Do not include identity documents in an initial enquiry.',
    related: ['cctv-systems', 'solar-and-inverter', 'intercoms-networking'],
  },
};

export const pageStories: Record<string, { title: string; intro: string; photo?: StockPhotoKey; label: string }> = {
  services: { title: 'Find the system you need.', intro: 'Explore security, power, access and connected systems. If several needs overlap, you can discuss them in one assessment.', photo: 'property', label: 'Services' },
  about: { title: 'Security, power and access belong together.', intro: 'Teedee Edge Automations LTD brings these systems into one conversation about how you use your property and what you need it to do.', photo: 'business', label: 'About Teedee' },
  industries: { title: 'Plan around the people who use the space.', intro: 'A home, a workplace and a shared property each have different access, power and security needs. Use these examples to frame your assessment.', photo: 'property', label: 'Property types' },
  projects: { title: 'See how the systems can fit together.', intro: 'Explore an illustrative property to see where surveillance, controlled entry and backup power can work together. It is a design concept, not a completed installation.', label: 'Projects & concepts' },
  contact: { title: 'Tell us what you need your property to do.', intro: 'Start with a short description of the property, your location and what you would like to protect, power or control.', label: 'Contact' },
  privacy: { title: 'Your details and the enquiry form.', intro: 'This preview notice explains how the website prepares an enquiry and what happens when you choose another service to send it.', label: 'Privacy · preview notice' },
};
