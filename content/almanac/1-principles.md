## Confidentiality | concept | C1.1 S1.2
is: Only people who are allowed to see information can see it.
seen: A payroll spreadsheet is emailed to the whole company by mistake.
myth: Encrypting a file is enough to protect all three parts of the CIA triad.
truth: Encryption mainly protects confidentiality. Integrity and availability need hashes, access control and backups.
src: cc 1.1; secplus 1.2

## Integrity | concept | C1.1 S1.2
is: Information stays accurate and is changed only in approved ways.
seen: Someone alters the amounts in a payment file before it reaches the bank.
myth: If nobody read the data, its integrity is safe.
truth: Data can be altered without being read. Integrity is about unapproved change, not viewing.
src: cc 1.1; secplus 1.2

## Availability | concept | C1.1 S1.2
is: Systems and data are there when authorized people need them.
seen: A clinic cannot open patient records because the server room lost power.
myth: Availability is only an operations concern, not a security one.
truth: It is one third of the CIA triad. Denial of service and ransomware both attack it.
src: cc 1.1; secplus 1.2

## Authentication | concept | C1.1 S1.2
is: Proving that someone is who they claim to be.
seen: After typing a username, an employee enters a password and a code from a phone.
myth: Typing a username authenticates a user.
truth: A username only identifies. A password, token or fingerprint does the proving.
src: cc 1.1; secplus 1.2

## Authorization | concept | C1.1 S1.2 S4.6
is: Deciding what a verified user may do.
seen: A signed-in clerk opens the invoice folder but is refused the salary folder.
myth: Once a user has signed in, they are authorized for everything.
truth: Signing in proves identity. Permissions are a separate decision made for each resource.
src: cc 1.1; secplus 1.2

## Accounting | concept | C1.1 S1.2
is: Recording what each user did, so actions can be traced later.
seen: An auditor checks which administrator changed a record last Tuesday.
myth: Accounting in AAA means tracking security costs.
truth: It means logging activity by user, such as sessions, commands and changes.
src: cc 1.1; secplus 1.2

## Non-repudiation | concept | C1.1 S1.2 S1.4
is: Evidence that stops someone from credibly denying an action they took.
seen: A manager claims they never approved a contract, but it carries their digital signature.
myth: A shared account still gives non-repudiation if logging is on.
truth: With a shared account, nobody can tell which person acted, so any of them can deny it.
src: cc 1.1; secplus 1.2

## Privacy | concept | C1.1 S5.4
is: A person's right to control how information about them is collected and used.
seen: A customer asks a shop to delete the birthday and address it holds about them.
myth: Privacy and confidentiality are the same thing.
truth: Confidentiality keeps data secret. Privacy is also about whether it should be collected or used at all.
src: cc 1.1; secplus 5.4

## Risk | concept | C1.2 S5.2
is: The chance that a threat uses a weakness, combined with the harm that would follow.
seen: A team weighs how likely a flood is and what a day offline would cost.
myth: A vulnerability and a risk are the same.
truth: A vulnerability is a weakness. It becomes a risk when a threat could use it and cause harm.
src: cc 1.2; secplus 5.2

## Vulnerability | concept | C1.2 S2.3
is: A weakness that could be used to cause harm.
seen: A web server is missing a patch that was released last year.
myth: A vulnerability always means the system has been attacked.
truth: It is only a weakness. Nothing has happened until a threat uses it.
src: cc 1.2; secplus 2.3

## Risk mitigation | process | C1.2 S5.2 P1.5 Y2.4
is: Adding controls to make a risk less likely or less harmful.
seen: After repeated account takeovers, a company turns on multifactor sign-in.
myth: Mitigation removes a risk completely.
truth: Controls reduce risk. What is left over is called residual risk.
src: cc 1.2; cysa 2.4

## Risk transfer | process | C1.2 S5.2 Y2.4
is: Shifting the financial impact of a risk to another party.
seen: A company buys insurance that pays out after a data breach.
myth: Transferring a risk also hands over the responsibility for it.
truth: An insurer may pay some of the cost, but the organization stays accountable.
src: cc 1.2; secplus 5.2; cysa 2.4

