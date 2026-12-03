type QA = readonly [question: string, answer: string];
type Guide = { title: string; story: string; lesson: string; handover: string; faq: QA[] };
export const serviceGuides: Record<string, Guide> = {
  'cctv-systems': {
    title: 'See enough to know what happened.',
    story: 'Imagine a delivery goes missing. A wide shot might show that someone approached the entrance without showing who it was. The right view depends on what you need to recognise, not how many cameras you can fit.',
    lesson: 'Decide what each view must show, check lighting by day and night, and agree who can view or export footage. Recording time depends on storage, video settings and how recording is configured.',
    handover: 'Ask to find and replay a recent event yourself, then confirm which users can see each view.',
    faq: [
      ['Can CCTV record without internet?', 'Many systems can record locally without internet if their cameras, recorder and local network have power. Remote viewing and cloud-based features may stop until the connection returns.'],
      ['How long can CCTV footage be stored?', 'Retention depends on storage capacity, camera count, video settings and recording schedule. Agree the retention you need before selecting storage.'],
      ['Do I need new cameras to improve an existing installation?', 'Not necessarily. Ask for an assessment of image quality, night lighting, cabling and recorder compatibility before replacing equipment.'],
    ],
  },
  'solar-and-inverter': {
    title: 'Decide what must stay on.',
    story: 'When the power goes out during work, keeping the router, lights and a laptop running can matter more than backing up every socket. Priorities make the difference between a system sized for your day and a system sized for a wish list.',
    lesson: 'List essential equipment and the hours it needs to run. An inverter supplies usable electricity, a battery stores energy, and solar panels can replenish that energy when conditions allow.',
    handover: 'Ask to see how the system shows battery status and which appliances are on the backup circuit.',
    faq: [
      ['Can I start with an inverter and batteries without solar panels?', 'Yes, compatible systems can charge from another supply without panels. If you want to add solar later, discuss that before buying equipment.'],
      ['How long will my backup power last?', 'Runtime depends on usable battery capacity, what is running at the same time, and system losses. Bring an equipment list so the estimate can be based on your actual loads.'],
      ['Can I add heavy appliances later?', 'Sometimes. The inverter, battery and wiring all need to be suitable for the new load, including startup demand. Have the installation reassessed before adding it.'],
    ],
  },
  'access-control-biometrics': {
    title: 'Give people the right access, not the same access.',
    story: 'A cleaner, a manager and a visitor may enter the same building but need different doors at different times. When roles change, the person in charge should know how to update access without disrupting everyone else.',
    lesson: 'Start with people, doors and permitted times. Consider cards, PINs or biometrics only after defining how credentials are issued and removed, how data is handled and how safe exit works during an outage.',
    handover: 'Ask the designated administrator to demonstrate adding and removing an ordinary user, and have the installer explain emergency exit.',
    faq: [
      ['Do we need fingerprints to control entry?', 'No. Cards and PINs may suit the site. Choose a method based on the users, day-to-day administration, privacy requirements and fallback needs.'],
      ['Can different people use different doors or hours?', 'Many systems support permissions by door, user group or schedule. Define the roles and exceptions first, then confirm the selected system supports them.'],
      ['What happens to access control when power goes out?', 'Behaviour depends on door hardware, backup power and the design. Discuss each door’s expected behaviour and safe exit with a qualified installer.'],
    ],
  },
  'fire-burglar-alarm': {
    title: 'An alert is useful when someone knows what to do.',
    story: 'After closing time, an alert is only the start. Someone needs to understand what it means, which area needs attention and who should respond. Fire and intrusion require different responses.',
    lesson: 'Fire alarms are designed to detect and warn of fire-related conditions. Intruder alarms detect configured signs of unauthorised entry. Each needs a response plan; an alert is not a promise that someone will respond automatically.',
    handover: 'Ask for an explanation of warnings, who receives them and how authorised testing and maintenance are arranged.',
    faq: [
      ['Is a fire alarm the same as a burglar alarm?', 'No. Fire detection and warning support life safety. An intruder alarm detects potential unauthorised entry. Their design and response plans serve different purposes.'],
      ['Does an alarm automatically notify an outside responder?', 'Not by default. Notification and any monitoring arrangement depend on the equipment and confirmed service scope. Agree who receives alerts and what they should do.'],
      ['Can I reuse existing alarm equipment?', 'Possibly. Have the condition, compatibility and suitability of the existing installation checked before assuming it can be retained.'],
    ],
  },
  'electric-fencing-wiring': {
    title: 'Make safety a design requirement.',
    story: 'A shared property needs a boundary that makes sense for residents, visitors and maintenance staff. The surrounding walkways and existing electrical condition are part of the decision, not details to leave until installation.',
    lesson: 'Treat electrical work and perimeter deterrence as separate design questions. A qualified installer should assess the condition of the site, exposure to the public, safety requirements and maintenance access before recommending either.',
    handover: 'Ask which routine checks are safe for the property manager and which should always be left to a qualified technician.',
    faq: [
      ['Is electric fencing suitable for every property?', 'No. Boundary condition, public access, nearby structures and applicable safety rules affect suitability. Get a site assessment before choosing a perimeter solution.'],
      ['Can the existing wiring be reused?', 'That depends on its condition, capacity and suitability for the planned work. Have it inspected rather than deciding from appearance alone.'],
      ['Does perimeter fencing replace cameras or alarms?', 'No. Perimeter deterrence, video evidence and alerts do different jobs. Choose the combination around the property’s actual needs.'],
    ],
  },
  'automated-gates': {
    title: 'Plan for a normal arrival and a power cut.',
    story: 'A resident arrives in the rain just as the power goes out. A good planning brief asks how that person gets in safely, who can admit a visitor and how residents can leave when the gate cannot operate normally.',
    lesson: 'The gate’s condition, type, usage frequency, surrounding space and safety requirements guide the choice of automation. Visitor access and a safe outage procedure need their own decisions.',
    handover: 'Ask the installer to demonstrate normal operation and explain what authorised users should do if there is an obstruction or outage.',
    faq: [
      ['Can an existing swing or sliding gate be automated?', 'Often, if its condition and layout are suitable. The installer should assess movement, structure, clearance and usage before recommending equipment.'],
      ['Can an automated gate work during a power cut?', 'Some designs include backup power or an authorised manual release. Confirm the outage behaviour and safe procedure for the proposed installation.'],
      ['Can the gate work with an intercom or access reader?', 'Yes, when the components are compatible and the site has a suitable design. Agree who can open the gate and how visitors are verified.'],
    ],
  },
  'smart-locks': {
    title: 'Make the lock fit the door and the people using it.',
    story: 'A hotel guest and a housekeeper use the same door for different reasons. On a home door the priorities might be different again. Start with who enters, what changes over time and what staff should do when normal entry fails.',
    lesson: 'Check the door, latch alignment and user needs before selecting a lock. A residential lock and a hotel access system may have different credential, audit and administration requirements.',
    handover: 'Ask how to issue and remove credentials, recognise low battery warnings and use the approved fallback.',
    faq: [
      ['Can a smart lock go on any existing door?', 'No. Door thickness, hardware, alignment and required exit behaviour affect compatibility. Confirm the door details before selecting a lock.'],
      ['What if the lock battery runs low?', 'Warnings and fallback options depend on the model. Ask the installer to confirm both at handover and keep the approved procedure where authorised users can find it.'],
      ['Can hotel guests and staff have different access?', 'A suitable hospitality system can support different credentials or permissions. Define how guest and staff access changes over time before choosing the system.'],
    ],
  },
  'intercoms-networking': {
    title: 'Make the call reach someone who can answer.',
    story: 'A visitor presses the intercom while reception is unattended. Planning where that call should go is as important as the button at the gate. The right answer depends on who is available and what should happen if they cannot respond.',
    lesson: 'An intercom manages communication with an entrance. A network connects devices and may carry those calls, camera traffic or remote access. Decide which functions need reliable local connections and backup power.',
    handover: 'Ask staff to place and answer a test call from the entrance and confirm what changes if internet service drops.',
    faq: [
      ['Is an intercom the same as a gate opener?', 'No. An intercom enables communication. An open command needs compatible, configured access or gate hardware. The functions can be connected but are not interchangeable.'],
      ['Can a video intercom work without internet?', 'Some systems can call local indoor stations without internet. Remote mobile features may depend on internet or cloud services. Confirm both cases for the chosen system.'],
      ['When is a wired connection worth considering?', 'Consider wiring for fixed equipment when reliability, distance, capacity or power delivery matters. A site survey can help compare it with wireless options.'],
    ],
  },
  'building-automation': {
    title: 'Automate the routine, keep the override.',
    story: 'A household wants the outside lights to come on at dusk, but a guest needs to turn them on earlier. The useful design handles the routine and still lets a person make a simple decision.',
    lesson: 'Start with a recurring task, choose the trigger and agree what should happen when it fails. Separate optional conveniences from essential functions that need independent or manual control.',
    handover: 'Ask each regular user to try one routine and its manual override before the job is considered ready.',
    faq: [
      ['Do I need to replace all my equipment to begin?', 'No. Start with a useful routine and check compatibility. Existing devices may be reusable, but equipment should not be assumed to work together.'],
      ['Will automation work without internet?', 'It depends on where control happens. Local routines may continue while cloud controls and remote apps may not. Identify which functions must work offline.'],
      ['Can I still control things manually?', 'That should be a design requirement for important functions. Confirm the override and what happens if a controller, network or power source is unavailable.'],
    ],
  },
  training: {
    title: 'Practise the task you want to perform.',
    story: 'Someone who has watched a camera installation can recognise each part and still be unsure how to check a finished job. Practical learning means completing a task, explaining the result and knowing when to ask for help.',
    lesson: 'Define the skill you want to develop and your starting level. Ask what is taught, what you will practise and what equipment or supervision is available before committing.',
    handover: 'Ask which tasks a participant should be able to demonstrate by the end, and how feedback is given.',
    faq: [
      ['Can a beginner enquire about training?', 'Yes. Explain your current experience and the skill you want to learn so Teedee can confirm which opportunities, if any, suit your starting level.'],
      ['What topics can I ask about?', 'You can enquire about practical technical training related to Teedee’s service areas. Confirm the current syllabus and available equipment before enrolling.'],
      ['Are dates, fees or certification confirmed on this site?', 'No. Ask Teedee to confirm availability, fees, entry requirements and any evidence of completion for the specific programme.'],
    ],
  },
};
