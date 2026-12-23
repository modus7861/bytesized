## What security protects | C1.1 S1.2
model: Every security goal comes back to three promises: secrets stay secret, facts stay true, and services stay up. Signing in, permissions and logging exist to keep those promises.
flow: Identify: claim a username > Authenticate: prove it > Authorize: check permissions > Account: record what was done
trap: Read the harm, not the attack. Data seen by the wrong person is confidentiality. Data changed is integrity. Data out of reach is availability.
example: Ransomware locks a clinic's files, so availability fails first. If the gang also leaks records, confidentiality fails too.
point: Privacy is not confidentiality: sharing data without consent breaks privacy even when it is encrypted.
point: Non-repudiation ties an action to one identity, so it cannot be denied later.
point: Two proofs of the same kind, such as a password and a PIN, are still one factor.
point: Protect data in all three states: stored, moving and in use.
src: cc 1.1; secplus 1.2

## Managing risk | C1.2
model: Risk is a weakness that a threat could use, weighed by how likely it is and how much it would hurt. You can reduce it, share it, avoid it or accept it, but someone has to choose.
flow: Identify the risk > Assess likelihood and impact > Choose a treatment > Put it in place > Monitor and review
trap: Buying insurance does not remove accountability, and ignoring a risk is not accepting it.
example: A shop's old till cannot be patched. It is moved to its own network, which mitigates, and the owner signs off what is left, which accepts.
point: Risk is likelihood times impact, and it never reaches zero.
point: Inherent risk comes before controls. Residual risk is what remains after them.
point: Words and colors make an assessment qualitative. Money and rates make it quantitative.
point: Accepting a risk needs a named owner and a signature.
src: cc 1.2

## The documents behind security | C1.3
model: Think of a ladder from why to how. Laws set the outer limits, policy sets direction, standards make it specific, and procedures give the steps.
flow: Law or regulation > Policy > Standard > Procedure
trap: Must do, in one sentence, is a policy. Must use AES-256 is a standard. Click here, then here, is a procedure. You may want to is a guideline.
example: Policy: protect laptops. Standard: full-disk encryption with AES-256. Procedure: the ten steps to turn it on.
point: Policies, standards and procedures are mandatory. Guidelines are optional.
point: Laws such as GDPR and HIPAA are mandatory. PCI DSS binds through contracts.
point: NIST CSF 2.0 has six functions: Govern, Identify, Protect, Detect, Respond and Recover.
point: ISO/IEC 27001 can be certified. ISO/IEC 27002 explains the controls.
src: cc 1.3

## Kinds of control | C1.4 S1.1
model: Ask two questions about any safeguard. What is it made of: technology, rules or something physical? What does it do: prevent, detect, correct, deter, direct or compensate?
flow: Technical: done by systems + Administrative: done by rules and people + Physical: done by things you can touch + Preventive: stops it + Detective: notices it
trap: One control can serve several purposes. A visible camera both deters and detects. Choose the purpose the question describes.
example: A badge reader is a physical control that prevents. The report of denied badges is a detective one.
point: Category says how a control is built. Function says what it does.
point: Security+ sorts controls as technical, managerial, operational or physical. ISC2 uses technical, administrative and physical.
point: Compensating controls stand in when the first choice is not possible.
point: Directive controls tell people what to do. Deterrent controls discourage them.
src: cc 1.4; secplus 1.1

## Acting ethically | C1.5
model: The ISC2 canons are in order. When two duties clash, the earlier one wins.
flow: Protect society and the common good > Act honorably, honestly and legally > Serve principals with diligence and competence > Advance and protect the profession
trap: Diligence is checking. Care is acting on what you found.
example: An employer asks you to hide a flaw that endangers the public. The first canon outranks the duty to the employer.
point: The canons keep a fixed order: society, honor, principals, profession.
point: Due care is acting sensibly. Due diligence is checking that it works.
point: Report a conflict of interest even when you believe you can stay fair.
point: Sharing real exam questions breaks the code.
src: cc 1.5

## Direction from the top | C2.1 S5.1
model: Governance decides where to go, risk management decides what could stop you, and compliance shows you kept the rules. They work best as one conversation.
flow: Leaders set goals > Risks to those goals are assessed > Policies and roles are assigned > Controls are run > Results are reported back
trap: The data owner is accountable and decides. The custodian runs the systems and follows the owner's decisions.
example: The head of HR decides who may see employee files. The database team applies that list.
point: Leaders stay accountable even when they hand the work to others.
point: Owners classify data and approve access. Custodians run the protections.
point: A controller decides why data is used. A processor follows instructions.
point: COBIT separates governing from managing.
point: Policies come from the top, and exceptions are recorded.
src: cc 2.1; secplus 5.1