## Risk acceptance | process | C1.2 S5.2 Y2.4 Y2.3
is: Choosing to live with a risk because treating it costs more than it is worth.
seen: An owner signs a note agreeing to run an old printer that handles nothing sensitive.
myth: Ignoring a risk counts as accepting it.
truth: Acceptance is a recorded decision by someone with the authority to make it.
src: cc 1.2; cysa 2.3; cysa 4.1

## Risk avoidance | process | C1.2 S5.2 Y2.4
is: Stopping the activity that creates a risk.
seen: A firm cancels a plan to store card numbers, so there is nothing to steal.
myth: Avoidance means adding a firewall in front of the risky system.
truth: That is mitigation. Avoidance means not doing the risky thing at all.
src: cc 1.2; cysa 2.4

## Policy | concept | C1.3 S5.1
is: A high-level statement from leadership of what must be done.
seen: A one-page document says all company laptops must be protected, without saying how.
myth: A policy lists the exact steps for doing a task.
truth: Step-by-step instructions are a procedure. A policy sets direction.
up: NIST CSF 2.0: Govern
src: cc 1.3; secplus 5.1

## Standard | concept | C1.3 S5.1
is: A mandatory, specific requirement that supports a policy.
seen: A document says every laptop must use AES-256 disk encryption.
myth: Standards are optional advice.
truth: Standards are mandatory. Optional advice is a guideline.
up: NIST CSF 2.0: Govern
src: cc 1.3; secplus 5.1

## Procedure | concept | C1.3 S5.1
is: Step-by-step instructions for carrying out a task.
seen: A help desk follows a numbered list to reset a locked account.
myth: Procedures are written before policies exist.
truth: Policy comes first. Standards make it specific and procedures describe how to do it.
up: NIST CSF 2.0: Govern
src: cc 1.3; secplus 5.1

## Regulation | concept | C1.3 S5.4
is: A rule set by a government body, with penalties for breaking it.
seen: A hospital is fined by a government agency for exposing patient records.
myth: Following an industry framework always satisfies the law.
truth: Frameworks are usually voluntary. Legal rules apply whether or not a framework is used.
src: cc 1.3; secplus 5.4

## Technical control | control | C1.4 S1.1 P1.5
is: Protection carried out by hardware or software.
seen: A firewall drops traffic to a port nobody should reach.
myth: A written password policy is a technical control.
truth: The document is administrative. The system setting that enforces it is technical.
src: pentest 1.5

## Administrative control | control | C1.4 S1.1 P1.5
is: Protection through rules, training and management decisions. Also called managerial.
seen: New staff must sign an acceptable use agreement and take a course.
myth: Administrative controls are the ones administrators configure on servers.
truth: They are policies, training and oversight. Server settings are technical controls.
src: pentest 1.5

## Physical control | control | C1.4 S1.1 S1.2 P1.5
is: Protection you can touch, which limits access to places and equipment.
seen: A turnstile and a guard stand between the lobby and the offices.
myth: A camera is a technical control because it uses electronics.
truth: Cameras protect a physical space, so they are normally classed as physical controls.
src: cc 1.4; pentest 1.5

## Preventive control | control | C1.4 S1.1 Y2.4
is: Stops an unwanted event before it happens.
seen: A door stays locked unless a valid badge is presented.
myth: An alarm is a preventive control because it scares intruders.
truth: An alarm mainly detects. It tells you something is happening rather than blocking it.
src: secplus 1.1; cysa 2.4

## Detective control | control | C1.4 S1.1 Y2.4
is: Finds and reports an unwanted event during or after it happens.
seen: A nightly report lists every failed sign-in for someone to check.
myth: Reading logs prevents attacks.
truth: Logs help you notice an attack. Something else has to stop it.
src: secplus 1.1; cysa 2.4

## Compensating control | control | S1.1 Y2.4 P1.5 Y2.3
is: An alternative safeguard used when the preferred one is not possible.
seen: A machine that cannot be patched is moved to its own isolated network.
myth: A compensating control means the original requirement can be forgotten.
truth: It stands in for the requirement and must give similar protection, usually with a review date.
src: secplus 4.3; cysa 2.3

