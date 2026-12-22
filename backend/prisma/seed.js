
import "dotenv/config";
import prisma from "../prisma.js";

async function main() {
    console.log("Starting ISO 27001 controls import...");


const controls = [
  ["5.1", "Policies for information security", "Organizational", "Establish and maintain approved information security policies."],
  ["5.2", "Information security roles and responsibilities", "Organizational", "Define and assign information security responsibilities."],
  ["5.3", "Segregation of duties", "Organizational", "Separate conflicting responsibilities to reduce misuse and errors."],
  ["5.4", "Management responsibilities", "Organizational", "Ensure management requires personnel to follow security policies."],
  ["5.5", "Contact with authorities", "Organizational", "Maintain contact with relevant regulatory and law enforcement authorities."],
  ["5.6", "Contact with special interest groups", "Organizational", "Maintain contact with relevant security communities and professional groups."],
  ["5.7", "Threat intelligence", "Organizational", "Collect and analyse information about security threats."],
  ["5.8", "Information security in project management", "Organizational", "Include security considerations throughout project management."],
  ["5.9", "Inventory of information and other associated assets", "Organizational", "Maintain an inventory of information assets and their owners."],
  ["5.10", "Acceptable use of information and other associated assets", "Organizational", "Define rules for appropriate use and handling of assets."],
  ["5.11", "Return of assets", "Organizational", "Ensure assets are returned when employment or contracts end."],
  ["5.12", "Classification of information", "Organizational", "Classify information according to its security requirements."],
  ["5.13", "Labelling of information", "Organizational", "Apply appropriate labels based on information classification."],
  ["5.14", "Information transfer", "Organizational", "Establish secure procedures for transferring information."],
  ["5.15", "Access control", "Organizational", "Define rules for physical and logical access to assets."],
  ["5.16", "Identity management", "Organizational", "Manage identities throughout their lifecycle."],
  ["5.17", "Authentication information", "Organizational", "Protect and manage authentication information securely."],
  ["5.18", "Access rights", "Organizational", "Grant, review, modify and remove access rights appropriately."],
  ["5.19", "Information security in supplier relationships", "Organizational", "Manage security risks arising from supplier relationships."],
  ["5.20", "Addressing information security within supplier agreements", "Organizational", "Include relevant security requirements in supplier agreements."],
  ["5.21", "Managing information security in the ICT supply chain", "Organizational", "Manage security risks across the ICT supply chain."],
  ["5.22", "Monitoring, review and change management of supplier services", "Organizational", "Monitor supplier security performance and service changes."],
  ["5.23", "Information security for use of cloud services", "Organizational", "Manage security throughout cloud service acquisition, use and exit."],
  ["5.24", "Information security incident management planning and preparation", "Organizational", "Prepare incident management processes, roles and responsibilities."],
  ["5.25", "Assessment and decision on information security events", "Organizational", "Assess security events and determine whether they are incidents."],
  ["5.26", "Response to information security incidents", "Organizational", "Respond to incidents using documented procedures."],
  ["5.27", "Learning from information security incidents", "Organizational", "Use incident lessons to improve security controls."],
  ["5.28", "Collection of evidence", "Organizational", "Establish procedures to identify, collect and preserve evidence."],
  ["5.29", "Information security during disruption", "Organizational", "Maintain appropriate information security during disruptions."],
  ["5.30", "ICT readiness for business continuity", "Organizational", "Prepare and test ICT capabilities for business continuity."],
  ["5.31", "Legal, statutory, regulatory and contractual requirements", "Organizational", "Identify and maintain relevant legal and contractual requirements."],
  ["5.32", "Intellectual property rights", "Organizational", "Protect intellectual property through appropriate procedures."],
  ["5.33", "Protection of records", "Organizational", "Protect records against loss, damage and unauthorized access."],
  ["5.34", "Privacy and protection of PII", "Organizational", "Meet applicable privacy and personal information protection requirements."],
  ["5.35", "Independent review of information security", "Organizational", "Arrange independent reviews of information security at planned intervals."],
  ["5.36", "Compliance with policies, rules and standards for information security", "Organizational", "Regularly review compliance with internal security requirements."],
  ["5.37", "Documented operating procedures", "Organizational", "Document operating procedures and make them available to relevant personnel."]
];


const peopleControls = [
  ["6.1", "Screening", "People", "Conduct background verification checks on candidates before and during employment where appropriate."],
  ["6.2", "Terms and conditions of employment", "People", "Include information security responsibilities in employment agreements."],
  ["6.3", "Information security awareness, education and training", "People", "Provide appropriate information security awareness and training."],
  ["6.4", "Disciplinary process", "People", "Establish a formal disciplinary process for security policy violations."],
  ["6.5", "Responsibilities after termination or change of employment", "People", "Define and communicate security responsibilities after employment changes."],
  ["6.6", "Confidentiality or non-disclosure agreements", "People", "Identify and maintain confidentiality agreements where required."],
  ["6.7", "Remote working", "People", "Apply security measures when personnel work remotely."],
  ["6.8", "Information security event reporting", "People", "Provide mechanisms for personnel to report suspected security events."]
];

for (const [controlNumber, title, domain, description] of peopleControls) {
  await prisma.control.upsert({
    where: { controlNumber },
    update: { title, domain, description },
    create: { controlNumber, title, domain, description }
  });
}

console.log("People controls processed:", peopleControls.length);


const physicalControls = [
  ["7.1", "Physical security perimeters", "Physical", "Define and use security perimeters to protect areas containing information and assets."],
  ["7.2", "Physical entry", "Physical", "Protect secure areas through appropriate entry controls."],
  ["7.3", "Securing offices, rooms and facilities", "Physical", "Design and implement physical security measures for offices and facilities."],
  ["7.4", "Physical security monitoring", "Physical", "Monitor premises for unauthorized physical access."],
  ["7.5", "Protecting against physical and environmental threats", "Physical", "Implement protection against physical and environmental threats."],
  ["7.6", "Working in secure areas", "Physical", "Establish security procedures for work performed in secure areas."],
  ["7.7", "Clear desk and clear screen", "Physical", "Apply clear desk and clear screen practices to protect information."],
  ["7.8", "Equipment siting and protection", "Physical", "Securely position and protect equipment."],
  ["7.9", "Security of assets off-premises", "Physical", "Protect assets used or stored outside organizational premises."],
  ["7.10", "Storage media", "Physical", "Manage storage media throughout acquisition, use, transport and disposal."],
  ["7.11", "Supporting utilities", "Physical", "Protect facilities against disruptions caused by supporting utility failures."],
  ["7.12", "Cabling security", "Physical", "Protect power and telecommunications cabling against damage and interception."],
  ["7.13", "Equipment maintenance", "Physical", "Maintain equipment to ensure availability, integrity and confidentiality."],
  ["7.14", "Secure disposal or re-use of equipment", "Physical", "Verify that sensitive information and software are removed before disposal or reuse."]
];

for (const [controlNumber, title, domain, description] of physicalControls) {
  await prisma.control.upsert({
    where: { controlNumber },
    update: { title, domain, description },
    create: { controlNumber, title, domain, description }
  });
}

console.log("Physical controls processed:", physicalControls.length);

const technologicalControls = [
  ["8.1", "User endpoint devices", "Technological", "Protect information stored on or accessed through endpoint devices."],
  ["8.2", "Privileged access rights", "Technological", "Restrict and manage privileged access rights."],
  ["8.3", "Information access restriction", "Technological", "Restrict access to information according to access control policies."],
  ["8.4", "Access to source code", "Technological", "Manage and restrict access to source code and development tools."],
  ["8.5", "Secure authentication", "Technological", "Implement secure authentication technologies and procedures."],
  ["8.6", "Capacity management", "Technological", "Monitor and adjust resource usage to meet capacity requirements."],
  ["8.7", "Protection against malware", "Technological", "Implement malware protection and user awareness measures."],
  ["8.8", "Management of technical vulnerabilities", "Technological", "Identify, assess and manage technical vulnerabilities."],
  ["8.9", "Configuration management", "Technological", "Establish and monitor secure configurations."],
  ["8.10", "Information deletion", "Technological", "Delete information securely when no longer required."],
  ["8.11", "Data masking", "Technological", "Use data masking according to access control and business requirements."],
  ["8.12", "Data leakage prevention", "Technological", "Apply measures to prevent unauthorized disclosure of sensitive information."],
  ["8.13", "Information backup", "Technological", "Maintain and test backups according to backup policies."],
  ["8.14", "Redundancy of information processing facilities", "Technological", "Implement redundancy to meet availability requirements."],
  ["8.15", "Logging", "Technological", "Generate, store, protect and analyse relevant logs."],
  ["8.16", "Monitoring activities", "Technological", "Monitor networks, systems and applications for anomalous behaviour."],
  ["8.17", "Clock synchronization", "Technological", "Synchronize system clocks with approved time sources."],
  ["8.18", "Use of privileged utility programs", "Technological", "Restrict and control the use of utility programs that can override system controls."],
  ["8.19", "Installation of software on operational systems", "Technological", "Control software installation on operational systems."],
  ["8.20", "Networks security", "Technological", "Secure networks and network devices."],
  ["8.21", "Security of network services", "Technological", "Identify and manage security mechanisms and service requirements for network services."],
  ["8.22", "Segregation of networks", "Technological", "Separate networks according to security and business requirements."],
  ["8.23", "Web filtering", "Technological", "Manage access to external websites to reduce exposure to malicious content."],
  ["8.24", "Use of cryptography", "Technological", "Define and implement appropriate rules for cryptographic controls."],
  ["8.25", "Secure development life cycle", "Technological", "Establish rules for secure software and system development."],
  ["8.26", "Application security requirements", "Technological", "Identify and approve application security requirements."],
  ["8.27", "Secure system architecture and engineering principles", "Technological", "Establish and apply secure system engineering principles."],
  ["8.28", "Secure coding", "Technological", "Apply secure coding principles during software development."],
  ["8.29", "Security testing in development and acceptance", "Technological", "Perform security testing throughout development and acceptance."],
  ["8.30", "Outsourced development", "Technological", "Direct, monitor and review outsourced system development."],
  ["8.31", "Separation of development, test and production environments", "Technological", "Separate development, testing and production environments."],
  ["8.32", "Change management", "Technological", "Control changes to information processing facilities and systems."],
  ["8.33", "Test information", "Technological", "Select, protect and manage test information appropriately."],
  ["8.34", "Protection of information systems during audit testing", "Technological", "Plan and agree audit tests involving operational systems to minimize disruption."]
];

for (const [controlNumber, title, domain, description] of technologicalControls) {
  await prisma.control.upsert({
    where: { controlNumber },
    update: { title, domain, description },
    create: { controlNumber, title, domain, description }
  });
}

console.log("Technological controls processed:", technologicalControls.length);


for (const [controlNumber, title, domain, description] of controls) {
  await prisma.control.upsert({
    where: { controlNumber },
    update: { title, domain, description },
    create: { controlNumber, title, domain, description }
  });
}

console.log("Organizational controls processed:", controls.length);


    console.log("Controls import process completed.");
}

main()
    .catch((error) => {
        console.error("Error importing controls:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