## Staying open for business | C2.2 S3.4
model: Continuity keeps the work going. Disaster recovery brings the technology back. Two clocks guide both: how long you can be down, and how much data you can lose.
flow: Find the critical activities > Set RTO and RPO for each > Choose backups and sites to match > Test the plan > Fix what the test shows
trap: RTO looks forward to when service returns. RPO looks back to the last good copy.
example: An RPO of one hour means copies at least every hour. An RTO of four hours may justify a warm site.
point: Continuity keeps the business working. Disaster recovery restores the technology.
point: RTO must fit inside the maximum tolerable downtime.
point: Incremental backups are quick to make and slow to restore. Differential ones need two sets.
point: Cold sites are cheap and slow. Hot sites are costly and fast.
point: Snapshots and replication help, but they do not replace backups.
src: cc 2.2; secplus 3.4

## People as a defense | C2.3 S5.6
model: People report what they feel safe reporting. Good awareness work makes the right action easy, quick and appreciated.
flow: Learn the risks each role faces > Teach in short, regular lessons > Practice with simulations > Make reporting easy > Measure and adjust
trap: The best sign of progress is more and faster reporting, not only fewer clicks.
example: A clerk reports a strange invoice within two minutes, so the team blocks it before anyone else opens it.
point: Whaling targets executives, quishing hides in QR codes and vishing uses the voice.
point: Awareness reminds everyone. Training builds a skill for a role.
point: Tailgating goes unnoticed. Piggybacking is when someone lets you in.
point: Length beats complexity for passwords, and forced yearly changes do not help.
src: cc 2.3; secplus 5.6

## Measuring security | C2.4
model: A performance indicator asks how well we did. A risk indicator asks whether trouble is growing. Both need a direction and an audience.
flow: Decide the question > Pick a measure > Collect it the same way each time > Compare over time > Act on it
trap: A number without a trend or a target tells a leader very little.
example: Overdue patches rose from 12 to 40 in a quarter. That risk indicator moves before any incident does.
point: A KPI shows how well the work is done. A KRI warns that risk is rising. A KCI shows whether a control works.
point: Numbers are quantitative. Ratings and opinions are qualitative.
point: Analysts need live dashboards. Leaders need short scorecards.
point: Watch AI systems for drift, because accuracy can fade.
src: cc 2.4

## Life of an account | C3.1
model: Every account should be born with a reason, change when the job changes, and end when the person leaves.
flow: Request and approve > Provision by role > Use and monitor > Review access > Deprovision
trap: Moves are riskier than joins. When someone changes role, remove the old rights as well as adding the new ones.
example: A clerk moves from Payments to HR and keeps payment approval. The quarterly review catches it.
point: Joiner, mover and leaver are the three moments that change access.
point: Remove old rights first when someone changes role, or privileges pile up.
point: Reviews ask managers to keep or remove each right.
point: SCIM automates accounts. SAML and OpenID Connect handle sign-in.
point: Service accounts and bots need owners, reviews and an end date too.
point: OAuth grants access. OpenID Connect proves identity.
src: cc 3.1

## Who may do what | C3.2
model: Access models differ in who decides. Labels decide in mandatory, owners in discretionary, job roles in role-based, and context in attribute-based.
flow: Mandatory: labels and clearance + Discretionary: the owner's choice + Role-based: the job + Attribute-based: user, device, place and time
trap: Least privilege limits how much one person can do. Separation of duties makes sure one person cannot finish a sensitive task alone.
example: A buyer can create a supplier but not pay it. That is separation of duties, enforced through roles.
point: MAC uses labels, DAC uses owners, RBAC uses jobs and ABAC uses attributes.
point: Rule-based control applies the same fixed rules to everyone.
point: Implicit deny blocks whatever no rule allows.
point: Need to know limits people who already hold the right clearance.
point: Just-in-time access shortens the time that powerful rights exist.
point: Separation of duties needs two people for one sensitive task.
src: cc 3.2

## How networks carry data | C4.1
model: Picture layers that wrap and unwrap a message. Each layer has its own address, its own devices and its own attacks.
flow: Physical > Data link > Network > Transport > Session > Presentation > Application
trap: Switches use MAC addresses at layer 2. Routers use IP addresses at layer 3. Ports belong to layer 4.
example: A page does not load. The cable is fine, the address is right, but port 443 is blocked, so look at layer 4.
point: TCP confirms delivery. UDP is faster and does not.
point: Learn the pairs: Telnet 23 becomes SSH 22, HTTP 80 becomes HTTPS 443, LDAP 389 becomes LDAPS 636.
point: Enterprise Wi-Fi checks each user through 802.1X and RADIUS. Personal Wi-Fi shares one passphrase.
point: WPA3 resists offline guessing. WEP is broken.
point: Private ranges start with 10, 172.16 to 172.31, and 192.168.
point: IPsec tunnel mode hides the original addresses. Transport mode does not.
src: cc 4.1

