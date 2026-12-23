## What security protects | C1.1 S1.2
model: Every security goal comes back to three promises: secrets stay secret, facts stay true, and services stay up. Signing in, permissions and logging exist to keep those promises.
flow: Identify: claim a username > Authenticate: prove it > Authorize: check permissions > Account: record what was done
trap: Read the harm, not the attack. Data seen by the wrong person is confidentiality. Data changed is integrity. Data out of reach is availability.
example: Ransomware locks a clinic's files, so availability fails first. If the gang also leaks records, confidentiality fails too.

## Managing risk | C1.2
model: Risk is a weakness that a threat could use, weighed by how likely it is and how much it would hurt. You can reduce it, share it, avoid it or accept it, but someone has to choose.
flow: Identify the risk > Assess likelihood and impact > Choose a treatment > Put it in place > Monitor and review
trap: Buying insurance does not remove accountability, and ignoring a risk is not accepting it.
example: A shop's old till cannot be patched. It is moved to its own network, which mitigates, and the owner signs off what is left, which accepts.

## The documents behind security | C1.3
model: Think of a ladder from why to how. Laws set the outer limits, policy sets direction, standards make it specific, and procedures give the steps.
flow: Law or regulation > Policy > Standard > Procedure
trap: Must do, in one sentence, is a policy. Must use AES-256 is a standard. Click here, then here, is a procedure. You may want to is a guideline.
example: Policy: protect laptops. Standard: full-disk encryption with AES-256. Procedure: the ten steps to turn it on.

## Kinds of control | C1.4 S1.1
model: Ask two questions about any safeguard. What is it made of: technology, rules or something physical? What does it do: prevent, detect, correct, deter, direct or compensate?
flow: Technical: done by systems + Administrative: done by rules and people + Physical: done by things you can touch + Preventive: stops it + Detective: notices it
trap: One control can serve several purposes. A visible camera both deters and detects. Choose the purpose the question describes.
example: A badge reader is a physical control that prevents. The report of denied badges is a detective one.

## Acting ethically | C1.5
model: The ISC2 canons are in order. When two duties clash, the earlier one wins.
flow: Protect society and the common good > Act honorably, honestly and legally > Serve principals with diligence and competence > Advance and protect the profession
trap: Diligence is checking. Care is acting on what you found.
example: An employer asks you to hide a flaw that endangers the public. The first canon outranks the duty to the employer.

## Direction from the top | C2.1 S5.1
model: Governance decides where to go, risk management decides what could stop you, and compliance shows you kept the rules. They work best as one conversation.
flow: Leaders set goals > Risks to those goals are assessed > Policies and roles are assigned > Controls are run > Results are reported back
trap: The data owner is accountable and decides. The custodian runs the systems and follows the owner's decisions.
example: The head of HR decides who may see employee files. The database team applies that list.

## Staying open for business | C2.2 S3.4
model: Continuity keeps the work going. Disaster recovery brings the technology back. Two clocks guide both: how long you can be down, and how much data you can lose.
flow: Find the critical activities > Set RTO and RPO for each > Choose backups and sites to match > Test the plan > Fix what the test shows
trap: RTO looks forward to when service returns. RPO looks back to the last good copy.
example: An RPO of one hour means copies at least every hour. An RTO of four hours may justify a warm site.

## People as a defense | C2.3 S5.6
model: People report what they feel safe reporting. Good awareness work makes the right action easy, quick and appreciated.
flow: Learn the risks each role faces > Teach in short, regular lessons > Practice with simulations > Make reporting easy > Measure and adjust
trap: The best sign of progress is more and faster reporting, not only fewer clicks.
example: A clerk reports a strange invoice within two minutes, so the team blocks it before anyone else opens it.

## Measuring security | C2.4
model: A performance indicator asks how well we did. A risk indicator asks whether trouble is growing. Both need a direction and an audience.
flow: Decide the question > Pick a measure > Collect it the same way each time > Compare over time > Act on it
trap: A number without a trend or a target tells a leader very little.
example: Overdue patches rose from 12 to 40 in a quarter. That risk indicator moves before any incident does.