## Due care | concept | C1.5 C1.3
is: Acting as a reasonable person would to protect others.
seen: Once told about a leak, a manager patches the system that same week.
near: Due diligence
myth: Due care is the research done before making a decision.
truth: That is due diligence. Due care is doing the sensible thing.
up: NIST CSF 2.0: Govern
src: cc 1.5

## Due diligence | process | C1.5 S5.3
is: Investigating and checking before and while making a decision.
seen: Before signing with a cloud vendor, a team reads its audit reports.
near: Due care
myth: One check before signing is all the diligence a vendor needs.
truth: It continues. Vendors change, so checks are repeated during the relationship.
up: NIST CSF 2.0: Govern
src: cc 1.5; secplus 5.3

## ISC2 Code of Ethics | framework | C1.5
is: Four ordered canons that members promise to follow, starting with protecting society.
seen: A certified professional must choose between an employer's wish and public safety.
myth: The duty to an employer comes first in the ISC2 canons.
truth: Society and the common good come first, then honor and legality, then principals, then the profession.
src: cc 1.5

## Code of conduct | concept | C1.5 C2.3
is: An organization's written rules for how its people should behave.
seen: New staff sign a document saying they will not accept gifts from suppliers.
myth: A code of conduct only matters if a law is broken.
truth: Breaking it can lead to discipline even when nothing illegal happened.
src: cc 1.5

## Zero trust | concept | C4.2 S1.2 Y1.1
is: No user or device is trusted by default, and each request is checked.
seen: A laptop inside the office must still prove its identity and health to reach an app.
myth: Zero trust means nobody is ever given access.
truth: Access is given, but only after checking each request, and only for what is needed.
src: cc 4.2; secplus 1.2; cysa 1.1

## Defense in depth | concept | C4.2 S3.2 Y2.4
is: Several layers of protection, so one failure does not expose everything.
seen: An attacker gets past the firewall but is stopped by sign-in checks, then by encryption.
myth: Two firewalls of the same make in a row are the best form of layered defense.
truth: The same flaw could defeat both. Layers work best when they are different kinds of control.
src: cc 4.2; cysa 2.4

## Honeypot | tool | S1.2 Y1.4
is: A decoy system built to attract attackers and study them.
seen: A fake server that no employee uses records everyone who connects to it.
myth: A honeypot should hold real data so that it looks convincing.
truth: It should hold only fake data and be isolated, because it is expected to be attacked.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Change management | process | C5.4 S1.3
is: A controlled way to propose, assess, approve and record changes.
seen: A firewall rule is reviewed by a board before anyone touches the device.
myth: Urgent fixes can skip change management entirely.
truth: Emergency changes use a faster path, but they are still recorded and reviewed afterwards.
up: NIST CSF 2.0: Protect
src: cc 5.4; secplus 1.3

## Impact analysis | process | S1.3
is: Working out what a proposed change could affect before making it.
seen: Before an upgrade, a team lists every service that depends on the database.
myth: Impact analysis is done after a change to see what broke.
truth: It happens before approval, so the decision is made with the consequences in view.
src: secplus 1.3

## Backout plan | process | S1.3 Y2.3
is: Prepared steps for returning to the previous state if a change fails.
seen: An update breaks printing, and the team restores the old version in ten minutes.
myth: A tested change does not need a way back.
truth: Tests miss things. A way back limits the damage when they do.
src: secplus 1.3; cysa 2.3

## Version control | tool | S1.3
is: Keeping a history of changes so any earlier state can be seen or restored.
seen: An engineer compares today's configuration with last month's to find what changed.
myth: Version control is only for program code.
truth: It also suits configurations, documents and diagrams.
src: cc 5.4; secplus 1.3

## Maintenance window | process | S1.3 Y2.3
is: An agreed time for changes, when disruption does the least harm.
seen: The router upgrade is booked for 2 a.m. on Sunday.
myth: Changes made in a maintenance window do not need approval.
truth: The window sets when a change happens. Approval decides whether it happens.
src: secplus 1.3; cysa 2.3