## Designing a safer network | C4.2 S3.2
model: Assume something will get in. Zones, checks and small permissions decide how far it can go.
flow: Group systems by sensitivity > Put them in separate zones > Allow only needed traffic between zones > Check identity on every request > Watch the crossings
trap: A VLAN separates, but the rules between VLANs are what protect.
example: A web server in the DMZ can reach one database port and nothing else inside.
point: Public servers belong in a screened subnet, between the internet and the internal network.
point: Zero trust splits the decision (policy engine) from the gate (enforcement point).
point: Microsegmentation filters traffic between servers in the same network.
point: Fail-open keeps traffic moving. Fail-closed keeps it safe.
point: An IDS only alerts. An IPS sits in the path and can block.
src: cc 4.2; secplus 3.2

## Cloud basics | C4.3
model: The more the provider runs, the less you patch. Whatever you rent, your data and who can reach it stay your job.
flow: IaaS: you patch the operating system + PaaS: you bring code and data + SaaS: you manage users and settings + Always yours: data and access
trap: Most cloud exposures are customer settings, not provider failures.
example: A public storage folder leaks records. The provider's building was fine. The customer's sharing setting was not.
point: You always own your data, your settings and your identities.
point: NIST names five traits: self-service, broad access, pooling, elasticity and measured service.
point: Hybrid joins different kinds of cloud. Multi-cloud uses several providers.
point: In IaaS you still patch the operating system.
src: cc 4.3

## Protecting data | C5.1 S3.3
model: Decide how sensitive data is, then protect it in each state: stored, moving and in use.
flow: Create and classify > Store with protection > Use and share by rule > Archive > Destroy securely
trap: Masking hides a value from the viewer. Tokenization replaces it. Encryption can be reversed with a key. Hashing cannot be reversed.
example: A help desk sees 4 digits, which is masking. The shop stores a reference number, which is tokenization.
point: Pseudonymized data can be linked back. Anonymized data cannot.
point: Degaussing works on magnetic media and does nothing to SSDs.
point: Symmetric encryption is fast. Asymmetric encryption solves key sharing.
point: ML-KEM replaces key exchange, and ML-DSA replaces signatures, against quantum attacks.
point: Data follows the laws of the place where it is held.
src: cc 5.1; secplus 3.3

## Daily watch | C5.2
model: Logs are the memory of a network. Triage turns that memory into a short list of things worth a person's time.
flow: Collect logs centrally > Correlate events > Raise an alert > Triage by likely harm > Escalate or close with a note
trap: An indicator without context is only data. Ask who, what and why it matters here.
example: Failed sign-ins on a test box can wait. One successful sign-in to payroll from a new country cannot.
point: An event is anything that happens. An alert needs a look. An incident does harm or is about to.
point: A false negative is the most dangerous result, because nobody looks.
point: STIX describes threat information. TAXII delivers it.
point: Rank alerts by asset, severity and confidence, not by arrival time.
src: cc 5.2

## Being ready for incidents | C5.3
model: The plan is written on calm days so that nobody has to invent it on a bad one.
flow: Prepare > Detect and analyze > Contain, eradicate and recover > Review and improve
trap: Contain before you clean. Wiping a machine first can destroy evidence.
example: A tabletop exercise reveals that nobody has the after-hours number for legal. It is fixed before a real incident.
point: NIST now ties incident response to all six CSF functions.
point: Short-term containment stops the spread. Long-term containment keeps the business running while you rebuild.
point: A tabletop exercise is a discussion and costs nothing in downtime.
point: Chain of custody records who held each item, and when.
src: cc 5.3

## Looking after equipment | C5.4 S4.2
model: You can only protect what you know you have, from the day it arrives to the day it is destroyed.
flow: Acquire and approve > Record with an owner > Maintain and patch > Retire at end of life > Sanitize and dispose
trap: Deleting files is not sanitizing. Ask for proof of destruction.
example: Twelve old laptops are sold. Three still hold client files because the drives were only formatted.
point: Inventory comes first, because you cannot protect what you do not know.
point: End of support means no more fixes, so plan a replacement or isolate it.
point: A change needs an impact analysis, a test and a backout plan.
point: Sanitizing removes data. Certification proves that it was done.
src: cc 5.4; secplus 4.2

## Testing defenses | C5.5 S5.5
model: Different tests answer different questions. A scan asks what might be weak. A penetration test asks what could happen. An audit asks whether controls are followed.
flow: Agree scope and permission > Test > Report the findings > Fix > Test again
trap: Internal teams know more. External teams are more independent. Good programs use both.
example: A red team reaches the finance server. The purple session afterwards adds the alert that was missing.
point: A scan lists weaknesses. A penetration test exploits them.
point: Red attacks, blue defends and purple does both together.
point: SAST reads the code. DAST tests the running app.
point: Internal audits help you improve. External ones give others confidence.
src: cc 5.5; secplus 5.5