## Life of an account | C3.1
model: Every account should be born with a reason, change when the job changes, and end when the person leaves.
flow: Request and approve > Provision by role > Use and monitor > Review access > Deprovision
trap: Moves are riskier than joins. When someone changes role, remove the old rights as well as adding the new ones.
example: A clerk moves from Payments to HR and keeps payment approval. The quarterly review catches it.

## Who may do what | C3.2
model: Access models differ in who decides. Labels decide in mandatory, owners in discretionary, job roles in role-based, and context in attribute-based.
flow: Mandatory: labels and clearance + Discretionary: the owner's choice + Role-based: the job + Attribute-based: user, device, place and time
trap: Least privilege limits how much one person can do. Separation of duties makes sure one person cannot finish a sensitive task alone.
example: A buyer can create a supplier but not pay it. That is separation of duties, enforced through roles.

## How networks carry data | C4.1
model: Picture layers that wrap and unwrap a message. Each layer has its own address, its own devices and its own attacks.
flow: Physical > Data link > Network > Transport > Session > Presentation > Application
trap: Switches use MAC addresses at layer 2. Routers use IP addresses at layer 3. Ports belong to layer 4.
example: A page does not load. The cable is fine, the address is right, but port 443 is blocked, so look at layer 4.

## Designing a safer network | C4.2 S3.2
model: Assume something will get in. Zones, checks and small permissions decide how far it can go.
flow: Group systems by sensitivity > Put them in separate zones > Allow only needed traffic between zones > Check identity on every request > Watch the crossings
trap: A VLAN separates, but the rules between VLANs are what protect.
example: A web server in the DMZ can reach one database port and nothing else inside.

## Cloud basics | C4.3
model: The more the provider runs, the less you patch. Whatever you rent, your data and who can reach it stay your job.
flow: IaaS: you patch the operating system + PaaS: you bring code and data + SaaS: you manage users and settings + Always yours: data and access
trap: Most cloud exposures are customer settings, not provider failures.
example: A public storage folder leaks records. The provider's building was fine. The customer's sharing setting was not.

## Protecting data | C5.1 S3.3
model: Decide how sensitive data is, then protect it in each state: stored, moving and in use.
flow: Create and classify > Store with protection > Use and share by rule > Archive > Destroy securely
trap: Masking hides a value from the viewer. Tokenization replaces it. Encryption can be reversed with a key. Hashing cannot be reversed.
example: A help desk sees 4 digits, which is masking. The shop stores a reference number, which is tokenization.

## Daily watch | C5.2
model: Logs are the memory of a network. Triage turns that memory into a short list of things worth a person's time.
flow: Collect logs centrally > Correlate events > Raise an alert > Triage by likely harm > Escalate or close with a note
trap: An indicator without context is only data. Ask who, what and why it matters here.
example: Failed sign-ins on a test box can wait. One successful sign-in to payroll from a new country cannot.

## Being ready for incidents | C5.3
model: The plan is written on calm days so that nobody has to invent it on a bad one.
flow: Prepare > Detect and analyze > Contain, eradicate and recover > Review and improve
trap: Contain before you clean. Wiping a machine first can destroy evidence.
example: A tabletop exercise reveals that nobody has the after-hours number for legal. It is fixed before a real incident.

## Looking after equipment | C5.4 S4.2
model: You can only protect what you know you have, from the day it arrives to the day it is destroyed.
flow: Acquire and approve > Record with an owner > Maintain and patch > Retire at end of life > Sanitize and dispose
trap: Deleting files is not sanitizing. Ask for proof of destruction.
example: Twelve old laptops are sold. Three still hold client files because the drives were only formatted.

## Testing defenses | C5.5 S5.5
model: Different tests answer different questions. A scan asks what might be weak. A penetration test asks what could happen. An audit asks whether controls are followed.
flow: Agree scope and permission > Test > Report the findings > Fix > Test again
trap: Internal teams know more. External teams are more independent. Good programs use both.
example: A red team reaches the finance server. The purple session afterwards adds the alert that was missing.
